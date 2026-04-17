const { Sequelize, DataTypes } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'krinix_db',
  process.env.DB_USER || 'root',
  process.env.DB_PASS || 'mathss234',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false,
    define: {
      timestamps: true // Enable timestamps
    },
    dialectOptions: {
      // Support for some environments that might have issues with default dates
      dateStrings: true,
      typeCast: true
    }
  }
);

// Models
const User = sequelize.define('User', {
  fullName: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  phone: { type: DataTypes.STRING },
  city: { type: DataTypes.STRING },
  country: { type: DataTypes.STRING },
  role: { type: DataTypes.STRING, defaultValue: 'user' },
  companyName: { type: DataTypes.STRING },
  address: { type: DataTypes.TEXT },
  password: { type: DataTypes.STRING, allowNull: false },
  isApproved: { type: DataTypes.BOOLEAN, defaultValue: false },
  approvedBy: { type: DataTypes.STRING },
  approvedAt: { type: DataTypes.DATE },
  rejectionReason: { type: DataTypes.TEXT },
});

const Battery = sequelize.define('Battery', {
  name: { type: DataTypes.STRING, allowNull: false },
  manufacturer: { type: DataTypes.STRING },
  stock: { type: DataTypes.INTEGER, defaultValue: 0 },
  price: { type: DataTypes.INTEGER, defaultValue: 0 },
  category: { type: DataTypes.STRING },
});

const Shopkeeper = sequelize.define('Shopkeeper', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING },
  phone: { type: DataTypes.STRING },
  city: { type: DataTypes.STRING },
  totalOrders: { type: DataTypes.INTEGER, defaultValue: 0 },
}, { freezeTableName: true });

const Device = sequelize.define('Device', {
  qrCode: { type: DataTypes.STRING, unique: true },
  itemName: { type: DataTypes.STRING },
  manufacturer: { type: DataTypes.STRING },
  category: { type: DataTypes.STRING },
  watt: { type: DataTypes.STRING },
  cells: { type: DataTypes.STRING },
  bms: { type: DataTypes.STRING },
  numberOfCells: { type: DataTypes.STRING },
  volts: { type: DataTypes.STRING },
  warehouse: { type: DataTypes.STRING },
  dispatchDate: { type: DataTypes.STRING },
  productionDate: { type: DataTypes.STRING },
  refNumber: { type: DataTypes.STRING },
  manufacturingType: { type: DataTypes.STRING },
  addedDate: { type: DataTypes.STRING },
  franchise: { type: DataTypes.STRING },
  installer: { type: DataTypes.STRING },
  shopkeeper: { type: DataTypes.STRING },
  endConsumer: { type: DataTypes.STRING },
  commissionAmount: { type: DataTypes.INTEGER, defaultValue: 0 },
  commissionPaid: { type: DataTypes.INTEGER, defaultValue: 0 },
  commissionBalance: { type: DataTypes.INTEGER, defaultValue: 0 },
  paymentMethod: { type: DataTypes.STRING },
  transactionNumber: { type: DataTypes.STRING },
  paymentDate: { type: DataTypes.STRING },
  registeredBy: { type: DataTypes.JSON }, // Storing array of registration info as JSON for simplicity
}, { tableName: 'installer_device' });

const Inventory = sequelize.define('Inventory', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  refNumber: { type: DataTypes.STRING },
  manufacturingType: { type: DataTypes.STRING },
  item: { type: DataTypes.STRING },
  warehouse: { type: DataTypes.STRING },
  quantity: { type: DataTypes.INTEGER, defaultValue: 0 },
  qrCodes: { type: DataTypes.JSON },
  date: { type: DataTypes.STRING },
  watt: { type: DataTypes.STRING },
  cells: { type: DataTypes.STRING },
  bms: { type: DataTypes.STRING },
  numberOfCells: { type: DataTypes.STRING },
  volts: { type: DataTypes.STRING },
  manufacturer: { type: DataTypes.STRING },
  category: { type: DataTypes.STRING },
  qrGenerated: { type: DataTypes.BOOLEAN, defaultValue: false },
  printedQRCodes: { type: DataTypes.JSON },
  soldQRCodes: { type: DataTypes.JSON },
});

const Configuration = sequelize.define('Configuration', {
  type: { type: DataTypes.STRING, allowNull: false }, // items, watts, cells, etc.
  value: { type: DataTypes.JSON, allowNull: false },
});

