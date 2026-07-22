import { Button, Form, Input, Typography } from 'antd'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '@/config/api'
import { MailOutlined, LockOutlined, ShoppingCartOutlined, SafetyCertificateOutlined, ClockCircleOutlined } from '@ant-design/icons'

const { Title, Paragraph } = Typography
const { Item } = Form

const initialState = { email: 'muhammadashar7172@gmail.com', password: '111111' }

const Login = () => {
  const [state, setState] = useState(initialState)
  const [isProcessing, setIsProcessing] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setState({ ...state, [e.target.name]: e.target.value })
  }

  const handleLogin = async () => {
    const { email, password } = state
    if (!email) { window.toastify('Please enter your email', 'error'); return }
    if (!password) { window.toastify('Please enter your password', 'error'); return }

    setIsProcessing(true)
    try {
      const data = await api.post('/auth/login', { email, password })
      localStorage.setItem('token', data.token)
      window.toastify('Login successful', 'success')
      navigate('/')
      window.location.reload()
    } catch (err) {
      window.toastify(err.error || 'Login failed. Please try again.', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <main className='auth'>
      <div className="auth-split">
        <div className="auth-brand">
          <div className="brand-logo">BM</div>
          <div className="brand-title">Barkat Mart</div>
          <div className="brand-subtitle">Your trusted online store for quality groceries and everyday essentials</div>
          <div className="brand-features">
            <div className="feature-item">
              <div className="feature-icon">🛒</div>
              <span>Fresh Groceries Delivered</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">💰</div>
              <span>Best Prices Guaranteed</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">🚚</div>
              <span>Fast & Reliable Delivery</span>
            </div>
          </div>
        </div>

        <div className="auth-form-side">
          <div className="auth-form-card">
            <div className="auth-header">
              <div className="auth-logo-mobile">BM</div>
              <Title level={1}>Welcome Back</Title>
              <Paragraph>Sign in to your account to continue</Paragraph>
            </div>

            <Form layout='vertical' className="auth-form">
              <Item label="Email" required>
                <Input
                  type="email"
                  size='large'
                  placeholder='Enter your email'
                  name='email'
                  prefix={<MailOutlined />}
                  defaultValue='muhammadashar7172@gmail.com'
                  onChange={handleChange}
                />
              </Item>
              <Item label="Password" required>
                <Input.Password
                  size='large'
                  placeholder='Enter your password'
                  name='password'
                  prefix={<LockOutlined />}
                  defaultValue='111111'
                  onChange={handleChange}
                />
              </Item>
              <div style={{ textAlign: 'right', marginBottom: 20 }}>
                <Link to="/auth/forgot-password" style={{ color: '#2a9d8f', fontSize: 14 }}>Forgot Password?</Link>
              </div>
              <Button
                type='primary'
                htmlType='submit'
                block
                loading={isProcessing}
                onClick={handleLogin}
                className="auth-submit-btn"
              >
                Sign In
              </Button>
            </Form>

            <div className="auth-links">
              Don't have an account? <Link to="/auth/register">Create Account</Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Login
