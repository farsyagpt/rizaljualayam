/**
 * NASHTY POS - Backend API Integration
 * This file connects the POS mockup with the backend API
 */

// Configuration
const API_BASE = 'http://localhost:3000/api';
const OUTLET_ID = '185fade6-8030-4b08-899e-6bcd24e4fe65'; // From database

// Global state (will override mockup's hardcoded data)
window.API_STAFF = [];
window.API_MENU = [];
window.API_CATS = [];
window.currentShiftId = null;

// ======================
// API Helper Functions
// ======================

async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Request failed');
    }

    return data;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
}

// ======================
// Load Staff from Backend
// ======================

async function loadStaffFromBackend() {
  try {
    console.log('Loading staff from backend...');
    const data = await apiRequest(`/auth/staff/${OUTLET_ID}`);
    
    // Map backend staff to mockup format
    window.API_STAFF = data.data.map(s => ({
      id: s.id,
      name: s.name,
      role: s.role === 'kasir' ? 'Kasir' : 
            s.role === 'manager' ? 'Manager' : 
            s.role === 'owner' ? 'Owner' : s.role,
      pin: '', // Don't store PIN in frontend
      color: s.role === 'owner' ? '#A855F7' : 
             s.role === 'manager' ? '#3B82F6' : '#E4540C'
    }));

    console.log('✅ Loaded staff:', window.API_STAFF);

    // Override mockup's STAFF array
    if (typeof STAFF !== 'undefined') {
      STAFF.length = 0;
      STAFF.push(...window.API_STAFF);
    }

    // Re-render staff grid if function exists
    if (typeof renderStaffGrid === 'function') {
      renderStaffGrid();
    }

    return window.API_STAFF;
  } catch (error) {
    console.error('❌ Failed to load staff:', error);
    alert('Gagal memuat daftar staf. Menggunakan data demo.');
    return [];
  }
}

// ======================
// Load Menu from Backend
// ======================

async function loadMenuFromBackend() {
  try {
    console.log('Loading menu from backend...');
    const data = await apiRequest(`/menu/items/${OUTLET_ID}`);
    
    window.API_MENU = data.data || [];
    console.log('✅ Loaded menu items:', window.API_MENU.length);

    // Also load categories
    const catData = await apiRequest(`/menu/categories/${OUTLET_ID}`);
    window.API_CATS = catData.data || [];
    console.log('✅ Loaded categories:', window.API_CATS.length);

    return { menu: window.API_MENU, categories: window.API_CATS };
  } catch (error) {
    console.error('❌ Failed to load menu:', error);
    alert('Gagal memuat menu. Menggunakan data demo.');
    return { menu: [], categories: [] };
  }
}

// ======================
// Enhanced Login Function
// ======================

window.doLoginWithBackend = async function(userId, pin) {
  try {
    console.log('Attempting login with backend...');
    
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ userId, pin })
    });

    if (data.success) {
      console.log('✅ Login successful:', data.data);
      
      // Store user in global scope
      window.currentUser = data.data;
      
      // Check for active shift
      try {
        const shiftData = await apiRequest(`/shifts/active/${userId}`);
        
        if (shiftData.success && shiftData.data) {
          window.currentShiftId = shiftData.data.id;
          console.log('✅ Active shift found:', window.currentShiftId);
        } else {
          console.log('⚠️  No active shift, will need to start one');
          // TODO: Show shift start modal
        }
      } catch (shiftError) {
        console.warn('Could not check shift status:', shiftError);
      }

      return data.data;
    } else {
      throw new Error(data.error || 'Login failed');
    }
  } catch (error) {
    console.error('❌ Login failed:', error);
    throw error;
  }
};

// ======================
// Submit Order to Backend
// ======================

window.submitOrderToBackend = async function(orderData) {
  try {
    console.log('Submitting order to backend...', orderData);
    
    // Map to backend format
    const backendOrder = {
      outletId: OUTLET_ID,
      userId: window.currentUser.id,
      shiftId: window.currentShiftId,
      orderType: orderData.orderType || 'dine-in',
      tableNo: orderData.tableNo || null,
      items: orderData.items.map(item => ({
        menuItemId: item.id,
        quantity: item.qty,
        unitPrice: item.p,
        subtotal: item.p * item.qty,
        notes: item.notes || null,
        modifiers: item.modifiers || []
      })),
      subtotal: orderData.subtotal,
      discount: orderData.discount || 0,
      tax: orderData.tax,
      serviceCharge: orderData.serviceCharge,
      total: orderData.total,
      paymentMethod: orderData.paymentMethod,
      notes: orderData.notes || null
    };

    const data = await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(backendOrder)
    });

    console.log('✅ Order created:', data.data);
    return data.data;
  } catch (error) {
    console.error('❌ Failed to submit order:', error);
    throw error;
  }
};

// ======================
// Load Order History
// ======================

window.loadOrderHistoryFromBackend = async function() {
  try {
    console.log('Loading order history...');
    
    const data = await apiRequest(`/orders/${OUTLET_ID}?limit=50`);
    
    if (data.success) {
      console.log('✅ Loaded orders:', data.data.length);
      return data.data;
    }
    
    return [];
  } catch (error) {
    console.error('❌ Failed to load order history:', error);
    return [];
  }
};

// ======================
// Fix calcT() - Accurate Calculation
// ======================

window.calcTAccurate = function(cart, discount) {
  // Subtotal: sum all items (harga × qty)
  const sub = cart.reduce((sum, item) => {
    return sum + (item.p * item.qty);
  }, 0);
  
  // Discount: tidak boleh melebihi subtotal
  const disc = Math.min(discount, sub);
  
  // Base amount setelah diskon
  const base = sub - disc;
  
  // Pajak 11% - round to nearest integer
  const tax = Math.round(base * 0.11);
  
  // Service charge 5% - round to nearest integer
  const svc = Math.round(base * 0.05);
  
  // Grand total
  const grand = base + tax + svc;
  
  return {
    sub,      // Subtotal sebelum diskon
    disc,     // Nilai diskon
    base,     // Subtotal setelah diskon
    tax,      // Pajak 11%
    svc,      // Service charge 5%
    grand     // Total akhir
  };
};

// ======================
// Initialize on Page Load
// ======================

window.initPOSBackend = async function() {
  console.log('🚀 Initializing POS with backend API...');
  console.log('API Base:', API_BASE);
  console.log('Outlet ID:', OUTLET_ID);
  
  try {
    // Load staff first (needed for login screen)
    await loadStaffFromBackend();
    
    // Staff loaded, login screen ready
    console.log('✅ POS Backend Integration Ready!');
    console.log('📝 Available functions:');
    console.log('  - doLoginWithBackend(userId, pin)');
    console.log('  - submitOrderToBackend(orderData)');
    console.log('  - loadOrderHistoryFromBackend()');
    console.log('  - calcTAccurate(cart, discount)');
    
  } catch (error) {
    console.error('❌ Failed to initialize POS backend:', error);
  }
};

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', window.initPOSBackend);
} else {
  window.initPOSBackend();
}

console.log('✅ POS Integration Script Loaded');
