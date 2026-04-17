# 🔍 Debug: Data Not Appearing in MySQL

## Problem
You're adding Watt, Cells, and other configuration values in the application, but they don't appear in MySQL Workbench.

---

## 🔍 Step-by-Step Debugging

### Step 1: Check if Backend is Receiving the Data

**Look at your backend console** when you save configuration. You should see:
```
💾 Persisting X items to watts table
💾 Persisting X items to cells table
```

**If you DON'T see this:**
- The frontend is not sending data to backend
- Check browser console for errors

**If you DO see this:**
- Backend is receiving data
- Continue to Step 2

---

### Step 2: Run Database Debug Script

```bash
cd kr/kr/react-landing-site/server
node debug_config_save.js
```

This will:
- Show current data in all tables
- Test adding a value
- Verify it saves correctly

**If test passes:**
- Database is working
- Issue is with how frontend sends data

**If test fails:**
- Database connection issue
- Check MySQL is running

---

### Step 3: Check Browser Console

1. Open your application
2. Press F12 (Developer Tools)
3. Go to "Console" tab
4. Try adding a Watt value
5. Look for errors (red text)

**Common errors:**
- `401 Unauthorized` → You're not logged in or token expired
- `Network Error` → Backend is not running
- `500 Internal Server Error` → Check backend console

---

### Step 4: Check Network Tab

1. Press F12 (Developer Tools)
2. Go to "Network" tab
3. Try adding a Watt value
4. Look for request to `/api/config/battery`

**Click on the request and check:**
- **Status:** Should be 200 (green)
- **Request Payload:** Should contain your data
- **Response:** Should say "Configuration saved successfully"

**If Status is 401:**
- You're not logged in
- Login again

**If Status is 500:**
- Check backend console for error

**If no request appears:**
- Frontend is not calling the API
- Check frontend code

---

### Step 5: Check Backend Console

When you save configuration, backend should show:
```
[2024-03-24T10:00:00.000Z] POST /api/config/battery - 200 (150ms)
💾 Persisting 3 items to watts table
💾 Persisting 2 items to cells table
```

**If you see errors:**
- Read the error message
- It will tell you what's wrong

**If you see nothing:**
- Backend is not receiving the request
- Check frontend is calling correct URL

---

### Step 6: Manually Check MySQL

```sql
-- Open MySQL Workbench
USE krinix_db;

-- Check if tables exist
SHOW TABLES;

-- Check Watt table
SELECT * FROM WattConfigs;

-- Check Cell table
SELECT * FROM CellConfigs;

-- Check Manufacturer table
SELECT * FROM ManufacturerConfigs;
```

**If tables are empty:**
- Data is not being saved
- Continue debugging

**If tables don't exist:**
- Run: `npm start` to create tables

---

## 🎯 Common Issues & Solutions

### Issue 1: Token Expired (401 Error)

**Symptom:**
- Browser console shows: `401 Unauthorized`
- Network tab shows: Status 401

**Solution:**
```
1. Logout from application
2. Login again
3. Try adding data again
```

### Issue 2: Backend Not Running

**Symptom:**
- Browser console shows: `Network Error`
- No response from server

**Solution:**
```bash
cd kr/kr/react-landing-site/server
npm start
```

### Issue 3: Not Logged In

**Symptom:**
- Can't access configuration page
- Redirected to login

**Solution:**
```
1. Login to the application
2. Make sure you see your name/email in navbar
3. Then try adding configuration
```

### Issue 4: Frontend Not Saving

**Symptom:**
- No errors in console
- No network request
- Data disappears immediately

**Solution:**
Check if there's a "Save" button you need to click. The configuration might be stored in frontend state but not sent to backend until you click Save.

### Issue 5: Data Saves But Disappears on Refresh

**Symptom:**
- Data appears after adding
- Disappears when you refresh page

**Solution:**
This means data is only in frontend state, not saved to backend. Make sure you click "Save Configuration" button.

---

## 🧪 Manual Test

Let's manually test if database saving works:

### Test 1: Add via API directly

