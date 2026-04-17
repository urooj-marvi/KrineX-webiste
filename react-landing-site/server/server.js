const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
require('dotenv').config();
const { generateOTP, sendOTPEmail } = require('./emailService');
const {
  User, Battery, Shopkeeper, Device, Inventory, Configuration,
  ItemConfig, WattConfig, CellConfig, ManufacturerConfig, CategoryConfig,
  BMSConfig, NumberOfCellsConfig, VoltConfig, UniversalQRConfig, WarehouseConfig,
  Warranty, Counter, Order, DispatchRecord, CartItem, Franchise, Installer,
  EndConsumer, CommissionSetup, CommissionRecord, OTP, Notification, initDB
} = require('./db');

// Initialize Database
initDB();

const app = express();
const PORT = 5000;
const JWT_SECRET = 'krinix_secret_key_2024';
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

app.use(cors());
app.use(express.json());

// Global Request/Response Logger
app.use((req, res, next) => {
  const start = Date.now();
  const oldSend = res.send;
  res.send = function (data) {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`);
    if (res.statusCode >= 400) {
      console.log('❌ Error Response:', data.toString().substring(0, 200));
    } else if (req.url === '/api/config/battery' && req.method === 'GET') {
      console.log('📦 Config Response Snippet:', data.toString().substring(0, 200));
    }
    return oldSend.apply(res, arguments);
  };
  next();
});

// In-memory database REMOVED - Using MySQL via Sequelize
// const users = [];
// const batteries = [];
// ...
let uidCounters = {
  items: 0,
  watts: 0,
  cells: 0,
  manufacturers: 0,
  categories: 0,
  bms: 0,
  numberOfCells: 0,
  volts: 0,
  universalQR: 0,
  manufacturingType: 0,
  warehouse: 0,
  franchise: 0,
  shopkeeper: 0,
  installer: 0,
  endConsumer: 0
};

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  console.log('Auth check - Header:', authHeader ? 'Present' : 'Missing');
  console.log('Token:', token ? token.substring(0, 20) + '...' : 'None');

  if (!token) {
    console.log(' No token provided');
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      console.log('Token verification failed:', err.message);
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    console.log('Token valid for user:', user.email);
    req.user = user;
    next();
  });
};

// ============ OTP ENDPOINTS ============

// Send OTP to email
app.post('/api/auth/send-otp', async (req, res) => {
  try {
    const { email } = req.body;

    // Validate email format
    const emailRegex = /^[a-zA-Z0-9][a-zA-Z0-9._%+-]*@gmail\.com$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Please provide a valid Gmail address' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Generate OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Delete any existing OTPs for this email
    await OTP.destroy({ where: { email } });

    // Save OTP to database
    await OTP.create({
      email,
      otp,
      expiresAt,
      verified: false
    });

    // Send OTP email
    await sendOTPEmail(email, otp);

    console.log(`📧 OTP sent to ${email}: ${otp}`);
    res.json({ message: 'OTP sent successfully to your email' });
  } catch (error) {
    console.error('Error sending OTP:', error);
    res.status(500).json({ message: 'Failed to send OTP. Please check your email configuration.' });
  }
});

// Verify OTP
app.post('/api/auth/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    // Find OTP record
    const otpRecord = await OTP.findOne({
      where: { email, otp },
      order: [['createdAt', 'DESC']]
    });

    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    // Check if OTP is expired
    if (new Date() > otpRecord.expiresAt) {
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
    }

    // Check if already verified
    if (otpRecord.verified) {
      return res.status(400).json({ message: 'OTP already used' });
    }

    // Mark as verified
    await otpRecord.update({ verified: true });

    console.log(`✅ OTP verified for ${email}`);
    res.json({ message: 'Email verified successfully' });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    res.status(500).json({ message: 'Failed to verify OTP' });
  }
});

// Register endpoint
app.post('/api/auth/register', async (req, res) => {
  try {
    const { fullName, email, phone, role, password, companyName, address, city, country } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Check if email is verified via OTP
    const otpRecord = await OTP.findOne({
      where: { email, verified: true },
      order: [['createdAt', 'DESC']]
    });

    if (!otpRecord) {
      return res.status(400).json({ message: 'Please verify your email with OTP first' });
    }

    // Check if OTP verification is recent (within 30 minutes)
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    if (otpRecord.updatedAt < thirtyMinutesAgo) {
      return res.status(400).json({ message: 'OTP verification expired. Please verify again.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user in DB
    const user = await User.create({
      fullName,
      email,
      phone,
      role,
      companyName: companyName || null,
      address: address || null,
      city: city || null,
      country: country || null,
      password: hashedPassword
    });

    // Delete used OTP
    await OTP.destroy({ where: { email } });

    res.status(201).json({
      message: 'User registered successfully',
      user: { id: user.id, email: user.email, role: user.role }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user in DB
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check if factory manager is approved
    if (user.role === 'factory-manager' && !user.isApproved) {
      return res.status(403).json({ 
        message: 'Your account is pending approval. Please wait for admin approval.',
        pending: true
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    console.log('User logged in:', user.email);
    console.log('Token generated:', token.substring(0, 20) + '...');

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        phone: user.phone,
        address: user.address
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Google Login endpoint
app.post('/api/auth/google-login', async (req, res) => {
  try {
    const { credential } = req.body;

    // Verify Google token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    const { email, name, picture, sub: googleId } = payload;

    console.log('Google login attempt:', email);

    // Check if user exists
    let user = await User.findOne({ where: { email } });

    if (!user) {
      // Create new user with Google account
      const randomPassword = await bcrypt.hash(Math.random().toString(36), 10);

      user = await User.create({
        fullName: name,
        email: email,
        password: randomPassword, // Random password since they login with Google
        role: 'installer', // Default role, can be changed later
        phone: '',
        companyName: '',
        address: ''
      });

      console.log('New user created via Google:', email);
    } else {
      console.log('Existing user logged in via Google:', email);
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Google login successful',
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        phone: user.phone,
        address: user.address
      }
    });
  } catch (error) {
    console.error('Google login error:', error);
    res.status(500).json({ message: 'Google authentication failed', error: error.message });
  }
});

// Get user profile (protected route)
app.get('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      companyName: user.companyName,
      address: user.address
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update user profile
app.post('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const { fullName, phone, address, companyName } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.update({ fullName, phone, address, companyName });

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        address: user.address,
        companyName: user.companyName
      }
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Change password
app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await user.update({ password: hashedPassword });

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});


// ============ ADMIN ENDPOINTS ============

const ADMIN_SECRET_KEY = 'KRINIX_ADMIN_2024_SECRET_KEY'; // Hardcoded secret key

// Admin login with secret key
app.post('/api/admin/login', async (req, res) => {
  try {
    const { secretKey } = req.body;

    if (secretKey !== ADMIN_SECRET_KEY) {
      return res.status(401).json({ message: 'Invalid admin secret key' });
    }

    // Generate admin JWT token
    const token = jwt.sign(
      { role: 'admin', isAdmin: true },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    console.log('✅ Admin logged in successfully');

    res.json({
      message: 'Admin login successful',
      token,
      user: {
        role: 'admin',
        fullName: 'Admin',
        email: 'admin@krinix.com'
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Middleware to verify admin
const authenticateAdmin = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err || !user.isAdmin) {
      return res.status(403).json({ message: 'Admin access required' });
    }
    req.user = user;
    next();
  });
};

// Get all pending factory manager registrations
app.get('/api/admin/pending-users', authenticateAdmin, async (req, res) => {
  try {
    const pendingUsers = await User.findAll({
      where: {
        role: 'factory-manager',
        isApproved: false
      },
      attributes: ['id', 'fullName', 'email', 'phone', 'city', 'country', 'companyName', 'address', 'createdAt'],
      order: [['createdAt', 'DESC']]
    });

    res.json({ users: pendingUsers });
  } catch (error) {
    console.error('Error fetching pending users:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all users (approved and pending)
app.get('/api/admin/all-users', authenticateAdmin, async (req, res) => {
  try {
    const allUsers = await User.findAll({
      attributes: ['id', 'fullName', 'email', 'phone', 'city', 'country', 'role', 'companyName', 'isApproved', 'approvedBy', 'approvedAt', 'createdAt'],
      order: [['createdAt', 'DESC']]
    });

    res.json({ users: allUsers });
  } catch (error) {
    console.error('Error fetching all users:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Approve factory manager
app.post('/api/admin/approve-user/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'factory-manager') {
      return res.status(400).json({ message: 'Only factory managers require approval' });
    }

    await user.update({
      isApproved: true,
      approvedBy: 'admin@krinix.com',
      approvedAt: new Date()
    });

    // Create notification for user
    await Notification.create({
      userId: user.email,
      message: `Your factory manager account has been approved! You can now login and access all features.`,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString(),
      read: false,
      type: 'success'
    });

    console.log(`✅ User approved: ${user.email}`);

    res.json({ message: 'User approved successfully', user });
  } catch (error) {
    console.error('Error approving user:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Reject factory manager
app.post('/api/admin/reject-user/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.update({
      rejectionReason: reason || 'Your registration did not meet our requirements.'
    });

    // Create notification for user
    await Notification.create({
      userId: user.email,
      message: `Your factory manager registration has been rejected. Reason: ${reason || 'Did not meet requirements'}`,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString(),
      read: false,
      type: 'error'
    });

    console.log(`❌ User rejected: ${user.email}`);

    res.json({ message: 'User rejected', user });
  } catch (error) {
    console.error('Error rejecting user:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get admin statistics
app.get('/api/admin/stats', authenticateAdmin, async (req, res) => {
  try {
    const totalUsers = await User.count();
    const pendingApprovals = await User.count({
      where: { role: 'factory-manager', isApproved: false }
    });
    const approvedManagers = await User.count({
      where: { role: 'factory-manager', isApproved: true }
    });
    const totalDevices = await Device.count();
    const totalInventory = await Inventory.count();

    res.json({
      totalUsers,
      pendingApprovals,
      approvedManagers,
      totalDevices,
      totalInventory
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});


// ============ BATTERY ENDPOINTS ============

// Get all batteries
app.get('/api/batteries', authenticateToken, async (req, res) => {
  try {
    const batteries = await Battery.findAll();
    res.json(batteries);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching batteries', error: error.message });
  }
});

// Add new battery
app.post('/api/batteries', authenticateToken, async (req, res) => {
  try {
    const battery = await Battery.create(req.body);
    res.status(201).json({ message: 'Battery added successfully', battery });
  } catch (error) {
    res.status(500).json({ message: 'Error adding battery', error: error.message });
  }
});

// Update battery
app.put('/api/batteries/:id', authenticateToken, async (req, res) => {
  try {
    const battery = await Battery.findByPk(req.params.id);
    if (!battery) {
      return res.status(404).json({ message: 'Battery not found' });
    }
    await battery.update(req.body);
    res.json({ message: 'Battery updated successfully', battery });
  } catch (error) {
    res.status(500).json({ message: 'Error updating battery', error: error.message });
  }
});

// Delete battery
app.delete('/api/batteries/:id', authenticateToken, async (req, res) => {
  try {
    const deleted = await Battery.destroy({ where: { id: req.params.id } });
    if (!deleted) {
      return res.status(404).json({ message: 'Battery not found' });
    }
    res.json({ message: 'Battery deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting battery', error: error.message });
  }
});

// ============ ORDER ENDPOINTS ============

// Get all orders
app.get('/api/orders', authenticateToken, async (req, res) => {
  try {
    const orders = await Order.findAll();
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching orders', error: error.message });
  }
});

// Create new order
app.post('/api/orders', authenticateToken, async (req, res) => {
  try {
    const order = await Order.create(req.body);
    res.status(201).json({ message: 'Order created successfully', order });
  } catch (error) {
    res.status(500).json({ message: 'Error creating order', error: error.message });
  }
});

// Update order status
app.put('/api/orders/:id', authenticateToken, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    await order.update(req.body);
    res.json({ message: 'Order updated successfully', order });
  } catch (error) {
    res.status(500).json({ message: 'Error updating order', error: error.message });
  }
});

// Delete order
app.delete('/api/orders/:id', authenticateToken, async (req, res) => {
  try {
    const deleted = await Order.destroy({ where: { id: req.params.id } });
    if (!deleted) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting order', error: error.message });
  }
});

// ============ SHOPKEEPER ENDPOINTS ============

// Get all shopkeepers
app.get('/api/shopkeepers', authenticateToken, async (req, res) => {
  try {
    const shopkeepers = await Shopkeeper.findAll();
    res.json(shopkeepers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching shopkeepers', error: error.message });
  }
});

// Add new shopkeeper
app.post('/api/shopkeepers', authenticateToken, async (req, res) => {
  const { name, email, phone, city } = req.body;

  try {
    const newShopkeeper = await Shopkeeper.create({
      name,
      email,
      phone,
      city,
      totalOrders: 0
    });
    res.status(201).json({ message: 'Shopkeeper added successfully', shopkeeper: newShopkeeper });
  } catch (error) {
    res.status(500).json({ message: 'Error adding shopkeeper', error: error.message });
  }
});

// Update shopkeeper
app.put('/api/shopkeepers/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, city } = req.body;

  try {
    const shopkeeper = await Shopkeeper.findByPk(id);
    if (!shopkeeper) {
      return res.status(404).json({ message: 'Shopkeeper not found' });
    }

    await shopkeeper.update({
      name,
      email,
      phone,
      city
    });

    res.json({ message: 'Shopkeeper updated successfully', shopkeeper });
  } catch (error) {
    res.status(500).json({ message: 'Error updating shopkeeper', error: error.message });
  }
});

// Delete shopkeeper
app.delete('/api/shopkeepers/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const deleted = await Shopkeeper.destroy({ where: { id } });
    if (!deleted) {
      return res.status(404).json({ message: 'Shopkeeper not found' });
    }
    res.json({ message: 'Shopkeeper deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting shopkeeper', error: error.message });
  }
});

// ============ DASHBOARD STATS ============

// Get dashboard statistics
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    const totalBatteries = await Battery.sum('stock') || 0;
    const totalShopkeepers = await Shopkeeper.count();
    const activeOrders = await Order.count({ where: { status: 'Pending' } });
    const totalRevenue = await Order.sum('amount', { where: { status: 'Delivered' } }) || 0;

    res.json({
      totalBatteries,
      activeOrders,
      totalShopkeepers,
      totalRevenue
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats', error: error.message });
  }
});

// ============ BATTERY CONFIGURATION ENDPOINTS ============

// Get battery configuration
app.get('/api/config/battery', authenticateToken, async (req, res) => {
  try {
    const batteryConfig = {
      items: await ItemConfig.findAll(),
      watts: await WattConfig.findAll(),
      cells: await CellConfig.findAll(),
      manufacturers: await ManufacturerConfig.findAll(),
      categories: await CategoryConfig.findAll(),
      bms: await BMSConfig.findAll(),
      numberOfCells: await NumberOfCellsConfig.findAll(),
      volts: await VoltConfig.findAll(),
      universalQR: await UniversalQRConfig.findAll(),
      manufacturingType: [], // Can be added similarly if needed
      warehouse: await WarehouseConfig.findAll()
    };

    // Convert Sequelize models to plain objects that match frontend expectations
    // For ItemConfig, we need to restructure it back to what the frontend expects (uid, value, details)
    batteryConfig.items = batteryConfig.items.map(item => ({
      uid: item.uid,
      value: item.value,
      details: {
        watt: item.watt,
        cells: item.cells,
        manufacturer: item.manufacturer,
        category: item.category,
        bms: item.bms,
        numberOfCells: item.numberOfCells,
        volts: item.volts,
        qrCode: item.qrCode
      }
    }));

    // Other categories - map to correct field names
    batteryConfig.watts = batteryConfig.watts.map(item => ({
      uid: item.uid,
      value: item.watt  // Changed from item.value to item.watt
    }));

    batteryConfig.cells = batteryConfig.cells.map(item => ({
      uid: item.uid,
      value: item.cells  // Changed from item.value to item.cells
    }));

    batteryConfig.manufacturers = batteryConfig.manufacturers.map(item => ({
      uid: item.uid,
      value: item.manufacturer  // Changed from item.value to item.manufacturer
    }));

    batteryConfig.categories = batteryConfig.categories.map(item => ({
      uid: item.uid,
      value: item.category  // Changed from item.value to item.category
    }));

    batteryConfig.bms = batteryConfig.bms.map(item => ({
      uid: item.uid,
      value: item.bms  // Changed from item.value to item.bms
    }));

    batteryConfig.numberOfCells = batteryConfig.numberOfCells.map(item => ({
      uid: item.uid,
      value: item.numberOfCells  // Changed from item.value to item.numberOfCells
    }));

    batteryConfig.volts = batteryConfig.volts.map(item => ({
      uid: item.uid,
      value: item.volts  // Changed from item.value to item.volts
    }));

    batteryConfig.universalQR = batteryConfig.universalQR.map(item => ({
      uid: item.uid,
      value: item.qrCode  // Changed from item.value to item.qrCode
    }));

    batteryConfig.warehouse = batteryConfig.warehouse.map(item => ({
      uid: item.uid,
      name: item.name,
      address: item.address
    }));

    const counters = await Counter.findAll();
    const uidCounters = {
      items: 0, watts: 0, cells: 0, manufacturers: 0, categories: 0,
      bms: 0, numberOfCells: 0, volts: 0, universalQR: 0,
      manufacturingType: 0, warehouse: 0
    };
    counters.forEach(c => {
      if (uidCounters[c.type] !== undefined) {
        uidCounters[c.type] = c.count;
      }
    });

    console.log('📊 Sending config to frontend:', {
      items: batteryConfig.items.length,
      watts: batteryConfig.watts.length,
      cells: batteryConfig.cells.length,
      manufacturers: batteryConfig.manufacturers.length,
      warehouse: batteryConfig.warehouse.length
    });

    res.json({ batteryConfig, uidCounters });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching config', error: error.message });
  }
});

// Save complete battery configuration
app.post('/api/config/battery', authenticateToken, async (req, res) => {
  const { config, counters } = req.body;

  try {
    console.log('💾 Saving configuration...');
    console.log('Config keys:', config ? Object.keys(config) : 'none');
    console.log('Counters:', counters ? Object.keys(counters) : 'none');

    // Update counters
    if (counters) {
      for (const [type, count] of Object.entries(counters)) {
        await Counter.upsert({ type, count });
      }
      console.log('✅ Counters updated');
    }

    // Update battery configurations in separate tables
    if (config) {
      const typeToModel = {
        items: ItemConfig,
        watts: WattConfig,
        cells: CellConfig,
        manufacturers: ManufacturerConfig,
        categories: CategoryConfig,
        bms: BMSConfig,
        numberOfCells: NumberOfCellsConfig,
        volts: VoltConfig,
        universalQR: UniversalQRConfig,
        warehouse: WarehouseConfig
      };

      for (const [type, items] of Object.entries(config)) {
        const Model = typeToModel[type];
        if (!Model) {
          console.log(`⚠️ Skipping unknown config type: ${type}`);
          continue;
        }

        if (!Array.isArray(items)) {
          console.log(`⚠️ Skipping ${type}: not an array`);
          continue;
        }

        if (items.length === 0) {
          console.log(`⚠️ Skipping ${type}: empty array`);
          continue;
        }

        if (Model) {
          console.log(`📝 Processing ${type}: ${items.length} items`);

          // Delete existing for this type - use destroy without truncate for safety
          try {
            await Model.destroy({ where: {}, truncate: false });
            console.log(`  ✓ Cleared existing ${type}`);
          } catch (deleteError) {
            console.error(`  ❌ Error clearing ${type}:`, deleteError.message);
            throw deleteError;
          }

          // Bulk create new items
          let dataToSave;
          if (type === 'items') {
            dataToSave = items.map(item => ({
              uid: item.uid,
              value: item.value,
              watt: item.details?.watt,
              cells: item.details?.cells,
              manufacturer: item.details?.manufacturer,
              category: item.details?.category,
              bms: item.details?.bms,
              numberOfCells: item.details?.numberOfCells,
              volts: item.details?.volts,
              qrCode: item.details?.qrCode
            }));
          } else if (type === 'warehouse') {
            dataToSave = items.map(item => ({
              uid: item.uid,
              name: item.name || item.value,
              address: item.address
            }));
          } else if (type === 'watts') {
            dataToSave = items.map(item => ({
              uid: item.uid,
              watt: item.value || ''  // Save to 'watt' column
            }));
          } else if (type === 'cells') {
            dataToSave = items.map(item => ({
              uid: item.uid,
              cells: item.value || ''  // Save to 'cells' column
            }));
          } else if (type === 'manufacturers') {
            dataToSave = items.map(item => ({
              uid: item.uid,
              manufacturer: item.value || ''  // Save to 'manufacturer' column
            }));
          } else if (type === 'categories') {
            dataToSave = items.map(item => ({
              uid: item.uid,
              category: item.value || ''  // Save to 'category' column
            }));
          } else if (type === 'bms') {
            dataToSave = items.map(item => ({
              uid: item.uid,
              bms: item.value || ''  // Save to 'bms' column
            }));
          } else if (type === 'numberOfCells') {
            dataToSave = items.map(item => ({
              uid: item.uid,
              numberOfCells: item.value || ''  // Save to 'numberOfCells' column
            }));
          } else if (type === 'volts') {
            dataToSave = items.map(item => ({
              uid: item.uid,
              volts: item.value || ''  // Save to 'volts' column
            }));
          } else if (type === 'universalQR') {
            dataToSave = items.map(item => ({
              uid: item.uid,
              qrCode: item.value || ''  // Save to 'qrCode' column
            }));
          } else {
            dataToSave = items.map(item => ({
              uid: item.uid,
              value: item.value
            }));
          }

          if (dataToSave && dataToSave.length > 0) {
            try {
              console.log(`  💾 Saving ${dataToSave.length} items to ${type} table`);
              await Model.bulkCreate(dataToSave);
              console.log(`  ✅ Saved ${type} successfully`);
            } catch (saveError) {
              console.error(`  ❌ Error saving ${type}:`, saveError.message);
              throw saveError;
            }
          }
        }
      }
    }

    console.log('✅ Configuration saved successfully');
    res.json({ message: 'Configuration saved successfully' });
  } catch (error) {
    console.error('❌ Error saving config:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ message: 'Error saving config', error: error.message });
  }
});

// Add configuration item
app.post('/api/config/battery/:type', authenticateToken, async (req, res) => {
  const { type } = req.params;
  const { item } = req.body;

  try {
    await Configuration.create({ type, value: item });
    // Increment counter
    const [counter] = await Counter.findOrCreate({ where: { type }, defaults: { count: 0 } });
    await counter.increment('count');

    res.status(201).json({ message: 'Configuration item added', item });
  } catch (error) {
    res.status(500).json({ message: 'Error adding config', error: error.message });
  }
});

// Update configuration item
app.put('/api/config/battery/:type/:index', authenticateToken, async (req, res) => {
  const { type, index } = req.params;
  const { item } = req.body;

  try {
    const configs = await Configuration.findAll({ where: { type } });
    const idx = parseInt(index);
    if (idx < 0 || idx >= configs.length) {
      return res.status(404).json({ message: 'Configuration item not found' });
    }

    await configs[idx].update({ value: item });
    res.json({ message: 'Configuration item updated', item });
  } catch (error) {
    res.status(500).json({ message: 'Error updating config', error: error.message });
  }
});

// Delete configuration item
app.delete('/api/config/battery/:type/:index', authenticateToken, async (req, res) => {
  const { type, index } = req.params;

  try {
    const configs = await Configuration.findAll({ where: { type } });
    const idx = parseInt(index);
    if (idx < 0 || idx >= configs.length) {
      return res.status(404).json({ message: 'Configuration item not found' });
    }

    await configs[idx].destroy();
    res.json({ message: 'Configuration item deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting config', error: error.message });
  }
});

// ============ INVENTORY ENDPOINTS ============

// Get all inventory
app.get('/api/inventory', authenticateToken, async (req, res) => {
  try {
    const inventoryList = await Inventory.findAll();
    const counter = await Counter.findByPk('inventory');
    res.json({
      inventoryList,
      inventoryUIDCounter: counter ? counter.count : 0
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching inventory', error: error.message });
  }
});

// Add inventory item
app.post('/api/inventory', authenticateToken, async (req, res) => {
  const {
    refNumber,
    manufacturingType,
    item,
    warehouse,
    quantity,
    date,
    watt,
    cells,
    bms,
    numberOfCells,
    volts,
    manufacturer,
    category
  } = req.body;

  try {
    // Increment counter
    const [counter] = await Counter.findOrCreate({ where: { type: 'inventory' }, defaults: { count: 0 } });
    await counter.increment('count');
    const uid = String(counter.count + 1).padStart(2, '0');

    const newInventory = await Inventory.create({
      uid,
      refNumber,
      manufacturingType,
      item,
      warehouse,
      quantity: parseInt(quantity),
      qrCodes: [],
      date,
      watt: watt || 'N/A',
      cells: cells || 'N/A',
      bms: bms || 'N/A',
      numberOfCells: numberOfCells || 'N/A',
      volts: volts || 'N/A',
      manufacturer: manufacturer || 'KRINIX Industries',
      category: category || 'Battery',
      printedQRCodes: [],
      soldQRCodes: []
    });

    console.log('Inventory added:', newInventory.uid);
    res.status(201).json({ message: 'Inventory added successfully', inventory: newInventory });
  } catch (error) {
    console.error('Error adding inventory:', error);
    res.status(500).json({ message: 'Error adding inventory', error: error.message });
  }
});

// Update inventory item
app.put('/api/inventory/:uid', authenticateToken, async (req, res) => {
  const { uid } = req.params;
  const { refNumber, manufacturingType, item, warehouse, quantity, date, qrCodes, printedQRCodes, soldQRCodes, qrGenerated } = req.body;

  try {
    const inventory = await Inventory.findByPk(uid);
    if (!inventory) {
      return res.status(404).json({ message: 'Inventory not found' });
    }

    await inventory.update({
      refNumber,
      manufacturingType,
      item,
      warehouse,
      quantity: parseInt(quantity),
      date,
      qrCodes: qrCodes || inventory.qrCodes || [],
      printedQRCodes: printedQRCodes || inventory.printedQRCodes || [],
      soldQRCodes: soldQRCodes || inventory.soldQRCodes || [],
      qrGenerated: qrGenerated !== undefined ? qrGenerated : inventory.qrGenerated
    });

    res.json({ message: 'Inventory updated successfully', inventory });
  } catch (error) {
    res.status(500).json({ message: 'Error updating inventory', error: error.message });
  }
});

// Delete inventory item
app.delete('/api/inventory/:uid', authenticateToken, async (req, res) => {
  const { uid } = req.params;
  try {
    const deleted = await Inventory.destroy({ where: { uid } });
    if (!deleted) {
      return res.status(404).json({ message: 'Inventory not found' });
    }
    res.json({ message: 'Inventory deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting inventory', error: error.message });
  }
});

// ============ DISPATCH ENDPOINTS ============

// Get all dispatch records
app.get('/api/dispatch', authenticateToken, async (req, res) => {
  try {
    const dispatchRecords = await DispatchRecord.findAll();
    res.json({ dispatchRecords });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dispatch records', error: error.message });
  }
});

// Create new dispatch record
app.post('/api/dispatch', authenticateToken, async (req, res) => {
  const dispatchData = req.body;

  try {
    const newRecord = await DispatchRecord.create(dispatchData);

    // If this dispatch comes from a cart item, we should remove it from cart
    // This can be handled by the frontend calling DELETE /api/cart/:id
    // But we'll log it here if an ID is provided
    console.log('📦 Dispatch record created:', newRecord.id);
    res.status(201).json({ message: 'Dispatch record saved successfully', record: newRecord });
  } catch (error) {
    console.error('Error saving dispatch record:', error);
    res.status(500).json({ message: 'Error saving dispatch record', error: error.message });
  }
});

// Delete dispatch record
app.delete('/api/dispatch/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const deleted = await DispatchRecord.destroy({ where: { id } });
    if (!deleted) {
      return res.status(404).json({ message: 'Dispatch record not found' });
    }
    res.json({ message: 'Dispatch record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting dispatch record', error: error.message });
  }
});

// ============ CART ENDPOINTS ============

// Get all cart items
app.get('/api/cart', authenticateToken, async (req, res) => {
  try {
    const cartItems = await CartItem.findAll();
    res.json({ cartItems });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching cart items', error: error.message });
  }
});

// Create/Update cart item
app.post('/api/cart', authenticateToken, async (req, res) => {
  const cartData = req.body;
  try {
    // Use upsert or findOne then update/create
    const [item, created] = await CartItem.upsert(cartData);
    console.log(`🛒 Cart item ${created ? 'created' : 'updated'}:`, item.id);
    res.status(created ? 201 : 200).json({
      message: `Cart item ${created ? 'added' : 'updated'} successfully`,
      item
    });
  } catch (error) {
    console.error('Error saving cart item:', error);
    res.status(500).json({ message: 'Error saving cart item', error: error.message });
  }
});

// Delete cart item
app.delete('/api/cart/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const deleted = await CartItem.destroy({ where: { id } });
    if (!deleted) {
      return res.status(404).json({ message: 'Cart item not found' });
    }
    res.json({ message: 'Cart item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting cart item', error: error.message });
  }
});

// ============ SALES USER ENDPOINTS (Franchise, Installer, EndConsumer) ============

// Get all sales users (franchises from Franchise table, others from User table)
app.get('/api/sales/users', authenticateToken, async (req, res) => {
  try {
    // Fetch franchises from Franchise table (manually added)
    const franchises = await Franchise.findAll();

    // Fetch registered users from User table
    const allUsers = await User.findAll({
      attributes: ['id', 'fullName', 'email', 'role', 'phone', 'address', 'city', 'country', 'companyName']
    });

    // Filter registered users by role
    const installers = allUsers.filter(u => u.role === 'installer');
    const endConsumers = allUsers.filter(u => u.role === 'end-consumer');
    const shopkeepers = allUsers.filter(u => u.role === 'shopkeeper');

    // Format registered users to match expected structure (name instead of fullName)
    const formatUsers = (users) => users.map(u => ({
      id: u.id,
      name: u.fullName,
      email: u.email,
      phone: u.phone,
      address: u.address,
      city: u.city,
      country: u.country,
      companyName: u.companyName
    }));

    res.json({
      franchise: franchises, // From Franchise table (manually added)
      installer: formatUsers(installers), // From User table (registered)
      endConsumer: formatUsers(endConsumers), // From User table (registered)
      shopkeeper: formatUsers(shopkeepers) // From User table (registered)
    });
  } catch (error) {
    console.error('Error fetching sales users:', error);
    res.status(500).json({ message: 'Error fetching sales users', error: error.message });
  }
});

// Create sales user
app.post('/api/sales/users/:type', authenticateToken, async (req, res) => {
  const { type } = req.params;
  const userData = req.body;

  console.log('📝 Creating sales user:', type);
  console.log('📝 User data received:', JSON.stringify(userData, null, 2));

  try {
    // Get or create counter and increment atomically to generate unique UID
    const [counter, created] = await Counter.findOrCreate({
      where: { type },
      defaults: { type, count: 0 }
    });

    console.log('📊 Counter before increment:', counter.count, 'Created:', created);

    await counter.increment('count');
    await counter.reload();

    console.log('📊 Counter after increment:', counter.count);

    // Ensure count is a valid number
    const countValue = counter.count || 1;
    const uid = String(countValue).padStart(2, '0');

    console.log('✅ Generated UID:', uid);

    // Remove uid from userData if it exists (especially if it's 'null' string)
    const { uid: _, ...cleanUserData } = userData;

    // Create data with generated UID
    const dataToSave = { ...cleanUserData, uid };

    console.log('💾 Data to save:', JSON.stringify(dataToSave, null, 2));

    let newEntry;
    if (type === 'franchise') {
      console.log('💾 Saving to Franchise table...');
      newEntry = await Franchise.create(dataToSave);
    } else if (type === 'installer') {
      newEntry = await Installer.create(dataToSave);
    } else if (type === 'endConsumer') {
      newEntry = await EndConsumer.create(dataToSave);
    } else if (type === 'shopkeeper') {
      newEntry = await Shopkeeper.create(dataToSave);
    } else {
      return res.status(400).json({ message: 'Invalid user type' });
    }

    console.log('✅ Successfully created:', newEntry.toJSON());
    res.status(201).json({ message: `${type} added successfully`, user: newEntry, counter: counter.count });
  } catch (error) {
    console.error(`❌ Error adding ${type}:`, error.message);
    console.error('❌ Error name:', error.name);
    if (error.errors) {
      console.error('❌ Validation errors:', error.errors.map(e => ({
        field: e.path,
        message: e.message,
        type: e.type
      })));
    }
    res.status(500).json({ message: `Error adding ${type}`, error: error.message });
  }
});

// ============ DEVICE ENDPOINTS ============

// Get all devices
app.get('/api/devices', authenticateToken, async (req, res) => {
  try {
    const devices = await Device.findAll();
    console.log(`📱 Fetching all devices: ${devices.length} found`);
    res.json(devices);
  } catch (error) {
    console.error('❌ Error fetching devices:', error);
    res.status(500).json({ message: 'Error fetching devices', error: error.message });
  }
});

// Get devices by user ID (filters by registeredBy array)
app.get('/api/devices/user/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    
    console.log(`🔍 Fetching devices for user: ${userId}`);
    console.log(`🔍 Authenticated user from token:`, req.user);

    const devices = await Device.findAll();
    console.log(`📊 Total devices in database: ${devices.length}`);

    console.log(`🔍 Matching against userId: ${userId}`);

    // Filter devices where the user is in the registeredBy array
    // userId parameter is email, match against both userId and userEmail fields
    const userDevices = devices.filter(device => {
      if (!device.registeredBy || !Array.isArray(device.registeredBy)) {
        return false;
      }
      
      const found = device.registeredBy.some(reg => {
        // Match userId (email) or userEmail field
        const userIdMatch = reg.userId === userId;
        const emailMatch = reg.userEmail === userId;
        const matched = userIdMatch || emailMatch;
        
        if (matched) {
          console.log(`   ✓ Match found in device ${device.qrCode}:`);
          console.log(`      reg.userId="${reg.userId}" or reg.userEmail="${reg.userEmail}" matches "${userId}"`);
        }
        
        return matched;
      });
      
      return found;
    });
    
    console.log(`✅ Found ${userDevices.length} devices for user ${userId}`);
    if (userDevices.length > 0) {
      console.log(`   Devices: ${userDevices.map(d => d.qrCode).join(', ')}`);
    } else {
      console.log(`   ⚠️ No devices found. Showing first device's registeredBy for debugging:`);
      if (devices.length > 0 && devices[0].registeredBy) {
        console.log(`   First device registeredBy:`, JSON.stringify(devices[0].registeredBy, null, 2));
      }
    }
    
    res.json({ devices: userDevices });
  } catch (error) {
    console.error('❌ Error fetching user devices:', error);
    res.status(500).json({ message: 'Error fetching devices', error: error.message });
  }
});
       
  

