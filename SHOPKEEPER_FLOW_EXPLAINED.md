# Shopkeeper Dashboard - Complete Data Flow

## 1. WHERE DEVICES ARE STORED

### When Shopkeeper Adds a Device:

**Frontend (ShopkeeperDashboard.jsx - Line 280-360):**
```javascript
handleAddDevice() {
  // 1. Creates device data with registeredBy array
  const deviceData = {
    qrCode: "QR-123",
    itemName: "Solar pack",
    registeredBy: [{
      userId: user.email,  // or user.id
      userEmail: user.email,
      userName: "Shopkeeper Name",
      userRole: "shopkeeper"
    }]
  };
  
  // 2. Sends to backend API
  await deviceAPI.register(deviceData);  // → POST /api/devices/register
  
  // 3. Updates local state (temporary, only in browser memory)
  setDevices([...devices, newDevice]);
}
```

**Backend (server.js - Line 1285-1350):**
```javascript
POST /api/devices/register
  ↓
  // 1. Receives device data
  // 2. Checks if device exists in database
  const device = await Device.findOne({ where: { qrCode } });
  
  // 3. If exists, updates registeredBy array
  // 4. If not exists, creates new device
  await Device.create(deviceData);
  
  // 5. SAVES TO MYSQL DATABASE (installer_device table)
  ✅ Device is now permanently stored in SQL
```

**Database (MySQL - installer_device table):**
```sql
INSERT INTO installer_device (
  qrCode, 
  itemName, 
  registeredBy,  -- JSON array
  createdAt, 
  updatedAt
) VALUES (
  'QR-123',
  'Solar pack',
  '[{"userId":13,"userName":"Sadia","userRole":"shopkeeper"}]',
  NOW(),
  NOW()
);
```

✅ **Device is stored in MySQL database permanently**

---

## 2. WHERE DEVICES ARE FETCHED FROM

### When Page Loads or Reloads:

**Frontend (ShopkeeperDashboard.jsx - Line 38-90):**
```javascript
useEffect(() => {
  const loadDevices = async () => {
    // 1. Gets user email or ID
    const userId = user?.email || user?.id;
    
    // 2. Calls backend API to fetch devices
    const deviceRes = await deviceAPI.getByUser(userId);
    // → GET /api/devices/user/:userId
    
    // 3. Updates state with devices from database
    setDevices(deviceRes.data.devices);
  };
  
  loadDevices();  // Runs when component mounts (page load/reload)
}, [user]);
```

**Backend (server.js - Line 1238-1290):**
```javascript
GET /api/devices/user/:userId
  ↓
  // 1. Receives userId (email or numeric ID)
  // 2. Gets logged-in user info from JWT token
  const loggedInUserId = req.user.id;      // e.g., 13
  const loggedInUserEmail = req.user.email; // e.g., "shopkeeper@example.com"
  
  // 3. FETCHES ALL DEVICES FROM MYSQL DATABASE
  const devices = await Device.findAll();  // ← READS FROM SQL
  
  // 4. Filters devices where user is in registeredBy array
  const userDevices = devices.filter(device => {
    return device.registeredBy.some(reg => {
      // Checks if userId matches (numeric or email)
      return reg.userId === loggedInUserId ||
             reg.userId === userId ||
             reg.userEmail === userId ||
             reg.userEmail === loggedInUserEmail;
    });
  });
  
  // 5. Returns filtered devices
  res.json({ devices: userDevices });
```

**Database Query:**
```sql
SELECT * FROM installer_device;
-- Returns ALL devices from MySQL
-- Backend then filters in JavaScript
```

✅ **Devices are fetched from MySQL database on every page load**

---

## 3. COMPLETE FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────┐
│                    ADDING A DEVICE                           │
└─────────────────────────────────────────────────────────────┘

Shopkeeper clicks "Add Device"
         ↓
ShopkeeperDashboard.jsx (handleAddDevice)
         ↓
deviceAPI.register(deviceData)
         ↓
POST /api/devices/register (server.js)
         ↓
Device.create() or Device.update()
         ↓
MySQL Database (installer_device table)
         ↓
