// src/components/Inventory/index.jsx
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchApi } from '../../utils/api'; // นำเข้าฟังก์ชัน API กลางที่เราสร้างไว้

export default function Inventory() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams(); 
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');

  const [requestModal, setRequestModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [reqQty, setReqQty] = useState('');
  const [reqProject, setReqProject] = useState('');

  // 🛡️ เพิ่ม Effect ล็อคพื้นหลังเวลาเปิด Modal (Phase 1.2)
  useEffect(() => {
    if (requestModal) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => document.body.classList.remove('modal-open'); // Cleanup ตอนปิดหรือเปลี่ยนหน้า
  }, [requestModal]);

  // 📡 ฟังก์ชันดึงข้อมูลสินค้า โดยใช้ fetchApi แทน fetch ปกติ (Phase 1.1)
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const json = await fetchApi('/api/products'); 
      if (json.success) setData(json.products);
    } catch (err) { 
      console.error('Fetch products error:', err); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { fetchProducts(); }, []);
  useEffect(() => { setSearchTerm(searchParams.get('search') || ''); }, [searchParams]);

  const filteredData = data.filter(item => 
    item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openRequestModal = (item) => {
    setSelectedProduct(item);
    setReqQty('');
    setReqProject('');
    setRequestModal(true);
  };

  // 📡 ฟังก์ชันส่งคำขอเบิก โดยใช้ fetchApi แทน (Phase 1.1)
  const submitOutboundRequest = async (e) => {
    e.preventDefault();
    
    // บังคับตรวจสอบความถูกต้องของข้อมูล (Validation)
    if (!reqQty || Number(reqQty) <= 0) {
      return alert('กรุณาระบุจำนวนที่ต้องการเบิกให้ถูกต้อง (ต้องมากกว่า 0)');
    }
    if (Number(reqQty) > selectedProduct.stock) {
      return alert('จำนวนเบิกเกินสต็อกที่มีอยู่!');
    }
    if (!reqProject || reqProject.trim() === '') {
      return alert('⚠️ กรุณาระบุชื่อโปรเจกต์ หรือเหตุผลการเบิกทุกครั้ง!');
    }

    try {
      const json = await fetchApi('/api/transactions/request', {
        method: 'POST',
        body: JSON.stringify({
          productId: selectedProduct.id,
          sku: selectedProduct.sku,
          productName: selectedProduct.name,
          quantity: reqQty,
          project: reqProject
        })
      });

      if (json.success) {
        alert('ส่งคำขอเบิกสินค้าสำเร็จ รอแอดมินอนุมัติครับ');
        setRequestModal(false);
      } else {
        alert(json.message);
      }
    } catch (err) { 
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ'); 
    }
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-base-100/60 backdrop-blur-lg p-5 rounded-2xl shadow-sm border border-base-200">
        <div>
          <h1 className="text-2xl font-bold text-base-content">สินค้าคงคลัง (Inventory)</h1>
          <p className="text-sm text-base-content/60 mt-1">กดที่ปุ่มขอเบิกสินค้า เพื่อส่งคำขอให้ผู้จัดการอนุมัติ</p>
        </div>
      </div>

      <div className="card bg-base-100/70 backdrop-blur-xl shadow-xl border border-base-200 overflow-hidden min-h-[400px]">
        <div className="p-4 border-b border-base-200 flex justify-between items-center bg-base-200/30">
          <input 
            type="text" placeholder="🔍 ค้นหา SKU หรือ ชื่อ..." 
            className="input input-sm input-bordered w-full max-w-xs bg-base-100/50"
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="overflow-x-auto">
          {loading ? (
             <div className="flex justify-center p-10"><span className="loading loading-spinner text-primary"></span></div>
          ) : (
            <table className="table table-sm lg:table-md w-full">
              <thead className="bg-base-200/50">
                <tr><th>รูปภาพ</th><th>SKU</th><th>ชื่อสินค้า</th><th>คงเหลือ</th><th>สถานะ</th><th>เบิกสินค้า</th></tr>
              </thead>
              <tbody>
                {filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-base-200/40">
                    <td><div className="avatar"><div className="w-10 h-10 rounded-lg border border-base-300 bg-white"><img src={`https://picsum.photos/seed/${item.sku}/100/100`} alt={item.name} /></div></div></td>
                    <td className="font-mono text-xs font-semibold">{item.sku}</td>
                    <td className="font-medium">{item.name}</td>
                    <td className="font-bold">{item.stock}</td>
                    <td>
                      <span className={`badge badge-sm font-semibold shadow-sm ${item.stock > 20 ? 'badge-success text-white' : item.stock > 0 ? 'badge-warning text-white' : 'badge-error text-white'}`}>{item.status}</span>
                    </td>
                    <td>
                      <button onClick={() => openRequestModal(item)} disabled={item.stock === 0} className="btn btn-primary btn-xs shadow-sm">
                        ขอเบิก (Request)
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-10 text-base-content/50">ไม่พบข้อมูลสินค้า</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ─── Modal ขอเบิกสินค้า (เรียกใช้คลาส stable-popup-container) ─── */}
      {requestModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center backdrop-blur-md transition-all duration-300 bg-black/20">
          <div className="stable-popup-container bg-base-100/95 backdrop-blur-xl p-6 rounded-3xl border border-base-200 shadow-[0_20px_50px_rgba(0,0,0,0.15)] animate-fade-in">
            <h3 className="font-bold text-lg text-primary border-b border-base-200 pb-3 mb-4 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
              ส่งคำขอเบิกสินค้า (Request)
            </h3>
            
            <form onSubmit={submitOutboundRequest} className="space-y-4">
              <div className="bg-base-200/50 p-4 rounded-2xl border border-base-200/50">
                <p className="text-sm font-semibold text-base-content/80">สินค้า: <span className="font-bold text-base-content">{selectedProduct?.sku} - {selectedProduct?.name}</span></p>
                <p className="text-sm font-semibold text-base-content/80 mt-1 flex justify-between items-center">
                  คงเหลือในสต็อก: <span className="badge badge-success text-white shadow-sm font-bold px-3 py-3">{selectedProduct?.stock} ชิ้น</span>
                </p>
              </div>
              
              <div className="form-control w-full">
                <label className="label text-xs font-bold opacity-80">จำนวนที่ต้องการเบิก (ชิ้น) <span className="text-error">*</span></label>
                <input 
                  type="number" min="1" max={selectedProduct?.stock} required 
                  className="input input-bordered w-full bg-base-100/50 focus:bg-base-100 focus:ring-2 focus:ring-primary/50 transition-all rounded-xl" 
                  value={reqQty} onChange={e => setReqQty(e.target.value)} 
                />
              </div>

              <div className="form-control w-full">
                <label className="label text-xs font-bold opacity-80">นำไปใช้ในโปรเจกต์ / เหตุผลการเบิก <span className="text-error">*</span></label>
                <textarea 
                  required className="textarea textarea-bordered h-24 bg-base-100/50 focus:bg-base-100 focus:ring-2 focus:ring-primary/50 transition-all rounded-xl" 
                  placeholder="ระบุชื่อโปรเจกต์ หรือเหตุผล..." 
                  value={reqProject} onChange={e => setReqProject(e.target.value)}
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-base-200">
                <button type="button" className="btn btn-ghost rounded-xl hover:bg-base-200" onClick={() => setRequestModal(false)}>ยกเลิก</button>
                <button type="submit" className="btn btn-primary text-white shadow-lg shadow-primary/30 rounded-xl px-6 hover:-translate-y-0.5 transition-transform">ส่งคำขอเบิก</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}