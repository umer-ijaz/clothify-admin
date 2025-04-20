"use client"

import { useAuth } from "../contexts/AuthContext"
import "../styles/Header.css"

function Header() {
  const { currentUser } = useAuth()

  return (
    <header className="app-header">
      <div className="user-info">
        <div className="user-avatar">{currentUser?.email?.charAt(0).toUpperCase() || "A"}</div>
        <div className="user-details">
          <span className="user-name">Admin</span>
          <span className="user-email">{currentUser?.email}</span>
        </div>
      </div>
    </header>
  )
}

export default Header
