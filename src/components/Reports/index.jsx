// src/components/Reports/index.jsx
import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { fetchApi } from '../../utils/api'; // นำเข้าฟังก์ชัน API กลาง

export default function Reports() {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true); // เพิ่ม state จัดการ Loading

  useEffect(() => {
    const loadReports = async () => {
      setLoading(true);
      try {
        // 📡 เรียกใช้ API ผ่านตัวจัดการกลาง
        const json = await fetchApi('/api/transactions');
        
        // กรองเอาเฉพาะรายการที่จบแล้วมาโชว์ใน Report
        const closed = json.transactions.filter(t => t.status !== 'Pending');
        setHistory(closed);
      } catch (err) {
        console.error('Failed to fetch reports:', err);
      } finally {
        setLoading(false);
      }
    };
    loadReports();
  }, []);

  const exportExcel = () => {
    if (history.length === 0) return alert('ไม่มีข้อมูลให้ Export ครับ');
    const ws = XLSX.utils.json_to_sheet(history);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "History");
    XLSX.writeFile(wb, "WMS_Report.xlsx");
  };

  return (
    <div className="p-4 md:p-8 space-y-6 animate-fade-in relative">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-base-100/60 backdrop-blur-lg p-5 rounded-2xl shadow-sm border border-base-200">
        <div>
          <h2 className="text-2xl font-bold text-base-content">รายงานประวัติการเบิกจ่าย</h2>
          <p className="text-sm text-base-content/60 mt-1">สรุปข้อมูลธุรกรรมที่เสร็จสิ้นแล้วสำหรับการวิเคราะห์</p>
        </div>
        <button 
          className="btn btn-success text-white shadow-md hover:-translate-y-0.5 transition-transform" 
          onClick={exportExcel}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          Export Excel
        </button>
      </div>

      {/* ─── Table ─── */}
      <div className="overflow-x-auto bg-base-100/70 backdrop-blur-xl rounded-2xl shadow-xl border border-base-200 min-h-[400px]">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <span className="loading loading-spinner text-primary loading-lg"></span>
          </div>
        ) : (
          <table className="table table-zebra w-full">
            <thead className="bg-base-200/50 text-base-content/80">
              <tr>
                <th>เวลาดำเนินการ</th>
                <th>SKU</th>
                <th>จำนวน (ชิ้น)</th>
                <th>สถานะ</th>
                <th>ผู้ดำเนินการ</th>
              </tr>
            </thead>
            <tbody>
              {history.map(t => (
                <tr key={t.id} className="hover">
                  <td>{new Date(t.resolveDate).toLocaleString('th-TH')}</td>
                  <td className="font-mono text-sm font-semibold">{t.sku}</td>
                  <td className="font-bold">{t.quantity}</td>
                  <td>
                    <span className={`badge badge-sm font-semibold shadow-sm ${t.status === 'Approved' ? 'badge-success text-white' : 'badge-error text-white'}`}>
                      {t.status}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="avatar placeholder">
                        <div className="bg-neutral text-neutral-content rounded-full w-6">
                          <span className="text-xs">{t.adminUsername?.charAt(0).toUpperCase()}</span>
                        </div>
                      </div>
                      {t.adminUsername}
                    </div>
                  </td>
                </tr>
              ))}
              {history.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-base-content/50">
                    <div className="flex flex-col items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
                      <span>ยังไม่มีประวัติการทำรายการที่เสร็จสิ้น</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}