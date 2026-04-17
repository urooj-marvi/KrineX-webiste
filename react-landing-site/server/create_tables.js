const { sequelize, Device, User, Inventory, ItemConfig, WattConfig, CellConfig, 
  ManufacturerConfig, CategoryConfig, BMSConfig, NumberOfCellsConfig, VoltConfig, 
  UniversalQRConfig, WarehouseConfig, Counter, Order, DispatchRecord, CartItem, 
  Franchise, Installer, EndConsumer, CommissionSetup, CommissionRecord } = require('./db');

async function createTables() {
  console.log('🔧 Creating Database Tables...\n');
  console.log('='.repeat(80));
  
  try {
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.\n');
    
    // Show current tables
    const [results] = await sequelize.query("SHOW TABLES");
    console.log(`📋 Current tables in database: ${results.length}`);
    results.forEach(row => {
      const tableName = Object.values(row)[0];
      console.log(`   - ${tableName}`);
    });
    
    console.log('\n' + '='.repeat(80));
    console.log('\n🔨 Creating/Updating tables with { alter: true }...\n');
    
    // Sync all models with alter: true (this will add missing columns/tables)
    await sequelize.sync({ alter: true });
    
    console.log('✅ All tables created/updated successfully!\n');
    
    // Show updated tables
    const [updatedResults] = await sequelize.query("SHOW TABLES");
    console.log(`📋 Tables after sync: ${updatedResults.length}\n`);
    updatedResults.forEach(row => {
      const tableName = Object.values(row)[0];
      console.log(`   ✓ ${tableName}`);
    });
    
    // Check Device table structure
    console.log('\n' + '='.repeat(80));
    console.log('\n📱 Device Table Structure:\n');
    const [columns] = await sequelize.query("DESCRIBE installer_device");
    columns.forEach(col => {
      console.log(`   ${col.Field.padEnd(20)} ${col.Type.padEnd(20)} ${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });
    
    console.log('\n' + '='.repeat(80));
    console.log('\n✅ Database setup completed successfully!\n');
    
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Error creating tables:', error);
    console.error('\nError details:', error.message);
    process.exit(1);
  }
}

createTables();
