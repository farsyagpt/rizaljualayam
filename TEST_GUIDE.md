# Testing Guide - NASHTY POS Integration

## ✅ System Status

### Backend Server
- **Status:** ✅ Running
- **URL:** http://localhost:3000
- **API Base:** http://localhost:3000/api
- **Health Check:** http://localhost:3000/api/health

### Frontend Server
- **Status:** ✅ Running
- **URL:** http://localhost:5173
- **POS:** http://localhost:5173/NASHTY_POS_Mockup.html

### Database
- **Type:** SQLite
- **Location:** `backend/data/nashtypos.db`
- **Outlet ID:** `185fade6-8030-4b08-899e-6bcd24e4fe65`

---

## 🔑 Test Credentials

### Available Staff (from backend):

| Name | Role | User ID |
|------|------|---------|
| Reza | Owner | `6c936f42-c559-45c9-9426-4686298187ae` |
| Budi | Manager | `88bad404-d3be-436c-b27c-a322ddc04dea` |
| Andi | Kasir | `5bf5d601-e08d-4902-a6c7-73fbc9caaf2b` |
| Sari | Kasir | `2cea0a97-1785-4f89-b85d-cdee4938e295` |

**PIN untuk semua:** `1234` (seeded dari backend)

---

## 📝 Test Steps

### Step 1: Open POS Application

1. Open browser
2. Navigate to: `http://localhost:5173/NASHTY_POS_Mockup.html`
3. You should see the login screen

### Step 2: Check Browser Console

Press F12 to open browser console. You should see:

```
✅ POS Integration Script Loaded
🚀 Initializing POS with backend API...
API Base: http://localhost:3000/api
Outlet ID: 185fade6-8030-4b08-899e-6bcd24e4fe65
Loading staff from backend...
✅ Loaded staff: [Array of 4 staff members]
✅ POS Backend Integration Ready!
📝 Available functions:
  - doLoginWithBackend(userId, pin)
  - submitOrderToBackend(orderData)
  - loadOrderHistoryFromBackend()
  - calcTAccurate(cart, discount)
```

### Step 3: Test Login (via Console)

In browser console, test login:

```javascript
// Test login for Andi (Kasir)
await doLoginWithBackend('5bf5d601-e08d-4902-a6c7-73fbc9caaf2b', '1234');
```

Expected output:
```
Attempting login with backend...
✅ Login successful: {id: "...", name: "Andi (Kasir)", role: "kasir", outlet_id: "..."}
```

### Step 4: Test Staff Loading

Staff should automatically load from backend and replace the hardcoded `STAFF` array.

Check in console:
```javascript
console.log('Staff from backend:', STAFF);
console.log('API_STAFF:', window.API_STAFF);
```

### Step 5: Test Calculation Function

Test the accurate calculation function:

```javascript
// Test case 1: Rp 100.000 tanpa diskon
const testCart1 = [{ p: 100000, qty: 1 }];
const result1 = calcTAccurate(testCart1, 0);
console.log('Test 1:', result1);
// Expected: {sub: 100000, disc: 0, base: 100000, tax: 11000, svc: 5000, grand: 116000}

// Test case 2: Rp 100.000 dengan diskon Rp 10.000
const testCart2 = [{ p: 100000, qty: 1 }];
const result2 = calcTAccurate(testCart2, 10000);
console.log('Test 2:', result2);
// Expected: {sub: 100000, disc: 10000, base: 90000, tax: 9900, svc: 4500, grand: 104400}

// Test case 3: Multiple items
const testCart3 = [
  { p: 55000, qty: 2 },
  { p: 22000, qty: 1 }
];
const result3 = calcTAccurate(testCart3, 0);
console.log('Test 3:', result3);
// Expected: {sub: 132000, disc: 0, base: 132000, tax: 14520, svc: 6600, grand: 153120}
```

---

## 🔍 What Was Integrated

### ✅ Completed

