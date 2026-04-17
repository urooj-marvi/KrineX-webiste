# 🚀 KRINIX Startup Checklist

Use this checklist every time you start working on the project.

---

## ☑️ Pre-Start Checklist

### 1. MySQL Server
- [ ] Open XAMPP/WAMP Control Panel
- [ ] Click "Start" next to MySQL
- [ ] Verify MySQL shows "Running" (green indicator)
- [ ] Port 3306 is accessible

**Quick Test:**
```bash
mysql -u root -p
# Enter password: Asif@ali2393
# Should connect successfully
```

---

### 2. Backend Server
- [ ] Open terminal/command prompt
- [ ] Navigate to server folder
- [ ] Run backend server

**Commands:**
```bash
cd kr/kr/react-landing-site/server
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

- [ ] Backend shows "KRINIX BACKEND SERVER RUNNING"
- [ ] No error messages in terminal
- [ ] Port 5000 is accessible

---

### 3. Frontend Server
- [ ] Open NEW terminal/command prompt
- [ ] Navigate to react-landing-site folder
- [ ] Run frontend server

**Commands:**
```bash
cd kr/kr/react-landing-site
npm run dev
```

**Expected Output:**
```
VITE ready in XXX ms
Local: http://localhost:5173/
```

- [ ] Frontend shows "VITE ready"
- [ ] No error messages in terminal
- [ ] Port 5173 is accessible

---

## ✅ Verification Checklist

### 4. Service Status Check
- [ ] Run verification script

**Command:**
```bash
cd kr/kr/react-landing-site/server
npm run check
```

**Expected Output:**
```
✅ MySQL is running and accessible
✅ Backend server is running
✅ Frontend server is running
```

- [ ] All three services show ✅
- [ ] No ❌ errors

---

### 5. Browser Test
- [ ] Open browser
- [ ] Navigate to http://localhost:5173
- [ ] Login page loads correctly
- [ ] No errors in browser console (F12)

---

### 6. Login Test
- [ ] Enter your credentials
- [ ] Click "Login"
- [ ] Dashboard loads successfully
- [ ] No 401/403 errors in console

---

### 7. Data Persistence Test
- [ ] Add a test shopkeeper (name: "Test Shop")
- [ ] Shopkeeper appears in list
- [ ] Press F5 to refresh page
- [ ] Login again
- [ ] Navigate to shopkeepers
- [ ] "Test Shop" is still there ✅

---

## 🔴 Troubleshooting

### If MySQL won't start:
- [ ] Check if port 3306 is already in use
- [ ] Restart XAMPP/WAMP
- [ ] Check MySQL error logs

### If Backend won't start:
- [ ] Check if port 5000 is already in use
- [ ] Verify `.env` file exists
- [ ] Check MySQL is running first
- [ ] Run `npm install` again

### If Frontend won't start:
- [ ] Check if port 5173 is already in use
- [ ] Run `npm install` again
- [ ] Clear node_modules and reinstall

### If data disappears:
- [ ] Check all three services are running
- [ ] Check browser console for errors
- [ ] Verify token hasn't expired (login again)
- [ ] Run `npm run check` to verify services

---

## 📊 Status Dashboard

After completing checklist, you should see:

| Service | Port | Status | URL |
|---------|------|--------|-----|
| MySQL | 3306 | ✅ Running | - |
| Backend | 5000 | ✅ Running | http://localhost:5000 |
| Frontend | 5173 | ✅ Running | http://localhost:5173 |

---

## 🎯 Quick Commands Reference

```bash
# Check all services
cd kr/kr/react-landing-site/server
npm run check

# Verify database setup
npm run verify

# Check database contents
npm run db:check

# Start backend
npm start

# Start frontend (in parent folder)
cd ..
npm run dev
```

---

## 💡 Pro Tips

1. **Keep terminals open** - Don't close backend/frontend terminals while working
2. **Check console first** - If something breaks, check browser console (F12)
3. **Token expires** - If you get 401 errors, just login again
4. **Use the batch file** - Double-click `START_SERVERS.bat` to start everything

---

## ✨ You're Ready!

When all checkboxes are ✅, you're ready to work on the project!

**Happy Coding! 🚀**
