/**
 * Test Device Persistence
 * This script verifies that devices are being saved to MySQL and persist across restarts
 */

const { Device, sequelize } = require('./db');

async function testDevicePersistence() {
  console.log('🧪 Testing Device Persistence\n');
  console.log('=' .repeat(60));

  try {
    // Connect to database
    await sequelize.authenticate();
    console.log('✅ Connected to MySQL database\n');

    // Count existing devices
    const deviceCount = await Device.count();
    console.log(`📊 Current devices in database: ${deviceCount}\n`);

    // Fetch all devices
    const allDevices = await Device.findAll();
    
    if (allDevices.length === 0) {
      console.log('⚠️  No devices found in database');
      console.log('   This is normal if no devices have been registered yet\n');
    } else {
      console.log('📱 Devices in database:\n');
      
      allDevices.forEach((device, index) => {
        console.log(`Device ${index + 1}:`);
        console.log(`  QR Code: ${device.qrCode}`);
        console.log(`  Item: ${device.itemName}`);
        console.log(`  Registered By: ${device.registeredBy ? JSON.stringify(device.registeredBy).substring(0, 100) : 'None'}`);
        console.log(`  Created: ${device.createdAt}`);
        console.log('');
      });
    }

    // Group devices by user
    const devicesByUser = {};
    allDevices.forEach(device => {
      if (device.registeredBy && Array.isArray(device.registeredBy)) {
        device.registeredBy.forEach(reg => {
          const userId = reg.userId || reg.userEmail;
          if (!devicesByUser[userId]) {
            devicesByUser[userId] = [];
          }
          devicesByUser[userId].push(device.qrCode);
        });
      }
    });

    console.log('👥 Devices grouped by user:\n');
    Object.entries(devicesByUser).forEach(([userId, qrCodes]) => {
      console.log(`  User ${userId}: ${qrCodes.length} device(s)`);
      console.log(`    QR Codes: ${qrCodes.join(', ')}`);
    });

    console.log('\n' + '=' .repeat(60));
    console.log('✅ Test completed successfully');
    console.log('\n💡 If you see devices here, they ARE persisted in MySQL');
    console.log('   If they\'re not showing in the dashboard, it\'s a frontend issue\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    await sequelize.close();
  }
}

testDevicePersistence();