// Separate tables for each configuration type as requested
const ItemConfig = sequelize.define('ItemConfig', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  value: { type: DataTypes.STRING, allowNull: true },
  watt: { type: DataTypes.STRING },
  cells: { type: DataTypes.STRING },
  manufacturer: { type: DataTypes.STRING },
  category: { type: DataTypes.STRING },
  bms: { type: DataTypes.STRING },
  numberOfCells: { type: DataTypes.STRING },
  volts: { type: DataTypes.STRING },
  qrCode: { type: DataTypes.STRING },
});

const WattConfig = sequelize.define('WattConfig', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  watt: { type: DataTypes.STRING, allowNull: true },
});

const CellConfig = sequelize.define('CellConfig', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  cells: { type: DataTypes.STRING, allowNull: true },
});

const ManufacturerConfig = sequelize.define('ManufacturerConfig', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  manufacturer: { type: DataTypes.STRING, allowNull: true },
});

const CategoryConfig = sequelize.define('CategoryConfig', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  category: { type: DataTypes.STRING, allowNull: true },
});

const BMSConfig = sequelize.define('BMSConfig', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  bms: { type: DataTypes.STRING, allowNull: true },
});

const NumberOfCellsConfig = sequelize.define('NumberOfCellsConfig', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  numberOfCells: { type: DataTypes.STRING, allowNull: true },
});

const VoltConfig = sequelize.define('VoltConfig', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  volts: { type: DataTypes.STRING, allowNull: true },
});

const UniversalQRConfig = sequelize.define('UniversalQRConfig', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  qrCode: { type: DataTypes.STRING, allowNull: true },
});

const WarehouseConfig = sequelize.define('WarehouseConfig', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: true },
  address: { type: DataTypes.TEXT },
});

const Warranty = sequelize.define('Warranty', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  item: { type: DataTypes.STRING, allowNull: false },
  warrantyValue: { type: DataTypes.INTEGER, allowNull: false },
  warrantyUnit: { type: DataTypes.STRING, allowNull: false }, // 'days', 'months', 'years'
  createdDate: { type: DataTypes.STRING, allowNull: false },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: false },
  activatedDate: { type: DataTypes.STRING },
  activatedBy: { type: DataTypes.STRING }, // User email who activated
  expiryDate: { type: DataTypes.STRING },
  qrCode: { type: DataTypes.STRING }, // QR code that activated this warranty
});

const Counter = sequelize.define('Counter', {
  type: { type: DataTypes.STRING, primaryKey: true },
  count: { type: DataTypes.INTEGER, defaultValue: 0 },
});

const Order = sequelize.define('Order', {
  shopkeeper: { type: DataTypes.STRING, allowNull: false },
  batteryId: { type: DataTypes.INTEGER, allowNull: false },
  batteryName: { type: DataTypes.STRING },
  quantity: { type: DataTypes.INTEGER, allowNull: false },
  amount: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.STRING, defaultValue: 'Pending' },
  date: { type: DataTypes.STRING },
});

const DispatchRecord = sequelize.define('DispatchRecord', {
  id: { type: DataTypes.STRING, primaryKey: true },
  franchise: { type: DataTypes.STRING }, // Storing name/info as string for simpler SELECT in Workbench
  installer: { type: DataTypes.STRING },
  shopkeeper: { type: DataTypes.STRING },
  endConsumer: { type: DataTypes.STRING },
  reference: { type: DataTypes.STRING },
  date: { type: DataTypes.STRING },
  dispatchDate: { type: DataTypes.STRING },
  itemName: { type: DataTypes.STRING },
  totalManufacturedQR: { type: DataTypes.INTEGER },
  totalPrintedQR: { type: DataTypes.INTEGER },
  soldQRCodes: { type: DataTypes.JSON },
  soldQRCount: { type: DataTypes.INTEGER },
  sold: { type: DataTypes.BOOLEAN },
  itemDetails: { type: DataTypes.JSON },
}, { freezeTableName: true });

const CartItem = sequelize.define('CartItem', {
  id: { type: DataTypes.STRING, primaryKey: true },
  franchise: { type: DataTypes.STRING },
  installer: { type: DataTypes.STRING },
  shopkeeper: { type: DataTypes.STRING },
  endConsumer: { type: DataTypes.STRING },
  reference: { type: DataTypes.STRING },
  date: { type: DataTypes.STRING },
  dispatchDate: { type: DataTypes.STRING },
  itemName: { type: DataTypes.STRING },
  totalManufacturedQR: { type: DataTypes.INTEGER },
  totalPrintedQR: { type: DataTypes.INTEGER },
  addToCartQRCodes: { type: DataTypes.JSON },
  addToCartQRCount: { type: DataTypes.INTEGER },
  itemDetails: { type: DataTypes.JSON },
}, { freezeTableName: true });

