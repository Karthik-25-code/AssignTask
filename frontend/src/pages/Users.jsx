"use client"

import { useEffect, useState, useContext } from "react"
import { AuthContext } from "../context/AuthContext"
import { fetchUsers, updateUser, deleteUser } from "../api/authApi"

export default function Users() {
  const { token, user } = useContext(AuthContext)
  const [users, setUsers] = useState([])
  const [editing, setEditing] = useState(null)
  const [email, setEmail] = useState("")
  const [role, setRole] = useState("user")
  const [loading, setLoading] = useState(true)

  const loadUsers = async () => {
    setLoading(true)
    try {
      const res = await fetchUsers(token)
      setUsers(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (u) => {
    setEditing(u._id)
    setEmail(u.email)
    setRole(u.role)
  }

  const handleUpdate = async () => {
    await updateUser(editing, { email, role }, token)
    setEditing(null)
    loadUsers()
  }

  const handleDelete = async (id) => {
    if (!confirm("Delete this user?")) return
    if (id === user.user.id) return alert("Cannot delete yourself")
    await deleteUser(id, token)
    loadUsers()
  }

  useEffect(() => {
    loadUsers()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-400 text-lg">Loading users...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8">User Management</h1>

        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-800 border-b border-slate-700">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Role</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-800 transition">
                    <td className="px-6 py-4">
                      {editing === u._id ? (
                        <input
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500 transition"
                        />
                      ) : (
                        <span className="text-white font-medium">{u.email}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {editing === u._id ? (
                        <select
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                          className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500 transition"
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      ) : (
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            u.role === "admin" ? "bg-purple-900 text-purple-200" : "bg-blue-900 text-blue-200"
                          }`}
                        >
                          {u.role}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {editing === u._id ? (
                          <button
                            onClick={handleUpdate}
                            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm font-medium transition"
                          >
                            Save
                          </button>
                        ) : (
                          <button
                            onClick={() => handleEdit(u)}
                            className="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-1 rounded-lg text-sm font-medium transition"
                          >
                            Edit
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(u._id)}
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

          {users.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-400">No users found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
