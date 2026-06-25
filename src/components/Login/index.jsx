// src/components/Login/index.jsx
import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserAlt, FaLock, FaEnvelope, FaLockOpen } from 'react-icons/fa';
import { AuthContext } from '../../App';

export default function LoginPage() {
  const { setIsAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);

  // Register fields
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Forgot password field
  const [email, setEmail] = useState('');

  // Security Fix: โหลดเฉพาะคอมโพเนนต์ Username ที่บันทึกไว้ (ไม่เก็บรหัสผ่านเป็น Plain text)
  useEffect(() => {
    const savedUsername = localStorage.getItem('rememberedUsername');
    if (savedUsername) {
      setUsername(savedUsername);
      setRemember(true);
    }
  }, []);

  // 1) Login
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.success) {
        // Security Fix: บันทึกเฉพาะชื่อผู้ใช้เมื่อเลือก Remember me ป้องกันการแฮกข้อมูลรหัสผ่านจากเบราว์เซอร์
        if (remember) {
          localStorage.setItem('rememberedUsername', username);
        } else {
          localStorage.removeItem('rememberedUsername');
        }
        
        sessionStorage.setItem('token', data.token);
        sessionStorage.setItem('currentUser', JSON.stringify({ 
          username: data.username, 
          avatarUrl: data.avatarUrl, 
          role: data.role 
      }));
        setIsAuthenticated(true);
        navigate('/homepage');
      } else {
        alert(data.message || 'Login failed');
      }
    } catch (err) {
      console.error(err);
      alert('Unable to connect to server');
    }
  };

  // 2) Register
  const handleRegister = async (e) => {
    e.preventDefault();
    if (regPassword !== confirmPassword) {
      return alert('Passwords do not match');
    }
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: regUsername,
          email: regEmail,
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert('Registration successful! Please log in.');
        setMode('login');
      } else {
        alert(data.message || 'Registration failed');
      }
    } catch (err) {
      console.error(err);
      alert('Unable to connect to server');
    }
  };

  // 3) Forgot Password
  const handleForgot = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.success) {
        alert('Password reset link has been sent via email');
        setMode('login');
      } else {
        alert(data.message || 'Failed to send reset link');
      }
    } catch (err) {
      console.error(err);
      alert('Unable to connect to server');
    }
  };

  return (
    <div className="w-full min-h-[86vh] flex justify-center items-center bg-base-200/30 p-4">
      <div className="card w-full max-w-md bg-base-100 shadow-2xl p-8 border border-base-300">
        {mode === 'login' && (
          <>
            <h2 className="text-2xl font-bold mb-6 text-base-content text-center">WMS Login</h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="form-control relative">
                <FaUserAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 z-10" />
                <input
                  className="input input-bordered pl-12 rounded-full w-full bg-base-100 text-sm focus:outline-none"
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                />
              </div>
              <div className="form-control relative">
                <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 z-10" />
                <input
                  className="input input-bordered pl-12 rounded-full w-full bg-base-100 text-sm focus:outline-none"
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
              </div>
              <div className="flex justify-between items-center text-xs px-2">
                <label className="label cursor-pointer gap-2 py-0">
                  <input
                    type="checkbox"
                    className="checkbox checkbox-xs checkbox-primary rounded"
                    checked={remember}
                    onChange={() => setRemember(r => !r)}
                  />
                  <span className="label-text">Remember me</span>
                </label>
                <span
                  onClick={() => setMode('forgot')}
                  className="link link-hover text-primary font-medium cursor-pointer"
                >
                  Forgot password?
                </span>
              </div>
              <button type="submit" className="btn btn-primary rounded-full w-full text-white font-semibold mt-4">
                Login
              </button>
            </form>
            <p className="mt-6 text-sm text-center text-base-content/70">
              Don't have an account?{' '}
              <span
                onClick={() => setMode('register')}
                className="link link-primary font-semibold cursor-pointer ml-1"
              >
                Create Account
              </span>
            </p>
          </>
        )}

        {mode === 'register' && (
          <>
            <h2 className="text-2xl font-bold mb-6 text-base-content text-center">Register Account</h2>
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="form-control relative">
                <FaUserAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 z-10" />
                <input
                  className="input input-bordered pl-12 rounded-full w-full bg-base-100 text-sm focus:outline-none"
                  type="text"
                  placeholder="Username"
                  value={regUsername}
                  onChange={e => setRegUsername(e.target.value)}
                  required
                />
              </div>
              <div className="form-control relative">
                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 z-10" />
                <input
                  className="input input-bordered pl-12 rounded-full w-full bg-base-100 text-sm focus:outline-none"
                  type="email"
                  placeholder="Email"
                  value={regEmail}
                  onChange={e => setRegEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-control relative">
                <FaLockOpen className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 z-10" />
                <input
                  className="input input-bordered pl-12 rounded-full w-full bg-base-100 text-sm focus:outline-none"
                  type="password"
                  placeholder="Password"
                  value={regPassword}
                  onChange={e => setRegPassword(e.target.value)}
                  required
                />
              </div>
              <div className="form-control relative">
                <FaLockOpen className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 z-10" />
                <input
                  className="input input-bordered pl-12 rounded-full w-full bg-base-100 text-sm focus:outline-none"
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary rounded-full w-full text-white font-semibold mt-4">
                Register
              </button>
            </form>
            <p className="mt-6 text-sm text-center text-base-content/70">
              Already have an account?{' '}
              <span
                onClick={() => setMode('login')}
                className="link link-primary font-semibold cursor-pointer ml-1"
              >
                Login
              </span>
            </p>
          </>
        )}

        {mode === 'forgot' && (
          <>
            <h2 className="text-2xl font-bold mb-6 text-base-content text-center">Forgot Password</h2>
            <form onSubmit={handleForgot} className="space-y-4">
              <div className="form-control relative">
                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 z-10" />
                <input
                  className="input input-bordered pl-12 rounded-full w-full bg-base-100 text-sm focus:outline-none"
                  type="email"
                  placeholder="Your Email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary rounded-full w-full text-white font-semibold mt-4">
                Send Reset Link
              </button>
            </form>
            <p className="mt-6 text-sm text-center text-base-content/70">
              Remembered?{' '}
              <span
                onClick={() => setMode('login')}
                className="link link-primary font-semibold cursor-pointer ml-1"
              >
                Back to Login
              </span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}