// Get device by QR code
app.get('/api/devices/qr/:qrCode', authenticateToken, async (req, res) => {
  try {
    const { qrCode } = req.params;
    console.log(`🔍 Fetching device with QR code: ${qrCode}`);

    const device = await Device.findOne({ where: { qrCode } });

    if (!device) {
      return res.status(404).json({ message: 'Device not found' });
    }

    console.log(`Found device: ${device.itemName}`);
    res.json(device);
  } catch (error) {
    console.error('Error fetching device by QR:', error);
    res.status(500).json({ message: 'Error fetching device', error: error.message });
  }
});

// Register new device or update existing
app.post('/api/devices/register', authenticateToken, async (req, res) => {
  try {
    const { qrCode, registeredBy, ...deviceData } = req.body;

    console.log('📝 Registering device with QR:', qrCode);
    console.log('👥 RegisteredBy (from frontend):', registeredBy);

    // Check if device already exists
    let device = await Device.findOne({ where: { qrCode } });
    let isFirstRegistration = false;

    if (device) {
      // Device exists - check if this user already registered it
      console.log('✏️ Device exists, checking for duplicate registration...');

      let existingRegisteredBy = device.registeredBy || [];
      let newRegisteredBy = registeredBy || [];

      // Check if the current user (making the request) has already registered this device
      const currentUserEmail = req.user.email;

      const alreadyRegistered = existingRegisteredBy.find(u =>
        u.userEmail === currentUserEmail || u.userId === currentUserEmail
      );

      if (alreadyRegistered) {
        console.log('⚠️ Current user already registered this device:', currentUserEmail);
        return res.status(400).json({
          message: 'You have already registered this device. Each user can only register a device once.',
          alreadyRegistered: true
        });
      }

      // Normalize userId in newRegisteredBy to email (ensure consistency)
      newRegisteredBy = newRegisteredBy.map(user => ({
        ...user,
        userId: user.userEmail || user.userId  // Use email as userId
      }));

      // Safely merge arrays: Add new users from newRegisteredBy to existingRegisteredBy
      for (const newUser of newRegisteredBy) {
        const exists = existingRegisteredBy.find(u =>
          (u.userId === newUser.userId) || (u.userEmail === newUser.userEmail)
        );
        if (!exists) {
          existingRegisteredBy.push(newUser);
        }
      }

      await device.update({
        ...deviceData,
        qrCode,
        registeredBy: existingRegisteredBy
      });

      console.log('✅ Device updated successfully');
    } else {
      // Device doesn't exist - create new
      console.log('➕ Creating new device...');
      isFirstRegistration = true;
      
      // Normalize registeredBy to ensure userId is always email
      let normalizedRegisteredBy = (registeredBy || []).map(user => ({
        ...user,
        userId: user.userEmail || user.userId
      }));
      
      device = await Device.create({
        qrCode,
        registeredBy: normalizedRegisteredBy,
        ...deviceData
      });
      console.log('✅ Device created successfully');
    }

    // ============ WARRANTY ACTIVATION LOGIC ============
    // Check if warranty exists for this item and activate it
    if (isFirstRegistration && deviceData.itemName) {
      console.log('🔍 Checking warranty for item:', deviceData.itemName);
      
      // Find warranty for this item that is not yet activated
      const warranty = await Warranty.findOne({
        where: {
          item: deviceData.itemName,
          isActive: false
        }
      });

      if (warranty) {
        console.log('✅ Found warranty:', warranty.uid);
        
        // Calculate expiry date
        const activatedDate = new Date();
        let expiryDate = new Date(activatedDate);
        
        if (warranty.warrantyUnit === 'days') {
          expiryDate.setDate(expiryDate.getDate() + warranty.warrantyValue);
        } else if (warranty.warrantyUnit === 'months') {
          expiryDate.setMonth(expiryDate.getMonth() + warranty.warrantyValue);
        } else if (warranty.warrantyUnit === 'years') {
          expiryDate.setFullYear(expiryDate.getFullYear() + warranty.warrantyValue);
        }

        // Activate warranty
        await warranty.update({
          isActive: true,
          activatedDate: activatedDate.toISOString().split('T')[0],
          activatedBy: req.user.email,
          expiryDate: expiryDate.toISOString().split('T')[0],
          qrCode: qrCode
        });

        console.log('🎉 Warranty activated:', warranty.uid);
        console.log('📅 Expiry date:', expiryDate.toISOString().split('T')[0]);

        // Send notification to user
        await Notification.create({
          userId: req.user.email,
          message: `Warranty activated for ${deviceData.itemName}! Valid until ${expiryDate.toISOString().split('T')[0]}`,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString(),
          read: false,
          type: 'success'
        });

        console.log('📬 Notification sent to user:', req.user.email);
      } else {
        console.log('⚠️ No inactive warranty found for item:', deviceData.itemName);
      }
    }

    res.status(201).json(device);
  } catch (error) {
    console.error('❌ Error registering device:', error);
    res.status(500).json({ message: 'Error registering device', error: error.message });
  }
});

