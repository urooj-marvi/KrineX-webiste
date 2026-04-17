# 🧪 Test Configuration Save - Step by Step

## Current Status
- Frontend shows "added successfully" ✅
- MySQL shows empty table ❌
- Need to find where data is getting lost

---

## 🔍 Debugging Steps

### Step 1: Check if Auto-Save is Triggering

1. Open your application
2. Press **F12** (Developer Tools)
3. Go to **Console** tab
4. Add a watt value (e.g., "5555")
5. Look for these messages:

**Expected messages:**
```
📤 Auto-saving config to server: { items: 0, watts: 1, counters: {...} }
✅ Configuration auto-saved successfully: Configuration saved successfully
```

**If you see these:** Auto-save is working, continue to Step 2  
**If you DON'T see these:** Auto-save is not triggering, see Issue 1 below

---

### Step 2: Check Backend Console

Look at your backend terminal (where you ran `npm start`).

**Expected messages:**
```
[2024-03-24T14:51:15.000Z] POST /api/config/battery - 200 (150ms)
💾 Persisting 1 items to watts table
```

**If you see these:** Backend is saving, continue to Step 3  
**If you DON'T see these:** Backend is not receiving data, see Issue 2 below

---

### Step 3: Check Network Tab

1. Press **F12** (Developer Tools)
2. Go to **Network** tab
3. Add a watt value
4. Look for request to `/api/config/battery`

**Click on the request:**
- **Status:** Should be 200 (green)
- **Request Payload:** Should contain your watts array
- **Response:** Should say "Configuration saved successfully"

**If Status is 200:** Request succeeded, continue to Step 4  
**If Status is 401:** You're not logged in, login again  
**If Status is 500:** Check backend console for error

---

### Step 4: Check What Data is Being Sent

In Network tab, click on the `/api/config/battery` request:

**Go to "Payload" or "Request" tab:**

You should see something like:
```json
{
  "config": {
    "watts": [
      {"uid": "01", "value": "5555"}
    ],
    "cells": [],
    "manufacturers": [],
    ...
  },
  "counters": {
    "watts": 1,
    "cells": 0,
    ...
  }
}
```

**If watts array is empty:** Frontend is not adding to state correctly  
**If watts array has data:** Data is being sent correctly

---

### Step 5: Manual Database Check

Run this in MySQL Workbench:

```sql
USE krinix_db;

-- Check if table exists
SHOW TABLES LIKE 'WattConfigs';

-- Check table structure
DESCRIBE WattConfigs;

-- Check data
SELECT * FROM WattConfigs;

-- Check if any data exists at all
SELECT COUNT(*) FROM WattConfigs;
```

---

## 🐛 Common Issues

### Issue 1: Auto-Save Not Triggering

**Symptom:** No "📤 Auto-saving" message in console

**Possible causes:**
1. `hasLoadedConfig` is still false
2. `batteryConfig` is empty
3. useEffect is not running

**Solution:**
Check console for:
```
⏳ Delaying auto-save: Config not yet loaded
```
or
```
ℹ️ Skipping auto-save: Configuration is empty
```

If you see these, the config is not loading properly.

---

### Issue 2: Backend Not Receiving Data

**Symptom:** No "💾 Persisting" message in backend

**Possible causes:**
1. Request not reaching backend
2. Authentication failing
3. Request being blocked

**Solution:**
- Check Network tab for the request
- Check if Status is 200
- Check if token is being sent

---

### Issue 3: Data Sent But Not Saved

**Symptom:** Backend shows "💾 Persisting" but MySQL is empty

**Possible causes:**
1. Database connection issue
2. Table doesn't exist
3. Data format is wrong

**Solution:**
Run this test:

```bash
cd kr/kr/react-landing-site/server
npm run debug:save
```

This will test if database saving works.

---

## 🧪 Manual Test

Let's test the API directly using curl or Postman:

### Get Your Token
1. Login to application
2. Press F12 → Application tab → Local Storage
3. Copy the value of `token`

### Test the API

**Windows PowerShell:**
```powershell
$token = "YOUR_TOKEN_HERE"
$body = @{
    config = @{
        watts = @(
            @{uid = "99"; value = "TEST-9999W"}
        )
    }
    counters = @{
        watts = 1
    }
} | ConvertTo-Json -Depth 10

Invoke-RestMethod -Uri "http://localhost:5000/api/config/battery" `
    -Method POST `
    -Headers @{"Authorization"="Bearer $token"; "Content-Type"="application/json"} `
    -Body $body
```

**Then check MySQL:**
```sql
SELECT * FROM WattConfigs WHERE uid = '99';
```

If this works, the API is fine and the issue is in the frontend.

---

## 📊 Checklist

Before testing, verify:

- [ ] Backend is running (no errors in console)
- [ ] Frontend is running (no errors in browser console)
- [ ] MySQL is running (XAMPP/WAMP shows green)
- [ ] You are logged in (see your name in navbar)
- [ ] Token is valid (not expired)
- [ ] No 404 errors in browser console
- [ ] No "deviceAPI is not defined" error

When testing:

- [ ] Add a watt value
- [ ] Check browser console for "📤 Auto-saving"
- [ ] Check browser console for "✅ Configuration auto-saved"
- [ ] Check backend console for "💾 Persisting"
- [ ] Check Network tab for 200 status
- [ ] Refresh MySQL Workbench
- [ ] Run SELECT query

---

## 🎯 What to Report

If still not working, please provide:

1. **Browser console output** (all messages when you add a value)
2. **Backend console output** (all messages when you add a value)
3. **Network tab screenshot** (showing the /api/config/battery request)
4. **Request payload** (from Network tab)
5. **Response** (from Network tab)

This will help identify exactly where the data is getting lost!

---

## 💡 Quick Test

Try this quick test:

1. **Add "TEST123" as watt value**
2. **Immediately check backend console** - do you see "💾 Persisting"?
   - YES → Backend is working, issue is with database
   - NO → Backend is not receiving data, issue is with frontend/network

3. **Check browser console** - do you see "✅ Configuration auto-saved"?
   - YES → Frontend thinks it saved
   - NO → Frontend is not calling API

4. **Check Network tab** - do you see POST to /api/config/battery?
   - YES → Request is being sent
   - NO → Request is not being sent

This will narrow down the problem!
