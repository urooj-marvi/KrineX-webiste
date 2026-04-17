# Factory Manager Device Persistence - Verification

## Current Status

✅ **Backend**: Devices are stored in MySQL database permanently
✅ **API Endpoint**: `/api/devices` returns all devices from database
✅ **Frontend**: Factory Manager fetches devices on page load using `deviceAPI.getAll()`

## How It Works

### 1. Device Registration Flow
When Installer/End Consumer/Shopkeeper scans a device:
```javascript
// Device is saved to database with registeredBy array
{
  qrCode: "24837534748799",
  itemName: "Solar pack",
  registeredBy: [
    {
      userId: 13,              // Numeric user ID
      userEmail: "user@example.com",
      userName: "Sadia",
      userRole: "installer",   // or "end-consumer" or "shopkeeper"
      registeredAt: "2025-01-15T10:30:00Z"
    }
  ]
}
```

### 2. Factory Manager Loading Flow
When Factory Manager dashboard loads:
```javascript
// FactoryDashboard.jsx - Line 260
const devicesRes = await deviceAPI.getAll();

// Backend returns ALL devices from database
// server.js - Line 1227
app.get('/api/devices', authenticateToken, async (req, res) => {
  const devices = await Device.findAll();
  res.json(devices);
});

// Frontend sets devices state
if (Array.isArray(devicesRes.data)) {
  setDevices(devicesRes.data);
}
```

### 3. Device Display Filter
Factory Manager shows devices registered by Installer, End Consumer, or Shopkeeper:
```javascript
// FactoryDashboard.jsx - Line 2865
if (device.registeredBy && Array.isArray(device.registeredBy)) {
  const hasInstallerOrEndConsumer = device.registeredBy.some(reg =>
    reg.userRole === 'installer' || 
    reg.userRole === 'end-consumer' || 
    reg.userRole === 'shopkeeper'
  );
  
  if (!hasInstallerOrEndConsumer) {
    return null; // Don't show this device
  }
}
```

## Current Database State

From debug script output:
```
📊 Total devices in database: 1

Device 1:
  QR Code: 24837534748799
  Item: Solar pack
  Registered By: Sadia (installer)
  Factory Manager visibility: YES ✅
```

## Testing Instructions

### Test 1: Verify Device Persistence After Page Reload

1. **Login as Factory Manager**
2. **Go to Device Dashboard tab**
3. **Check if device appears**: Should see device `24837534748799` (Solar pack)
4. **Refresh page (F5)**
5. **Verify device still appears** ✅

### Test 2: Verify Device Persistence After Server Restart

1. **Stop backend server** (Ctrl+C)
2. **Start backend server**: `cd react-landing-site/server && node server.js`
3. **Login as Factory Manager**
4. **Go to Device Dashboard tab**
5. **Verify device appears** ✅

### Test 3: Add New Device and Verify Persistence

1. **Login as Installer** (or End Consumer or Shopkeeper)
2. **Scan/Add a new device**
3. **Logout**
4. **Login as Factory Manager**
5. **Go to Device Dashboard tab**
6. **Verify new device appears** ✅
7. **Refresh page (F5)**
8. **Verify device still appears** ✅

## Expected Console Logs

### Frontend (Browser Console - F12):
```
✅ Configuration and inventory loaded from server
```

### Backend (Terminal):
```
📱 Fetching all devices: 1 found
[timestamp] GET /api/devices - 200 (XXms)
```

## Troubleshooting

### Problem: Devices not showing in Factory Manager after reload

**Possible Causes:**
1. Backend server not running
2. Frontend not fetching devices
3. Devices filtered out by role check
4. Browser cache issue

**Solutions:**

1. **Check backend is running:**
   ```bash
   # Should see: Server running on http://localhost:5000
   ```

2. **Check browser console (F12):**
   ```javascript
   // Should see devices being loaded
   console.log('Devices loaded:', devices);
   ```

3. **Check backend logs:**
   ```
   📱 Fetching all devices: X found
   ```

4. **Run debug script:**
   ```bash
   cd react-landing-site/server
   node debug_current_state.js
   ```

5. **Hard refresh browser:**
   ```
   Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
   ```

### Problem: Devices showing but disappearing after reload

**This should NOT happen** because:
- Devices are stored in MySQL database (permanent storage)
- Factory Manager fetches from database on every page load
- No localStorage or session storage is used for devices

**If this happens:**
1. Check if backend server restarted and lost connection to database
2. Check if database credentials are correct in `.env` file
3. Run debug script to verify devices are in database
4. Check browser console for API errors

## Database Verification

To verify devices are actually in the database:

```bash
cd react-landing-site/server
node debug_current_state.js
```

Expected output:
```
📊 Total devices in database: X

Device 1:
  QR Code: XXXXXXXXXX
  Item: XXXX
  Registered By: [users]
  Factory Manager visibility: YES ✅
```

## Summary

✅ **Devices ARE stored in database permanently**
✅ **Factory Manager DOES fetch from database on page load**
✅ **Devices SHOULD persist after page reload**
✅ **Devices SHOULD persist after server restart**

If devices are disappearing, it's likely:
- Backend server not running
- Database connection issue
- Browser cache issue (hard refresh needed)

**Status**: System is correctly configured for device persistence
**Next**: Test with actual Factory Manager login to verify
