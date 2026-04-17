import { useState } from 'react';
import { authAPI } from '../services/api';
import './Auth.css';

const Register = ({ onNavigate, role = 'factory-manager' }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: role, // Use the role passed from App.jsx
    password: '',
    confirmPassword: '',
    companyName: '',
    address: '',
    city: '',
    country: '',
    cnic: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otp, setOtp] = useState('');
  const [sendingOTP, setSendingOTP] = useState(false);

  const getRoleName = () => {
    switch (formData.role) {
      case 'factory-manager': return 'Factory Manager';
      case 'installer': return 'Installer';
      case 'shopkeeper': return 'Shopkeeper';
      case 'end-consumer': return 'End Consumer';
      default: return 'User';
    }
  };

  const handleSendOTP = async () => {
    setError('');

    // Validate email
    const emailRegex = /^[a-zA-Z0-9][a-zA-Z0-9._%+-]*@gmail\.com$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid Gmail address');
      return;
    }

    setSendingOTP(true);
    try {
      await authAPI.sendOTP(formData.email);
      setOtpSent(true);
      alert('OTP sent to your email! Please check your inbox.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setSendingOTP(false);
    }
  };

  const handleVerifyOTP = async () => {
    setError('');

    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      await authAPI.verifyOTP(formData.email, otp);
      setOtpVerified(true);
      alert('Email verified successfully! You can now complete registration.');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Check if email is verified
    if (!otpVerified) {
      setError('Please verify your email with OTP first');
      return;
    }

    // Validate password match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match!');
      return;
    }

    // Validate phone number (11 digits starting with 0)
    if (formData.phone) {
      const phoneRegex = /^0\d{10}$/;
      if (!phoneRegex.test(formData.phone)) {
        setError('Phone number must be 11 digits starting with 0 (e.g., 03001234567)');
        return;
      }
    }

    // Validate email (Gmail only)
    const emailRegex = /^[a-zA-Z0-9][a-zA-Z0-9._%+-]*@gmail\.com$/;
    if (!emailRegex.test(formData.email)) {
      setError('Email must be a valid Gmail address (e.g., example@gmail.com)');
      return;
    }

    // Warning for potentially fake emails
    const suspiciousPatterns = [
      /^test.*@gmail\.com$/i,
      /^fake.*@gmail\.com$/i,
      /^dummy.*@gmail\.com$/i,
      /^temp.*@gmail\.com$/i,
      /^[a-z]{1,3}@gmail\.com$/i, // Very short emails like "a@gmail.com", "ab@gmail.com"
    ];

    if (suspiciousPatterns.some(pattern => pattern.test(formData.email))) {
      const confirmed = window.confirm(
        'This email looks suspicious. Please use your real Gmail account.\n\n' +
        'Are you sure you want to continue with this email?'
      );
      if (!confirmed) {
        return;
      }
    }

    setLoading(true);
    try {
      await authAPI.register(formData);
      alert('Registration successful! Please login.');
      onNavigate('login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Render installer-specific form
  if (role === 'installer') {
    return (
      <div className="auth-container">
        <div className="auth-card register-card">
          <div className="auth-header">
            <img src="/bg.png" alt="KrineX" style={{ height: '60px', width: 'auto', marginBottom: '1rem' }} />
            <h2>Create Account - {getRoleName()}</h2>
            <p>Join the KrineX battery network</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                placeholder="your@gmail.com"
                value={formData.email}
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value });
                  setOtpSent(false);
                  setOtpVerified(false);
                }}
                required
                disabled={otpVerified}
              />
            </div>

            {/* OTP Verification Section */}
            <div className="form-group">
              <label>Email Verification *</label>
              <button
                type="button"
                onClick={handleSendOTP}
                disabled={!formData.email || otpVerified || sendingOTP}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  background: otpVerified ? '#4caf50' : '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: otpVerified ? 'default' : 'pointer',
                  fontSize: '1rem',
                  fontWeight: 600
                }}
              >
                {otpVerified ? '✓ Email Verified' : sendingOTP ? 'Sending OTP...' : otpSent ? 'Resend OTP' : 'Send OTP to Email'}
              </button>
            </div>

            {otpSent && !otpVerified && (
              <div className="form-group">
                <label>Enter OTP (Check your email) *</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    maxLength="6"
                    style={{ flex: 1, padding: '0.75rem', fontSize: '1.2rem', letterSpacing: '0.5rem', textAlign: 'center' }}
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOTP}
                    disabled={loading || otp.length !== 6}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: '#4caf50',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: 600
                    }}
                  >
                    {loading ? 'Verifying...' : 'Verify'}
                  </button>
                </div>
                <small style={{ color: '#666', fontSize: '0.85rem' }}>
                  Check your email inbox (and spam folder) for the OTP
                </small>
              </div>
            )}

            <div className="form-group">
              <label>Shop Name *</label>
              <input
                type="text"
                placeholder="Enter shop name"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Shop Address *</label>
              <textarea
                placeholder="Enter complete shop address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                rows="3"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>City *</label>
                <input
                  type="text"
                  placeholder="Enter city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Country *</label>
                <input
                  type="text"
                  placeholder="Enter country"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>CNIC *</label>
              <input
                type="text"
                placeholder="XXXXX-XXXXXXX-X"
                value={formData.cnic}
                onChange={(e) => setFormData({ ...formData, cnic: e.target.value })}
                required
                maxLength="15"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Password *</label>
                <input
                  type="password"
                  placeholder="Create password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  minLength="6"
                />
              </div>

              <div className="form-group">
                <label>Confirm Password *</label>
                <input
                  type="password"
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  required
                  minLength="6"
                />
              </div>
            </div>

            <label className="terms-checkbox">
              <input type="checkbox" required />
              <span>I agree to the Terms & Conditions and Privacy Policy</span>
            </label>

            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="auth-switch">
            <p>Already have an account? <button onClick={() => onNavigate('login')}>Login</button></p>
          </div>

          <button className="back-home" onClick={() => onNavigate('home')}>← Back to Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card register-card">
        <div className="auth-header">
          <img src="/bg.png" alt="KrineX" style={{ height: '60px', width: 'auto', marginBottom: '1rem' }} />
          <h2>Create Account - {getRoleName()}</h2>
          <p>Join the KrineX battery network</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address *</label>
            <input
              type="email"
              placeholder="your@gmail.com"
              value={formData.email}
              onChange={(e) => {
                setFormData({ ...formData, email: e.target.value });
                setOtpSent(false);
                setOtpVerified(false);
              }}
              required
              disabled={otpVerified}
            />
          </div>

          {/* OTP Verification Section */}
          <div className="form-group">
            <label>Email Verification *</label>
            <button
              type="button"
              onClick={handleSendOTP}
              disabled={!formData.email || otpVerified || sendingOTP}
              style={{
                width: '100%',
                padding: '0.75rem',
                background: otpVerified ? '#4caf50' : '#667eea',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: otpVerified ? 'default' : 'pointer',
                fontSize: '1rem',
                fontWeight: 600
              }}
            >
              {otpVerified ? '✓ Email Verified' : sendingOTP ? 'Sending OTP...' : otpSent ? 'Resend OTP' : 'Send OTP to Email'}
            </button>
          </div>

          {otpSent && !otpVerified && (
            <div className="form-group">
              <label>Enter OTP (Check your email) *</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength="6"
                  style={{ flex: 1, padding: '0.75rem', fontSize: '1.2rem', letterSpacing: '0.5rem', textAlign: 'center' }}
                />
                <button
                  type="button"
                  onClick={handleVerifyOTP}
                  disabled={loading || otp.length !== 6}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: '#4caf50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontWeight: 600
                  }}
                >
                  {loading ? 'Verifying...' : 'Verify'}
                </button>
              </div>
              <small style={{ color: '#666', fontSize: '0.85rem' }}>
                Check your email inbox (and spam folder) for the OTP
              </small>
            </div>
          )}

          <div className="form-group">
            <label>Phone Number *</label>
            <input
              type="tel"
              placeholder="03XXXXXXXXX"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
          </div>

          {/* Only show Company/Shop Name for non-end-consumer roles */}
          {role !== 'end-consumer' && (
            <div className="form-group">
              <label>Shopkeeper *</label>
              <input
                type="text"
                placeholder="Enter shopkeeper name"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>{role === 'end-consumer' ? 'Home Address *' : 'Business Address *'}</label>
            <textarea
              placeholder="Enter complete address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              rows="3"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>City *</label>
              <input
                type="text"
                placeholder="Enter city"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Country *</label>
              <input
                type="text"
                placeholder="Enter country"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>CNIC *</label>
            <input
              type="text"
              placeholder="XXXXX-XXXXXXX-X"
              value={formData.cnic}
              onChange={(e) => setFormData({ ...formData, cnic: e.target.value })}
              required
              maxLength="15"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Password *</label>
              <input
                type="password"
                placeholder="Create password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength="6"
              />
            </div>

            <div className="form-group">
              <label>Confirm Password *</label>
              <input
                type="password"
                placeholder="Confirm password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
                minLength="6"
              />
            </div>
          </div>

          <label className="terms-checkbox">
            <input type="checkbox" required />
            <span>I agree to the Terms & Conditions and Privacy Policy</span>
          </label>

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-switch">
          <p>Already have an account? <button onClick={() => onNavigate('login')}>Login</button></p>
        </div>

        <button className="back-home" onClick={() => onNavigate('home')}>← Back to Home</button>
      </div>
    </div>
  );
};

export default Register;
