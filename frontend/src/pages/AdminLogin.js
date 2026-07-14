import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import { ShaderAnimation } from '../components/ui/shader-animation'
import { Mail, Lock, Eye, EyeOff, Shield } from 'lucide-react'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data } = await axios.post('/api/auth/admin/login', {
        email,
        password,
      })
      localStorage.setItem('token', data.token)
      localStorage.setItem('userType', 'admin')
      navigate('/home')
    } catch (err) {
      setError(err.response?.data?.message || 'Admin login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page auth-admin page-enter">
      <ShaderAnimation />
      <div className="auth-shell">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-kicker"><Shield size={14} /> Admin Access</div>
            <h1 className="auth-title"><span>PROVEN</span></h1>
            <p className="auth-subtitle">Restricted access for trusted administrators.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <label className="auth-label">Admin Email</label>
              <div className="auth-control">
                <Mail className="auth-icon" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@email.com"
                  className="auth-input"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Password</label>
              <div className="auth-control">
                <Lock className="auth-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="auth-input"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="auth-icon-button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && <div className="auth-alert">{error}</div>}

            <button type="submit" disabled={loading} className="auth-button">
              {loading ? 'Verifying...' : 'Admin Login'}
            </button>
          </form>

          <div className="auth-divider"><span>SECURED</span></div>

          <div className="auth-links">
            <p>
              Student login? <Link to="/login/user">User Login</Link>
            </p>
          </div>

          <p className="auth-note">Restricted to authorized administrators</p>
        </div>
      </div>
    </div>
  )
}
