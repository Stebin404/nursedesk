const Contact = require('../models/Contact');
const User = require('../models/User');

// Added contacts plus registered nurses who gave a phone number
const getContacts = async () => {
  const [contacts, nurses] = await Promise.all([
    Contact.find().lean(),
    User.find({ role: 'nurse', phone: { $nin: [null, ''] } }).select('name phone role').lean(),
  ]);
  return [...contacts, ...nurses].sort((a, b) => a.name.localeCompare(b.name));
};

module.exports = { getContacts };
