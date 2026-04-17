const { Device, Inventory, initDB } = require('./db');

async function testDeviceFlow() {
  console.log('🧪 Testing Device Registration and Retrieval Flow\n');
  
  try {
    await initDB();
    
    // Test 1: Check current devices
    console.log('📱 Step 1: Checking existing devices...');
    const existingDevices = await Device.findAll();
    console.log(`   Found ${existingDevices.length} existing devices`);
    existingDevices.forEach(d => {
      console.log(`   - QR: ${d.qrCode}, Item: ${d.itemName}`);
      console.log(`     RegisteredBy: ${JSON.stringify(d.registeredBy)}`);
    });
    
    // Test 2: Check inventory for QR codes
    console.log('\n📦 Step 2: Checking inventory for available QR codes...');
    const inventoryItems = await Inventory.findAll();
    console.log(`   Found ${inventoryItems.length} inventory items`);
    let totalQRCodes = 0;
    inventoryItems.forEach(inv => {
      const qrCount = inv.qrCodes ? inv.qrCodes.length : 0;
      totalQRCodes += qrCount;
      if (qrCount > 0) {
        console.log(`   - ${inv.item}: ${qrCount} QR codes`);
        console.log(`     Sample QR: ${inv.qrCodes[0]}`);
      }
    });
    console.log(`   Total QR codes available: ${totalQRCodes}`);
    
    // Test 3: Simulate device registration
    if (inventoryItems.length > 0 && inventoryItems[0].qrCodes && inventoryItems[0].qrCodes.length > 0) {
      const testQR = inventoryItems[0].qrCodes[0];
      const testInventory = inventoryItems[0];
      
      console.log(`\n✅ Step 3: Simulating device registration with QR: ${testQR}`);
      
      const testDeviceData = {
        qrCode: testQR,
        itemName: testInventory.item,
        manufacturer: testInventory.manufacturer || 'Test Manufacturer',
        category: testInventory.category || 'Battery',
        watt: testInventory.watt,
        cells: testInventory.cells,
        bms: testInventory.bms,
        numberOfCells: testInventory.numberOfCells,
        volts: testInventory.volts,
        warehouse: testInventory.warehouse,
        productionDate: testInventory.date,
        dispatchDate: 'N/A',
        addedDate: new Date().toISOString().split('T')[0],
        registeredBy: [{
          userId: 'test-user-123',
          userName: 'Test Installer',
          userRole: 'installer',
          registeredAt: new Date().toISOString()
        }]
      };
      
      // Check if device already exists
      const existingDevice = await Device.findOne({ where: { qrCode: testQR } });
      
      if (existingDevice) {
        console.log('   Device already exists, updating registration...');
        let currentRegBy = existingDevice.registeredBy || [];
        if (typeof currentRegBy === 'string') {
          try { currentRegBy = JSON.parse(currentRegBy); } catch(e) { currentRegBy = []; }
        }
        
        // Add new registration if not already there
        const existingUserIds = currentRegBy.map(r => String(r.userId));
        if (!existingUserIds.includes('test-user-123')) {
          currentRegBy.push(testDeviceData.registeredBy[0]);
          existingDevice.registeredBy = currentRegBy;
          await existingDevice.save();
          console.log('   ✓ Registration updated');
        } else {
          console.log('   ℹ User already registered this device');
        }
      } else {
        console.log('   Creating new device registration...');
        await Device.create(testDeviceData);
        console.log('   ✓ Device registered successfully');
      }
      
      // Test 4: Retrieve device by user
      console.log('\n🔍 Step 4: Retrieving devices for test user...');
      const allDevices = await Device.findAll();
      const userDevices = allDevices.filter(device => {
        let regBy = device.registeredBy;
        if (typeof regBy === 'string') {
          try { regBy = JSON.parse(regBy); } catch(e) { regBy = []; }
        }
        return regBy && Array.isArray(regBy) && regBy.some(reg => String(reg.userId) === 'test-user-123');
      });
      
      console.log(`   Found ${userDevices.length} devices for test user`);
      userDevices.forEach(d => {
        console.log(`   - QR: ${d.qrCode}, Item: ${d.itemName}`);
      });
    } else {
      console.log('\n⚠️  No inventory items with QR codes found. Please add inventory first.');
    }
    
    console.log('\n✅ Device flow test completed!');
    console.log('\n📋 Summary:');
    console.log(`   - Total Devices: ${existingDevices.length}`);
    console.log(`   - Total Inventory Items: ${inventoryItems.length}`);
    console.log(`   - Total QR Codes: ${totalQRCodes}`);
    
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Test failed:', error);
    process.exit(1);
  }
}

testDeviceFlow();
