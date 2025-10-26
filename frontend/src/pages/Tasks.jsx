"use client"

import { useContext, useEffect, useState } from "react"
import { AuthContext } from "../context/AuthContext"
import { fetchTasks, deleteTask } from "../api/taskApi"
import TaskForm from "./TaskForm"

export default function Tasks() {
  const { token } = useContext(AuthContext)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingTask, setEditingTask] = useState(null)

  const loadTasks = async () => {
    setLoading(true)
    try {
      const res = await fetchTasks(token)
      setTasks(res.data.tasks)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm("Delete this task?")) return
    await deleteTask(id, token)
    loadTasks()
  }

  const handleDownload = (filePath) => {
    window.open(`http://localhost:5000/${filePath}`, "_blank")
  }

  useEffect(() => {
    loadTasks()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-400 text-lg">Loading tasks...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8">Tasks</h1>

        <TaskForm
          token={token}
          task={editingTask}
          onSaved={() => {
            setEditingTask(null)
            loadTasks()
          }}
        />

        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-800 border-b border-slate-700">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Title</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Priority</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Assigned To</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Attachments</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {tasks.map((task) => (
                  <tr key={task._id} className="hover:bg-slate-800 transition">
                    <td className="px-6 py-4 text-white font-medium">{task.title}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          task.status === "Done"
                            ? "bg-green-900 text-green-200"
                            : task.status === "In Progress"
                              ? "bg-yellow-900 text-yellow-200"
                              : "bg-slate-700 text-slate-200"
                        }`}
                      >
                        {task.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          task.priority === "High"
                            ? "bg-red-900 text-red-200"
                            : task.priority === "Medium"
                              ? "bg-orange-900 text-orange-200"
                              : "bg-blue-900 text-blue-200"
                        }`}
                      >
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-300">{task.assignedTo?.email || "Unassigned"}</td>
                    <td className="px-6 py-4">
                      {task.attachments?.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {task.attachments.map((a) => (
                            <button
                              key={a.filePath}
                              onClick={() => handleDownload(a.filePath)}
                              className="text-blue-400 hover:text-blue-300 underline text-sm transition"
                            >
                              {a.fileName}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-500 text-sm">None</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setEditingTask(task)}
                          className="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-1 rounded-lg text-sm font-medium transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(task._id)}
                          className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg text-sm font-medium transition"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {tasks.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-400">No tasks yet. Create one to get started!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
