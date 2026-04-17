const http = require('http');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkServices() {
  console.log('\n🔍 KRINIX SERVICES STATUS CHECK\n');
  console.log('================================\n');

  let allGood = true;

  // Check 1: MySQL
  console.log('1️⃣ MySQL Server (port 3306)');
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: process.env.DB_NAME || 'krinix_db'
    });
    console.log('   ✅ MySQL is running and accessible');
    console.log('   ✅ Database "krinix_db" is accessible');
    await connection.end();
  } catch (error) {
    console.log('   ❌ MySQL is NOT running or not accessible');
    console.log('   Error:', error.message);
    console.log('   💡 Start MySQL in XAMPP/WAMP');
    allGood = false;
  }

  // Check 2: Backend Server
  console.log('\n2️⃣ Backend Server (port 5000)');
  try {
    await new Promise((resolve, reject) => {
      const req = http.get('http://localhost:5000', (res) => {
        resolve();
      });
      req.on('error', reject);
      req.setTimeout(2000, () => {
        req.destroy();
        reject(new Error('Timeout'));
      });
    });
    console.log('   ✅ Backend server is running');
  } catch (error) {
    console.log('   ❌ Backend server is NOT running');
    console.log('   💡 Start backend: npm start');
    allGood = false;
  }

  // Check 3: Frontend Server
  console.log('\n3️⃣ Frontend Server (port 5173)');
  try {
    await new Promise((resolve, reject) => {
      const req = http.get('http://localhost:5173', (res) => {
        resolve();
      });
      req.on('error', reject);
      req.setTimeout(2000, () => {
        req.destroy();
        reject(new Error('Timeout'));
      });
    });
    console.log('   ✅ Frontend server is running');
  } catch (error) {
    console.log('   ❌ Frontend server is NOT running');
    console.log('   💡 Start frontend: npm run dev (in parent folder)');
    allGood = false;
  }

  console.log('\n================================');
  
  if (allGood) {
    console.log('✅ ALL SERVICES ARE RUNNING!\n');
    console.log('Your app should work correctly:');
    console.log('👉 Open: http://localhost:5173');
    console.log('👉 Login and add data');
    console.log('👉 Refresh page - data will persist!\n');
  } else {
    console.log('⚠️  SOME SERVICES ARE NOT RUNNING\n');
    console.log('Follow the suggestions above to start missing services.\n');
  }

  process.exit(allGood ? 0 : 1);
}

checkServices().catch(error => {
  console.error('\n❌ Check failed:', error);
  process.exit(1);
});
