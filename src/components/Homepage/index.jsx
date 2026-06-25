// src/components/Homepage/index.jsx
import React, { useState, useEffect } from 'react';

// ข้อมูลจำลองสำหรับ WMS Dashboard (Mock Data สำหรับเตรียมเชื่อมต่อ API ในอนาคต)
const MOCK_STATS = {
  totalItems: 12450,
  lowStockCount: 8,
  inboundToday: 350,
  outboundToday: 180,
};

const MOCK_RECENT_ACTIVITIES = [
  { id: 1, time: '10:45 AM', action: 'Inbound', detail: 'Received 50 units of Item A to Zone A-1', status: 'success' },
  { id: 2, time: '10:12 AM', action: 'Outbound', detail: 'Picked 20 units of Item B for Order #1042', status: 'success' },
  { id: 3, time: '09:30 AM', action: 'Stock Alert', detail: 'Item C is below minimum threshold (Safety Stock)', status: 'warning' },
  { id: 4, time: '08:15 AM', action: 'Transfer', detail: 'Moved 100 units of Item D from Zone B-2 to C-1', status: 'success' },
];

const MOCK_STOCK_LEVELS = [
  { zone: 'Zone A (Electronics)', capacity: 85, color: 'progress-success' },
  { zone: 'Zone B (FMCG)', capacity: 94, color: 'progress-error' },
  { zone: 'Zone C (Apparels)', capacity: 45, color: 'progress-primary' },
  { zone: 'Zone D (Hazardous)', capacity: 12, color: 'progress-warning' },
];

export default function Homepage() {
  const [stats, setStats] = useState(MOCK_STATS);
  const [activities, setActivities] = useState(MOCK_RECENT_ACTIVITIES);
  const [stockLevels, setStockLevels] = useState(MOCK_STOCK_LEVELS);

  useEffect(() => {
    // พื้นที่สำหรับทำ Data Fetching ดึงข้อมูลจริงจาก Backend WMS ในอนาคต
    //ตัวอย่าง: fetch('/api/wms/dashboard-stats').then(...)
  }, []);

  return (
    <div className="p-4 space-y-6 bg-base-100 min-h-[86vh]">
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-base-content">WMS Dashboard</h1>
          <p className="text-sm text-base-content/60">ระบบบริหารจัดการคลังสินค้าภาพรวมแบบ Real-time</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-sm btn-primary">Quick Receive (รับของด่วน)</button>
          <button className="btn btn-sm btn-outline">Export Report</button>
        </div>
      </div>

      {/* KPI Stats Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stats shadow border border-base-200 bg-base-100">
          <div className="stat">
            <div className="stat-title text-xs font-semibold">สินค้าคงคลังทั้งหมด</div>
            <div className="stat-value text-2xl text-primary">{stats.totalItems.toLocaleString()}</div>
            <div className="stat-desc text-[10px]">ชิ้น (รายการรวมชิ้น)</div>
          </div>
        </div>

        <div className="stats shadow border border-base-200 bg-base-100">
          <div className="stat">
            <div className="stat-title text-xs font-semibold">สินค้าที่สต็อกต่ำ (Low Stock)</div>
            <div className="stat-value text-2xl text-error">{stats.lowStockCount}</div>
            <div className="stat-desc text-[10px] text-error font-medium">⚠️ ควรเปิดใบสั่งซื้อเติมสต็อก</div>
          </div>
        </div>

        <div className="stats shadow border border-base-200 bg-base-100">
          <div className="stat">
            <div className="stat-title text-xs font-semibold">รับสินค้าเข้าวันนี้ (Inbound)</div>
            <div className="stat-value text-2xl text-success">+{stats.inboundToday}</div>
            <div className="stat-desc text-[10px]">อัปเดตเข้าระบบเรียบร้อย</div>
          </div>
        </div>

        <div className="stats shadow border border-base-200 bg-base-100">
          <div className="stat">
            <div className="stat-title text-xs font-semibold">เบิกสินค้าออกวันนี้ (Outbound)</div>
            <div className="stat-value text-2xl text-info">-{stats.outboundToday}</div>
            <div className="stat-desc text-[10px]">อยู่ระหว่างจัดทำเอกสารเบิก</div>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* บันทึกกิจกรรมล่าสุด (Recent Operations Log) */}
        <div className="lg:col-span-2 card bg-base-100 shadow border border-base-200 p-5">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <span>📋</span> บันทึกกิจกรรมภายในคลังสินค้าล่าสุด
          </h2>
          <div className="overflow-x-auto">
            <table className="table table-sm w-full">
              <thead>
                <tr>
                  <th>เวลา</th>
                  <th>ประเภทงาน</th>
                  <th>รายละเอียดกิจกรรม</th>
                  <th>สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {activities.map((act) => (
                  <tr key={act.id} className="hover:bg-base-200/40 transition-colors">
                    <td className="text-xs opacity-70 whitespace-nowrap">{act.time}</td>
                    <td>
                      <span className={`badge badge-xs px-2 py-1.5 font-semibold text-[11px] ${
                        act.action === 'Inbound' ? 'badge-success' :
                        act.action === 'Outbound' ? 'badge-info' :
                        act.action === 'Stock Alert' ? 'badge-error' : 'badge-ghost'
                      }`}>
                        {act.action}
                      </span>
                    </td>
                    <td className="text-sm max-w-xs truncate md:max-w-none">{act.detail}</td>
                    <td>
                      <span className={`badge badge-circle badge-xs ${
                        act.status === 'success' ? 'badge-success' : 'badge-warning'
                      }`}></span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ระดับการใช้งานพื้นที่จัดเก็บ (Zone Capacity Storage Level) */}
        <div className="card bg-base-100 shadow border border-base-200 p-5">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <span>📦</span> อัตราการใช้พื้นที่คลังสินค้า (Zone Capacity)
          </h2>
          <div className="space-y-4">
            {stockLevels.map((level, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{level.zone}</span>
                  <span className={level.capacity > 90 ? 'text-error font-bold animate-pulse' : 'text-base-content'}>
                    {level.capacity}%
                  </span>
                </div>
                <progress 
                  className={`progress ${level.color} w-full h-2.5`} 
                  value={level.capacity} 
                  max="100"
                ></progress>
              </div>
            ))}
          </div>

          {/* กล่องข้อความแจ้งเตือนอัตโนมัติจากระบบ */}
          <div className="mt-6 p-4 bg-base-200/50 rounded-xl text-xs space-y-1.5 border border-base-300">
            <div className="font-bold text-base-content mb-1">💡 ข้อมูลวิเคราะห์จากระบบ:</div>
            <p className="opacity-80">• <span className="text-error font-semibold">Zone B (FMCG)</span> มีความหนาแน่นสูงเกิน 90% กรุณาวางแผนกระจายสินค้า</p>
            <p className="opacity-80">• มีสินค้าสต็อกต่ำที่ถึงกำหนดต้องสั่งเพิ่มอัตโนมัติ 3 รายการ</p>
          </div>
        </div>

      </div>
    </div>
  );
}