// Delete device
app.delete('/api/devices/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Device.destroy({ where: { id } });
    if (!deleted) {
      return res.status(404).json({ message: 'Device not found' });
    }
    res.json({ message: 'Device deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting device:', error);
    res.status(500).json({ message: 'Error deleting device', error: error.message });
  }
});

// ============ NOTIFICATION ENDPOINTS ============

// Get notifications for a user
app.get('/api/notifications/user/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const notifications = await Notification.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']]
    });
    console.log(`📬 Fetched ${notifications.length} notifications for user ${userId}`);
    res.json({ notifications });
  } catch (error) {
    console.error('❌ Error fetching notifications:', error);
    res.status(500).json({ message: 'Error fetching notifications', error: error.message });
  }
});

// Create a notification
app.post('/api/notifications', authenticateToken, async (req, res) => {
  try {
    const notification = await Notification.create(req.body);
    console.log('✅ Notification created:', notification.id);
    res.status(201).json(notification);
  } catch (error) {
    console.error('❌ Error creating notification:', error);
    res.status(500).json({ message: 'Error creating notification', error: error.message });
  }
});

// Mark notification as read
app.put('/api/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByPk(id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    await notification.update({ read: true });
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('❌ Error updating notification:', error);
    res.status(500).json({ message: 'Error updating notification', error: error.message });
  }
});

