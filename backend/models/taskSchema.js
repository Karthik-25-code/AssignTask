// models/taskSchema.js
import mongoose from "mongoose";

const fileSchema = new mongoose.Schema({
  fileName: { type: String, required: true },
  filePath: { type: String, required: true }, // relative path or full URL
  uploadedAt: { type: Date, default: Date.now },
});

// validator to ensure max 3 attachments
function arrayLimit(val) {
  return !val || val.length <= 3;
}

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["To Do", "In Progress", "Done"],
      default: "To Do",
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    dueDate: { type: Date },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    attachments: { type: [fileSchema], validate: [arrayLimit, "{PATH} exceeds the limit of 3"] },
  },
  { timestamps: true }
);

export default mongoose.model("Task", taskSchema);
