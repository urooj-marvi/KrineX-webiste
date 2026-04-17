# Debug Guide - Why Issues Are Not Resolved

## CRITICAL: You MUST restart the backend server!

The code changes are in the files, but **the server needs to be restarted** for them to take effect.

## Step-by-Step Fix

### Step 1: Stop the Backend Server

If the backend is running, stop it:
- Press `Ctrl+C` in the terminal where `node server.js` is running
- Or close that terminal window

### Step 2: Restart the Backend Server

```bash
cd react-landing-site/server
node server.js
```

You should see:
```
✅ MySQL Connection established successfully.
✅ Database models synchronized.
🚀 Server running on port 5000
```

### Step 3: Hard Refresh the Frontend

In your browser:
- Press `Ctrl+Shift+R` (Windows/Linux)
- Or `Cmd+Shift+R` (Mac)
- Or open DevTools (F12) → Right-click refresh button → "Empty Cache and Hard Reload"

### Step 4: Clear Browser Storage (if still not working)

1. Open DevTools (F12)
2. Go to "Application" tab
3. Click "Clear storage" on the left
4. Click "Clear site data" button
5. Refresh the page

## Verify the Fixes

### Issue 1: Factory Manager - Shopkeeper Devices

**Test:**
1. Open browser console (F12)
2. Login as Factory Manager
3. Go to "Active Devices" page
4. In console, type:
```javascript
// Check what devices are loaded
console.log('All devices:', window.devices);
```

**Expected behavior:**
- Devices with ONLY shopkeeper registrations should NOT appear
- Devices with installer or end-consumer registrations SHOULD appear

**Debug in console:**
```javascript
// Add this temporarily to FactoryDashboard.jsx before the filter
console.log('Devices before filter:', devices.map(d => ({
  qr: d.qrCode,
  roles: d.registeredBy?.map(r => r.userRole),
  hasInstaller: d.registeredBy?.some(r => r.userRole === 'installer'),
  hasEndConsumer: d.registeredBy?.some(r => r.userRole === 'end-consumer'),
  hasShopkeeper: d.registeredBy?.some(r => r.userRole === 'shopkeeper')
})));
```

### Issue 2: Shopkeeper Dashboard - Data Disappearing

**Test:**
1. Open browser console (F12)
2. Login as Shopkeeper
3. Look for these logs:
```
🔍 Loading devices for user: [email]
📱 Device API response: {...}
✅ Loaded devices: X
```

**If you DON'T see these logs:**
- The ShopkeeperDashboard component didn't reload
- Try hard refresh (Ctrl+Shift+R)

**If you see "❌ Error loading devices":**
- Check the error message
- Backend might not be running
- Database connection issue

**Backend logs to check:**
```
🔍 Fetching devices for user: [email]
✅ Found X devices for user [email]
   Devices: QR-123, QR-456
```

**If backend shows "Found 0 devices":**
- The devices might not be in the database
- Or the userId doesn't match

## Common Problems

### Problem 1: "Changes not taking effect"

**Cause:** Backend server not restarted

**Solution:**
```bash
# Stop the server (Ctrl+C)
# Start it again
cd react-landing-site/server
node server.js
```

### Problem 2: "Shopkeeper devices still showing in Factory Manager"

**Cause:** Browser cache or code not reloaded

**Solution:**
1. Hard refresh: Ctrl+Shift+R
2. Check console for errors
3. Verify the filter code is running:
```javascript
// Add this to FactoryDashboard.jsx line 2902
console.log('Filtering device:', device.qrCode, 'registeredBy:', device.registeredBy);
```

### Problem 3: "Shopkeeper dashboard empty after reload"

**Possible causes:**
1. Backend not running
2. Wrong userId being used
3. Devices not in database

**Debug steps:**

**A. Check backend is running:**
```bash
# In a new terminal
curl http://localhost:5000/api/devices
```

If you get "Connection refused" → Backend is not running

**B. Check what userId is being used:**

Add this to ShopkeeperDashboard.jsx line 42:
```javascript
console.log('🔍 User object:', user);
console.log('🔍 Using userId:', user?.email || user?.id);
```

**C. Check database directly:**

```bash
cd react-landing-site/server
node test_device_persistence.js
```

This will show you what's actually in the database.

### Problem 4: "Backend shows 'Found 0 devices'"

**Cause:** userId mismatch

**Debug:**

Add this to server.js line 1245:
```javascript
console.log('🔍 Looking for userId:', userId);
console.log('🔍 All devices:', devices.map(d => ({
  qr: d.qrCode,
  registeredBy: d.registeredBy
})));
```

Then check if the userId in the request matches the userId in the registeredBy array.

## Manual Verification

### Check 1: Verify code changes are in the files

```bash
# Check FactoryDashboard has the filter
grep -n "EXCLUDE devices that are ONLY" react-landing-site/src/components/FactoryDashboard.jsx

# Check server.js has the email check
grep -n "emailMatch" react-landing-site/server/server.js

# Check ShopkeeperDashboard uses email
grep -n "user?.email" react-landing-site/src/components/ShopkeeperDashboard.jsx
```

### Check 2: Verify backend is using the new code

Stop and restart the backend, then check the logs when you load devices.

### Check 3: Verify frontend is using the new code

Hard refresh the browser and check the console logs.

## Still Not Working?

If after all these steps it's still not working, please provide:

1. **Backend console output** when you load the Shopkeeper dashboard
2. **Browser console output** (F12 → Console tab)
3. **Output of the test script:**
```bash
cd react-landing-site/server
node test_device_persistence.js
```

4. **Screenshot of the Factory Manager device page**
5. **Screenshot of the Shopkeeper dashboard**

This will help me identify the exact issue.

## Quick Checklist

- [ ] Backend server restarted (Ctrl+C then `node server.js`)
- [ ] Browser hard refreshed (Ctrl+Shift+R)
- [ ] Browser cache cleared (F12 → Application → Clear storage)
- [ ] Console logs checked (F12 → Console)
- [ ] Backend logs checked (terminal where server is running)
- [ ] Database checked (`node test_device_persistence.js`)

If all checkboxes are checked and it's still not working, there's a different issue we need to investigate.