// Delete a notification
app.delete('/api/notifications/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await Notification.destroy({ where: { id } });
    res.json({ message: 'Notification deleted' });
  } catch (error) {
    console.error('❌ Error deleting notification:', error);
    res.status(500).json({ message: 'Error deleting notification', error: error.message });
  }
});

// Update device commission status
app.put('/api/devices/:id/commission', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { commissionAmount, commissionPaid, commissionBalance, paymentMethod, transactionNumber, paymentDate } = req.body;

    const device = await Device.findByPk(id);
    if (!device) {
      return res.status(404).json({ message: 'Device not found' });
    }

    await device.update({
      commissionAmount,
      commissionPaid,
      commissionBalance,
      paymentMethod,
      transactionNumber,
      paymentDate
    });

    console.log(`💰 Commission updated for device ${id}: Paid=${commissionPaid}, Balance=${commissionBalance}, Method=${paymentMethod}`);
    res.json({ message: 'Commission updated successfully', device });
  } catch (error) {
    console.error('Error updating commission:', error);
    res.status(500).json({ message: 'Error updating commission', error: error.message });
  }
});

// ============ COMMISSION ENDPOINTS ============

// Get all commission setups
app.get('/api/commissions/setup', authenticateToken, async (req, res) => {
  try {
    const setups = await CommissionSetup.findAll();
    res.json(setups);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching commissions', error: error.message });
  }
});

