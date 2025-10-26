"use client"

import { useState, useEffect } from "react"
import { createTask, updateTask } from "../api/taskApi"

export default function TaskForm({ token, task, onSaved }) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [status, setStatus] = useState("To Do")
  const [priority, setPriority] = useState("Medium")
  const [assignedTo, setAssignedTo] = useState("")
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description)
      setStatus(task.status)
      setPriority(task.priority)
      setAssignedTo(task.assignedTo?._id || "")
    }
  }, [task])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData()
    formData.append("title", title)
    formData.append("description", description)
    formData.append("status", status)
    formData.append("priority", priority)
    if (assignedTo) formData.append("assignedTo", assignedTo)
    for (let i = 0; i < files.length && i < 3; i++) {
      formData.append("attachments", files[i])
    }

    try {
      if (task) {
        await updateTask(task._id, formData, token)
      } else {
        await createTask(formData, token)
      }
      setTitle("")
      setDescription("")
      setStatus("To Do")
      setPriority("Medium")
      setFiles([])
      onSaved()
    } catch (err) {
      console.error(err)
      alert(err.response?.data?.message || "Failed to save task")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6 shadow-lg space-y-4"
      onSubmit={handleSubmit}
    >
      <h2 className="text-xl font-bold text-white">{task ? "Edit Task" : "Create New Task"}</h2>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">Title</label>
        <input
          type="text"
          placeholder="Task title"
          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
        <textarea
          placeholder="Task description"
          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition resize-none h-24"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
          >
            <option>To Do</option>
            <option>In Progress</option>
            <option>Done</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Priority</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Assigned User ID</label>
          <input
            type="text"
            placeholder="User ID"
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">Attachments (PDF only, max 3)</label>
        <input
          type="file"
          multiple
          accept="application/pdf"
          onChange={(e) => setFiles(e.target.files)}
          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-300 file:bg-blue-600 file:text-white file:border-0 file:rounded file:px-3 file:py-1 file:cursor-pointer hover:file:bg-blue-700 transition"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 text-white font-semibold py-2 rounded-lg transition"
      >
        {loading ? "Saving..." : task ? "Update Task" : "Create Task"}
      </button>
    </form>
  )
}
