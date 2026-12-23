const Leave = require('../models/Leave');
const { reassignTasks } = require('../services/allotmentService');

const fail = (res, status, message) => res.status(status).json({ message });
const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

const listLeaves = async (req, res) => {
  const filter = req.user.role === 'head' ? {} : { nurse: req.user.id };
  res.json(await Leave.find(filter).populate('nurse', 'name').sort('-createdAt'));
};

const requestLeave = async (req, res) => {
  if (req.user.role !== 'nurse') return fail(res, 403, 'Only nurses can request leave');
  const { from, to, reason } = req.body || {};
  if (!isDate(from) || !isDate(to) || from > to) {
    return fail(res, 400, 'Enter a valid date range (YYYY-MM-DD)');
  }
  const overlap = await Leave.exists({
    nurse: req.user.id,
    status: { $ne: 'rejected' },
    from: { $lte: to },
    to: { $gte: from },
  });
  if (overlap) return fail(res, 409, 'You already have leave on these dates');
  res.status(201).json(await Leave.create({ nurse: req.user.id, from, to, reason }));
};

const decideLeave = async (req, res) => {
  const { status } = req.body || {};
  if (!['approved', 'rejected'].includes(status)) {
    return fail(res, 400, 'Status must be approved or rejected');
  }
  // Only a pending request can be decided, so it cannot be processed twice
  const leave = await Leave.findOneAndUpdate(
    { _id: req.params.id, status: 'pending' },
    { status },
    { returnDocument: 'after' }
  );
  if (!leave) return fail(res, 409, 'Leave not found or already decided');
  const allotment = status === 'approved' ? await reassignTasks(leave) : null;
  res.json({ leave, allotment });
};

module.exports = { listLeaves, requestLeave, decideLeave };