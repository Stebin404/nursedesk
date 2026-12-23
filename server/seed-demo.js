// Fills the database with made-up sample data.
// "node seed-demo.js --reset" first removes all data except the head nurse.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Room = require('./models/Room');
const Task = require('./models/Task');
const Leave = require('./models/Leave');
const Contact = require('./models/Contact');

const NURSES = ['Asha', 'Meera Nair', 'Anjali Menon', 'Divya Thomas', 'Neha Joseph', 'Rahul Varma'];
const DOCTORS = ['Dr Rao', 'Dr Iyer', 'Dr Khan', 'Dr Mathew', 'Dr Pillai'];
const ROOMS = ['101', '102', '103', '104', '105', '201', '202', '203', '204', '205'];
const STATUSES = ['available', 'occupied', 'occupied', 'cleaning'];
const TITLES = ['Check vitals', 'Give medication', 'Change dressing', 'Update patient chart', 'Prepare room'];

// Local date as YYYY-MM-DD, a number of days from today
const day = (offset) => new Date(Date.now() + offset * 86400000).toLocaleDateString('en-CA');

// Creates the document only if no match exists, so the script can run again safely
const findOrCreate = async (Model, filter, data) =>
  (await Model.findOne(filter)) || Model.create({ ...filter, ...data });

const seed = async () => {
  await connectDB();

  if (process.argv.includes('--reset')) {
    await Promise.all([
      Task.deleteMany({}),
      Leave.deleteMany({}),
      Room.deleteMany({}),
      Contact.deleteMany({}),
      User.deleteMany({ role: 'nurse' }),
    ]);
    console.log('Old data removed');
  }

  const password = await bcrypt.hash('nurse123', 10);
  const nurses = [];
  for (const [i, name] of NURSES.entries()) {
    const email = `${name.split(' ')[0].toLowerCase()}@example.com`;
    nurses.push(await findOrCreate(User, { email }, { name, password, phone: `00000 1000${i}` }));
  }

  const rooms = [];
  for (const [i, number] of ROOMS.entries()) {
    rooms.push(await findOrCreate(Room, { number }, { status: STATUSES[i % STATUSES.length] }));
  }

  for (const [i, name] of DOCTORS.entries()) {
    await findOrCreate(Contact, { name }, { role: 'doctor', phone: `00000 2000${i}` });
  }

  for (let offset = 0; offset < 4; offset += 1) {
    for (const [i, nurse] of nurses.entries()) {
      const n = i + offset;
      await findOrCreate(
        Task,
        { title: TITLES[n % TITLES.length], assignedTo: nurse._id, date: day(offset) },
        { room: rooms[n % rooms.length]._id }
      );
    }
  }

  // One pending request, ready to approve during a demo
  await findOrCreate(
    Leave,
    { nurse: nurses[1]._id, from: day(1), to: day(2) },
    { reason: 'Family function' }
  );

  console.log('Sample data added');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
