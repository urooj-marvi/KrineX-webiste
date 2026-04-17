const { 
  User, ItemConfig, WattConfig, CellConfig, ManufacturerConfig, CategoryConfig,
  BMSConfig, NumberOfCellsConfig, VoltConfig, WarehouseConfig, DispatchRecord,
  Device, Inventory, Counter, initDB 
} = require('./db');

async function testDatabase() {
  console.log('🔍 Testing Database Connection and Data...\n');
  
  try {
    // Initialize DB
    await initDB();
    
    // Test ItemConfigs
    console.log('📦 ItemConfigs Table:');
    const items = await ItemConfig.findAll();
    console.log(`   Found ${items.length} items`);
    items.forEach(item => {
      console.log(`   - ${item.uid}: ${item.value} (Watt: ${item.watt}, Cells: ${item.cells})`);
    });
    
    // Test WattConfigs
    console.log('\n⚡ WattConfigs Table:');
    const watts = await WattConfig.findAll();
    console.log(`   Found ${watts.length} watts`);
    watts.forEach(w => {
      console.log(`   - ${w.uid}: ${w.watt}`);
    });
    
    // Test CellConfigs
    console.log('\n🔋 CellConfigs Table:');
    const cells = await CellConfig.findAll();
    console.log(`   Found ${cells.length} cells`);
    cells.forEach(c => {
      console.log(`   - ${c.uid}: ${c.cells}`);
    });
    
    // Test ManufacturerConfigs
    console.log('\n🏭 ManufacturerConfigs Table:');
    const manufacturers = await ManufacturerConfig.findAll();
    console.log(`   Found ${manufacturers.length} manufacturers`);
    manufacturers.forEach(m => {
      console.log(`   - ${m.uid}: ${m.manufacturer}`);
    });
    
    // Test CategoryConfigs
    console.log('\n📂 CategoryConfigs Table:');
    const categories = await CategoryConfig.findAll();
    console.log(`   Found ${categories.length} categories`);
    categories.forEach(c => {
      console.log(`   - ${c.uid}: ${c.category}`);
    });
    
    // Test DispatchRecords
    console.log('\n🚚 DispatchRecords Table:');
    const dispatches = await DispatchRecord.findAll();
    console.log(`   Found ${dispatches.length} dispatch records`);
    dispatches.forEach(d => {
      console.log(`   - ${d.id}: ${d.itemName} (Franchise: ${d.franchise}, Installer: ${d.installer})`);
      console.log(`     QR Codes: ${d.soldQRCodes ? d.soldQRCodes.length : 0}`);
    });
    
    // Test Devices
    console.log('\n📱 Devices Table:');
    const devices = await Device.findAll();
    console.log(`   Found ${devices.length} devices`);
    devices.forEach(d => {
      console.log(`   - ${d.qrCode}: ${d.name || 'N/A'}`);
    });
    
    // Test Inventory
    console.log('\n📦 Inventory Table:');
    const inventory = await Inventory.findAll();
    console.log(`   Found ${inventory.length} inventory items`);
    inventory.forEach(inv => {
      console.log(`   - ${inv.uid}: ${inv.item} (Ref: ${inv.refNumber}, Qty: ${inv.quantity})`);
    });
    
    // Test Counters
    console.log('\n🔢 Counters Table:');
    const counters = await Counter.findAll();
    console.log(`   Found ${counters.length} counters`);
    counters.forEach(c => {
      console.log(`   - ${c.type}: ${c.count}`);
    });
    
    console.log('\n✅ Database test completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Database test failed:', error);
    process.exit(1);
  }
}

testDatabase();
