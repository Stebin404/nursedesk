const Task = require('../models/Task');
const User = require('../models/User');
const Leave = require('../models/Leave');

const isOnLeave = (nurseId, date) =>
  Leave.exists({ nurse: nurseId, status: 'approved', from: { $lte: date }, to: { $gte: date } });

// Returns the free nurse with the fewest tasks on that date, or null
const findCover = async (date) => {
  const nurses = await User.find({ role: 'nurse' }).sort('name');
  let best = null;
  let lowest = Infinity;

  for (const nurse of nurses) {
    if (await isOnLeave(nurse._id, date)) continue;
    const load = await Task.countDocuments({ assignedTo: nurse._id, date });
    if (load < lowest) {
      best = nurse;
      lowest = load;
    }
  }
  return best;
};

// Moves the pending tasks of an approved leave to other nurses
const reassignTasks = async (leave) => {
  const tasks = await Task.find({
    assignedTo: leave.nurse,
    status: 'pending',
    date: { $gte: leave.from, $lte: leave.to },
  });
  const result = { reassigned: 0, unassigned: 0 };

  // One at a time, so each choice sees the updated workload
  for (const task of tasks) {
    const cover = await findCover(task.date);
    task.history.push({ from: leave.nurse, to: cover?._id, reason: 'Leave approved' });
    task.assignedTo = cover ? cover._id : null;
    task.status = cover ? 'pending' : 'unassigned';
    await task.save();
    result[cover ? 'reassigned' : 'unassigned'] += 1;
  }
  return result;
};

module.exports = { isOnLeave, reassignTasks };