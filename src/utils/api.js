// src/utils/api.js

/**
 * ฟังก์ชันกลางสำหรับเรียกใช้ API ในระบบ
 * ช่วยจัดการเรื่อง Headers, การแนบ Token, และ Error Handling ให้โดยอัตโนมัติ
 * @param {string} endpoint - API path หรือ URL (เช่น '/api/products')
 * @param {object} options - Fetch options (method, body, headers เพิ่มเติม ฯลฯ)
 * @returns {Promise<any>} - ข้อมูล JSON ที่ได้จาก API
 */
export const fetchApi = async (endpoint, options = {}) => {
  // 1. ดึง Token จากระบบ
  const token = sessionStorage.getItem('token');
  
  // 2. ตั้งค่า Headers พื้นฐาน
  const defaultHeaders = {
    'Content-Type': 'application/json',
    // ถ้ามี token ให้แนบ Authorization header ไปด้วยอัตโนมัติ
    ...(token && { 'Authorization': `Bearer ${token}` })
  };

  try {
    // 3. ทำการเรียก API
    const response = await fetch(endpoint, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers, // อนุญาตให้เขียนทับ headers ได้ถ้าจำเป็นในบาง API
      },
    });

    // 4. จัดการกรณีที่ Response ไม่สำเร็จ (HTTP Status ไม่ใช่ 2xx)
    if (!response.ok) {
      // กรณี Token หมดอายุ หรือไม่ได้รับอนุญาต (401 Unauthorized / 403 Forbidden)
      if (response.status === 401 || response.status === 403) {
        console.warn('⚠️ สิทธิ์การเข้าถึงมีปัญหา หรือ Token หมดอายุ กำลังพากลับไปหน้า Login...');
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('currentUser'); 
        window.location.href = '/login'; // บังคับเด้งกลับไปหน้า Login ทันที
      }
      
      // โยน Error ออกไปเพื่อให้ try-catch ของแต่ละ Component จัดการต่อ (เช่น การแสดง Popup Alert)
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    // 5. จัดการกรณี API ตอบกลับเป็น 204 No Content (เช่น การกดลบข้อมูลสำเร็จแต่ไม่มี JSON ตอบกลับมา)
    if (response.status === 204) {
      return { success: true };
    }

    // 6. แปลงและส่งคืนข้อมูล JSON
    return await response.json();

  } catch (error) {
    // ดักจับ Error ที่เกิดจาก Network หรือข้อผิดพลาดอื่นๆ
    console.error(`🚨 [fetchApi] Error at ${endpoint}:`, error);
    throw error;
  }
};