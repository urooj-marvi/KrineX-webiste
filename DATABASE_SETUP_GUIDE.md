# Database Setup & Troubleshooting Guide

## Current Setup
Your project **already has MySQL database persistence** implemented using Sequelize ORM. Data should persist across page refreshes.

## Why Data Might Be Vanishing

### 1. MySQL Server Not Running
**Solution:**
- Open XAMPP/WAMP/MySQL Workbench
- Start MySQL service
- Verify it's running on port 3306

### 2. Database Connection Issues
**Check your credentials in:**
- `kr/kr/react-landing-site/server/.env`

Current settings:
```
DB_HOST=localhost
DB_USER=root
DB_PASS=Asif@ali2393
DB_NAME=krinix_db
```

### 3. Backend Server Not Running
**Start the backend:**
```bash
cd kr/kr/react-landing-site/server
npm install
npm start
```

The server should show:
```
╔════════════════════════════════════════╗
║   KRINIX BACKEND SERVER RUNNING        ║
╠════════════════════════════════════════╣
║  Port: 5000                            ║
║  URL: http://localhost:5000            ║
║  Status: Ready                         ║
╚════════════════════════════════════════╝
```

### 4. Frontend Not Connected
**Start the frontend:**
```bash
cd kr/kr/react-landing-site
npm install
npm run dev
```

## Verification Steps

### Step 1: Check MySQL Connection
```bash
cd kr/kr/react-landing-site/server
node check_db.js
```

Expected output:
```
✅ DB Connected
DB Row Counts: { items: X, watts: Y, ... }
```

### Step 2: Verify Backend API
Open browser and visit:
- http://localhost:5000/api/dashboard/stats (should require auth)

### Step 3: Check Browser Console
1. Open your app in browser
2. Press F12 to open DevTools
3. Check Console tab for errors
4. Check Network tab to see if API calls are succeeding

## Common Issues & Fixes

### Issue: "Access denied for user 'root'@'localhost'"
**Fix:** Update password in `.env` file to match your MySQL root password

### Issue: "ECONNREFUSED 127.0.0.1:3306"
**Fix:** Start MySQL service in XAMPP/WAMP

### Issue: "Database 'krinix_db' doesn't exist"
**Fix:** The database will be created automatically on first run. Just ensure MySQL is running.

### Issue: Data shows but disappears on refresh
**Fix:** Check browser console for 401/403 errors. Your JWT token might be expiring.

## Database Tables Created

Your application creates these tables automatically:
- Users
- Batteries
- Shopkeepers
- Devices
- Inventory
- ItemConfigs, WattConfigs, CellConfigs, etc.
- Orders
- DispatchRecords
- CartItems
- Franchises, Installers, EndConsumers
- CommissionSetups, CommissionRecords
- Counters

## Testing Database Persistence

1. Start MySQL server
2. Start backend: `npm start` in server folder
3. Start frontend: `npm run dev` in react-landing-site folder
4. Login to your app
5. Add some data (battery, shopkeeper, etc.)
6. Refresh the page
7. Data should still be there

## Manual Database Check

Using MySQL Workbench or command line:
```sql
USE krinix_db;
SHOW TABLES;
SELECT * FROM Shopkeepers;
SELECT * FROM Batteries;
SELECT * FROM ItemConfigs;
```

## Need Help?

If data is still vanishing:
1. Check backend console for errors
2. Check browser console for API errors
3. Verify MySQL is running
4. Check if token is valid (not expired)