// Create commission setup
app.post('/api/commissions/setup', authenticateToken, async (req, res) => {
  try {
    const setup = await CommissionSetup.create(req.body);
    res.status(201).json(setup);
  } catch (error) {
    res.status(500).json({ message: 'Error creating commission setup', error: error.message });
  }
});

// Delete commission setup
app.delete('/api/commissions/setup/:id', authenticateToken, async (req, res) => {
  try {
    await CommissionSetup.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Commission setup deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting commission setup', error: error.message });
  }
});

// Get all commission records (records of actual sales)
app.get('/api/commissions/records', authenticateToken, async (req, res) => {
  try {
    const records = await CommissionRecord.findAll();
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching commission records', error: error.message });
  }
});

// ============ WARRANTY ENDPOINTS ============

// Get all warranties
app.get('/api/warranties', authenticateToken, async (req, res) => {
  try {
    const warranties = await Warranty.findAll();
    console.log(`📋 Fetched ${warranties.length} warranties`);
    res.json(warranties);
  } catch (error) {
    console.error('❌ Error fetching warranties:', error);
    res.status(500).json({ message: 'Error fetching warranties', error: error.message });
  }
});

// Create new warranty
app.post('/api/warranties', authenticateToken, async (req, res) => {
  try {
    const { uid, item, warrantyValue, warrantyUnit, createdDate } = req.body;
    
    console.log('📝 Creating warranty:', { uid, item, warrantyValue, warrantyUnit });
    
    const warranty = await Warranty.create({
      uid,
      item,
      warrantyValue,
      warrantyUnit,
      createdDate
    });
    
    console.log('✅ Warranty created successfully:', warranty.uid);
    res.status(201).json(warranty);
  } catch (error) {
    console.error('❌ Error creating warranty:', error);
    res.status(500).json({ message: 'Error creating warranty', error: error.message });
  }
});

