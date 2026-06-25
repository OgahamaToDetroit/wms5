// src/components/Products/index.jsx
import React, { useState, useEffect } from 'react';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const token = sessionStorage.getItem('token');
        const res = await fetch('/api/products', { headers: { 'Authorization': `Bearer ${token}` } });
        const json = await res.json();
        if (json.success) setProducts(json.products);
      } catch (err) { console.error(err); } finally { setLoading(false); }
    };
    fetchProducts();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-base-100/60 backdrop-blur-lg p-5 rounded-2xl shadow-sm border border-base-200">
        <div>
          <h1 className="text-2xl font-bold text-base-content">รายการสินค้า (Products Catalog)</h1>
          <p className="text-sm text-base-content/60 mt-1">ดูรายละเอียดสินค้าและแคตตาล็อกทั้งหมด</p>
        </div>
        <button className="btn btn-primary btn-sm shadow-md">➕ เพิ่มสินค้าใหม่</button>
      </div>

      {loading ? (
         <div className="flex justify-center p-20"><span className="loading loading-spinner loading-lg text-primary"></span></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((item) => (
            <div key={item.id} className="card bg-base-100/70 backdrop-blur-xl shadow-xl border border-base-200 overflow-hidden hover:-translate-y-1 transition-transform cursor-pointer group">
              <figure className="h-48 bg-white border-b border-base-200 relative overflow-hidden">
                <img src={`https://picsum.photos/seed/${item.sku}/400/300`} alt={item.name} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-2 right-2">
                  <span className={`badge font-semibold text-white shadow-sm ${item.stock > 20 ? 'badge-success' : item.stock > 0 ? 'badge-warning' : 'badge-error'}`}>{item.status}</span>
                </div>
              </figure>
              <div className="card-body p-5">
                <h2 className="card-title text-lg">{item.name}</h2>
                <div className="flex justify-between items-center mt-2">
                  <span className="font-mono text-sm text-base-content/60 bg-base-200 px-2 py-1 rounded">{item.sku}</span>
                  <span className="text-sm font-bold opacity-80">สต็อก: {item.stock}</span>
                </div>
                <div className="card-actions justify-end mt-4 pt-4 border-t border-base-200">
                  <button className="btn btn-ghost btn-sm text-primary">ดูรายละเอียด</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}