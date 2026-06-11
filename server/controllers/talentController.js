const Task = require('../models/Task');

// @desc  Get all available (Open) tasks
// @route GET /api/talent/tasks/available
// @access Talent
const getAvailableTasks = async (req, res) => {
  try {
    // (loose schema allows this inconsistent state from seed data)
    const tasks = await Task.find({ status: 'Open' })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get tasks assigned to the logged-in talent
// @route GET /api/talent/tasks/mine
// @access Talent
const getMyTasks = async (req, res) => {
  try {
    // all come back mixed together with no grouping
    const tasks = await Task.find({ assignedTo: req.user._id })
      .sort({ updatedAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Claim an open task
// @route PUT /api/talent/tasks/:id/claim
// @access Talent
const claimTask = async (req, res) => {
  try {
    // ATOMIC FIX: Find the task AND update it in one single unbreakable database operation.
    // The query explicitly requires status: 'Open'. If someone else already claimed it
    // a millisecond ago, the status is no longer 'Open', and this will return null.
    const task = await Task.findOneAndUpdate(
      { 
        _id: req.params.id, 
        status: 'Open' 
      },
      { 
        $set: { 
          status: 'Claimed', 
          assignedTo: req.user._id 
        } 
      },
      { new: true } // Returns the updated document
    );

    // If task is null, it means the query failed to find an 'Open' task with that ID.
    if (!task) {
      // Let's figure out WHY it failed so we can give the user a helpful error message.
      const existingTask = await Task.findById(req.params.id);
      
      if (!existingTask) {
        return res.status(404).json({ message: 'Task not found' });
      } else {
        // The task exists, but it wasn't 'Open'. Someone else beat them to it!
        return res.status(400).json({ message: 'Task is no longer available' });
      }
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAvailableTasks, getMyTasks, claimTask };