// New User-related models for Sales Dashboard
const Franchise = sequelize.define('Franchise', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  cnic: { type: DataTypes.STRING },
  city: { type: DataTypes.STRING },
  country: { type: DataTypes.STRING },
  address: { type: DataTypes.TEXT },
  mobile: { type: DataTypes.STRING },
  email: { type: DataTypes.STRING },
}, { freezeTableName: true });

const Installer = sequelize.define('Installer', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  cnic: { type: DataTypes.STRING },
  city: { type: DataTypes.STRING },
  country: { type: DataTypes.STRING },
  address: { type: DataTypes.TEXT },
  mobile: { type: DataTypes.STRING },
  email: { type: DataTypes.STRING },
}, { freezeTableName: true });

const EndConsumer = sequelize.define('EndConsumer', {
  uid: { type: DataTypes.STRING, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  cnic: { type: DataTypes.STRING },
  city: { type: DataTypes.STRING },
  country: { type: DataTypes.STRING },
  address: { type: DataTypes.TEXT },
  mobile: { type: DataTypes.STRING },
  email: { type: DataTypes.STRING },
}, { freezeTableName: true });

// Commission models
const CommissionSetup = sequelize.define('CommissionSetup', {
  item: { type: DataTypes.STRING, allowNull: false },
  commissionAmount: { type: DataTypes.INTEGER, allowNull: false },
});

const CommissionRecord = sequelize.define('CommissionRecord', {
  installerName: { type: DataTypes.STRING },
  itemName: { type: DataTypes.STRING },
  commissionAmount: { type: DataTypes.INTEGER },
  date: { type: DataTypes.STRING },
  status: { type: DataTypes.STRING, defaultValue: 'Unpaid' },
});

// OTP Model for email verification
const OTP = sequelize.define('OTP', {
  email: { type: DataTypes.STRING, allowNull: false },
  otp: { type: DataTypes.STRING, allowNull: false },
  expiresAt: { type: DataTypes.DATE, allowNull: false },
  verified: { type: DataTypes.BOOLEAN, defaultValue: false }
});

// Notification Model for user notifications
const Notification = sequelize.define('Notification', {
  userId: { type: DataTypes.STRING, allowNull: false }, // Changed from INTEGER to STRING to support email as userId
  message: { type: DataTypes.TEXT, allowNull: false },
  date: { type: DataTypes.STRING },
  time: { type: DataTypes.STRING },
  read: { type: DataTypes.BOOLEAN, defaultValue: false },
  type: { type: DataTypes.STRING, defaultValue: 'info' } // 'success', 'warning', 'info', 'error'
});

// Sync database
const initDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL Connection established successfully.');
    // Use alter: true to preserve data.
    await sequelize.sync({ alter: true });
    console.log('✅ Database models synchronized.');

    // Seed Batteries if empty
    const batteryCount = await Battery.count();
    if (batteryCount === 0) {
      console.log('🌱 Seeding default batteries...');
      await Battery.bulkCreate([]);
    }

    // Seed Shopkeepers if empty
    const shopkeeperCount = await Shopkeeper.count();
    if (shopkeeperCount === 0) {
      console.log('🌱 Seeding default shopkeepers...');
      await Shopkeeper.bulkCreate([

      ]);

      // Update shopkeeper counter
      await Counter.upsert({ type: 'shopkeeper', count: 3 });
    }

    // Seed Counters if missing
    const counterTypes = [
      'items', 'watts', 'cells', 'manufacturers', 'categories',
      'bms', 'numberOfCells', 'volts', 'universalQR',
      'manufacturingType', 'warehouse', 'warranty',
      'franchise', 'shopkeeper', 'installer', 'endConsumer'
    ];

    for (const type of counterTypes) {
      const [counter, created] = await Counter.findOrCreate({
        where: { type },
        defaults: { count: 0 }
      });
      if (created) console.log(`🌱 Created counter: ${type}`);
    }
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
  }
};

module.exports = {
  sequelize,
  User,
  Battery,
  Shopkeeper,
  Device,
  Inventory,
  Configuration,
  ItemConfig,
  WattConfig,
  CellConfig,
  ManufacturerConfig,
  CategoryConfig,
  BMSConfig,
  NumberOfCellsConfig,
  VoltConfig,
  UniversalQRConfig,
  WarehouseConfig,
  Warranty,
  Counter,
  Order,
  DispatchRecord,
  CartItem,
  Franchise,
  Installer,
  EndConsumer,
  CommissionSetup,
  CommissionRecord,
  OTP,
  Notification,
  initDB
};
