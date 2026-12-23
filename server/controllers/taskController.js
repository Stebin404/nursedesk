const { isOnLeave } = require('../services/allotmentService');
const Task = require('../models/Task');
const Room = require('../models/Room');
const User = require('../models/User');

const fail = (res, status, message) => res.status(status).json({ message });

const listTasks = async (req, res) => {
  const filter = req.user.role === 'head' ? {} : { assignedTo: req.user.id };
  const tasks = await Task.find(filter)
    .populate('room', 'number')
    .populate('assignedTo', 'name')
    .sort('date');
  res.json(tasks);
};

const createTask = async (req, res) => {
  const { title, room, assignedTo, date } = req.body || {};
  if (!title || !room || !assignedTo || !date) {
    return fail(res, 400, 'Title, room, nurse and date are required');
  }
  if (!(await Room.findById(room))) return fail(res, 404, 'Room not found');
  if (!(await User.findOne({ _id: assignedTo, role: 'nurse' }))) {
    return fail(res, 404, 'Nurse not found');
  }
  if (await isOnLeave(assignedTo, date)) return fail(res, 409, 'Nurse is on leave on this date');
  res.status(201).json(await Task.create({ title, room, assignedTo, date }));
};

const updateTaskStatus = async (req, res) => {
  const { status } = req.body || {};
  if (!['pending', 'done'].includes(status)) return fail(res, 400, 'Status must be pending or done');
  const task = await Task.findById(req.params.id);
  if (!task) return fail(res, 404, 'Task not found');
  if (!task.assignedTo) return fail(res, 400, 'Task has no nurse assigned');
  if (req.user.role !== 'head' && String(task.assignedTo) !== req.user.id) {
    return fail(res, 403, 'This is not your task');
  }
  task.status = status;
  res.json(await task.save());
};

module.exports = { listTasks, createTask, updateTaskStatus };