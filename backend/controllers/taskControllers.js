// controllers/taskControllers.js
import Task from "../models/taskSchema.js";
import User from "../models/userSchema.js";
import fs from "fs";
import path from "path";

const UPLOAD_DIR = process.env.UPLOAD_DIR || "uploads";
const TASK_DIR = path.join(UPLOAD_DIR, "tasks");

const moveFilesToTaskFolder = (taskId, files = []) => {
  const taskFolder = path.join(TASK_DIR, String(taskId));
  if (!fs.existsSync(taskFolder)) fs.mkdirSync(taskFolder, { recursive: true });

  const moved = files.map((file) => {
    const dest = path.join(taskFolder, file.filename);
    fs.renameSync(file.path, dest); // move file
    return {
      fileName: file.originalname,
      filePath: path.relative(process.cwd(), dest).replace(/\\/g, "/"),
      uploadedAt: new Date(),
    };
  });

  return moved;
};

export const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      status,
      priority,
      dueDate,
      assignedTo: assignedToBody,
    } = req.body;
    const createdBy = req.user.id;
    let assignedTo = assignedToBody;
    if (req.user.role !== "admin") {
      assignedTo = createdBy;
    } else {
      // if admin provided assignedTo, verify it exists
      if (assignedTo) {
  // Find user by username instead of _id
  const assignedUser = await User.findOne({ email: assignedTo });

  if (!assignedUser) {
    return res.status(400).json({ message: "Assigned user not found" });
  }
  assignedTo = assignedUser._id; // store _id in task document
}

    }

    // Build task doc first (without attachments). We'll move files afterward and update attachments.
    const task = new Task({
      title,
      description,
      status,
      priority,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      assignedTo,
      createdBy,
      attachments: [],
    });

    await task.validate(); // run schema-level validations early

    await task.save();

    // If files were uploaded, move them into a task folder and update attachments
    if (req.files && req.files.length) {
      if (req.files.length > 3) {
        // Shouldn't happen thanks to multer, but extra safety
        return res.status(400).json({ message: "Cannot upload more than 3 files" });
      }
      const filesMeta = moveFilesToTaskFolder(task._id, req.files);
      task.attachments = filesMeta;
      await task.save();
    }

    const populated = await Task.findById(task._id).populate("assignedTo", "email role").populate("createdBy", "email role");
    res.status(201).json({ message: "Task created", task: populated });
  } catch (err) {
    console.error("createTask error:", err);
    // cleanup multer tmp files if an error occurred
    if (req.files) {
      req.files.forEach((f) => {
        try { fs.unlinkSync(f.path); } catch (e) {}
      });
    }
    res.status(500).json({ message: err.message || "Server error creating task" });
  }
};

// List tasks with filtering, sorting, pagination
// accessible by logged-in users: normal users see only their own tasks; admins see all
export const getTasks = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, priority, sortBy = "createdAt", order = "desc", assignedTo } = req.query;
    const query = {};

    // normal users only see their tasks
    if (req.user.role !== "admin") {
      query.$or = [{ createdBy: req.user.id }, { assignedTo: req.user.id }];
    } else {
      // admin may filter by assignedTo via query param
      if (assignedTo) query.assignedTo = assignedTo;
    }

    if (status) query.status = status;
    if (priority) query.priority = priority;

    const sortOrder = order === "asc" ? 1 : -1;
    const skip = (Number(page) - 1) * Number(limit);

    const tasks = await Task.find(query)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(Number(limit))
      .populate("assignedTo", "email role")
      .populate("createdBy", "email role")
      .exec();

    const total = await Task.countDocuments(query);
    res.json({ page: Number(page), limit: Number(limit), total, tasks });
  } catch (err) {
    console.error("getTasks error:", err);
    res.status(500).json({ message: "Server error fetching tasks" });
  }
};

