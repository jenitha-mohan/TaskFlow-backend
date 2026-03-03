const Task = require("../models/tasks");
const User = require("../models/users");


const createTask = async (req, res) => {
  try {
    if (req.userData.role !== "admin") {
      return res.status(403).json({ message: "Only admin can create tasks" });
    }

    const { title, priority, assignedTo } = req.body;

    if (assignedTo) {
      const user = await User.findById(assignedTo);
      if (!user || user.role !== "user") {
        return res
          .status(400)
          .json({ message: "Assigned user not found or invalid" });
      }
    }
      if (assignedTo) {
      const userTaskCount = await Task.countDocuments({
        assignedTo,
      });

      if (userTaskCount >= 10) {
        return res.status(400).json({
          message: "This user already has 10 tasks assigned.",
        });
      }
    }

    const task = await Task.create({
      title,
      priority,
      assignedTo: assignedTo || null,
      createdBy: req.userData.id,
    });

    res.status(201).json({
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getAllTasks = async (req, res) => {
  try {
    if (req.userData.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const tasks = await Task.find()
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json({ count: tasks.length, tasks });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      assignedTo: req.userData.id,
    }).sort({ createdAt: -1 });

    res.json({ count: tasks.length, tasks });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (req.userData.role === "admin") {
      return res.json(task);
    }

    if (
      task.assignedTo &&
      task.assignedTo._id.toString() === req.userData.id
    ) {
      return res.json(task);
    }

    res.status(403).json({ message: "Access denied" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

  
    if (req.userData.role === "admin") {
      const { title, priority, status, assignedTo, comment } = req.body;

      // if (assignedTo !== undefined) {
      //   const user = await User.findById(assignedTo);
      //   if (!user || user.role !== "user") {
      //     return res
      //       .status(400)
      //       .json({ message: "Assigned user not found or invalid" });
      //   }
      //   task.assignedTo = assignedTo;
      // }

    if (assignedTo !== undefined) {
  const user = await User.findById(assignedTo);
  if (!user || user.role !== "user") {
    return res
      .status(400)
      .json({ message: "Assigned user not found or invalid" });
  }

  if (
    assignedTo &&
    assignedTo !== task.assignedTo?.toString()
  ) {
    const userTaskCount = await Task.countDocuments({
      assignedTo,
    });

    if (userTaskCount >= 10) {
      return res.status(400).json({
        message: "This user already has 10 tasks assigned.",
      });
    }
  }

  task.assignedTo = assignedTo || null;
}

      if (title !== undefined) task.title = title;
      if (priority !== undefined) task.priority = priority;
      if (status !== undefined) task.status = status;
      if (comment !== undefined) task.comment = comment;
    }

    if (req.userData.role === "user") {
      if (
        !task.assignedTo ||
        task.assignedTo.toString() !== req.userData.id
      ) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { status, comment } = req.body;

      if (status !== undefined) task.status = status;
      if (comment !== undefined) task.comment = comment;
    }

    await task.save();

    res.json({
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    if (req.userData.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Only admin can delete tasks" });
    }

    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createTask,
  getAllTasks,
  getMyTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
