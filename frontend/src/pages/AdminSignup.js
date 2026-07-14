import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import { ShaderAnimation } from '../components/ui/shader-animation'
import { User, Mail, Lock, Eye, EyeOff, Key, Shield } from 'lucide-react'

export default function AdminSignup() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    adminCode: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validation
    if (!agreeTerms) {
      setError('Please agree to the terms and conditions')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    if (!formData.adminCode || formData.adminCode.trim() === '') {
      setError('Admin code is required')
      return
    }

    setLoading(true)

    try {
      const { data } = await axios.post('/api/auth/admin/signup', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        adminCode: formData.adminCode,
      })
      localStorage.setItem('token', data.token)
      localStorage.setItem('userType', 'admin')
      navigate('/home')
    } catch (err) {
      setError(err.response?.data?.message || 'Admin signup failed. Please try again.')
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
            <div className="auth-kicker"><Shield size={14} /> Admin Registration</div>
            <h1 className="auth-title"><span>PROVEN</span></h1>
            <p className="auth-subtitle">Create a verified admin account to manage assessments.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <label className="auth-label">Full Name</label>
              <div className="auth-control">
                <User className="auth-icon" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Admin Name"
                  className="auth-input"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Admin Email</label>
              <div className="auth-control">
                <Mail className="auth-icon" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="admin@email.com"
                  className="auth-input"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Admin Code</label>
              <div className="auth-control">
                <Key className="auth-icon" />
                <input
                  type="password"
                  name="adminCode"
                  value={formData.adminCode}
                  onChange={handleChange}
                  placeholder="••••••••••••"
                  className="auth-input"
                  required
                />
              </div>
              <p className="auth-muted">Required for admin verification</p>
            </div>

            <div className="auth-field">
              <label className="auth-label">Password</label>
              <div className="auth-control">
                <Lock className="auth-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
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

            <div className="auth-field">
              <label className="auth-label">Confirm Password</label>
              <div className="auth-control">
                <Lock className="auth-icon" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="auth-input"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="auth-icon-button"
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="auth-check">
              <input
                type="checkbox"
                id="terms"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
              />
              <label htmlFor="terms">I agree to the Terms of Service and Privacy Policy</label>
            </div>

            {error && <div className="auth-alert">{error}</div>}

            <button type="submit" disabled={loading} className="auth-button">
              {loading ? 'Creating Admin...' : 'Register Admin'}
            </button>
          </form>

          <div className="auth-divider"><span>SECURED</span></div>

          <div className="auth-links">
            <p>
              Already have an admin account? <Link to="/login/admin">Admin Login</Link>
            </p>
            <p>
              Student account? <Link to="/signup/user">User Signup</Link>
            </p>
          </div>

          <p className="auth-note">Restricted to authorized administrators</p>
        </div>
      </div>
    </div>
  )
}
