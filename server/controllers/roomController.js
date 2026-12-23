const Room = require('../models/Room');

const listRooms = async (req, res) => {
  res.json(await Room.find().sort('number'));
};

const createRoom = async (req, res) => {
  const { number } = req.body || {};
  if (typeof number !== 'string' || !number.trim()) {
    return res.status(400).json({ message: 'Room number is required' });
  }
  if (await Room.findOne({ number: number.trim() })) {
    return res.status(409).json({ message: 'Room already exists' });
  }
  res.status(201).json(await Room.create({ number }));
};

const updateRoom = async (req, res) => {
  const { status } = req.body || {};
  if (!status) return res.status(400).json({ message: 'Status is required' });
  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ message: 'Room not found' });
  room.status = status;
  res.json(await room.save());
};

module.exports = { listRooms, createRoom, updateRoom };