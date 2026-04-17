# 🚀 Quick Fix Guide - Data Persistence

## The Problem
Data disappears when you refresh the page? 

## The Good News
✅ Your app **ALREADY HAS** database persistence!  
✅ MySQL database is configured  
✅ All code is ready  

## The Issue
One or more services are not running.

---

## 🔧 Quick Fix (3 Steps)

### Step 1: Start MySQL
```
Open XAMPP/WAMP → Click "Start" on MySQL
```

### Step 2: Start Backend
```bash
cd kr/kr/react-landing-site/server
npm start
```

### Step 3: Start Frontend
```bash
cd kr/kr/react-landing-site
npm run dev
```

---

## ✅ Verify It's Working

Run this command:
```bash
cd kr/kr/react-landing-site/server
node check_services.js
```

You should see:
```
✅ MySQL is running
✅ Backend server is running
✅ Frontend server is running
```

---

## 🧪 Test Data Persistence

1. Open: http://localhost:5173
2. Login
3. Add a shopkeeper (any name)
4. **Press F5 to refresh**
5. Login again
6. ✅ Shopkeeper is still there!

---

## 🆘 Still Not Working?

### Check 1: Is MySQL running?
```
Look at XAMPP/WAMP - MySQL should be green/running
```

### Check 2: Is backend running?
```
Open: http://localhost:5000
Should show something (even an error is OK)
```

### Check 3: Is frontend running?
```
Open: http://localhost:5173
Should show login page
```

### Check 4: Browser console
```
Press F12 → Console tab
Look for red errors
```

**Common errors:**
- `401 Unauthorized` → Login again (token expired)
- `Network Error` → Backend not running
- `ECONNREFUSED` → MySQL not running

---

## 📁 Files Created to Help You

1. **FIX_DATA_PERSISTENCE.md** - Detailed troubleshooting guide
2. **DATABASE_SETUP_GUIDE.md** - Complete database documentation
3. **START_SERVERS.bat** - Double-click to start everything
4. **verify_setup.js** - Check database setup
5. **check_services.js** - Check if services are running

---

## 🎯 The Bottom Line

Your database is **already working**. Just make sure:

1. ✅ MySQL is running (XAMPP/WAMP)
2. ✅ Backend is running (`npm start` in server folder)
3. ✅ Frontend is running (`npm run dev` in react-landing-site folder)

That's it! Data will persist automatically.

---

## 💡 Pro Tip

Create a shortcut to `START_SERVERS.bat` on your desktop.  
Double-click it every time you want to work on the project!
