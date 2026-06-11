const Task = require('../models/Task');

// @desc  Get all tasks
// @route GET /api/tasks
// @access Private/Admin
const getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.find({})
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get single task by ID (IDOR VULNERABILITY PATCHED)
// @route GET /api/tasks/:id
// @access Private (Admin OR authorized Talent)
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // --- IDOR VULNERABILITY FIX ---
    // If the user is a Talent, verify they have permission to view this specific task
    if (req.user.role === 'Talent') {
      const isOpen = task.status === 'Open';
      
      // Check if the task is assigned to the current talent making the request
      const isAssignedToMe = 
        task.assignedTo && 
        task.assignedTo._id.toString() === req.user._id.toString();

      // If the task is neither Open nor assigned to them, deny access
      if (!isOpen && !isAssignedToMe) {
        return res.status(403).json({
          message: 'Access denied'
        });
      }
    }
    // Admins bypass the above check and can see any task

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Create a new task
// @route POST /api/tasks
// @access Private/Admin
const createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, dueDate, status } = req.body;

    const task = await Task.create({
      title,
      description,
      assignedTo: assignedTo || null,
      dueDate,
      status: status || 'Open',
      createdBy: req.user._id,
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Update a task
// @route PUT /api/tasks/:id
// @access Private/Admin
const updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Delete a task
// @route DELETE /api/tasks/:id
// @access Private/Admin
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ message: 'Task removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};