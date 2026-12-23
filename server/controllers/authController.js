const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const fail = (res, status, message) => res.status(status).json({ message });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

const signToken = (u) =>
  jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

const register = async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (![name, email, password].every((v) => typeof v === 'string' && v.trim())) {
    return fail(res, 400, 'Name, email and password are required');
  }
  if (password.length < 6) return fail(res, 400, 'Password must be at least 6 characters');
  if (await User.findOne({ email: email.trim().toLowerCase() })) {
    return fail(res, 409, 'Email already registered');
  }
  const user = await User.create({
    name,
    email,
    phone,
    password: await bcrypt.hash(password, 10),
  });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
};

const login = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return fail(res, 400, 'Email and password are required');
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return fail(res, 401, 'Invalid email or password');
  }
  res.json({ token: signToken(user), user: publicUser(user) });
};

module.exports = { register, login };