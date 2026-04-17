# 📊 Database Persistence - Complete Guide

## Executive Summary

Your KRINIX application **already has full database persistence** implemented using:
- **Database:** MySQL
- **ORM:** Sequelize
- **Backend:** Express.js (Node.js)
- **Frontend:** React with Axios

If data is disappearing on refresh, it's a **service availability issue**, not a code issue.

---

## 🏗️ Architecture Overview

```
┌─────────────────┐
│   React App     │  (Port 5173)
│  (Frontend)     │
└────────┬────────┘
         │ HTTP/REST API
         ▼
┌─────────────────┐
│  Express Server │  (Port 5000)
│   (Backend)     │
└────────┬────────┘
         │ Sequelize ORM
         ▼
┌─────────────────┐
│  MySQL Database │  (Port 3306)
│   (krinix_db)   │
└─────────────────┘
```

---

## 📋 What's Already Implemented

### ✅ Database Models (in `server/db.js`)
- User (authentication)
- Battery (inventory)
- Shopkeeper (sales)
- Inventory (stock management)
- ItemConfig, WattConfig, CellConfig, etc. (configuration)
- Order (transactions)
- DispatchRecord (logistics)
- CartItem (shopping cart)
- Franchise, Installer, EndConsumer (user types)
- CommissionSetup, CommissionRecord (commissions)
- Counter (UID generation)

### ✅ API Endpoints (in `server/server.js`)
- `/api/auth/*` - Authentication
- `/api/shopkeepers/*` - Shopkeeper management
- `/api/dashboard/*` - Dashboard stats
- `/api/config/*` - Configuration management
- `/api/inventory/*` - Inventory management
- `/api/devices/*` - Device registration
- `/api/dispatch/*` - Dispatch management
- `/api/cart/*` - Cart management
- `/api/sales/*` - Sales user management
- `/api/commissions/*` - Commission management

### ✅ Frontend Integration (in `src/services/api.js`)
- Axios configured with JWT authentication
- All API calls properly implemented
- Token management with localStorage
- Automatic token refresh handling

### ✅ Data Fetching (in components)
- `useEffect` hooks fetch data on mount
- Data loaded from API, not localStorage
- Proper error handling
- Loading states

---

## 🚀 How to Start Everything

### Method 1: Automated (Windows)
```bash
# Double-click this file:
START_SERVERS.bat
```

### Method 2: Manual

**Terminal 1 - MySQL:**
```
Open XAMPP/WAMP
Click "Start" on MySQL
```

**Terminal 2 - Backend:**
```bash
cd kr/kr/react-landing-site/server
npm install
npm start
```

**Terminal 3 - Frontend:**
```bash
cd kr/kr/react-landing-site
npm install
npm run dev
```

---

## 🔍 Verification Commands

### Check if services are running:
```bash
cd kr/kr/react-landing-site/server
npm run check
```

### Verify database setup:
```bash
cd kr/kr/react-landing-site/server
npm run verify
```

### Check database contents:
```bash
cd kr/kr/react-landing-site/server
npm run db:check
```

---

## 🧪 Testing Data Persistence

### Test 1: Basic Persistence
1. Start all services (MySQL, Backend, Frontend)
2. Open http://localhost:5173
3. Login with your credentials
4. Navigate to "Shopkeepers" section
5. Add a new shopkeeper: "Test Persistence Shop"
6. **Refresh the page (F5)**
7. Login again
8. Navigate to "Shopkeepers" section
9. ✅ "Test Persistence Shop" should still be there

### Test 2: Configuration Persistence
1. Navigate to "Configuration" section
2. Add a new watt value: "5000W"
3. **Refresh the page (F5)**
4. Login again
5. Navigate to "Configuration" section
6. ✅ "5000W" should still be there

### Test 3: Inventory Persistence
1. Navigate to "Inventory" section
2. Add a new inventory item
3. **Refresh the page (F5)**
4. Login again
5. Navigate to "Inventory" section
6. ✅ Inventory item should still be there

---

## 🐛 Troubleshooting

### Issue: Data disappears on refresh

**Diagnosis:**
```bash
cd kr/kr/react-landing-site/server
npm run check
```

**Possible causes:**

1. **MySQL not running**
   - Symptom: `❌ MySQL is NOT running`
   - Fix: Start MySQL in XAMPP/WAMP

2. **Backend not running**
   - Symptom: `❌ Backend server is NOT running`
   - Fix: `npm start` in server folder

3. **Frontend not running**
   - Symptom: `❌ Frontend server is NOT running`
   - Fix: `npm run dev` in react-landing-site folder

4. **Token expired**
   - Symptom: 401 errors in browser console
   - Fix: Login again (tokens expire after 24 hours)

5. **Database connection failed**
   - Symptom: Backend shows connection errors
   - Fix: Check MySQL credentials in `.env` file

---

## 🔐 Database Credentials

Location: `kr/kr/react-landing-site/server/.env`

```env
DB_HOST=localhost
DB_USER=root
DB_PASS=Asif@ali2393
DB_NAME=krinix_db
```

**If you get "Access Denied" errors:**
1. Verify your MySQL root password
2. Update `DB_PASS` in `.env` file
3. Restart backend server

---

## 📊 Database Schema

### Tables Created Automatically

When you start the backend for the first time, Sequelize automatically creates:

**User Management:**
- `Users` - User accounts and authentication