1. **Backend API Integration Script** (`pos-integration.js`)
   - Loads staff from backend
   - Enhanced login function
   - Order submission function
   - Order history loading
   - Accurate calculation function

2. **Added to POS Mockup**
   - Script included in HTML `<head>`
   - Automatically initializes on page load

3. **Available Functions**
   - `window.doLoginWithBackend(userId, pin)` - Login via backend API
   - `window.submitOrderToBackend(orderData)` - Submit order to backend
   - `window.loadOrderHistoryFromBackend()` - Load order history
   - `window.calcTAccurate(cart, discount)` - Accurate calculation with correct rounding

### ⏳ Next Steps (Manual Integration Needed)

These need to be manually integrated into the mockup's existing functions:

1. **Replace `doLogin()` function**
   - Current: Uses hardcoded PIN comparison
   - Need: Call `doLoginWithBackend()` instead

2. **Replace `calcT()` function**
   - Current: May have floating-point errors
   - Need: Use `calcTAccurate()` instead

3. **Update `submitOrder()` function**
   - Current: Only pushes to HISTORY array
   - Need: Call `submitOrderToBackend()` first

4. **Load menu from backend**
   - Add call to `/menu/items/:outletId`
   - Replace hardcoded MENU array

---

## 🐛 Troubleshooting

### Problem: Staff not loading

**Check:**
1. Backend running? `curl http://localhost:3000/api/health`
2. CORS enabled? Check backend console
3. Check browser console for errors

**Solution:**
```javascript
// Manually reload staff
await loadStaffFromBackend();
```

### Problem: Login not working

**Check:**
1. Correct User ID from database
2. Correct PIN (default: '1234')
3. Backend logs for errors

**Test in console:**
```javascript
// Get all staff first
fetch('http://localhost:3000/api/auth/staff/185fade6-8030-4b08-899e-6bcd24e4fe65')
  .then(r => r.json())
  .then(d => console.log(d));
```

### Problem: Calculation wrong

**Test:**
```javascript
// Compare old vs new
const cart = [{ p: 100000, qty: 1 }];
console.log('Old calcT:', calcT()); // If defined
console.log('New calcTAccurate:', calcTAccurate(cart, 10000));
```

---

## 📊 Backend API Endpoints (Quick Reference)

```javascript
// Auth
GET  /api/auth/staff/:outletId
POST /api/auth/login
GET  /api/auth/outlets

// Menu
GET /api/menu/categories/:outletId
GET /api/menu/items/:outletId

// Orders
POST  /api/orders
GET   /api/orders/:outletId
PATCH /api/orders/:orderId/status

// Shifts
POST /api/shifts/start
POST /api/shifts/end
GET  /api/shifts/active/:userId
```

---

## ✅ Success Criteria

Integration is successful when:

1. ✅ Browser console shows "POS Backend Integration Ready!"
2. ✅ Staff array populated from backend (check `console.log(STAFF)`)
3. ✅ Login via console works (`doLoginWithBackend(userId, pin)`)
4. ✅ Calculation function returns correct values
5. ⏳ Login via UI works (need to integrate button click)
6. ⏳ Menu loads from backend
7. ⏳ Order submission works
8. ⏳ Order history loads from backend

---

## 🎯 Current Progress

**Phase 1: Backend Integration** - ✅ COMPLETE
- Backend API running
- Frontend server running
- Integration script created
- Script loaded in HTML

**Phase 2: UI Integration** - ⏳ IN PROGRESS
- Need to connect UI buttons to backend functions
- Need to replace hardcoded data
- Need to test full order flow

**Phase 3: Testing** - ⏳ PENDING
- End-to-end order flow
- Multi-user testing
- Error handling
- Edge cases

---

**Test URL:** http://localhost:5173/NASHTY_POS_Mockup.html  
**Backend:** http://localhost:3000  
**Status:** ✅ Ready for Testing!
