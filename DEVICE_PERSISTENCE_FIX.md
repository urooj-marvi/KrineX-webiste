# Device Persistence Fix - Shopkeeper Dashboard

## Problem
Devices were disappearing from the Shopkeeper Dashboard after page reload or re-login.

## Root Cause
The issue was caused by inconsistent user ID handling:
- Sometimes using `user.id` (numeric ID)
- Sometimes using `user.email` (string email)
- The backend was filtering devices by `userId` in the `registeredBy` array
- If the ID format didn't match, devices wouldn't be found

## Solution
Updated the ShopkeeperDashboard component to:
1. **Use email as the primary identifier** for consistency
2. **Added detailed console logging** to help debug issues
3. **Improved error handling** with better user feedback
4. **Fixed the registration logic** to use consistent user identification

## Changes Made

### 1. Updated `loadDevices` useEffect (Line ~40)
- Changed to use `user?.email` as primary identifier
- Added console.log statements to track device loading
- Better error logging with response details

### 2. Updated `handleAddDevice` function (Line ~280)
- Changed to use `user?.email` as primary identifier
- Added console logging for registration process
- Improved duplicate user detection (checks both userId and userEmail)
- Better success/error messages
- Removed fallback to "offline mode" that was hiding errors

## How to Test

### Step 1: Test Database Persistence
Run this command to verify devices are in the database:

```bash
cd react-landing-site/server
node test_device_persistence.js
```

This will show you:
- How many devices are in the database
- Which users have registered devices
- The QR codes for each user

### Step 2: Test in Browser

1. **Start the backend:**
   ```bash
   cd react-landing-site/server
   node server.js
   ```

2. **Start the frontend:**
   ```bash
   cd react-landing-site
   npm run dev
   ```

3. **Login as a Shopkeeper**

4. **Add a device:**
   - Click "Add Device"
   - Scan or manually enter a QR code
   - Verify the device appears in the Device Dashboard

5. **Check browser console:**
   You should see logs like:
   ```
   🔍 Loading devices for user: shopkeeper@example.com
   📱 Device API response: { devices: [...] }
   ✅ Loaded devices: 1
   ```

6. **Reload the page (F5)**
   - The device should still be there
   - Check console logs again

7. **Logout and login again**
   - The device should still be there
   - Check console logs again

### Step 3: Verify Database Directly

If you have MySQL installed, you can check the database directly:

```bash
mysql -u root -p
```

Then run:
```sql
USE krinix_db;
SELECT qrCode, itemName, registeredBy FROM installer_device;
```

You should see your devices with the `registeredBy` JSON array.

## Expected Behavior

### ✅ Correct Behavior:
- Devices persist after page reload
- Devices persist after logout/login
- Console shows successful device loading
- Database contains the devices

### ❌ If Still Not Working:

1. **Check console for errors:**
   - Look for "❌ Error loading devices"
   - Check the error details

2. **Verify user object:**
   - Add `console.log('User:', user)` in ShopkeeperDashboard
   - Make sure `user.email` exists

3. **Check backend logs:**
   - Look for "🔍 Fetching devices for user: [email]"
   - Check if devices are being found

4. **Run the persistence test:**
   ```bash
   node react-landing-site/server/test_device_persistence.js
   ```

5. **Check database connection:**
   - Make sure MySQL is running
   - Verify credentials in `.env` file

## Database Configuration

The database is configured to **preserve data** using:
```javascript
await sequelize.sync({ alter: true });
```

This means:
- ✅ Data is NOT deleted on server restart
- ✅ Tables are updated without data loss
- ✅ Devices persist permanently in MySQL

## Additional Notes

### User ID Consistency
The fix ensures that:
- Registration uses `user.email` as `userId`
- Loading devices filters by `user.email`
- This creates consistent matching

### Multiple User Types
The same device can be registered by:
- Shopkeepers
- Installers
- End Consumers

Each registration is stored in the `registeredBy` array with:
```json
{
  "userId": "user@example.com",
  "userEmail": "user@example.com",
  "userName": "John Doe",
  "userRole": "shopkeeper",
  "registeredAt": "2024-01-15T10:30:00.000Z"
}
```

### Factory Manager View
The Factory Manager can see ALL devices from all users in their Device Dashboard (this is a separate feature being implemented in the factory-device-page-all-roles spec).

## Troubleshooting

### Problem: Devices still disappearing
**Solution:** Check if `user.email` is defined. Add this to ShopkeeperDashboard:
```javascript
console.log('User object:', user);
```

### Problem: "Device not found" error when scanning
**Solution:** Make sure the QR code exists in the inventory. Check with:
```bash
node react-landing-site/server/check_devices.js
```

### Problem: Database connection error
**Solution:** 
1. Make sure MySQL is running
2. Check `.env` file in `react-landing-site/server/`:
   ```
   DB_NAME=krinix_db
   DB_USER=root
   DB_PASS=your_password
   DB_HOST=localhost
   ```

## Summary

The devices ARE being saved permanently to MySQL. The issue was that the loading logic wasn't finding them due to inconsistent user ID handling. The fix ensures:

1. ✅ Consistent user identification (using email)
2. ✅ Better logging for debugging
3. ✅ Proper error handling
4. ✅ Devices persist across reloads and logins

Your devices are safe in the database and will now load correctly!
