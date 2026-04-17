const mysql = require('mysql2/promise');

async function testConnection() {
  console.log('\n Testing MySQL Connection with Different Passwords...\n');
  console.log('═══════════════════════════════════════════════════════════\n');
  
  const passwords = [
    '',                    // Blank password (XAMPP default)
    'root',               // Common default
    'password',           // Common default
    'admin',              // Common default
    'Asif@ali2393',       // Your current .env password
    '123456',             // Common password
    'mysql'               // Common default
  ];
  
  for (const pass of passwords) {
    try {
      const displayPass = pass || '(blank/empty)';
      process.stdout.write(`Testing: "${displayPass}"... `);
      
      const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: pass,
        connectTimeout: 3000
      });
      
      console.log('✅ SUCCESS!\n');
      console.log('╔═══════════════════════════════════════════════════════════╗');
      console.log('║              ✅ CORRECT PASSWORD FOUND!                   ║');
      console.log('╚═══════════════════════════════════════════════════════════╝\n');
      console.log(`The correct password is: "${displayPass}"\n`);
      console.log('📝 Update your .env file:\n');
      console.log('File: kr/kr/react-landing-site/server/.env\n');
      console.log('Change this line:');
      console.log('DB_PASS=Asif@ali2393\n');
      console.log('To this:');
      console.log(`DB_PASS=${pass}\n`);
      console.log('Then restart your backend server (npm start)\n');
      
      await connection.end();
      process.exit(0);
      return;
    } catch (error) {
      console.log('❌ Failed');
    }
  }
  
  console.log('\n╔═══════════════════════════════════════════════════════════╗');
  console.log('║           ❌ NO COMMON PASSWORD WORKED                    ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');
  console.log('Options:\n');
  console.log('1. Reset MySQL root password (see fix_mysql_password.md)');
  console.log('2. Check if MySQL is running in XAMPP/WAMP');
  console.log('3. Try connecting with MySQL Workbench to find password');
  console.log('4. Create a new MySQL user with known password\n');
  
  process.exit(1);
}

// Check if MySQL is accessible first
async function checkMySQLRunning() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      connectTimeout: 2000
    });
    await connection.end();
    return true;
  } catch (error) {
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      return true; // MySQL is running, just wrong password
    }
    return false; // MySQL not running
  }
}

async function main() {
  console.log('Checking if MySQL is running...');
  const isRunning = await checkMySQLRunning();
  
  if (!isRunning) {
    console.log('\n❌ MySQL is NOT running!\n');
    console.log('Please start MySQL in XAMPP/WAMP first.\n');
    console.log('Steps:');
    console.log('1. Open XAMPP/WAMP Control Panel');
    console.log('2. Click "Start" next to MySQL');
    console.log('3. Wait for it to show "Running" (green)');
    console.log('4. Run this script again\n');
    process.exit(1);
  }
  
  console.log('✅ MySQL is running\n');
  await testConnection();
}

main().catch(error => {
  console.error('\n❌ Error:', error.message);
  process.exit(1);
});