✅ Device saved permanently


┌─────────────────────────────────────────────────────────────┐
│              PAGE LOAD / RELOAD                              │
└─────────────────────────────────────────────────────────────┘

User opens page or presses F5
         ↓
ShopkeeperDashboard.jsx (useEffect runs)
         ↓
loadDevices() function executes
         ↓
deviceAPI.getByUser(userId)
         ↓
GET /api/devices/user/:userId (server.js)
         ↓
Device.findAll() - READS FROM MYSQL
         ↓
Filter by registeredBy array
         ↓
Return devices to frontend
         ↓
setDevices(deviceRes.data.devices)
         ↓
✅ Devices displayed in table
```

---

## 4. KEY FILES AND LINE NUMBERS

### Frontend (ShopkeeperDashboard.jsx):

**Device Loading (Line 38-90):**
```javascript
useEffect(() => {
  const loadDevices = async () => {
    const userId = user?.email || user?.id;
    const deviceRes = await deviceAPI.getByUser(userId);  // ← FETCHES FROM SQL
    setDevices(deviceRes.data.devices);
  };
  loadDevices();
}, [user]);
```

**Device Adding (Line 280-360):**
```javascript
const handleAddDevice = async () => {
  await deviceAPI.register(deviceData);  // ← SAVES TO SQL
  setDevices([...devices, newDevice]);   // ← Updates UI
};
```

### Backend (server.js):

**Device Fetching (Line 1238-1290):**
```javascript
app.get('/api/devices/user/:userId', authenticateToken, async (req, res) => {
  const devices = await Device.findAll();  // ← READS FROM MYSQL
  const userDevices = devices.filter(...);  // ← Filters by user
  res.json({ devices: userDevices });
});
```

**Device Saving (Line 1285-1350):**
```javascript
app.post('/api/devices/register', authenticateToken, async (req, res) => {
  await Device.create(deviceData);  // ← SAVES TO MYSQL
  res.status(201).json(device);
});
```

### API Service (services/api.js):

```javascript
export const deviceAPI = {
  getByUser: (userId) => api.get(`/devices/user/${userId}`),  // ← Fetch
  register: (data) => api.post('/devices/register', data),    // ← Save
};
```

---

## 5. VERIFICATION

### To verify devices are in SQL:

```bash
cd react-landing-site/server
node debug_current_state.js
```

This will show you:
- All devices in MySQL database
- Which users registered each device
- What each user should see

### To verify fetching works:

1. Open browser console (F12)
2. Reload the page
3. Look for these logs:

**Frontend:**
```
🔍 Loading devices for user: shopkeeper@example.com
📱 Device API response: { devices: [...] }
✅ Loaded devices: 1
```

**Backend (terminal):**
```
🔍 Fetching devices for user: shopkeeper@example.com
📊 Total devices in database: 2
   ✓ Match found in device QR-123
✅ Found 1 devices for user shopkeeper@example.com
```

---

## 6. ANSWER TO YOUR QUESTION

**Q: Where are devices stored?**
**A:** MySQL database, table `installer_device`, permanently saved

**Q: Where are devices fetched from after reload?**
**A:** MySQL database via `Device.findAll()` in server.js

**Q: Does it fetch from SQL or not?**
**A:** YES! Every page load/reload calls:
1. Frontend: `deviceAPI.getByUser(userId)`
2. Backend: `Device.findAll()` ← This reads from MySQL
3. Backend filters and returns devices
4. Frontend displays them

The devices ARE in SQL and ARE being fetched from SQL on every reload.

**The problem was:** The filtering logic couldn't match the user, so it returned 0 devices even though they were in the database.

**The fix:** Backend now checks the JWT token's numeric user ID to match against devices registered with numeric IDs.

---

## 7. CURRENT STATUS

✅ Devices are saved to MySQL (confirmed by debug script)
✅ Devices are fetched from MySQL on reload (Device.findAll())
✅ Backend now checks JWT token for user ID matching
⚠️ **YOU MUST RESTART BACKEND SERVER** for the fix to work!

After restarting the backend, the devices will be found and displayed!