**Inventory:**
- `Batteries` - Battery products
- `Inventory` - Stock management
- `ItemConfigs` - Item configurations
- `WattConfigs` - Watt options
- `CellConfigs` - Cell options
- `ManufacturerConfigs` - Manufacturer options
- `CategoryConfigs` - Category options
- `BMSConfigs` - BMS options
- `NumberOfCellsConfigs` - Cell count options
- `VoltConfigs` - Voltage options
- `UniversalQRConfigs` - QR configurations
- `WarehouseConfigs` - Warehouse locations

**Sales:**
- `Shopkeepers` - Shopkeeper information
- `Franchises` - Franchise partners
- `Installers` - Installation partners
- `EndConsumers` - End customers

**Operations:**
- `Orders` - Order transactions
- `DispatchRecords` - Dispatch history
- `CartItems` - Shopping cart items
- `Devices` - Registered devices

**System:**
- `Counters` - UID counters for various entities
- `CommissionSetups` - Commission configurations
- `CommissionRecords` - Commission history

---

## 🔄 Data Flow

### When you add data:

1. **User Action:** Click "Add Shopkeeper"
2. **Frontend:** Calls `shopkeeperAPI.create(data)`
3. **API Request:** POST to `http://localhost:5000/api/shopkeepers`
4. **Backend:** Receives request, validates JWT token
5. **Database:** Sequelize creates record in MySQL
6. **Response:** Backend sends success response
7. **Frontend:** Updates UI with new data

### When you refresh:

1. **Page Loads:** React app initializes
2. **useEffect Hook:** Triggers `loadDashboardData()`
3. **API Request:** GET to `http://localhost:5000/api/shopkeepers`
4. **Backend:** Validates JWT token
5. **Database:** Sequelize queries MySQL
6. **Response:** Backend sends all shopkeepers
7. **Frontend:** Displays data in UI

**Key Point:** Data is **always fetched from MySQL**, never from localStorage!

---

## 🎯 Common Misconceptions

### ❌ "I need to implement database persistence"
**Reality:** It's already implemented! Just start the services.

### ❌ "Data is stored in localStorage"
**Reality:** Only JWT tokens are in localStorage. All data is in MySQL.

### ❌ "I need to write database code"
**Reality:** All database code is already written in `server/db.js` and `server/server.js`.

### ❌ "The app doesn't save data"
**Reality:** It does! But only when MySQL and backend are running.

---

## 📚 File Reference

### Configuration Files
- `server/.env` - Database credentials
- `server/db.js` - Database models and connection
- `server/server.js` - API endpoints
- `src/services/api.js` - Frontend API client

### Helper Scripts
- `server/verify_setup.js` - Verify database setup
- `server/check_services.js` - Check if services are running
- `server/check_db.js` - Check database contents
- `START_SERVERS.bat` - Start all services

### Documentation
- `QUICK_FIX_GUIDE.md` - Quick troubleshooting
- `FIX_DATA_PERSISTENCE.md` - Detailed troubleshooting
- `DATABASE_SETUP_GUIDE.md` - Database documentation
- `README_DATABASE_PERSISTENCE.md` - This file

---

## 🎓 Understanding the Stack

### Sequelize ORM
- Automatically creates tables from models
- Handles SQL queries for you
- Provides `create()`, `findAll()`, `update()`, `destroy()` methods
- Manages relationships between tables

### Express.js Backend
- Handles HTTP requests
- Validates JWT tokens
- Calls Sequelize methods
- Returns JSON responses

### React Frontend
- Makes HTTP requests with Axios
- Stores JWT token in localStorage
- Fetches data on component mount
- Updates UI when data changes

---

## ✅ Checklist for Success

Before using the app, ensure:

- [ ] MySQL is installed (XAMPP/WAMP)
- [ ] MySQL service is running (green in XAMPP/WAMP)
- [ ] Backend dependencies installed (`npm install` in server folder)
- [ ] Frontend dependencies installed (`npm install` in react-landing-site folder)
- [ ] Database credentials are correct in `.env` file
- [ ] Backend server is running (port 5000)
- [ ] Frontend server is running (port 5173)
- [ ] No firewall blocking ports 3306, 5000, or 5173

---

## 🆘 Getting Help

If you're still having issues:

1. **Check backend terminal** for error messages
2. **Check browser console (F12)** for API errors
3. **Run verification script:** `npm run check`
4. **Check MySQL logs** in XAMPP/WAMP
5. **Verify all ports are accessible:**
   - MySQL: 3306
   - Backend: 5000
   - Frontend: 5173

---

## 🎉 Success Indicators

You'll know everything is working when:

✅ Backend shows "KRINIX BACKEND SERVER RUNNING"  
✅ Frontend shows login page  
✅ You can login successfully  
✅ You can add data (shopkeeper, battery, etc.)  
✅ You can refresh the page (F5)  
✅ Data is still there after refresh  
✅ `npm run check` shows all services running  

---

## 📝 Summary

Your KRINIX application has **complete database persistence** already implemented. The data persistence works through:

1. **MySQL Database** - Stores all data permanently
2. **Sequelize ORM** - Manages database operations
3. **Express Backend** - Provides REST API
4. **React Frontend** - Fetches data from API

**To fix data disappearing:**
1. Start MySQL
2. Start Backend
3. Start Frontend
4. Use the app

That's it! No code changes needed. Just ensure all services are running.

---

**Last Updated:** 2024  
**Version:** 1.0  
**Status:** ✅ Fully Implemented
