"use client"

import { useContext } from "react"
import { AuthContext } from "../context/AuthContext"

export default function Dashboard() {
  const { user } = useContext(AuthContext)

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950">
        <div className="text-slate-400 text-lg">Loading user info...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8">Dashboard</h1>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 shadow-lg">
          <div className="space-y-6">
            <div>
              <p className="text-slate-400 text-sm uppercase tracking-wide mb-2">Welcome</p>
              <p className="text-2xl font-semibold text-white">{user?.email}</p>
            </div>

            <div className="border-t border-slate-800 pt-6">
              <p className="text-slate-400 text-sm uppercase tracking-wide mb-2">Role</p>
              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    user?.role === "admin" ? "bg-purple-900 text-purple-200" : "bg-blue-900 text-blue-200"
                  }`}
                >
                  {user?.role}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