// Get single task (with populated users)
export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("assignedTo", "email role")
      .populate("createdBy", "email role");
    if (!task) return res.status(404).json({ message: "Task not found" });

    // authorization: normal users can only access their tasks (created or assigned)
    if (req.user.role !== "admin") {
      const isOwner = String(task.createdBy?._id) === String(req.user.id);
      const isAssigned = String(task.assignedTo?._id) === String(req.user.id);
      if (!isOwner && !isAssigned) return res.status(403).json({ message: "Forbidden" });
    }

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: "Server error fetching task" });
  }
};

// Update task (task owner or admin)
export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // permission: only creator (owner) or admin can update
    const isCreator = String(task.createdBy) === String(req.user.id);
    if (!isCreator && req.user.role !== "admin") return res.status(403).json({ message: "Forbidden to update task" });

    // update allowed fields
    const { title, description, status, priority, dueDate, assignedTo: assignedToBody } = req.body;
    if (title) task.title = title;
    if (description) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (dueDate) task.dueDate = new Date(dueDate);

    // assignedTo rules: non-admins cannot assign to others
    if (assignedToBody) {
      if (req.user.role !== "admin" && String(assignedToBody) !== String(req.user.id)) {
        return res.status(403).json({ message: "You can only assign tasks to yourself" });
      }
      // optional: verify user exists
      const assignee = await User.findById(assignedToBody);
      if (!assignee) return res.status(400).json({ message: "Assigned user not found" });
      task.assignedTo = assignedToBody;
    }

    // handle new uploaded files - append but enforce <= 3
    if (req.files && req.files.length) {
      const existingCount = task.attachments ? task.attachments.length : 0;
      if (existingCount + req.files.length > 3) {
        // cleanup tmp files
        req.files.forEach((f) => { try { fs.unlinkSync(f.path); } catch (e) {} });
        return res.status(400).json({ message: "Total attachments cannot exceed 3" });
      }
      const moved = moveFilesToTaskFolder(task._id, req.files);
      task.attachments = [...(task.attachments || []), ...moved];
    }

    await task.save();
    const populated = await Task.findById(task._id).populate("assignedTo", "email role").populate("createdBy", "email role");
    res.json({ message: "Task updated", task: populated });
  } catch (err) {
    console.error("updateTask error:", err);
    if (req.files) {
      req.files.forEach((f) => {
        try { fs.unlinkSync(f.path); } catch (e) {}
      });
    }
    res.status(500).json({ message: "Server error updating task" });
  }
};

// Delete a task (creator or admin)
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const isCreator = String(task.createdBy) === String(req.user.id);
    if (!isCreator && req.user.role !== "admin") return res.status(403).json({ message: "Forbidden to delete task" });

    // delete files on disk (if any)
    if (task.attachments && task.attachments.length) {
      task.attachments.forEach((att) => {
        try {
          const fullPath = path.join(process.cwd(), att.filePath);
          if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
        } catch (e) {}
      });
      // optionally remove task folder
      const taskFolder = path.join(TASK_DIR, String(task._id));
      try {
        if (fs.existsSync(taskFolder)) fs.rmdirSync(taskFolder, { recursive: true });
      } catch (e) {}
    }

    await Task.findByIdAndDelete(task._id);
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error deleting task" });
  }
};

// Download/view an attachment file (serves file)
export const downloadAttachment = async (req, res) => {
  try {
    const { id, filename } = req.params;
    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // authorization: normal users only if they're creator or assigned
    if (req.user.role !== "admin") {
      const isCreator = String(task.createdBy) === String(req.user.id);
      const isAssigned = String(task.assignedTo) === String(req.user.id);
      if (!isCreator && !isAssigned) return res.status(403).json({ message: "Forbidden" });
    }

    const file = task.attachments.find((a) => a.filePath.endsWith(filename) || a.fileName === filename);
    if (!file) return res.status(404).json({ message: "Attachment not found" });

    const fullPath = path.join(process.cwd(), file.filePath);
    if (!fs.existsSync(fullPath)) return res.status(404).json({ message: "File not found on server" });

    res.sendFile(fullPath);
  } catch (err) {
    console.error("downloadAttachment error:", err);
    res.status(500).json({ message: "Server error downloading attachment" });
  }
};
