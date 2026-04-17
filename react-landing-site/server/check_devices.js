const { Device, User, sequelize } = require('./db');

async function checkDevices() {
  console.log('🔍 Checking Devices in Database\n');
  console.log('='.repeat(80));
  
  try {
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection established.\n');
    
    // Get all devices
    const devices = await Device.findAll();
    console.log(`📱 Total Devices in Database: ${devices.length}\n`);
    
    if (devices.length === 0) {
      console.log('⚠️  No devices found in database!');
      console.log('   Please scan/add a device from InstallerDashboard first.\n');
    } else {
      devices.forEach((device, index) => {
        console.log(`\n--- Device ${index + 1} ---`);
        console.log(`QR Code:         ${device.qrCode}`);
        console.log(`Item Name:       ${device.itemName}`);
        console.log(`Manufacturer:    ${device.manufacturer}`);
        console.log(`Category:        ${device.category}`);
        console.log(`Watt:            ${device.watt}`);
        console.log(`Cells:           ${device.cells}`);
        console.log(`BMS:             ${device.bms}`);
        console.log(`Warehouse:       ${device.warehouse}`);
        console.log(`Production Date: ${device.productionDate}`);
        console.log(`Dispatch Date:   ${device.dispatchDate}`);
        console.log(`Added Date:      ${device.addedDate}`);
        
        // Parse registeredBy
        let regBy = device.registeredBy;
        if (typeof regBy === 'string') {
          try { regBy = JSON.parse(regBy); } catch(e) { regBy = []; }
        }
        
        console.log(`\nRegistered By (${regBy ? regBy.length : 0} users):`);
        if (regBy && Array.isArray(regBy) && regBy.length > 0) {
          regBy.forEach((reg, idx) => {
            console.log(`  ${idx + 1}. User ID:   ${reg.userId}`);
            console.log(`     Name:      ${reg.userName}`);
            console.log(`     Role:      ${reg.userRole}`);
            console.log(`     Registered: ${reg.registeredAt}`);
          });
        } else {
          console.log('  (No registrations)');
        }
        
        console.log(`\nCreated At:      ${device.createdAt}`);
        console.log(`Updated At:      ${device.updatedAt}`);
      });
    }
    
    // Get all users for reference
    console.log('\n' + '='.repeat(80));
    console.log('\n👥 Users in Database:\n');
    const users = await User.findAll();
    console.log(`Total Users: ${users.length}\n`);
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ID: ${user.id}`);
      console.log(`   Name:  ${user.fullName}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role:  ${user.role}`);
      console.log('');
    });
    
    console.log('='.repeat(80));
    console.log('\n✅ Database check completed!\n');
    
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Error checking database:', error);
    console.error('Error message:', error.message);
    process.exit(1);
  }
}

checkDevices();
