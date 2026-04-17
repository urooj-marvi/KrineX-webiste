# Shopkeeper Dashboard Fix - Complete Solution

## Issues Fixed

### Issue 1: Factory Manager seeing shopkeeper-scanned devices ✅
**Problem:** Factory Manager's device page was showing ALL devices including those scanned only by shopkeepers.

**Solution:** Added filter to exclude devices that are ONLY registered by shopkeepers. Factory Manager now only sees devices registered by installers or end consumers.

**Changes:**
- Updated `FactoryDashboard.jsx` device filtering logic (2 places: badge count and table body)
- Added check: `hasInstallerOrEndConsumer` before displaying device
- Devices with mixed registrations (shopkeeper + installer/end-consumer) will still show

### Issue 2: Shopkeeper dashboard data disappearing after reload ✅
**Problem:** Devices and notifications disappeared after page reload or re-login.

**Root Cause:** Backend API was only checking `reg.userId` for numeric IDs, but we're now using email addresses as userId.

**Solution:** Updated backend API to check BOTH `userId` and `userEmail` fields for matching.

**Changes:**
- Updated `server.js` `/api/devices/user/:userId` endpoint
- Now checks: `reg.userId === userId || reg.userEmail === userId`
- Backward compatible with both numeric IDs and email addresses

## Files Modified

1. **react-landing-site/src/components/FactoryDashboard.jsx**
   - Line ~2900: Added shopkeeper exclusion filter (badge count)
   - Line ~3000: Added shopkeeper exclusion filter (table body)

2. **react-landing-site/src/components/ShopkeeperDashboard.jsx**
   - Line ~40: Updated to use email as primary identifier
   - Line ~280: Updated device registration to use email consistently
   - Added detailed console logging

3. **react-landing-site/server/server.js**
   - Line ~1240: Updated device filtering to check both userId and userEmail

## How to Test

### Test 1: Factory Manager - Shopkeeper Devices Hidden

1. **Setup:**
   - Have a shopkeeper scan a device (Device A)
   - Have an installer scan a different device (Device B)
   - Have an end consumer scan another device (Device C)

2. **Test:**
   - Login as Factory Manager
   - Go to "Active Devices" page
   - You should see Device B and Device C
   - You should NOT see Device A (shopkeeper-only device)

3. **Expected Result:**
   ```
   ✅ Device B (installer) - VISIBLE
   ✅ Device C (end consumer) - VISIBLE
   ❌ Device A (shopkeeper only) - HIDDEN
   ```

### Test 2: Shopkeeper Dashboard Persistence

1. **Add a device:**
   ```bash
   # Start backend
   cd react-landing-site/server
   node server.js
   
   # In another terminal, start frontend
   cd react-landing-site
   npm run dev
   ```

2. **Login as shopkeeper and add device:**
   - Click "Add Device"
   - Scan or enter QR code
   - Device appears in Device Dashboard

3. **Check browser console:**
   ```
   🔍 Loading devices for user: shopkeeper@example.com
   📱 Device API response: { devices: [...] }
   ✅ Loaded devices: 1
   👤 Registering device for user: { userId: "shopkeeper@example.com", ... }
   📝 Registering device: QR-123
   ✅ Device registered successfully
   ```

4. **Reload page (F5):**
   - Device should still be visible
   - Notifications should still be visible
   - Check console for successful loading

5. **Logout and login again:**
   - Device should still be visible
   - Notifications should still be visible

6. **Check backend logs:**
   ```
   🔍 Fetching devices for user: shopkeeper@example.com
   ✅ Found 1 devices for user shopkeeper@example.com
      Devices: QR-123
   ```

### Test 3: Database Verification

Run the persistence test:
```bash
cd react-landing-site/server
node test_device_persistence.js
```

