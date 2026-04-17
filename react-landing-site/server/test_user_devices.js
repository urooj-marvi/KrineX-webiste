/**
 * Test User Device Fetching
 * This simulates what happens when a user loads their dashboard
 */

const { Device } = require('./db');

async function testUserDevices() {
  console.log('\n' + '='.repeat(80));
  console.log('🧪 TESTING USER DEVICE FETCHING');
  console.log('='.repeat(80) + '\n');

  try {
    // Get all devices
    const devices = await Device.findAll();
    console.log(`📊 Total devices in database: ${devices.length}\n`);

    // Test cases based on actual data
    const testCases = [
      { userId: 13, userName: 'Sadia', role: 'installer' },
      { userId: 16, userName: 'mahnoor', role: 'end-consumer' }
    ];

    for (const testCase of testCases) {
      console.log(`\n${'='.repeat(80)}`);
      console.log(`Testing for User: ${testCase.userName} (ID: ${testCase.userId}, Role: ${testCase.role})`);
      console.log('='.repeat(80));

      const userIdNum = parseInt(testCase.userId);
      
      // Simulate the backend filtering logic
      const userDevices = devices.filter(device => {
        if (!device.registeredBy || !Array.isArray(device.registeredBy)) {
          return false;
        }
        
        return device.registeredBy.some(reg => {
          const regUserId = parseInt(reg.userId);
          return regUserId === userIdNum;
        });
      });

      console.log(`\n✅ Found ${userDevices.length} device(s) for ${testCase.userName}:`);
      
      if (userDevices.length > 0) {
        userDevices.forEach((device, idx) => {
          console.log(`\n  Device ${idx + 1}:`);
          console.log(`    QR Code: ${device.qrCode}`);
          console.log(`    Item: ${device.itemName}`);
          console.log(`    Registered By:`);
          device.registeredBy.forEach(reg => {
            console.log(`      - ${reg.userName} (${reg.userRole}), ID: ${reg.userId}`);
          });
        });
      } else {
        console.log(`  ⚠️  No devices found (this might be a problem!)`);
      }
    }

    console.log('\n' + '='.repeat(80));
    console.log('✅ Test complete!');
    console.log('='.repeat(80) + '\n');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    process.exit(0);
  }
}

testUserDevices();
