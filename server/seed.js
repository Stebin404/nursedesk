require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');

const seed = async () => {
  const { HEAD_EMAIL, HEAD_PASSWORD } = process.env;
  if (!HEAD_EMAIL || !HEAD_PASSWORD) throw new Error('Set HEAD_EMAIL and HEAD_PASSWORD in .env');

  await connectDB();
  if (await User.findOne({ email: HEAD_EMAIL.toLowerCase() })) {
    console.log('Head nurse already exists');
  } else {
    await User.create({
      name: 'Head Nurse',
      email: HEAD_EMAIL,
      password: await bcrypt.hash(HEAD_PASSWORD, 10),
      role: 'head',
    });
    console.log('Head nurse created');
  }
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error(err.message);
  process.exit(1);
});