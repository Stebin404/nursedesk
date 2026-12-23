const router = require('express').Router();
const { protect, headOnly } = require('../middleware/auth');
const { listRooms, createRoom, updateRoom } = require('../controllers/roomController');

router.use(protect);
router.get('/', listRooms);
router.post('/', headOnly, createRoom);
router.patch('/:id', updateRoom);

module.exports = router;