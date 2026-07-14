import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import { ShaderAnimation } from '../components/ui/shader-animation'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'

export default function UserLogin() {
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
      const { data } = await axios.post('/api/auth/user/login', {
        email,
        password,
      })
      localStorage.setItem('token', data.token)
      localStorage.setItem('userType', 'user')
      navigate('/home')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page page-enter">
      <ShaderAnimation />
      <div className="auth-shell">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-kicker"><span className="auth-kicker-dot" /> Student Access</div>
            <h1 className="auth-title"><span>PROVEN</span></h1>
            <p className="auth-subtitle">Secure login for your verification workspace.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <label className="auth-label">Email</label>
              <div className="auth-control">
                <Mail className="auth-icon" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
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
              {loading ? 'Logging In...' : 'Login'}
            </button>
          </form>

          <div className="auth-divider"><span>OR</span></div>

          <div className="auth-links">
            <p>
              Don't have an account? <Link to="/signup/user">Sign Up</Link>
            </p>
            <p>
              Admin portal? <Link to="/login/admin">Admin Login</Link>
            </p>
          </div>

          <p className="auth-note">AI-powered skill verification</p>
        </div>
      </div>
    </div>
  )
}
