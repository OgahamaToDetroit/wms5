// src/components/Navbar/index.jsx
import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../App';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, setIsAuthenticated } = useContext(AuthContext);

  const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '{}');
  const username = currentUser.username || 'User';
  const avatarUrl = currentUser.avatarUrl;

  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);
  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  const [searchQuery, setSearchQuery] = useState('');
  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim() !== '') {
      navigate(`/inventory?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const [notifications, setNotifications] = useState([]);
  
  // ─── State สำหรับระบบ Overlay การจัดการคำขอ ───
  const [showOverlay, setShowOverlay] = useState(false);
  const [transactions, setTransactions] = useState([]);
  
  // State ย่อยสำหรับ Popup อนุมัติ/ปฏิเสธ (ภายใน Overlay)
  const [resolveModal, setResolveModal] = useState(false);
  const [activeTx, setActiveTx] = useState(null);
  const [resolveAction, setResolveAction] = useState('');
  const [adminMessage, setAdminMessage] = useState('');

  // ฟังก์ชันดึงประวัติมาแสดงใน Overlay
  const fetchOverlayTransactions = async () => {
    try {
      const token = sessionStorage.getItem('token');
      const res = await fetch('/api/transactions', { headers: { 'Authorization': `Bearer ${token}` } });
      const json = await res.json();
      if (json.success) setTransactions(json.transactions);
    } catch (err) { console.error(err); }
  };

  // ดึงแจ้งเตือน Real-time
  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchNotificationsData = async () => {
      try {
        const token = sessionStorage.getItem('token');
        let newNotifs = [];
        const resTx = await fetch('/api/transactions', { headers: { 'Authorization': `Bearer ${token}` } });
        const dataTx = await resTx.json();

        if (dataTx.success) {
          if (currentUser.role === 'Admin' || currentUser.role === 'Manager') {
            const pendingTx = dataTx.transactions.filter(t => t.status === 'Pending');
            const txNotifs = pendingTx.map(t => ({
              id: `tx-${t.id}`, text: `📦 ขอเบิกสินค้า: ${t.requesterUsername} ขอเบิก ${t.sku}`, isRead: false, type: 'warning', action: 'OPEN_OVERLAY'
            }));
            newNotifs = [...newNotifs, ...txNotifs];
          } else {
            const resolvedTx = dataTx.transactions.filter(t => t.requesterUsername === currentUser.username && t.status !== 'Pending');
            const resNotifs = resolvedTx.map(t => ({
              id: `tx-res-${t.id}`, text: `✉️ ผลขอเบิก ${t.sku}: ${t.status === 'Approved' ? '✅ อนุมัติ' : '❌ ปฏิเสธ'}`, isRead: false, type: t.status === 'Approved' ? 'info' : 'error', action: 'OPEN_OVERLAY'
            }));
            newNotifs = [...newNotifs, ...resNotifs];
          }
        }
        if (currentUser.role === 'Admin') {
          const resUsers = await fetch('/api/users', { headers: { 'Authorization': `Bearer ${token}` } });
          const dataUsers = await resUsers.json();
          if (dataUsers.success) {
            const pendingUsers = dataUsers.users.filter(u => u.status === 'Pending');
            const userNotifs = pendingUsers.map(u => ({
              id: `req-${u.id}`, text: `👤 คำขอสมัครสมาชิกจาก: ${u.username}`, isRead: false, type: 'info', link: '/users'
            }));
            newNotifs = [...newNotifs, ...userNotifs];
          }
        }
        setNotifications(prev => {
          const mergedAPI = newNotifs.map(n => {
            const existing = prev.find(p => p.id === n.id);
            return existing ? { ...n, isRead: existing.isRead } : n;
          });
          return mergedAPI;
        });
      } catch (err) {}
    };

    fetchNotificationsData();
    const intervalId = setInterval(fetchNotificationsData, 10000);
    return () => clearInterval(intervalId);
  }, [isAuthenticated, currentUser.role, currentUser.username]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAllAsRead = (e) => { e.stopPropagation(); setNotifications(notifications.map(n => ({ ...n, isRead: true }))); };
  const clearAllNotifications = (e) => { e.stopPropagation(); setNotifications([]); };
  const deleteNotification = (e, id) => { e.stopPropagation(); setNotifications(notifications.filter(n => n.id !== id)); };

  const handleClickNotification = (notif) => {
    setNotifications(notifications.map(n => n.id === notif.id ? { ...n, isRead: true } : n));
    if (notif.link) navigate(notif.link);
    else if (notif.action === 'OPEN_OVERLAY') {
      fetchOverlayTransactions();
      setShowOverlay(true);
    }
    document.activeElement.blur(); 
  };

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('currentUser');
    setIsAuthenticated(false);
    navigate('/login');
  };

  // ฟังก์ชันการจัดการใน Overlay
  const openResolveModal = (tx, action) => {
    setActiveTx(tx);
    setResolveAction(action);
    setAdminMessage(action === 'Approved' ? 'อนุมัติการเบิกสินค้าเรียบร้อย ให้เข้ามารับของได้เลย' : 'ไม่อนุมัติเนื่องจาก...');
    setResolveModal(true);
  };

const submitResolve = async (e) => {
  e.preventDefault();
  if (!adminMessage || adminMessage.trim() === '') {
    return alert('กรุณาระบุเหตุผลการตัดสินใจทุกครั้ง');
  }
  
  try {
    const token = sessionStorage.getItem('token');
    const res = await fetch(`/api/transactions/${activeTx.id}/resolve`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ status: resolveAction, adminMessage })
    });
    const json = await res.json();
    if (json.success) {
      alert(json.message);
      setResolveModal(false);
      fetchOverlayTransactions(); 
    } else {
      alert(json.message);
    }
  } catch (err) { alert('Server error'); }
};

  if (location.pathname === '/login' || !isAuthenticated) return null;

  const pendingRequests = transactions.filter(t => t.status === 'Pending');
  const historyRequests = transactions.filter(t => t.status !== 'Pending');
  const formatDate = (isoString) => new Date(isoString).toLocaleString('th-TH');

  return (
    <>
      <div className="navbar sticky top-0 z-[40] bg-base-100/70 backdrop-blur-md border-b border-base-200 px-2 md:px-4 shadow-sm">
        <div className="navbar-start w-auto">
          <div className="dropdown">
            <label tabIndex={0} className="btn btn-ghost btn-circle">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" /></svg>
            </label>
            <ul tabIndex={0} className="menu menu-md dropdown-content bg-base-100/95 backdrop-blur-xl rounded-box z-[50] mt-3 w-64 p-2 shadow-2xl border border-base-200 gap-1">
              <li className="menu-title text-base-content/50 text-xs">WMS Modules</li>
              <li><Link to="/homepage">📊 Dashboard</Link></li>
              <li><Link to="/inventory">📦 สินค้าคงคลัง (Inventory)</Link></li>
              
              {/* เปิดให้ทุก Role สามารถคลิกเพื่อเปิด Overlay รายการคำขอเบิกได้ */}
              <li><a onClick={() => { fetchOverlayTransactions(); setShowOverlay(true); document.activeElement.blur(); }}>📋 รายการคำขอเบิก (Requests)</a></li>

              {['Admin', 'Manager'].includes(currentUser.role) && (
                <>
                  <li><Link to="/products">🏷️ รายการสินค้า (Products)</Link></li>
                  <li><Link to="/reports">📈 รายงาน (Reports)</Link></li>
                </>
              )}
              {currentUser.role === 'Admin' && (
                <li><Link to="/users">👥 จัดการผู้ใช้งาน (Users)</Link></li>
              )}
            </ul>
          </div>
          <Link to="/homepage" className="text-xl font-black tracking-widest text-primary hidden md:flex ml-2">WMS<span className="text-base-content">iCreativeSystem</span></Link>
        </div>

        <div className="navbar-center hidden lg:flex flex-1"></div>

        <div className="navbar-end flex flex-1 justify-end gap-2 md:gap-4">
          <div className="form-control relative hidden sm:block w-full max-w-[200px] md:max-w-xs">
            <input type="text" placeholder="🔍 ค้นหา (กด Enter)..." className="input input-bordered input-sm w-full bg-base-200/50 backdrop-blur-sm pr-10 focus:ring-1 focus:ring-primary" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={handleSearch} />
          </div>

          {/* กระดิ่งแจ้งเตือน */}
          <div className="dropdown dropdown-end">
            <label tabIndex={0} className="btn btn-ghost btn-circle btn-sm">
              <div className="indicator">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                {unreadCount > 0 && <span className="badge badge-xs badge-error indicator-item animate-pulse text-[10px] text-white">{unreadCount}</span>}
              </div>
            </label>
            <ul tabIndex={0} className="mt-3 p-2 shadow-2xl menu menu-sm dropdown-content bg-base-100/95 backdrop-blur-xl rounded-box w-[320px] border border-base-200 z-[50]">
              <li className="menu-title flex justify-between items-center border-b border-base-200 pb-2 mb-2">
                <span className="text-base-content font-bold">แจ้งเตือนใหม่</span>
                {notifications.length > 0 && (
                  <div className="flex gap-1"><button onClick={markAllAsRead} className="btn btn-xs btn-ghost text-primary px-1">อ่านทั้งหมด</button><button onClick={clearAllNotifications} className="btn btn-xs btn-ghost text-error px-1">ล้างทั้งหมด</button></div>
                )}
              </li>
              {notifications.length === 0 ? <li className="p-4 text-center text-xs opacity-50">ไม่มีแจ้งเตือนใหม่</li> : notifications.map((notif) => (
                <li key={notif.id}>
                  <div className={`flex justify-between items-start gap-2 p-3 w-full cursor-pointer hover:bg-base-200 ${!notif.isRead ? 'bg-base-200/50' : 'opacity-60'}`} onClick={() => handleClickNotification(notif)}>
                    <span className="text-xs font-medium flex gap-2 flex-1"><span className="mt-0.5">{notif.type === 'warning' ? '⚠️' : notif.type === 'error' ? '❌' : 'ℹ️'}</span><span className="whitespace-normal">{notif.text}</span></span>
                    <button className="btn btn-ghost btn-xs btn-circle text-base-content/40 hover:text-error h-6 w-6 min-h-0" onClick={(e) => deleteNotification(e, notif.id)}>✕</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <button className="btn btn-ghost btn-circle btn-sm" onClick={toggleTheme}>
            {theme === 'light' ? <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg> : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>}
          </button>

          <div className="dropdown dropdown-end">
            <label tabIndex={0} className="btn btn-ghost btn-circle avatar ml-1">
              <div className="w-9 rounded-full overflow-hidden border border-base-300 ring-2 ring-primary/20"><img src={avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=0D8ABC&color=fff`} alt="User" /></div>
            </label>
            <ul tabIndex={0} className="mt-3 p-2 shadow-xl menu menu-sm dropdown-content bg-base-100/95 backdrop-blur-xl rounded-box w-52 border border-base-200 z-[50]">
              <li className="font-semibold px-4 py-2 text-base-content/70 border-b border-base-200 mb-1">Hello, {username}</li>
              <li><button onClick={() => navigate('/settings')}>⚙️ Settings</button></li>
              <li><button onClick={handleLogout} className="text-error">🚪 Logout</button></li>
            </ul>
          </div>
        </div>
      </div>

      {/* ─── OVERLAY: แถบรายการคำขอเบิก (สไลด์จากด้านขวา) ─── */}
      {showOverlay && (
        <div className="fixed inset-0 z-[60] flex justify-end bg-transparent backdrop-blur-sm transition-all duration-300">
          {/* พื้นที่ว่างคลิกเพื่อปิด */}
          <div className="flex-1 cursor-pointer" onClick={() => setShowOverlay(false)}></div>
          
          <div className="w-full max-w-4xl bg-base-100/95 backdrop-blur-xl h-full shadow-2xl flex flex-col animate-slide-left border-l border-base-200 overflow-hidden relative">
            
            {/* Header ของ Overlay */}
            <div className="p-6 border-b border-base-200 flex justify-between items-center bg-base-200/30">
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  รายการคำขอเบิกสินค้า (Requests)
                </h2>
                <p className="text-sm opacity-60 mt-1">
                  {['Admin', 'Manager'].includes(currentUser.role) ? 'ตรวจสอบและจัดการคำขอเบิกสินค้าทั้งหมด' : 'ดูประวัติและสถานะคำขอเบิกสินค้าของคุณ'}
                </p>
              </div>
              <button onClick={() => setShowOverlay(false)} className="btn btn-circle btn-ghost bg-base-200 hover:bg-error hover:text-white transition-colors">✕</button>
            </div>

            {/* เนื้อหาภายใน Overlay เลื่อนได้ */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              
              {/* รออนุมัติ (แสดงเฉพาะ Admin/Manager หรือโชว์ให้ User เห็นของตัวเองที่รออยู่) */}
              <div className="space-y-4">
                <h3 className="font-bold text-lg border-b border-base-200 pb-2 text-warning-content flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-warning animate-pulse"></span> รายการที่รอการอนุมัติ
                </h3>
                {pendingRequests.length === 0 ? (
                  <p className="text-sm opacity-50 py-4 text-center bg-base-200/20 rounded-xl">ไม่มีคำขอที่รออนุมัติ</p>
                ) : (
                  <div className="overflow-x-auto bg-base-100 rounded-xl border border-base-200 shadow-sm">
                    <table className="table table-sm w-full">
                      <thead className="bg-base-200/50">
                        <tr><th>เวลา</th><th>ผู้เบิก</th><th>SKU</th><th>จำนวน</th><th>เหตุผล/โปรเจกต์</th><th>จัดการ</th></tr>
                      </thead>
                      <tbody>
                        {pendingRequests.map(tx => (
                          <tr key={tx.id} className="hover:bg-base-200/30">
                            <td className="text-xs">{formatDate(tx.requestDate)}</td>
                            <td className="font-bold text-primary">{tx.requesterUsername}</td>
                            <td className="font-mono text-xs">{tx.sku}</td>
                            <td className="font-bold text-error">{tx.quantity}</td>
                            <td className="text-xs truncate max-w-[150px]">{tx.project}</td>
                            <td>
                              {/* Admin/Manager กดอนุมัติได้, Operator มองเห็นแค่สถานะ */}
                              {['Admin', 'Manager'].includes(currentUser.role) ? (
                                <div className="flex gap-1">
                                  <button onClick={() => openResolveModal(tx, 'Approved')} className="btn btn-xs btn-success text-white shadow-sm">อนุมัติ</button>
                                  <button onClick={() => openResolveModal(tx, 'Denied')} className="btn btn-xs btn-error text-white shadow-sm">ปฏิเสธ</button>
                                </div>
                              ) : (
                                <span className="badge badge-sm badge-warning text-white">รอตรวจสอบ</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* ประวัติ (History) ทุกคนเห็นได้ */}
              <div className="space-y-4">
                <h3 className="font-bold text-lg border-b border-base-200 pb-2">ประวัติการทำรายการ (History Logs)</h3>
                <div className="overflow-x-auto bg-base-100 rounded-xl border border-base-200 shadow-sm">
                  <table className="table table-sm w-full">
                    <thead className="bg-base-200/50">
                      <tr><th>เวลา</th><th>ผู้เบิก</th><th>SKU</th><th>จำนวน</th><th>โปรเจกต์</th><th>สถานะ</th><th>ผู้ดำเนินการ</th><th>หมายเหตุ</th></tr>
                    </thead>
                    <tbody>
                      {historyRequests.length === 0 ? (
                        <tr><td colSpan="8" className="text-center text-xs opacity-50 py-6">ยังไม่มีประวัติการทำรายการ</td></tr>
                      ) : historyRequests.map(tx => (
                        <tr key={tx.id}>
                          <td className="text-[10px]">{formatDate(tx.resolveDate || tx.requestDate)}</td>
                          <td className="text-xs font-semibold">{tx.requesterUsername}</td>
                          <td className="font-mono text-xs">{tx.sku}</td>
                          <td className="text-xs font-bold">{tx.quantity}</td>
                          <td className="text-[10px] max-w-[120px] truncate">{tx.project}</td>
                          <td><span className={`badge badge-xs text-white ${tx.status === 'Approved' ? 'badge-success' : 'badge-error'}`}>{tx.status}</span></td>
                          <td className="text-xs font-bold text-primary">{tx.adminUsername || '-'}</td>
                          <td className="text-[10px] opacity-70 truncate max-w-[150px] italic">{tx.adminMessage || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── Modal ตอบกลับคำขอ (ลบสีเทาดำออก เหลือแค่ Backdrop Blur) ─── */}
      {resolveModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center backdrop-blur-md transition-all duration-300">
          <div className="bg-base-100/95 backdrop-blur-xl w-full max-w-md p-6 rounded-3xl border border-base-200 shadow-[0_20px_50px_rgba(0,0,0,0.15)] relative animate-fade-in">
            <h3 className={`font-bold text-lg border-b border-base-200 pb-3 mb-4 flex items-center gap-2 ${resolveAction === 'Approved' ? 'text-success' : 'text-error'}`}>
              {resolveAction === 'Approved' ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  ยืนยันการอนุมัติ
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  ยืนยันการปฏิเสธ
                </>
              )}
            </h3>
            
            <form onSubmit={submitResolve} className="space-y-4">
              <div className="bg-base-200/50 p-4 rounded-2xl border border-base-200/50 text-sm space-y-2">
                <p className="flex justify-between"><b>ผู้ขอเบิก:</b> <span className="font-bold">{activeTx?.requesterUsername}</span></p>
                <p className="flex justify-between items-center"><b>สินค้า:</b> <span>{activeTx?.sku} <span className="badge badge-sm badge-neutral">{activeTx?.quantity} ชิ้น</span></span></p>
                <div className="divider my-1 opacity-50"></div>
                <p className="opacity-80 leading-relaxed text-xs"><b>เหตุผล:</b> {activeTx?.project}</p>
              </div>
              
              <div className="form-control w-full">
                <label className="label text-xs font-bold opacity-80">ข้อความตอบกลับไปยังผู้ขอ <span className="text-error">*</span></label>
                <textarea required className="textarea textarea-bordered h-24 bg-base-100/50 focus:bg-base-100 focus:ring-2 focus:ring-primary/50 transition-all rounded-xl" value={adminMessage} onChange={e => setAdminMessage(e.target.value)}></textarea>
                {resolveAction === 'Approved' ? (
                   <span className="text-[10px] text-success mt-1 ml-1">* สต็อกจะถูกหัก</span>
                ) : (
                   <span className="text-[10px] text-error mt-1 ml-1">* สต็อกจะไม่ถูกหัก</span>
                )}
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-base-200">
                <button type="button" className="btn btn-ghost rounded-xl" onClick={() => setResolveModal(false)}>ยกเลิก</button>
                <button type="submit" className={`btn ${resolveAction === 'Approved' ? 'btn-success text-white' : 'btn-error text-white'} shadow-lg rounded-xl px-6 hover:-translate-y-0.5 transition-transform`}>ส่งข้อความและยืนยัน</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}