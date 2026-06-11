const express = require('express');
const router = express.Router();
const {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Admin routes
router.get('/', protect, adminOnly, getAllTasks);
router.post('/', protect, adminOnly, createTask);
router.put('/:id', protect, adminOnly, updateTask);
router.delete('/:id', protect, adminOnly, deleteTask);

// Mixed Access Route: IDOR fix applied inside the controller
// Removed adminOnly so Talents can access it, but controller verifies ownership
router.get('/:id', protect, getTaskById); 

module.exports = router;