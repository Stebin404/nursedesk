const Task = require('../models/Task');
const Room = require('../models/Room');
const Leave = require('../models/Leave');
const { getContacts } = require('./contactService');

// Local date as YYYY-MM-DD
const today = () => new Date().toLocaleDateString('en-CA');

const contactReply = async (text) => {
  const words = text.split(/[^a-z]+/);
  const matches = (await getContacts()).filter((c) =>
    c.name.toLowerCase().split(/[^a-z]+/)
      .some((part) => part.length > 2 && part !== 'nurse' && words.includes(part))
  );
  if (!matches.length) return 'I could not find that name. Check the Contacts page.';
  return matches.map((c) => `${c.name} (${c.role}): ${c.phone}`).join('\n');
};

const roomReply = async () => {
  const rooms = await Room.find({ status: 'available' }).sort('number');
  if (!rooms.length) return 'No rooms are available now.';
  return `Available rooms: ${rooms.map((r) => r.number).join(', ')}`;
};

const leaveReply = async (user) => {
  const filter = user.role === 'head' ? { status: 'pending' } : { nurse: user.id };
  const leaves = await Leave.find(filter).populate('nurse', 'name').sort('from');
  if (!leaves.length) return user.role === 'head' ? 'No pending leave requests.' : 'You have no leave requests.';
  return leaves.map((l) => `${l.nurse?.name}: ${l.from} to ${l.to} (${l.status})`).join('\n');
};

const taskReply = async (user) => {
  const filter = { date: today(), ...(user.role !== 'head' && { assignedTo: user.id }) };
  const tasks = await Task.find(filter).populate('room', 'number');
  if (!tasks.length) return 'No tasks for today.';
  return tasks.map((t) => `${t.title}, room ${t.room?.number} (${t.status})`).join('\n');
};

const getReply = (message, user) => {
  const text = message.toLowerCase();
  if (/\b(number|phone|contact|call)\b|\bdr\b/.test(text)) return contactReply(text);
  if (/room/.test(text)) return roomReply();
  if (/leave/.test(text)) return leaveReply(user);
  if (/task|duty|today/.test(text)) return taskReply(user);
  return 'Try: "my tasks", "free rooms", "my leave" or "number of Dr Rao".';
};

module.exports = { getReply };
