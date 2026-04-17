const { 
  WattConfig, CellConfig, ManufacturerConfig, CategoryConfig,
  BMSConfig, NumberOfCellsConfig, VoltConfig, UniversalQRConfig,
  WarehouseConfig, ItemConfig, Counter, sequelize 
} = require('./db');

async function debugConfigSave() {
  console.log('\n🔍 DEBUGGING CONFIGURATION SAVE\n');
  console.log('═══════════════════════════════════════════════════════════\n');

  try {
    await sequelize.authenticate();
    console.log('✅ Connected to database\n');

    // Check current data
    console.log('📊 CURRENT DATA IN TABLES:\n');
    
    const tables = {
      'WattConfigs': WattConfig,
      'CellConfigs': CellConfig,
      'ManufacturerConfigs': ManufacturerConfig,
      'CategoryConfigs': CategoryConfig,
      'BMSConfigs': BMSConfig,
      'NumberOfCellsConfigs': NumberOfCellsConfig,
      'VoltConfigs': VoltConfig,
      'UniversalQRConfigs': UniversalQRConfig,
      'WarehouseConfigs': WarehouseConfig,
      'ItemConfigs': ItemConfig
    };

    for (const [name, Model] of Object.entries(tables)) {
      const count = await Model.count();
      console.log(`   ${name.padEnd(25)} : ${count} records`);
      
      if (count > 0) {
        const records = await Model.findAll({ limit: 3 });
        records.forEach(record => {
          console.log(`      → UID: ${record.uid}, Value: ${record.value || record.name}`);
        });
      }
    }

    // Test adding a watt value
    console.log('\n\n🧪 TEST: Adding a Watt Value\n');
    console.log('═══════════════════════════════════════════════════════════\n');

    const testWatt = {
      uid: '99',
      value: 'TEST-9999W'
    };

    console.log('Adding:', testWatt);
    await WattConfig.create(testWatt);
    console.log('✅ Successfully added to database\n');

    // Verify it was saved
    const saved = await WattConfig.findByPk('99');
    if (saved) {
      console.log('✅ Verified in database:', saved.toJSON());
    } else {
      console.log('❌ Not found in database!');
    }

    // Clean up test data
    await WattConfig.destroy({ where: { uid: '99' } });
    console.log('\n🧹 Test data cleaned up\n');

    // Check counters
    console.log('\n📊 COUNTERS:\n');
    const counters = await Counter.findAll();
    counters.forEach(counter => {
      console.log(`   ${counter.type.padEnd(20)} : ${counter.count}`);
    });

    console.log('\n\n═══════════════════════════════════════════════════════════');
    console.log('✅ DEBUG COMPLETE\n');
    console.log('If test passed but your data is not saving:');
    console.log('1. Check browser console for errors');
    console.log('2. Check backend console when you save');
    console.log('3. Make sure you are logged in (valid token)');
    console.log('4. Check Network tab in browser DevTools\n');

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error);
    process.exit(1);
  }
}

debugConfigSave();