Expected output:
```
📊 Current devices in database: X

📱 Devices in database:

Device 1:
  QR Code: QR-123
  Item: 12V Battery
  Registered By: [{"userId":"shopkeeper@example.com",...}]
  Created: 2024-01-15

👥 Devices grouped by user:

  User shopkeeper@example.com: 1 device(s)
    QR Codes: QR-123
```

## Troubleshooting

### Problem: Shopkeeper devices still showing in Factory Manager

**Check:**
1. Make sure you restarted the frontend after the fix
2. Clear browser cache (Ctrl+Shift+Delete)
3. Check console for errors
4. Verify the device has `registeredBy` array with roles

**Debug:**
```javascript
// Add this to FactoryDashboard.jsx before filtering
console.log('All devices:', devices.map(d => ({
  qr: d.qrCode,
  roles: d.registeredBy?.map(r => r.userRole)
})));
```

### Problem: Shopkeeper dashboard still empty after reload

**Check:**
1. Backend is running: `node react-landing-site/server/server.js`
2. Check backend logs for device loading
3. Check browser console for errors
4. Verify user email is correct

**Debug:**
```javascript
// Add this to ShopkeeperDashboard.jsx in loadDevices
console.log('User object:', user);
console.log('Using userId:', user?.email || user?.id);
```

**Test backend directly:**
```bash
# Get your auth token from browser localStorage
# Then test the API:
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/devices/user/shopkeeper@example.com
```

### Problem: "Error loading devices" in console

**Possible causes:**
1. Backend not running
2. Database connection issue
3. Authentication token expired

**Solutions:**
1. Restart backend: `node react-landing-site/server/server.js`
2. Check MySQL is running
3. Logout and login again to get fresh token

## Database Schema

The `installer_device` table stores devices with this structure:

```sql
CREATE TABLE installer_device (
  id INT PRIMARY KEY AUTO_INCREMENT,
  qrCode VARCHAR(255) UNIQUE,
  itemName VARCHAR(255),
  manufacturer VARCHAR(255),
  category VARCHAR(255),
  watt VARCHAR(255),
  cells VARCHAR(255),
  bms VARCHAR(255),
  numberOfCells VARCHAR(255),
  volts VARCHAR(255),
  warehouse VARCHAR(255),
  dispatchDate VARCHAR(255),
  productionDate VARCHAR(255),
  registeredBy JSON,  -- Array of registration objects
  createdAt DATETIME,
  updatedAt DATETIME
);
```

The `registeredBy` JSON field contains:
```json
[
  {
    "userId": "shopkeeper@example.com",
    "userEmail": "shopkeeper@example.com",
    "userName": "John Shopkeeper",
    "userRole": "shopkeeper",
    "registeredAt": "2024-01-15T10:30:00.000Z"
  },
  {
    "userId": "installer@example.com",
    "userEmail": "installer@example.com",
    "userName": "Jane Installer",
    "userRole": "installer",
    "registeredAt": "2024-01-16T14:20:00.000Z"
  }
]
```

## Key Points

1. **Factory Manager View:**
   - Shows devices registered by installers OR end consumers
   - Hides devices registered ONLY by shopkeepers
   - If a device is registered by both shopkeeper AND installer, it WILL show

2. **Shopkeeper View:**
   - Shows only devices registered by the logged-in shopkeeper
   - Data persists in MySQL database
   - Uses email as primary identifier

3. **Data Persistence:**
   - All devices are stored permanently in MySQL
   - Database uses `alter: true` to preserve data
   - No data loss on server restart

4. **User Identification:**
   - Primary: `user.email` (string)
   - Fallback: `user.id` (numeric)
   - Backend checks both for compatibility

## Summary

Both issues are now fixed:

✅ **Issue 1:** Factory Manager no longer sees shopkeeper-only devices
✅ **Issue 2:** Shopkeeper dashboard data persists after reload/login

The fixes ensure:
- Proper role-based device visibility
- Consistent user identification
- Permanent data storage in MySQL
- Better error logging for debugging
