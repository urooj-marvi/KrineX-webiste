# 🔧 Fix MySQL Password Issue

## Error
```
Access denied for user 'root'@'localhost' (using password: YES)
```

This means the password in your `.env` file doesn't match your MySQL root password.

---

## Solution Options

### Option 1: Find Your Current MySQL Password

**If using XAMPP:**
1. Open XAMPP Control Panel
2. Click "Shell" button
3. Type: `mysql -u root -p`
4. Try these common passwords:
   - (blank - just press Enter)
   - `root`
   - `password`
   - `admin`
   - `Asif@ali2393`

**If using WAMP:**
1. Default password is usually blank
2. Try: `mysql -u root` (no password)

### Option 2: Reset MySQL Root Password

#### For XAMPP:

**Step 1: Stop MySQL**
- Open XAMPP Control Panel
- Click "Stop" next to MySQL

**Step 2: Start MySQL in Safe Mode**
- Open Command Prompt as Administrator
- Navigate to XAMPP MySQL bin folder:
  ```cmd
  cd C:\xampp\mysql\bin
  ```
- Start MySQL without password:
  ```cmd
  mysqld --skip-grant-tables
  ```

**Step 3: Open New Command Prompt**
- Open another Command Prompt
- Navigate to same folder:
  ```cmd
  cd C:\xampp\mysql\bin
  ```
- Connect to MySQL:
  ```cmd
  mysql -u root
  ```

**Step 4: Reset Password**
```sql
FLUSH PRIVILEGES;
ALTER USER 'root'@'localhost' IDENTIFIED BY 'Asif@ali2393';
FLUSH PRIVILEGES;
EXIT;
```

**Step 5: Restart MySQL Normally**
- Close both command prompts
- In XAMPP, click "Stop" then "Start" on MySQL

### Option 3: Use No Password (Easiest for Development)

**Step 1: Try connecting without password**
```cmd
mysql -u root
```

**Step 2: If it works, update your .env file**
Change:
```
DB_PASS=Asif@ali2393
```
To:
```
DB_PASS=
```

---

## Quick Test Commands

### Test 1: Try connecting with current password
```cmd
mysql -u root -pAsif@ali2393
```

### Test 2: Try connecting without password
```cmd
mysql -u root
```

### Test 3: Try with common passwords
```cmd
mysql -u root -proot
mysql -u root -ppassword
mysql -u root -padmin
```

---

## After Finding Correct Password

Update your `.env` file:

**File:** `kr/kr/react-landing-site/server/.env`

```env
DB_HOST=localhost
DB_USER=root
DB_PASS=YOUR_CORRECT_PASSWORD_HERE
DB_NAME=krinix_db
JWT_SECRET=krinix_secret_key_2024
PORT=5000
```

**If password is blank:**
```env
DB_PASS=
```

**If password is "root":**
```env
DB_PASS=root
```

---

## Verify It Works

After updating `.env`:

```bash
cd kr/kr/react-landing-site/server
npm start
```

You should see:
```
✅ MySQL Connection established successfully.
```

---

## Common XAMPP/WAMP Default Passwords

| Software | Default User | Default Password |
|----------|--------------|------------------|
| XAMPP (new) | root | (blank) |
| XAMPP (old) | root | root |
| WAMP | root | (blank) |
| MAMP | root | root |

---

## Still Not Working?

### Check MySQL is Running
1. Open XAMPP/WAMP Control Panel
2. MySQL should show "Running" in green
3. Port should be 3306

### Check MySQL Port
In `.env`, try adding port explicitly:
```env
DB_HOST=localhost:3306
```

### Use MySQL Workbench
1. Open MySQL Workbench
2. Try to connect to localhost
3. It will tell you if password is wrong
4. Use the password that works in Workbench

---

## Need to Create New Root User?

If you want to create a new user instead:

```sql
-- Connect to MySQL as root
mysql -u root

-- Create new user
CREATE USER 'krinix'@'localhost' IDENTIFIED BY 'Asif@ali2393';

-- Grant all privileges
GRANT ALL PRIVILEGES ON *.* TO 'krinix'@'localhost' WITH GRANT OPTION;

-- Flush privileges
FLUSH PRIVILEGES;
```

Then update `.env`:
```env
DB_USER=krinix
DB_PASS=Asif@ali2393
```

---

## Quick Fix Script

Save this as `test_mysql_connection.js` in server folder:

```javascript
const mysql = require('mysql2/promise');

async function testConnection() {
  const passwords = ['', 'root', 'password', 'admin', 'Asif@ali2393'];
  
  for (const pass of passwords) {
    try {
      console.log(`Testing password: "${pass || '(blank)'}"`);
      const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: pass
      });
      console.log(`✅ SUCCESS! Password is: "${pass || '(blank)'}"`);
      console.log(`\nUpdate your .env file with:`);
      console.log(`DB_PASS=${pass}`);
      await connection.end();
      return;
    } catch (error) {
      console.log(`❌ Failed with password: "${pass || '(blank)'}"`);
    }
  }
  console.log('\n❌ None of the common passwords worked.');
  console.log('You need to reset your MySQL root password.');
}

testConnection();
```

Run it:
```bash
node test_mysql_connection.js
```
