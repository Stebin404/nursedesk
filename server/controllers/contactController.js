const Contact = require('../models/Contact');
const { getContacts } = require('../services/contactService');

const listContacts = async (req, res) => {
  res.json(await getContacts());
};

const createContact = async (req, res) => {
  const { name, role, phone } = req.body || {};
  res.status(201).json(await Contact.create({ name, role, phone }));
};

module.exports = { listContacts, createContact };