// Update warranty
app.put('/api/warranties/:uid', authenticateToken, async (req, res) => {
  try {
    const { uid } = req.params;
    const { item, warrantyValue, warrantyUnit, isActive, activatedDate, activatedBy, expiryDate, qrCode } = req.body;
    
    const warranty = await Warranty.findByPk(uid);
    if (!warranty) {
      return res.status(404).json({ message: 'Warranty not found' });
    }
    
    // Prepare update data
    const updateData = {
      item,
      warrantyValue,
      warrantyUnit
    };

    // Add optional fields if provided
    if (isActive !== undefined) updateData.isActive = isActive;
    if (activatedDate) updateData.activatedDate = activatedDate;
    if (activatedBy) updateData.activatedBy = activatedBy;
    if (expiryDate) updateData.expiryDate = expiryDate;
    if (qrCode) updateData.qrCode = qrCode;
    
    await warranty.update(updateData);
    
    console.log('✅ Warranty updated:', uid, isActive !== undefined ? `(Status: ${isActive ? 'Active' : 'Inactive'})` : '');
    res.json(warranty);
  } catch (error) {
    console.error('❌ Error updating warranty:', error);
    res.status(500).json({ message: 'Error updating warranty', error: error.message });
  }
});

// Delete warranty
app.delete('/api/warranties/:uid', authenticateToken, async (req, res) => {
  try {
    const { uid } = req.params;
    
    const deleted = await Warranty.destroy({ where: { uid } });
    if (!deleted) {
      return res.status(404).json({ message: 'Warranty not found' });
    }
    
    console.log('✅ Warranty deleted:', uid);
    res.json({ message: 'Warranty deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting warranty:', error);
    res.status(500).json({ message: 'Error deleting warranty', error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   KRINIX BACKEND SERVER RUNNING        ║
╠════════════════════════════════════════╣
║  Port: ${PORT}                         ║
║  URL: http://localhost:${PORT}         ║
║  Status: Ready                         ║
╠════════════════════════════════════════╣
║  Sample Data Loaded:                   ║
║  - Database: MySQL Connection Active   ║
║  - Models: Dynamic Loading             ║
╚════════════════════════════════════════╝
  `);
});
