const User = require('../models/User');

const listNurses = async (req, res) => {
  res.json(await User.find({ role: 'nurse' }).select('name email phone').sort('name'));
};

module.exports = { listNurses };