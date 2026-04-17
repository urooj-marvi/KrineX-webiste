const { 
  ItemConfig, WattConfig, CellConfig, ManufacturerConfig, CategoryConfig,
  BMSConfig, NumberOfCellsConfig, VoltConfig, UniversalQRConfig, WarehouseConfig,
  Franchise, Shopkeeper, Installer, EndConsumer,
  CartItem, DispatchRecord,
  sequelize 
} = require('./db');

async function checkDB() {
  try {
    await sequelize.authenticate();
    console.log('✅ DB Connected');

    const counts = {
      items: await ItemConfig.count(),
      watts: await WattConfig.count(),
      cells: await CellConfig.count(),
      manufacturers: await ManufacturerConfig.count(),
      categories: await CategoryConfig.count(),
      warehouse: await WarehouseConfig.count(),
      franchise: await Franchise.count(),
      shopkeeper: await Shopkeeper.count(),
      installer: await Installer.count(),
      endConsumer: await EndConsumer.count(),
      cart: await CartItem.count(),
      dispatch: await DispatchRecord.count()
    };

    console.log('DB Row Counts:', counts);
    
    if (counts.items > 0) {
      const firstItem = await ItemConfig.findOne();
      console.log('Sample Item:', firstItem.toJSON());
    }

    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err);
    process.exit(1);
  }
}

checkDB();