**Open a new terminal:**
```bash
# Get your token first (login and copy from browser localStorage)
# Then test the API:

curl -X POST http://localhost:5000/api/config/battery \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "config": {
      "watts": [
        {"uid": "01", "value": "1000W"},
        {"uid": "02", "value": "2000W"}
      ]
    },
    "counters": {
      "watts": 2
    }
  }'
```

**Then check MySQL:**
```sql
SELECT * FROM WattConfigs;
```

If data appears, backend is working correctly!

---

## 🔍 Check Frontend Code

Let me check if frontend is properly saving configuration. Look for this in your frontend:

**When you add a Watt value, does it:**
1. Add to local state? ✅
2. Call API to save? ❓ (This is what we need to check)

**Look for:**
- A "Save" or "Save Configuration" button
- An API call to `/api/config/battery`

---

## 📊 Expected Flow

### Correct Flow:
```
1. User adds "3000W" in frontend
2. Frontend adds to local state
3. User clicks "Save Configuration"
4. Frontend calls: POST /api/config/battery
5. Backend receives data
6. Backend saves to WattConfigs table
7. MySQL Workbench shows new entry
```

### If data doesn't save:
```
1. User adds "3000W" in frontend
2. Frontend adds to local state
3. User clicks "Save Configuration" ❌ (Maybe not clicked?)
4. OR: Frontend doesn't call API ❌
5. OR: Backend receives but has error ❌
6. OR: MySQL not saving ❌
```

---

## 🎯 Quick Checklist

Before adding data, verify:

- [ ] MySQL is running (XAMPP/WAMP shows green)
- [ ] Backend is running (`npm start` in server folder)
- [ ] Frontend is running (`npm run dev`)
- [ ] You are logged in (see your name in navbar)
- [ ] No errors in browser console (F12)
- [ ] Backend console shows no errors

When adding data:

- [ ] Add the value (e.g., "3000W")
- [ ] Click "Save" or "Save Configuration" button
- [ ] Check browser console for errors
- [ ] Check backend console for save message
- [ ] Check Network tab for API call
- [ ] Refresh MySQL Workbench
- [ ] Run: `SELECT * FROM WattConfigs;`

---

## 🔧 Debug Commands

```bash
# Check if database is working
cd kr/kr/react-landing-site/server
node debug_config_save.js

# Check current data in database
npm run db:check

# Show all tables
npm run db:tables

# Check if services are running
npm run check
```

---

## 📝 What to Check in Frontend

Look at the Configuration component. When you add a Watt value:

1. **Does it show in the UI immediately?**
   - YES → Data is in frontend state
   - NO → Frontend issue

2. **Is there a "Save" button?**
   - YES → You must click it to save to database
   - NO → Should auto-save (check if API is called)

3. **Check browser Network tab:**
   - Do you see POST to `/api/config/battery`?
   - YES → Backend should save it
   - NO → Frontend is not calling API

---

## 🆘 Still Not Working?

### Collect This Information:

1. **Backend console output** when you try to save
2. **Browser console errors** (F12 → Console tab)
3. **Network tab** (F12 → Network tab) - screenshot of the API call
4. **MySQL Workbench** - screenshot of `SELECT * FROM WattConfigs;`

### Then check:

1. Is there a "Save Configuration" button you need to click?
2. Does backend console show "💾 Persisting X items"?
3. Does browser show 200 OK response?
4. Does MySQL show the data after refreshing?

---

## 💡 Most Likely Issue

**You need to click "Save Configuration" button!**

The configuration page probably:
1. Lets you add multiple values
2. Stores them in frontend state (temporary)
3. Requires you to click "Save" to send to backend
4. Only then saves to MySQL database

**Look for a "Save" or "Save Configuration" button and click it!**

---

## ✅ Success Indicators

You'll know it's working when:

1. ✅ You add "3000W" in frontend
2. ✅ You click "Save Configuration"
3. ✅ Backend console shows: `💾 Persisting X items to watts table`
4. ✅ Browser shows: "Configuration saved successfully"
5. ✅ MySQL Workbench shows: New entry in WattConfigs table
6. ✅ Refresh page → Data is still there

---

**Run the debug script first:**
```bash
node debug_config_save.js
```

This will tell you if the database is working correctly!
