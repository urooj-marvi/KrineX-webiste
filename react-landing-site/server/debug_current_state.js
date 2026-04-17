/**
 * Debug Current State
 * Run this to see what's actually in the database and what the API returns
 */

const { Device, sequelize } = require('./db');

async function debugCurrentState() {
  console.log('\n' + '='.repeat(80));
  console.log('🔍 DEBUGGING CURRENT STATE');
  console.log('='.repeat(80) + '\n');

  try {
    await sequelize.authenticate();
    console.log('✅ Connected to database\n');

    // Get all devices
    const allDevices = await Device.findAll();
    console.log(`📊 Total devices in database: ${allDevices.length}\n`);

    if (allDevices.length === 0) {
      console.log('⚠️  No devices found in database!');
      console.log('   This means no devices have been registered yet.\n');
      return;
    }

    // Analyze each device
    console.log('📱 DEVICE ANALYSIS:\n');
    allDevices.forEach((device, index) => {
      console.log(`Device ${index + 1}:`);
      console.log(`  QR Code: ${device.qrCode}`);
      console.log(`  Item: ${device.itemName}`);
      
      if (device.registeredBy && Array.isArray(device.registeredBy)) {
        console.log(`  Registered By (${device.registeredBy.length} users):`);
        device.registeredBy.forEach((reg, idx) => {
          console.log(`    ${idx + 1}. ${reg.userName || 'Unknown'}`);
          console.log(`       Role: ${reg.userRole}`);
          console.log(`       UserId: ${reg.userId}`);
          console.log(`       UserEmail: ${reg.userEmail || 'N/A'}`);
        });

        // Check what Factory Manager should see
        const hasInstaller = device.registeredBy.some(r => r.userRole === 'installer');
        const hasEndConsumer = device.registeredBy.some(r => r.userRole === 'end-consumer');
        const hasShopkeeper = device.registeredBy.some(r => r.userRole === 'shopkeeper');
        const onlyShopkeeper = hasShopkeeper && !hasInstaller && !hasEndConsumer;

        console.log(`  Factory Manager visibility:`);
        console.log(`    Has Installer: ${hasInstaller}`);
        console.log(`    Has End Consumer: ${hasEndConsumer}`);
        console.log(`    Has Shopkeeper: ${hasShopkeeper}`);
        console.log(`    Only Shopkeeper: ${onlyShopkeeper}`);
        console.log(`    Should show in Factory Manager: ${!onlyShopkeeper ? 'YES ✅' : 'NO ❌'}`);
      } else {
        console.log(`  Registered By: None or invalid format`);
        console.log(`  Should show in Factory Manager: NO ❌ (no valid registrations)`);
      }
      console.log('');
    });

    // Group by user
    console.log('\n' + '='.repeat(80));
    console.log('👥 DEVICES BY USER:\n');
    
    const devicesByUser = {};
    allDevices.forEach(device => {
      if (device.registeredBy && Array.isArray(device.registeredBy)) {
        device.registeredBy.forEach(reg => {
          const userId = reg.userId || reg.userEmail || 'unknown';
          if (!devicesByUser[userId]) {
            devicesByUser[userId] = {
              userName: reg.userName || 'Unknown',
              userRole: reg.userRole || 'unknown',
              devices: []
            };
          }
          devicesByUser[userId].devices.push(device.qrCode);
        });
      }
    });

    Object.entries(devicesByUser).forEach(([userId, data]) => {
      console.log(`User: ${data.userName} (${data.userRole})`);
      console.log(`  UserId: ${userId}`);
      console.log(`  Devices: ${data.devices.length}`);
      console.log(`  QR Codes: ${data.devices.join(', ')}`);
      console.log('');
    });

    // Test the filtering logic
    console.log('='.repeat(80));
    console.log('🧪 TESTING FILTER LOGIC:\n');

    // Test 1: Factory Manager filter
    const factoryManagerDevices = allDevices.filter(device => {
      if (device.registeredBy && Array.isArray(device.registeredBy)) {
        const hasInstallerOrEndConsumer = device.registeredBy.some(reg =>
          reg.userRole === 'installer' || reg.userRole === 'end-consumer'
        );
        return hasInstallerOrEndConsumer;
      }
      return false;
    });

    console.log(`Factory Manager should see: ${factoryManagerDevices.length} devices`);
    factoryManagerDevices.forEach(d => {
      console.log(`  - ${d.qrCode} (${d.itemName})`);
    });

    // Test 2: Shopkeeper filter (example with first shopkeeper)
    const shopkeeperUsers = Object.entries(devicesByUser)
      .filter(([_, data]) => data.userRole === 'shopkeeper');

    if (shopkeeperUsers.length > 0) {
      const [shopkeeperId, shopkeeperData] = shopkeeperUsers[0];
      console.log(`\nShopkeeper "${shopkeeperData.userName}" (${shopkeeperId}) should see:`);
      
      const shopkeeperDevices = allDevices.filter(device => {
        if (!device.registeredBy || !Array.isArray(device.registeredBy)) {
          return false;
        }
        return device.registeredBy.some(reg => {
          const userIdMatch = reg.userId === shopkeeperId || reg.userId === parseInt(shopkeeperId);
          const emailMatch = reg.userEmail === shopkeeperId;
          return userIdMatch || emailMatch;
        });
      });

      console.log(`  ${shopkeeperDevices.length} devices`);
      shopkeeperDevices.forEach(d => {
        console.log(`  - ${d.qrCode} (${d.itemName})`);
      });
    }

    console.log('\n' + '='.repeat(80));
    console.log('✅ Debug complete!');
    console.log('='.repeat(80) + '\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    await sequelize.close();
  }
}

debugCurrentState();
