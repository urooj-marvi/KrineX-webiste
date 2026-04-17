const { sequelize } = require('./db');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function verifySetup() {
  console.log('\n🔍 KRINIX DATABASE VERIFICATION\n');
  console.log('================================\n');

  // Step 1: Check MySQL Connection
  console.log('1️⃣ Checking MySQL Server Connection...');
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || ''
    });
    console.log('   ✅ MySQL server is running and accessible');
    await connection.end();
  } catch (error) {
    console.log('   ❌ Cannot connect to MySQL server');
    console.log('   Error:', error.message);
    console.log('\n   💡 Solution: Start MySQL in XAMPP/WAMP/MySQL Workbench');
    process.exit(1);
  }

  // Step 2: Check Database Exists
  console.log('\n2️⃣ Checking Database...');
  try {
    await sequelize.authenticate();
    console.log('   ✅ Database "krinix_db" exists and is accessible');
  } catch (error) {
    console.log('   ❌ Cannot connect to database');
    console.log('   Error:', error.message);
    console.log('\n   💡 Solution: Check credentials in .env file');
    process.exit(1);
  }

  // Step 3: Check Tables
  console.log('\n3️⃣ Checking Database Tables...');
  try {
    const [results] = await sequelize.query('SHOW TABLES');
    if (results.length === 0) {
      console.log('   ⚠️  No tables found. They will be created on first server start.');
    } else {
      console.log(`   ✅ Found ${results.length} tables:`);
      results.forEach(row => {
        const tableName = Object.values(row)[0];
        console.log(`      - ${tableName}`);
      });
    }
  } catch (error) {
    console.log('   ❌ Error checking tables:', error.message);
  }

  // Step 4: Check Data
  console.log('\n4️⃣ Checking Data in Tables...');
  try {
    const { 
      User, Battery, Shopkeeper, ItemConfig, WattConfig, 
      Inventory, CartItem, DispatchRecord 
    } = require('./db');

    const counts = {
      Users: await User.count(),
      Batteries: await Battery.count(),
      Shopkeepers: await Shopkeeper.count(),
      ItemConfigs: await ItemConfig.count(),
      WattConfigs: await WattConfig.count(),
      Inventory: await Inventory.count(),
      CartItems: await CartItem.count(),
      DispatchRecords: await DispatchRecord.count()
    };

    console.log('   Data counts:');
    for (const [table, count] of Object.entries(counts)) {
      const icon = count > 0 ? '✅' : '⚠️ ';
      console.log(`      ${icon} ${table}: ${count} records`);
    }

    if (Object.values(counts).every(c => c === 0)) {
      console.log('\n   💡 No data found. Add data through the application.');
    }
  } catch (error) {
    console.log('   ⚠️  Tables not yet created. Run server to initialize.');
  }

  // Step 5: Environment Check
  console.log('\n5️⃣ Environment Configuration:');
  console.log(`   DB_HOST: ${process.env.DB_HOST || 'localhost'}`);
  console.log(`   DB_USER: ${process.env.DB_USER || 'root'}`);
  console.log(`   DB_NAME: ${process.env.DB_NAME || 'krinix_db'}`);
  console.log(`   DB_PASS: ${process.env.DB_PASS ? '***' + process.env.DB_PASS.slice(-4) : 'not set'}`);
  console.log(`   PORT: ${process.env.PORT || 5000}`);

  console.log('\n================================');
  console.log('✅ VERIFICATION COMPLETE\n');
  console.log('Next steps:');
  console.log('1. Start backend: npm start');
  console.log('2. Start frontend: npm run dev (in parent folder)');
  console.log('3. Login and add data');
  console.log('4. Refresh page - data should persist!\n');

  await sequelize.close();
  process.exit(0);
}

verifySetup().catch(error => {
  console.error('\n❌ Verification failed:', error);
  process.exit(1);
});
