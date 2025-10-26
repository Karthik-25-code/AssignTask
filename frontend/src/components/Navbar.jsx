"use client"

import { Link } from "react-router-dom"
import { useContext } from "react"
import { AuthContext } from "../context/AuthContext"

export default function Navbar() {
  const { user, logout } = useContext(AuthContext)

  return (
    <nav className="bg-slate-900 border-b border-slate-800 text-white px-6 py-4 flex justify-between items-center shadow-lg">
      <Link
        to="/"
        className="font-bold text-2xl bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent hover:opacity-80 transition"
      >
        TaskManager
      </Link>
      <div className="flex items-center gap-6">
        {user ? (
          <>
            <Link to="/tasks" className="text-slate-300 hover:text-white transition font-medium">
              Tasks
            </Link>
            {user?.role === "admin" && (
              <Link to="/users" className="text-slate-300 hover:text-white transition font-medium">
                Users
              </Link>
            )}
            <button
              onClick={logout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition shadow-md"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-slate-300 hover:text-white transition font-medium">
              Login
            </Link>
            <Link
              to="/register"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition shadow-md"
            >
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
