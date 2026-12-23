const router = require('express').Router();
const { protect, headOnly } = require('../middleware/auth');
const { listLeaves, requestLeave, decideLeave } = require('../controllers/leaveController');

router.use(protect);
router.get('/', listLeaves);
router.post('/', requestLeave);
router.patch('/:id', headOnly, decideLeave);

module.exports = router;