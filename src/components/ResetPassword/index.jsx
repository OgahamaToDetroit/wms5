// src/components/ResetPassword/index.jsx
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaLock } from 'react-icons/fa';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [pwd, setPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (pwd !== confirm) {
      return alert('New passwords do not match');
    }

    setLoading(true);
    try {
      const res = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: pwd }),
      });
      const data = await res.json();
      if (data.success) {
        alert('Password has been reset, please log in');
        navigate('/login');
      } else {
        alert(data.message || 'Failed to reset password');
      }
    } catch (err) {
      console.error(err);
      alert('Server error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-[86vh] flex justify-center items-center bg-base-200/30 p-4">
      <div className="card w-full max-w-md bg-base-100 shadow-2xl p-8 border border-base-300 text-center">
        <h2 className="text-2xl font-bold mb-6 text-base-content">Reset Password</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-control relative">
            <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 z-10" />
            <input
              className="input input-bordered pl-12 rounded-full w-full bg-base-100 text-sm focus:outline-none"
              type="password"
              placeholder="New Password"
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <div className="form-control relative">
            <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 z-10" />
            <input
              className="input input-bordered pl-12 rounded-full w-full bg-base-100 text-sm focus:outline-none"
              type="password"
              placeholder="Confirm Password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary rounded-full w-full text-white font-semibold mt-4 flex items-center justify-center gap-2"
            disabled={loading}
          >
            {loading && <span className="loading loading-spinner loading-xs"></span>}
            Reset Password
          </button>
        </form>
        <p className="mt-6 text-sm text-center">
          <span
            onClick={() => navigate('/login')}
            className="link link-primary font-semibold cursor-pointer"
          >
            Back to Login
          </span>
        </p>
      </div>
    </div>
  );
}