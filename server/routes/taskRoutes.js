const router = require('express').Router();
const { protect, headOnly } = require('../middleware/auth');
const { listTasks, createTask, updateTaskStatus } = require('../controllers/taskController');

router.use(protect);
router.get('/', listTasks);
router.post('/', headOnly, createTask);
router.patch('/:id', updateTaskStatus);

module.exports = router;