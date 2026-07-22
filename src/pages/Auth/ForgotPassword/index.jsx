import { Button, Input, Typography, Progress } from 'antd'
import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '@/config/api'
import { MailOutlined, ArrowLeftOutlined, CheckCircleOutlined, LockOutlined, SafetyCertificateOutlined, KeyOutlined } from '@ant-design/icons'

const { Title, Paragraph } = Typography

const ForgotPassword = () => {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [timer, setTimer] = useState(300)
  const [error, setError] = useState('')
  const otpRefs = useRef([])

  useEffect(() => {
    if (step !== 2 || timer <= 0) return
    const interval = setInterval(() => setTimer(t => t - 1), 1000)
    return () => clearInterval(interval)
  }, [step, timer])

  useEffect(() => {
    if (step === 2 && otpRefs.current[0]) {
      otpRefs.current[0].focus()
    }
  }, [step])

  const formatTime = (sec) => `${Math.floor(sec / 60).toString().padStart(2, '0')}:${(sec % 60).toString().padStart(2, '0')}`

  const [devOtp, setDevOtp] = useState('')

  const handleSendOTP = async () => {
    if (!email) { setError('Please enter your email'); return }
    setError('')
    setIsProcessing(true)
    try {
      const data = await api.post('/auth/send-otp', { email })
      setStep(2)
      setTimer(300)
      if (data.devOtp) setDevOtp(data.devOtp)
      window.toastify('OTP sent to your email', 'success')
    } catch (err) {
      setError(err.error || 'Failed to send OTP')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)
    setError('')
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted) {
      const newOtp = pasted.split('').concat(Array(6).fill('')).slice(0, 6)
      setOtp(newOtp)
      const nextEmpty = newOtp.findIndex(v => !v)
      otpRefs.current[nextEmpty === -1 ? 5 : nextEmpty]?.focus()
    }
  }

  const handleVerifyOTP = async () => {
    const otpStr = otp.join('')
    if (otpStr.length !== 6) { setError('Please enter complete 6-digit OTP'); return }
    setError('')
    setIsProcessing(true)
    try {
      const data = await api.post('/auth/verify-otp', { email, otp: otpStr })
      setResetToken(data.resetToken)
      setStep(3)
      window.toastify('OTP verified successfully', 'success')
    } catch (err) {
      setError(err.error || 'Invalid OTP')
      setOtp(['', '', '', '', '', ''])
      otpRefs.current[0]?.focus()
    } finally {
      setIsProcessing(false)
    }
  }

  const handleResetPassword = async () => {
    if (!newPassword) { setError('Please enter new password'); return }
    if (newPassword.length < 6) { setError('Password must be at least 6 characters'); return }
    if (newPassword !== confirmPassword) { setError('Passwords do not match'); return }
    setError('')
    setIsProcessing(true)
    try {
      await api.post('/auth/reset-password', { resetToken, newPassword })
      setStep(4)
      window.toastify('Password reset successful', 'success')
    } catch (err) {
      setError(err.error || 'Failed to reset password')
    } finally {
      setIsProcessing(false)
    }
  }

  const stepConfig = [
    { icon: <MailOutlined />, title: 'Reset Password', sub: "Enter your email and we'll send you a verification code" },
    { icon: <SafetyCertificateOutlined />, title: 'Enter OTP', sub: `We sent a 6-digit code to ${email}` },
    { icon: <KeyOutlined />, title: 'New Password', sub: 'Create a strong new password' },
    { icon: <CheckCircleOutlined />, title: 'All Done!', sub: 'Your password has been reset successfully' },
  ]

  const current = stepConfig[step - 1]

  return (
    <main className='auth'>
      <div className="auth-split">
        <div className="auth-brand">
          <div className="brand-logo">BM</div>
          <div className="brand-title">Barkat Mart</div>
          <div className="brand-subtitle">Don't worry, we'll help you recover your account</div>
          <div className="brand-features">
            <div className="feature-item">
              <div className="feature-icon">🔒</div>
              <span>Secure password recovery</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">⚡</div>
              <span>Quick & easy process</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">🛡️</div>
              <span>Your data is always safe</span>
            </div>
          </div>
        </div>

        <div className="auth-form-side">
          <div className="auth-form-card" style={{ maxWidth: 440 }}>
            <div className="auth-header">
              <div className="auth-logo-mobile">BM</div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 24 }}>
                {[1, 2, 3].map(s => (
                  <div key={s} style={{
                    width: step >= s ? 32 : 8,
                    height: 8,
                    borderRadius: 4,
                    background: step >= s ? '#2a9d8f' : '#e0e0e0',
                    transition: 'all 0.4s ease',
                  }} />
                ))}
              </div>
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 14,
                  background: step === 4 ? 'linear-gradient(135deg, #2a9d8f, #27ae60)' : 'linear-gradient(135deg, #1d3557, #2a9d8f)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto', fontSize: 24, color: '#fff',
                  boxShadow: '0 4px 16px rgba(42,157,143,0.3)',
                }}>
                  {current.icon}
                </div>
              </div>
              <Title level={1} style={{ marginTop: 16 }}>{current.title}</Title>
              <Paragraph>{current.sub}</Paragraph>
            </div>

            {error && (
              <div style={{
                background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 8,
                padding: '10px 14px', marginBottom: 16, color: '#cf1322', fontSize: 14,
              }}>
                {error}
              </div>
            )}

            {step === 1 && (
              <div className="auth-form">
                <div style={{ marginBottom: 20 }}>
                  <Input
                    type="email"
                    size='large'
                    placeholder='Enter your email address'
                    value={email}
                    prefix={<MailOutlined />}
                    onChange={e => { setEmail(e.target.value); setError('') }}
                    onPressEnter={handleSendOTP}
                    style={{ borderRadius: 10, height: 48 }}
                  />
                </div>
                <Button type='primary' block loading={isProcessing} onClick={handleSendOTP} className="auth-submit-btn">
                  Send Verification Code
                </Button>
              </div>
            )}

            {step === 2 && (
              <div className="auth-form">
                {devOtp && (
                  <div style={{
                    background: 'linear-gradient(135deg, #fff3cd, #ffeeba)', border: '2px solid #ffc107',
                    borderRadius: 10, padding: '14px 18px', marginBottom: 20, textAlign: 'center',
                  }}>
                    <div style={{ fontSize: 12, color: '#856404', fontWeight: 600, marginBottom: 6 }}>DEV MODE - OTP</div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: '#856404', letterSpacing: 8, fontFamily: 'monospace' }}>{devOtp}</div>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 24 }}>
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={el => otpRefs.current[i] = el}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOtpChange(i, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(i, e)}
                      onPaste={i === 0 ? handlePaste : undefined}
                      style={{
                        width: 48, height: 56, textAlign: 'center', fontSize: 22, fontWeight: 700,
                        border: `2px solid ${digit ? '#2a9d8f' : '#e0e0e0'}`,
                        borderRadius: 10, outline: 'none', color: '#1d3557',
                        background: digit ? '#f0f7f6' : '#fff',
                        transition: 'all 0.2s',
                      }}
                      onFocus={e => e.target.style.borderColor = '#2a9d8f'}
                      onBlur={e => e.target.style.borderColor = digit ? '#2a9d8f' : '#e0e0e0'}
                    />
                  ))}
                </div>

                {timer > 0 ? (
                  <div style={{ textAlign: 'center', marginBottom: 20, color: '#888', fontSize: 14 }}>
                    Resend OTP in <span style={{ color: '#2a9d8f', fontWeight: 600 }}>{formatTime(timer)}</span>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', marginBottom: 20 }}>
                    <Button type="link" onClick={handleSendOTP} style={{ color: '#2a9d8f', fontWeight: 600, padding: 0 }}>
                      Resend OTP
                    </Button>
                  </div>
                )}

                <Button type='primary' block loading={isProcessing} onClick={handleVerifyOTP} className="auth-submit-btn">
                  Verify OTP
                </Button>
              </div>
            )}

            {step === 3 && (
              <div className="auth-form">
                <div style={{ marginBottom: 16 }}>
                  <Input.Password
                    size='large'
                    placeholder='Enter new password'
                    value={newPassword}
                    prefix={<LockOutlined />}
                    onChange={e => { setNewPassword(e.target.value); setError('') }}
                    style={{ borderRadius: 10, height: 48 }}
                  />
                </div>
                <div style={{ marginBottom: 20 }}>
                  <Input.Password
                    size='large'
                    placeholder='Confirm new password'
                    value={confirmPassword}
                    prefix={<LockOutlined />}
                    onChange={e => { setConfirmPassword(e.target.value); setError('') }}
                    onPressEnter={handleResetPassword}
                    style={{ borderRadius: 10, height: 48 }}
                  />
                </div>
                {newPassword && (
                  <Progress
                    percent={newPassword.length < 6 ? 20 : newPassword.length < 10 ? 60 : 100}
                    strokeColor={newPassword.length < 6 ? '#ff4d4f' : newPassword.length < 10 ? '#faad14' : '#2a9d8f'}
                    showInfo={false}
                    size="small"
                    style={{ marginBottom: 20 }}
                  />
                )}
                <Button type='primary' block loading={isProcessing} onClick={handleResetPassword} className="auth-submit-btn">
                  Reset Password
                </Button>
              </div>
            )}

            {step === 4 && (
              <div style={{ textAlign: 'center' }}>
                <Button type='primary' block onClick={() => navigate('/auth/login')} className="auth-submit-btn">
                  Go to Login
                </Button>
              </div>
            )}

            <div className="auth-links">
              <Link to="/auth/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <ArrowLeftOutlined /> Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default ForgotPassword
