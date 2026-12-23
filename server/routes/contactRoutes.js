const router = require('express').Router();
const { protect, headOnly } = require('../middleware/auth');
const { listContacts, createContact } = require('../controllers/contactController');

router.use(protect);
router.get('/', listContacts);
router.post('/', headOnly, createContact);

module.exports = router;
