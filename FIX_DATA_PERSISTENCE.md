# Fix Data Persistence Issue - Step by Step Guide

## Problem
Data disappears when you refresh the page.

## Root Cause Analysis
Your application **ALREADY HAS** MySQL database persistence implemented. If data is vanishing, it's because:

1. ❌ MySQL server is not running
2. ❌ Backend server is not running
3. ❌ Database connection failed
4. ❌ JWT token expired (causing 401 errors)

## Solution - Follow These Steps

### Step 1: Start MySQL Server

**Using XAMPP:**
1. Open XAMPP Control Panel
2. Click "Start" next to MySQL
3. Verify it shows "Running" in green

**Using WAMP:**
1. Open WAMP
2. Ensure icon is green
3. MySQL should be running

**Verify MySQL is running:**
- Open MySQL Workbench
- Try to connect to localhost:3306

### Step 2: Verify Database Connection

Open terminal in `kr/kr/react-landing-site/server` and run:

```bash
node verify_setup.js
```

**Expected Output:**
```
✅ MySQL server is running and accessible
✅ Database "krinix_db" exists and is accessible
✅ Found X tables
```

**If you see errors:**
- Check MySQL is running
- Verify password in `.env` file matches your MySQL root password
- Current password in .env: `Asif@ali2393`

### Step 3: Start Backend Server

```bash
cd kr/kr/react-landing-site/server
npm install
npm start
```

**Expected Output:**
```
╔════════════════════════════════════════╗
║   KRINIX BACKEND SERVER RUNNING        ║
╠════════════════════════════════════════╣
║  Port: 5000                            ║
║  URL: http://localhost:5000            ║
║  Status: Ready                         ║
╚════════════════════════════════════════╝
```

**If you see errors:**
- Port 5000 already in use: Kill the process or change port
- Database connection error: Check Step 1 & 2

### Step 4: Start Frontend

Open a NEW terminal:

```bash
cd kr/kr/react-landing-site
npm install
npm run dev
```

**Expected Output:**
```
VITE ready in XXX ms
Local: http://localhost:5173/
```

### Step 5: Test Data Persistence

1. Open browser: http://localhost:5173
2. Login with your credentials
3. Add some data (e.g., add a shopkeeper)
4. **Refresh the page (F5)**
5. Login again
6. ✅ Data should still be there!

## Quick Start (Windows)

Double-click: `START_SERVERS.bat`

This will:
1. Remind you to start MySQL
2. Start backend server
3. Start frontend server

## Troubleshooting

### Issue: "Cannot connect to MySQL"

**Check 1:** Is MySQL running?
```bash
# Try to connect
mysql -u root -p
# Enter password: Asif@ali2393
```

**Check 2:** Is password correct?
- Open: `kr/kr/react-landing-site/server/.env`
- Verify: `DB_PASS=Asif@ali2393`
- Update if your MySQL password is different

### Issue: "401 Unauthorized" in browser console

**Cause:** JWT token expired (tokens expire after 24 hours)

**Fix:** Just login again. This is normal behavior.

### Issue: Data shows but disappears on refresh

**Check browser console (F12):**

1. **If you see 401/403 errors:**
   - Your token expired
   - Solution: Login again

2. **If you see "Network Error":**
   - Backend is not running
   - Solution: Start backend (Step 3)

3. **If you see "ECONNREFUSED":**
   - MySQL is not running
   - Solution: Start MySQL (Step 1)

### Issue: "Port 5000 already in use"

**Option 1:** Kill the existing process
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**Option 2:** Change port
- Edit `kr/kr/react-landing-site/server/.env`
- Change `PORT=5000` to `PORT=5001`
- Update frontend API URL in `src/services/api.js`

## Verify Everything is Working

### Test 1: Backend Health Check
Open browser: http://localhost:5000

Should see: Cannot GET / (this is normal - API endpoints require auth)

### Test 2: Check Database
```bash
cd kr/kr/react-landing-site/server
node check_db.js
```

### Test 3: Check Frontend
Open browser: http://localhost:5173

Should see: Login page

### Test 4: Full Flow
1. Login
2. Add a shopkeeper named "Test Shop"
3. Refresh page (F5)
4. Login again
5. Go to shopkeepers section
6. ✅ "Test Shop" should still be there

## Database Structure

Your app uses these tables (auto-created):

**User Management:**
- Users

**Inventory:**
- Batteries
- Inventory
- ItemConfigs, WattConfigs, CellConfigs, etc.

**Sales:**
- Shopkeepers
- Franchises
- Installers
- EndConsumers

**Operations:**
- Orders
- DispatchRecords
- CartItems
- Devices

**System:**
- Counters (for UID generation)

## Manual Database Check

Using MySQL Workbench:

```sql
-- Connect to database
USE krinix_db;

-- See all tables
SHOW TABLES;

-- Check shopkeepers
SELECT * FROM Shopkeepers;

-- Check inventory
SELECT * FROM Inventory;

-- Check configuration
SELECT * FROM ItemConfigs;
```

## Still Having Issues?

1. **Check backend terminal** for error messages
2. **Check browser console (F12)** for API errors
3. **Check MySQL logs** in XAMPP/WAMP
4. **Verify all three are running:**
   - MySQL (port 3306)
   - Backend (port 5000)
   - Frontend (port 5173)

## Summary

Your database persistence is **already implemented**. You just need to:

1. ✅ Start MySQL
2. ✅ Start Backend
3. ✅ Start Frontend
4. ✅ Login and use the app

Data will persist across refreshes as long as all three are running!
