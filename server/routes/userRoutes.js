const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { listNurses } = require('../controllers/userController');

router.get('/nurses', protect, listNurses);

module.exports = router;