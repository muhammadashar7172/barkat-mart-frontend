import { Button, Form, Input, Typography } from 'antd'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '@/config/api'
import { UserOutlined, MailOutlined, LockOutlined, ShoppingCartOutlined } from '@ant-design/icons'

const { Title, Paragraph } = Typography
const { Item } = Form

const initialState = { fullName: '', email: '', password: '', confirmPassword: '' }

const Register = () => {
  const [state, setState] = useState(initialState)
  const [isProcessing, setIsProcessing] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setState({ ...state, [e.target.name]: e.target.value })
  }

  const handleRegister = async () => {
    let { fullName, email, password, confirmPassword } = state
    fullName = fullName.trim()
    if (fullName.length < 3) { window.toastify('Full name must be at least 3 characters', 'error'); return }
    if (!window.isEmailVaild(email)) { window.toastify('Please enter a valid email', 'error'); return }
    if (password.length < 6) { window.toastify('Password must be at least 6 characters', 'error'); return }
    if (password !== confirmPassword) { window.toastify('Passwords do not match', 'error'); return }

    setIsProcessing(true)
    try {
      const data = await api.post('/auth/register', { name: fullName, email, password })
      localStorage.setItem('token', data.token)
      window.toastify('Registration successful', 'success')
      navigate('/')
      window.location.reload()
    } catch (err) {
      window.toastify(err.error || 'Registration failed. Please try again.', 'error')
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
          <div className="brand-subtitle">Join thousands of happy customers who trust us for quality products</div>
          <div className="brand-features">
            <div className="feature-item">
              <div className="feature-icon">✅</div>
              <span>Create your free account</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">🎯</div>
              <span>Exclusive deals & discounts</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">📦</div>
              <span>Track your orders easily</span>
            </div>
          </div>
        </div>

        <div className="auth-form-side">
          <div className="auth-form-card">
            <div className="auth-header">
              <div className="auth-logo-mobile">BM</div>
              <Title level={1}>Create Account</Title>
              <Paragraph>Sign up to start shopping with us</Paragraph>
            </div>

            <Form layout='vertical' className="auth-form">
              <Item label="Full Name" required>
                <Input
                  size='large'
                  placeholder='Enter your full name'
                  name='fullName'
                  prefix={<UserOutlined />}
                  onChange={handleChange}
                />
              </Item>
              <Item label="Email" required>
                <Input
                  type="email"
                  size='large'
                  placeholder='Enter your email'
                  name='email'
                  prefix={<MailOutlined />}
                  onChange={handleChange}
                />
              </Item>
              <Item label="Password" required>
                <Input.Password
                  size='large'
                  placeholder='Create a password'
                  name='password'
                  prefix={<LockOutlined />}
                  onChange={handleChange}
                />
              </Item>
              <Item label="Confirm Password" required>
                <Input.Password
                  size='large'
                  placeholder='Confirm your password'
                  name='confirmPassword'
                  prefix={<LockOutlined />}
                  onChange={handleChange}
                />
              </Item>
              <Button
                type='primary'
                htmlType='submit'
                block
                loading={isProcessing}
                onClick={handleRegister}
                className="auth-submit-btn"
              >
                Create Account
              </Button>
            </Form>

            <div className="auth-links">
              Already have an account? <Link to="/auth/login">Sign In</Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Register
