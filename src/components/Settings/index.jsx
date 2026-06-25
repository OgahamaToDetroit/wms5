// src/components/Settings/index.jsx
import React, { useState } from 'react';

export default function SettingsPage() {
  const stored = JSON.parse(sessionStorage.getItem('currentUser') || '{}');
  const token = sessionStorage.getItem('token');

  // State ข้อมูลผู้ใช้ (ลบ defaultZone ออกแล้ว)
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(stored.avatarUrl || '');
  const [username, setUsername] = useState(stored.username || '');
  
  // State รหัสผ่าน
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // State แจ้งเตือน
  const [message, setMessage] = useState('');
  const [statusType, setStatusType] = useState('error'); // 'error' | 'success'

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setMessage('Please log in again');
      setStatusType('error');
      return;
    }

    const formData = new FormData();
    formData.append('username', username);
    if (avatarFile) formData.append('avatar', avatarFile);

    try {
      const res = await fetch('/api/update-profile', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();

      if (data.success) {
        // อัปเดตข้อมูลใน Session Storage โดยคงค่า role เดิมไว้
        const updated = { ...stored, username: data.username, avatarUrl: data.avatarUrl };
        sessionStorage.setItem('currentUser', JSON.stringify(updated));
        setAvatarPreview(data.avatarUrl);
        setMessage('อัปเดตข้อมูลโปรไฟล์สำเร็จ');
        setStatusType('success');
      } else {
        setMessage(data.message || 'Failed to update profile');
        setStatusType('error');
      }
    } catch (err) {
      console.error(err);
      setMessage('Server error');
      setStatusType('error');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setMessage('Please log in again');
      setStatusType('error');
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage('รหัสผ่านใหม่ไม่ตรงกัน');
      setStatusType('error');
      return;
    }

    try {
      const res = await fetch('/api/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();

      if (data.success) {
        setMessage('เปลี่ยนรหัสผ่านสำเร็จ');
        setStatusType('success');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setMessage(data.message || 'รหัสผ่านปัจจุบันไม่ถูกต้อง');
        setStatusType('error');
      }
    } catch (err) {
      console.error(err);
      setMessage('Server error');
      setStatusType('error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="bg-base-100/60 backdrop-blur-lg p-5 rounded-2xl shadow-sm border border-base-200">
        <h1 className="text-2xl font-bold text-base-content">ตั้งค่าบัญชีผู้ใช้งาน (Account Settings)</h1>
        <p className="text-sm text-base-content/60 mt-1">จัดการข้อมูลส่วนตัวและรหัสผ่านของคุณ</p>
      </div>

      {/* แจ้งเตือนสถานะ */}
      {message && (
        <div className={`alert shadow-sm ${statusType === 'success' ? 'alert-success text-success-content' : 'alert-error text-error-content'} text-sm font-semibold rounded-xl`}>
          <span>{message}</span>
        </div>
      )}

      {/* แบบฟอร์ม 2 คอลัมน์ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* ฟอร์มจัดการโปรไฟล์ */}
        <form
          onSubmit={handleProfileSubmit}
          className="card bg-base-100/70 backdrop-blur-xl border border-base-200 p-6 space-y-4 shadow-xl"
        >
          <h2 className="text-lg font-bold border-b border-base-200 pb-2 text-base-content">ข้อมูลโปรไฟล์ (Profile)</h2>

          <div className="form-control w-full">
            <label className="label font-semibold text-xs opacity-70">รูปโปรไฟล์ผู้ใช้งาน</label>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="avatar">
                <div className="w-16 h-16 rounded-full bg-neutral text-neutral-content flex items-center justify-center border border-base-300 overflow-hidden shadow-inner">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar preview" className="object-cover w-full h-full" />
                  ) : (
                    <span className="text-xl font-bold">{stored.username?.[0]?.toUpperCase() || 'U'}</span>
                  )}
                </div>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="file-input file-input-bordered file-input-sm w-full max-w-xs bg-base-200/50"
              />
            </div>
          </div>

          <div className="form-control w-full">
            <label className="label font-semibold text-xs opacity-70">ชื่อผู้ใช้งาน (Username)</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input input-bordered w-full bg-base-200/50 focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          <div className="pt-4 border-t border-base-200 flex justify-end mt-auto">
            <button type="submit" className="btn btn-primary w-full sm:w-auto px-6 shadow-md">
              บันทึกข้อมูล
            </button>
          </div>
        </form>

        {/* ฟอร์มเปลี่ยนรหัสผ่าน */}
        <form
          onSubmit={handlePasswordSubmit}
          className="card bg-base-100/70 backdrop-blur-xl border border-base-200 p-6 space-y-4 shadow-xl"
        >
          <h2 className="text-lg font-bold border-b border-base-200 pb-2 text-base-content">ความปลอดภัย (Security)</h2>

          <div className="form-control w-full">
            <label className="label font-semibold text-xs opacity-70">รหัสผ่านปัจจุบัน (Current Password)</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="input input-bordered w-full bg-base-200/50 focus:ring-1 focus:ring-secondary"
              required
            />
          </div>

          <div className="form-control w-full">
            <label className="label font-semibold text-xs opacity-70">รหัสผ่านใหม่ (New Password)</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input input-bordered w-full bg-base-200/50 focus:ring-1 focus:ring-secondary"
              required
            />
          </div>

          <div className="form-control w-full">
            <label className="label font-semibold text-xs opacity-70">ยืนยันรหัสผ่านใหม่ (Confirm New Password)</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input input-bordered w-full bg-base-200/50 focus:ring-1 focus:ring-secondary"
              required
            />
          </div>

          <div className="pt-4 border-t border-base-200 flex justify-end mt-auto">
            <button type="submit" className="btn btn-secondary w-full sm:w-auto px-6 shadow-md">
              เปลี่ยนรหัสผ่าน
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}