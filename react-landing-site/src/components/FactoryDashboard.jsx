import { useState, useEffect, useRef } from 'react';
import {
  orderAPI, dashboardAPI, batteryAPI, shopkeeperAPI, configAPI, inventoryAPI,
  dispatchAPI, salesAPI, commissionAPI, authAPI, cartAPI, deviceAPI, warrantyAPI
} from '../services/api';
import AddOrderModal from './modals/AddOrderModal';
import AddShopkeeperModal from './modals/AddShopkeeperModal';
import { useReactToPrint } from 'react-to-print';
import QRCode from 'qrcode';
import jsPDF from 'jspdf';
import './Dashboard.css';
import './DarkTheme.css';
import './LightTheme.css';

const FactoryDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('inventory');
  const [darkTheme, setDarkTheme] = useState(() => {
    const saved = localStorage.getItem('darkTheme');
    return saved ? JSON.parse(saved) : true; // Default to light theme (true means light)
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [batteries, setBatteries] = useState([]);
  const [shopkeepers, setShopkeepers] = useState([]);
  const [stats, setStats] = useState({
    totalBatteries: 0,
    activeOrders: 0,
    totalShopkeepers: 0,
    totalRevenue: 0
  });
  const [showAddOrderModal, setShowAddOrderModal] = useState(false);
  const [showAddShopkeeperModal, setShowAddShopkeeperModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const [batteryConfig, setBatteryConfig] = useState({
    items: [],
    watts: [],
    cells: [],
    manufacturers: [],
    categories: [],
    bms: [],
    numberOfCells: [],
    volts: [],
    universalQR: [],
    manufacturingType: [],
    warehouse: []
  });
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [configType, setConfigType] = useState('');
  const [configValue, setConfigValue] = useState('');
  const [warehouseName, setWarehouseName] = useState('');
  const [warehouseAddress, setWarehouseAddress] = useState('');
  const [editingIndex, setEditingIndex] = useState(null);

  const [itemFormData, setItemFormData] = useState({
    name: '',
    watt: '',
    cells: '',
    manufacturer: '',
    category: '',
    bms: '',
    numberOfCells: '',
    volts: '',
    qrCode: ''
  });

  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [transactionType, setTransactionType] = useState('');
  const [inventoryData, setInventoryData] = useState({
    refNumber: '',
    manufacturingType: '',
    item: '',
    warehouse: '',
    quantity: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [previewQRCode, setPreviewQRCode] = useState('');
  const [previewQRImage, setPreviewQRImage] = useState('');
  const [universalQRImage, setUniversalQRImage] = useState('');
  const [universalQRValue, setUniversalQRValue] = useState('');
  const [inventoryList, setInventoryList] = useState([]);
  const [inventoryUIDCounter, setInventoryUIDCounter] = useState(0);
  const [inventoryQRCodes, setInventoryQRCodes] = useState([]);
  const [selectedQRCodes, setSelectedQRCodes] = useState([]);
  const [selectedOutstandingQRCodes, setSelectedOutstandingQRCodes] = useState([]);
  const [salesDashboardView, setSalesDashboardView] = useState('shopkeeper');

  // Sales Dashboard User Data
  const [franchiseList, setFranchiseList] = useState([]);
  const [installerList, setInstallerList] = useState([]);

  // Installer Section States
  const [installerView, setInstallerView] = useState('commission-dashboard'); // 'device-dashboard', 'commission-dashboard', 'commission-setup'
  const [showCommissionSetupModal, setShowCommissionSetupModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedDeviceForPayment, setSelectedDeviceForPayment] = useState(null);
  const [paymentFormData, setPaymentFormData] = useState({
    paymentMethod: 'easypaisa',
    transactionNumber: '',
    paymentDate: new Date().toISOString().split('T')[0]
  });
  const [commissionSetup, setCommissionSetup] = useState({
    item: '',
    commissionAmount: ''
  });
  const [commissionList, setCommissionList] = useState([]);
  const [commissionRecords, setCommissionRecords] = useState([]);
  const [endConsumerList, setEndConsumerList] = useState([]);
  const [shopkeeperList, setShopkeeperList] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [userModalType, setUserModalType] = useState('');
  const [userFormData, setUserFormData] = useState({
    uid: '',
    name: '',
    cnic: '',
    city: '',
    country: '',
    address: '',
    mobile: '',
    email: ''
  });
  // Dispatch State
  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [dispatchType, setDispatchType] = useState('');
  const [dispatchFormData, setDispatchFormData] = useState({
    franchiseName: '',
    franchiseCity: '',
    shopkeeperName: '',
    shopkeeperCity: '',
    installerName: '',
    installerCity: '',
    endConsumerName: '',
    endConsumerCity: '',
    selectedUserType: '',
    selectedUserName: '',
    selectedUserCity: ''
  });
  const [outstandingBatchData, setOutstandingBatchData] = useState({
    reference: '',
    date: '',
    itemName: '',
    totalManufacturedQR: 0,
    totalPrintedQR: 0,
    dispatchDate: new Date().toISOString().split('T')[0],
    sold: false
  });
  const [dispatchCart, setDispatchCart] = useState([]);
  const [showOutstandingBatchModal, setShowOutstandingBatchModal] = useState(false);
  const [showBatchForm, setShowBatchForm] = useState(false); // NEW: Show batch form in dispatch modal
  const [showQRTable, setShowQRTable] = useState(false); // Show QR table after Load Data
  const [qrTableData, setQRTableData] = useState([]); // QR codes with sold status
  const [selectedReferenceInventory, setSelectedReferenceInventory] = useState(null); // Store selected inventory
  const [showDispatchDashboard, setShowDispatchDashboard] = useState(false); // Show Dispatch Dashboard modal
  const [editingDispatchRecord, setEditingDispatchRecord] = useState(null); // Traces the record currently being edited
  const [showAddToCartDashboard, setShowAddToCartDashboard] = useState(false); // Show Add to Cart Dashboard modal
  const [addToCartItems, setAddToCartItems] = useState([]); // Items in add to cart (not yet saved to batch)
  const [currentCartItemId, setCurrentCartItemId] = useState(null); // Track which cart item is being viewed/dispatched
  const [dispatchedQRCodes, setDispatchedQRCodes] = useState([]); // Track all dispatched QR codes
  const [devices, setDevices] = useState([]); // Track registered devices
  const [dispatchSearchFilters, setDispatchSearchFilters] = useState({
    franchise: '',
    shopkeeper: '',
    installer: '',
    endConsumer: '',
    reference: '',
    item: '',
    date: '',
    franchiseName: '',
    installerName: '',
    searchText: ''
  }); // Search filters for dispatch dashboard

  const [deviceSearchFilters, setDeviceSearchFilters] = useState({
    franchise: '',
    shopkeeper: '',
    installer: '',
    endConsumer: '',
    qrCode: ''
  }); // Search filters for device page

  // Settings State
  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    address: user?.address || '',
    companyName: user?.companyName || ''
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Update profile data when user prop changes
  useEffect(() => {
    if (user) {
      setProfileData({
        fullName: user.fullName || '',
        phone: user.phone || '',
        address: user.address || '',
        companyName: user.companyName || ''
      });
    }
  }, [user]);

  const [showPrintQRModal, setShowPrintQRModal] = useState(false);
  const [showOutstandingQRModal, setShowOutstandingQRModal] = useState(false);
  const [selectedInventoryItem, setSelectedInventoryItem] = useState(null);
  const [showEditInventoryModal, setShowEditInventoryModal] = useState(false);
  const [showAddToCartForm, setShowAddToCartForm] = useState(null); // Track which inventory item's form to show
  const [editingInventory, setEditingInventory] = useState(null);
  const [showQRViewModal, setShowQRViewModal] = useState(false);
  const [selectedDispatchItem, setSelectedDispatchItem] = useState(null);
  const [qrPrintData, setQrPrintData] = useState({
    batteryType: '',
    quantity: 1,
    price: '',
    qrCodes: []
  });
  const printRef = useRef();
  const inventoryPrintRef = useRef();



  const [uidCounters, setUidCounters] = useState({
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
    warranty: 0,
    franchise: 0,
    shopkeeper: 0,
    installer: 0,
    endConsumer: 0
  });
  const [hasLoadedConfig, setHasLoadedConfig] = useState(false);
  const [viewSelection, setViewSelection] = useState('none');

  // Warranty States
  const [warrantyList, setWarrantyList] = useState([]);
  const [warrantyViewFilter, setWarrantyViewFilter] = useState('all'); // 'all', 'warranty'
  const [showWarrantyModal, setShowWarrantyModal] = useState(false);
  const [warrantyFormData, setWarrantyFormData] = useState({
    item: '',
    warrantyValue: '',
    warrantyUnit: 'months'
  });
  const [editingWarranty, setEditingWarranty] = useState(null);

  // Helper function to format role names for display
  const formatRoleName = (role) => {
    switch (role) {
      case 'installer':
        return 'Installer';
      case 'shopkeeper':
        return 'Shopkeeper';
      case 'end-consumer':
        return 'End Consumer';
      default:
        return role;
    }
  };

  useEffect(() => {
    loadDashboardData();
    loadConfigAndInventory();
  }, []);

  // Theme toggle function
  const toggleTheme = () => {
    const newTheme = !darkTheme;
    setDarkTheme(newTheme);
    localStorage.setItem('darkTheme', JSON.stringify(newTheme));
  };

  // Apply theme class to body
  useEffect(() => {
    if (darkTheme) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }, [darkTheme]);

  const loadConfigAndInventory = async () => {
    try {
      const [configRes, inventoryRes, dispatchRes, salesUsersRes, commissionSetupRes, commissionRecordsRes, devicesRes, cartRes, warrantyRes] = await Promise.all([
        configAPI.get(),
        inventoryAPI.getAll(),
        dispatchAPI.getAll(),
        salesAPI.getUsers(),
        commissionAPI.getSetup(),
        commissionAPI.getRecords(),
        deviceAPI.getAll(),
        cartAPI.getAll(),
        warrantyAPI.getAll()
      ]);

      if (configRes.data.batteryConfig) setBatteryConfig(configRes.data.batteryConfig);
      if (configRes.data.uidCounters) setUidCounters(configRes.data.uidCounters);
      if (inventoryRes.data.inventoryList) setInventoryList(inventoryRes.data.inventoryList);
      if (inventoryRes.data.inventoryUIDCounter !== undefined) setInventoryUIDCounter(inventoryRes.data.inventoryUIDCounter);
      if (warrantyRes.data) setWarrantyList(warrantyRes.data);

      if (dispatchRes.data.dispatchRecords) {
        setDispatchCart(dispatchRes.data.dispatchRecords);
        const allDispatched = [];
        dispatchRes.data.dispatchRecords.forEach(record => {
          if (record.soldQRCodes) allDispatched.push(...record.soldQRCodes);
        });
        setDispatchedQRCodes(allDispatched);
      }

      // Set sales users
      if (salesUsersRes.data) {
        console.log('📊 Sales Users Data:', salesUsersRes.data);
        if (salesUsersRes.data.franchise) {
          setFranchiseList(salesUsersRes.data.franchise);
          console.log('✅ Franchise List:', salesUsersRes.data.franchise.length, 'users');
        }
        if (salesUsersRes.data.shopkeeper) {
          setShopkeeperList(salesUsersRes.data.shopkeeper);
          console.log('✅ Shopkeeper List:', salesUsersRes.data.shopkeeper.length, 'users');
        }
        if (salesUsersRes.data.installer) {
          setInstallerList(salesUsersRes.data.installer);
          console.log('✅ Installer List:', salesUsersRes.data.installer.length, 'users');
        }
        if (salesUsersRes.data.endConsumer) {
          setEndConsumerList(salesUsersRes.data.endConsumer);
          console.log('✅ End Consumer List:', salesUsersRes.data.endConsumer.length, 'users');
        }
      }

      // Set commission setup
      if (Array.isArray(commissionSetupRes.data)) {
        setCommissionList(commissionSetupRes.data);
      }

      // Set commission records
      if (Array.isArray(commissionRecordsRes.data)) {
        setCommissionRecords(commissionRecordsRes.data);
      }

      // Set devices
      if (Array.isArray(devicesRes.data)) {
        setDevices(devicesRes.data);
      }

      // Set cart items
      if (cartRes.data.cartItems) {
        setAddToCartItems(cartRes.data.cartItems);
      }

      console.log('✅ Configuration and inventory loaded from server');
      setHasLoadedConfig(true);
    } catch (error) {
      console.error('❌ Error loading configuration and inventory:', error);
      console.error('Error details:', error.response?.data || error.message);

      // Set hasLoadedConfig to true anyway so auto-save can work
      // This allows adding new config even if loading fails
      setHasLoadedConfig(true);

      // Initialize with empty config if loading failed
      if (!error.response || error.response.status !== 401) {
        console.log('⚠️ Initializing with empty configuration');
      }
    }
  };

  const loadDashboardData = async () => {
    try {
      const [ordersRes, statsRes, batteriesRes, shopkeepersRes] = await Promise.all([
        orderAPI.getAll(),
        dashboardAPI.getStats(),
        batteryAPI.getAll(),
        shopkeeperAPI.getAll()
      ]);
      setOrders(ordersRes.data);
      setStats(statsRes.data);
      setBatteries(batteriesRes.data);
      setShopkeepers(shopkeepersRes.data);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };





  const handleConfigClick = (type) => {
    setConfigType(type);
    setConfigValue('');
    setWarehouseName('');
    setWarehouseAddress('');
    setEditingIndex(null);
    setUniversalQRImage('');
    setUniversalQRValue('');
    setItemFormData({
      name: '',
      watt: '',
      cells: '',
      manufacturer: '',
      category: '',
      bms: '',
      numberOfCells: '',
      volts: '',
      qrCode: ''
    });
    setShowConfigModal(true);
  };

  const handleCloseConfigModal = () => {
    setShowConfigModal(false);
    setEditingIndex(null);
    setConfigValue('');
    setWarehouseName('');
    setWarehouseAddress('');
    setUniversalQRImage('');
    setUniversalQRValue('');
  };

  // Warranty Handlers
  const handleOpenWarrantyModal = (warranty = null) => {
    if (warranty) {
      setEditingWarranty(warranty);
      setWarrantyFormData({
        item: warranty.item,
        warrantyValue: warranty.warrantyValue,
        warrantyUnit: warranty.warrantyUnit
      });
    } else {
      setEditingWarranty(null);
      setWarrantyFormData({
        item: '',
        warrantyValue: '',
        warrantyUnit: 'months'
      });
    }
    setShowWarrantyModal(true);
  };

  const handleCloseWarrantyModal = () => {
    setShowWarrantyModal(false);
    setEditingWarranty(null);
    setWarrantyFormData({
      item: '',
      warrantyValue: '',
      warrantyUnit: 'months'
    });
  };

  const handleSaveWarranty = async () => {
    if (!warrantyFormData.item || !warrantyFormData.warrantyValue) {
      alert('Please fill all fields');
      return;
    }

    try {
      if (editingWarranty) {
        const response = await warrantyAPI.update(editingWarranty.uid, warrantyFormData);
        setWarrantyList(prev => prev.map(w => w.uid === editingWarranty.uid ? response.data : w));
        alert('Warranty updated successfully!');
      } else {
        // Calculate next UID from existing warranties
        const maxUid = warrantyList.reduce((max, w) => {
          const num = parseInt(w.uid.substring(1));
          return num > max ? num : max;
        }, 0);
        const uid = `W${String(maxUid + 1).padStart(3, '0')}`;
        
        const warrantyData = {
          ...warrantyFormData,
          uid,
          createdDate: new Date().toISOString().split('T')[0]
        };
        const response = await warrantyAPI.create(warrantyData);
        setWarrantyList(prev => [...prev, response.data]);
        alert('Warranty added successfully!');
      }
      handleCloseWarrantyModal();
    } catch (error) {
      console.error('Error saving warranty:', error);
      alert('Failed to save warranty. Please try again.');
    }
  };

  const handleDeleteWarranty = async (uid) => {
    if (!window.confirm('Are you sure you want to delete this warranty?')) return;
    
    try {
      await warrantyAPI.delete(uid);
      setWarrantyList(prev => prev.filter(w => w.uid !== uid));
      alert('Warranty deleted successfully!');
    } catch (error) {
      console.error('Error deleting warranty:', error);
      alert('Failed to delete warranty. Please try again.');
    }
  };

  const handleOpenPaymentModal = (device, commissionAmount) => {
    setSelectedDeviceForPayment({ ...device, commissionAmount });
    setPaymentFormData({
      paymentMethod: 'easypaisa',
      transactionNumber: '',
      paymentDate: new Date().toISOString().split('T')[0]
    });
    setShowPaymentModal(true);
  };

  const handleClosePaymentModal = () => {
    setShowPaymentModal(false);
    setSelectedDeviceForPayment(null);
    setPaymentFormData({
      paymentMethod: 'easypaisa',
      transactionNumber: '',
      paymentDate: new Date().toISOString().split('T')[0]
    });
  };

  const handlePaymentSubmit = async () => {
    if (!paymentFormData.transactionNumber.trim()) {
      alert('Please enter transaction number');
      return;
    }

    try {
      const commissionAmount = selectedDeviceForPayment.commissionAmount;
      
      // Update device with payment information
      await deviceAPI.updateCommission(selectedDeviceForPayment.id, {
        commissionAmount: commissionAmount,
        commissionPaid: commissionAmount,
        commissionBalance: 0,
        paymentMethod: paymentFormData.paymentMethod,
        transactionNumber: paymentFormData.transactionNumber,
        paymentDate: paymentFormData.paymentDate
      });

      // Reload devices
      await loadConfigAndInventory();

      alert('Payment recorded successfully!');
      handleClosePaymentModal();
    } catch (error) {
      console.error('Error recording payment:', error);
      alert('Failed to record payment. Please try again.');
    }
  };

  const handleToggleWarrantyStatus = async (uid, isActive, deviceQRCode) => {
    try {
      const warranty = warrantyList.find(w => w.uid === uid);
      if (!warranty) return;

      // Find the device to get user information
      const device = devices.find(d => d.qrCode === deviceQRCode);
      
      // Update warranty status
      const updatedData = {
        item: warranty.item,
        warrantyValue: warranty.warrantyValue,
        warrantyUnit: warranty.warrantyUnit,
        isActive: isActive
      };

      // If activating manually, set activation details
      if (isActive && !warranty.isActive) {
        const activatedDate = new Date().toISOString().split('T')[0];
        let expiryDate = new Date();
        
        if (warranty.warrantyUnit === 'days') {
          expiryDate.setDate(expiryDate.getDate() + warranty.warrantyValue);
        } else if (warranty.warrantyUnit === 'months') {
          expiryDate.setMonth(expiryDate.getMonth() + warranty.warrantyValue);
        } else if (warranty.warrantyUnit === 'years') {
          expiryDate.setFullYear(expiryDate.getFullYear() + warranty.warrantyValue);
        }

        updatedData.activatedDate = activatedDate;
        updatedData.activatedBy = user?.email || 'Factory Manager';
        updatedData.expiryDate = expiryDate.toISOString().split('T')[0];
        updatedData.qrCode = deviceQRCode;

        // Send notification to all users who registered this device
        if (device && device.registeredBy && device.registeredBy.length > 0) {
          for (const registeredUser of device.registeredBy) {
            try {
              await fetch('http://localhost:5000/api/notifications', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                  userId: registeredUser.userEmail || registeredUser.userId,
                  message: `Warranty activated for ${warranty.item} (QR: ${deviceQRCode})! Valid until ${updatedData.expiryDate}`,
                  date: new Date().toISOString().split('T')[0],
                  time: new Date().toLocaleTimeString(),
                  read: false,
                  type: 'success'
                })
              });
              console.log(`📬 Notification sent to: ${registeredUser.userEmail || registeredUser.userId}`);
            } catch (notifError) {
              console.error('Error sending notification:', notifError);
            }
          }
        }
      }

      // Update warranty in backend
      const response = await warrantyAPI.update(uid, updatedData);
      
      // Update local state with the response data
      setWarrantyList(prev => prev.map(w => {
        if (w.uid === uid) {
          return {
            ...w,
            ...response.data,
            isActive: isActive,
            activatedDate: updatedData.activatedDate,
            activatedBy: updatedData.activatedBy,
            expiryDate: updatedData.expiryDate,
            qrCode: updatedData.qrCode
          };
        }
        return w;
      }));
      
      if (isActive) {
        alert(`✅ Warranty activated successfully!\nExpiry Date: ${updatedData.expiryDate}\nNotifications sent to registered users.`);
      } else {
        alert('✅ Warranty deactivated successfully!');
      }
      
      console.log(`✅ Warranty ${uid} status changed to: ${isActive ? 'Active' : 'Inactive'}`);
    } catch (error) {
      console.error('Error toggling warranty status:', error);
      alert('Failed to update warranty status. Please try again.');
    }
  };

  const handleTransactionClick = (type) => {
    setTransactionType(type);

    if (type === 'addInventory') {
      setInventoryQRCodes([]);
    }

    setInventoryData({
      refNumber: '',
      manufacturingType: '',
      item: '',
      warehouse: '',
      quantity: '',
      date: new Date().toISOString().split('T')[0]
    });
    setShowTransactionModal(true);
  };

  const handleCloseTransactionModal = () => {
    setShowTransactionModal(false);
    setPreviewQRCode('');
    setInventoryQRCodes([]);
    setSelectedQRCodes([]);
    setInventoryData({
      refNumber: '',
      manufacturingType: '',
      item: '',
      warehouse: '',
      quantity: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const handlePrintQRClick = () => {
    setQrPrintData({
      batteryType: '',
      quantity: 1,
      price: '',
      qrCodes: []
    });
    setShowPrintQRModal(true);
  };

  const handleOutstandingQRClick = async (inventory, index) => {
    setSelectedInventoryItem({ ...inventory, index });
    setSelectedOutstandingQRCodes([]);

    // If QR codes already exist, load ALL of them (not just unprinted)
    if (inventory.qrCodes && inventory.qrCodes.length > 0) {
      try {
        const allQRs = [];
        for (const code of inventory.qrCodes) {
          const qrDataUrl = await QRCode.toDataURL(code, {
            width: 210,
            margin: 1
          });
          allQRs.push({ code: code, dataUrl: qrDataUrl });
        }
        setInventoryQRCodes(allQRs);
      } catch (error) {
        console.error('Error loading QR codes:', error);
        setInventoryQRCodes([]);
      }
    } else {
      setInventoryQRCodes([]);
    }

    setShowOutstandingQRModal(true);
  };

  const handleCloseOutstandingQRModal = () => {
    setShowOutstandingQRModal(false);
    setSelectedInventoryItem(null);
    setInventoryQRCodes([]);
    setSelectedOutstandingQRCodes([]);
  };

  const handleClosePrintQRModal = () => {
    setShowPrintQRModal(false);
    setQrPrintData({
      batteryType: '',
      quantity: 1,
      price: '',
      qrCodes: []
    });
  };

  const generateQRCodes = async () => {
    if (!qrPrintData.batteryType || !qrPrintData.quantity || !qrPrintData.price) {
      alert('Please fill all fields');
      return;
    }

    const codes = [];
    for (let i = 0; i < qrPrintData.quantity; i++) {
      let qrCode;
      do {
        qrCode = generateRandomQR();
      } while (!isQRCodeUnique(qrCode) || codes.includes(qrCode));

      try {
        const qrDataUrl = await QRCode.toDataURL(qrCode, {
          width: 210,
          margin: 1
        });
        codes.push({ code: qrCode, dataUrl: qrDataUrl });
      } catch (err) {
        console.error('Error generating QR code:', err);
      }
    }

    setQrPrintData(prev => ({ ...prev, qrCodes: codes }));
  };

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
  });

  const generateInventoryQRCodes = async () => {
    if (!inventoryData.quantity || inventoryData.quantity < 1) {
      alert('Please enter a valid quantity');
      return;
    }

    const codes = [];
    const quantity = parseInt(inventoryData.quantity);

    for (let i = 0; i < quantity; i++) {
      let qrCode;
      do {
        qrCode = generateRandomQR();
      } while (!isQRCodeUnique(qrCode) || codes.some(c => c.code === qrCode));

      try {
        const qrDataUrl = await QRCode.toDataURL(qrCode, {
          width: 210,
          margin: 1
        });
        codes.push({ code: qrCode, dataUrl: qrDataUrl });
      } catch (err) {
        console.error('Error generating QR code:', err);
      }
    }

    setInventoryQRCodes(codes);
    alert(`${quantity} QR codes generated successfully!`);
  };

  const handlePrintInventoryQR = useReactToPrint({
    content: () => inventoryPrintRef.current,
  });

  const handleGeneratePDF = async () => {
    if (selectedOutstandingQRCodes.length === 0) {
      alert('Please select at least one QR code to print');
      return;
    }

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const cols = 4;
      const rows = 5;
      const perPage = cols * rows; // 20 QR codes per page
      const cellWidth = (pageWidth - 2 * margin) / cols;
      const cellHeight = (pageHeight - 2 * margin) / rows;
      const qrSize = Math.min(cellWidth, cellHeight) * 0.70; // QR fills ~70% of cell

      const selectedQRs = inventoryQRCodes.filter((_, index) =>
        selectedOutstandingQRCodes.includes(index)
      );

      for (let i = 0; i < selectedQRs.length; i++) {
        // Add a new page for every 20 QR codes (after the first page)
        if (i > 0 && i % perPage === 0) {
          pdf.addPage();
        }

        const posOnPage = i % perPage;
        const col = posOnPage % cols;
        const row = Math.floor(posOnPage / cols);

        const cellX = margin + col * cellWidth;
        const cellY = margin + row * cellHeight;

        // Center QR image inside the cell
        const qrX = cellX + (cellWidth - qrSize) / 2;
        const qrY = cellY + 2;
        pdf.addImage(selectedQRs[i].dataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

        // Add QR code text below the image
        pdf.setFontSize(7);
        pdf.setFont('courier');
        const textY = qrY + qrSize + 4;
        pdf.text(selectedQRs[i].code, cellX + cellWidth / 2, textY, { align: 'center' });
      }

      // Save the PDF
      const fileName = `QR_Codes_${selectedInventoryItem?.refNumber || 'Export'}_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);

      // Now save the selected QR codes as printed
      const newlyPrintedCodes = selectedQRs.map(qr => qr.code);
      const existingPrintedCodes = selectedInventoryItem.printedQRCodes || [];
      const allPrintedCodes = [...existingPrintedCodes, ...newlyPrintedCodes];

      const updatedInventory = {
        uid: selectedInventoryItem.uid,
        refNumber: selectedInventoryItem.refNumber,
        manufacturingType: selectedInventoryItem.manufacturingType,
        item: selectedInventoryItem.item,
        warehouse: selectedInventoryItem.warehouse,
        quantity: selectedInventoryItem.quantity,
        date: selectedInventoryItem.date,
        qrCodes: selectedInventoryItem.qrCodes || [],
        printedQRCodes: allPrintedCodes,
        qrGenerated: true
      };

      console.log('🔍 Saving printed QR codes after PDF generation');

      // Save to backend
      try {
        await inventoryAPI.update(selectedInventoryItem.uid, updatedInventory);
        console.log('Printed QR codes saved to backend');
      } catch (backendError) {
        console.error('Backend save failed:', backendError);
      }

      // Update local state
      const newInventoryList = inventoryList.map((item, idx) => {
        if (idx === selectedInventoryItem.index) {
          return { ...updatedInventory };
        }
        return item;
      });

      setInventoryList(newInventoryList);
      setSelectedInventoryItem({ ...updatedInventory, index: selectedInventoryItem.index });
      setSelectedOutstandingQRCodes([]);


    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  }; ``

  const handleSelectQRCode = (index) => {
    setSelectedQRCodes(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      } else {
        return [...prev, index];
      }
    });
  };

  const handleSelectAllQRCodes = () => {
    if (selectedQRCodes.length === inventoryQRCodes.length) {
      setSelectedQRCodes([]);
    } else {
      setSelectedQRCodes(inventoryQRCodes.map((_, index) => index));
    }
  };

  const handlePrintSelectedQRCodes = () => {
    if (selectedQRCodes.length === 0) {
      alert('Please select at least one QR code to print');
      return;
    }
    handlePrintInventoryQR();
  };

  const handleSaveOutstandingQR = async () => {
    if (inventoryQRCodes.length === 0) {
      alert('Please generate QR codes first');
      return;
    }

    if (selectedOutstandingQRCodes.length === 0) {
      alert('Please select at least one QR code to save');
      return;
    }

    try {
      // Get the newly selected QR codes (actual codes, not indices)
      const newlyPrintedCodes = selectedOutstandingQRCodes.map(index => inventoryQRCodes[index].code);

      // Merge with existing printed QR codes
      const existingPrintedCodes = selectedInventoryItem.printedQRCodes || [];
      const allPrintedCodes = [...existingPrintedCodes, ...newlyPrintedCodes];

      console.log('🔍 Saving QR codes:', {
        newlyPrinted: newlyPrintedCodes.length,
        existing: existingPrintedCodes.length,
        total: allPrintedCodes.length,
        inventoryIndex: selectedInventoryItem.index,
        inventoryUID: selectedInventoryItem.uid,
        allPrintedCodes: allPrintedCodes
      });

      const updatedInventory = {
        uid: selectedInventoryItem.uid,
        refNumber: selectedInventoryItem.refNumber,
        manufacturingType: selectedInventoryItem.manufacturingType,
        item: selectedInventoryItem.item,
        warehouse: selectedInventoryItem.warehouse,
        quantity: selectedInventoryItem.quantity,
        date: selectedInventoryItem.date,
        qrCodes: selectedInventoryItem.qrCodes || [],
        printedQRCodes: allPrintedCodes,
        qrGenerated: true
      };

      console.log('📤 Sending to backend:', updatedInventory);

      // Update in the backend first
      try {
        const response = await inventoryAPI.update(selectedInventoryItem.uid, updatedInventory);
        console.log('Backend response:', response.data);
      } catch (backendError) {
        console.error('Backend update failed:', backendError);

      }

      // Update in the local state - create completely new array to trigger re-render
      const newInventoryList = inventoryList.map((item, idx) => {
        if (idx === selectedInventoryItem.index) {
          return { ...updatedInventory };
        }
        return item;
      });

      console.log('Setting new inventory list, item at index:', selectedInventoryItem.index);
      console.log('Updated item:', newInventoryList[selectedInventoryItem.index]);

      setInventoryList(newInventoryList);


      handleCloseOutstandingQRModal();
    } catch (error) {
      console.error('Error saving QR codes:', error);
      alert('Failed to save QR codes');
    }
  };

  const handleSelectOutstandingQR = (index) => {
    const qrCode = inventoryQRCodes[index].code;
    const printedQRCodes = selectedInventoryItem.printedQRCodes || [];

    // Don't allow selecting already printed QR codes
    if (printedQRCodes.includes(qrCode)) {
      return;
    }

    setSelectedOutstandingQRCodes(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      } else {
        return [...prev, index];
      }
    });
  };

  const handleSelectAllOutstandingQR = () => {
    const printedQRCodes = selectedInventoryItem.printedQRCodes || [];
    // Only select unprinted QR codes
    const unprintedIndices = inventoryQRCodes
      .map((qr, index) => !printedQRCodes.includes(qr.code) ? index : null)
      .filter(index => index !== null);
    setSelectedOutstandingQRCodes(unprintedIndices);
  };

  const handleDeselectAllOutstandingQR = () => {
    setSelectedOutstandingQRCodes([]);
  };

  const handleEditInventory = (inventory, index) => {
    setEditingInventory({ ...inventory, index });
    setShowEditInventoryModal(true);
  };

  const handleCloseEditInventoryModal = () => {
    setShowEditInventoryModal(false);
    setEditingInventory(null);
  };

  const handleSaveEditInventory = () => {
    if (!editingInventory.refNumber || !editingInventory.manufacturingType || !editingInventory.item ||
      !editingInventory.warehouse || !editingInventory.quantity || !editingInventory.date) {
      alert('Please fill all fields');
      return;
    }

    setInventoryList(prev =>
      prev.map((item, idx) =>
        idx === editingInventory.index ? {
          ...editingInventory,
          index: undefined // Remove index from saved data
        } : item
      )
    );

    alert('Inventory updated successfully!');
    handleCloseEditInventoryModal();
  };

  const handleDeleteInventory = (index) => {
    if (!confirm('Are you sure you want to delete this inventory item?')) return;

    setInventoryList(prev => prev.filter((_, idx) => idx !== index));
    alert('Inventory deleted successfully!');
  };

  const handleToggleInventoryStatus = (index) => {
    setInventoryList(prev =>
      prev.map((item, idx) =>
        idx === index ? { ...item, disabled: !item.disabled } : item
      )
    );
  };

  const generateOutstandingQRCodes = async () => {
    if (!selectedInventoryItem?.quantity || selectedInventoryItem.quantity < 1) {
      alert('Invalid quantity');
      return;
    }

    const quantity = parseInt(selectedInventoryItem.quantity);

    // Show progress message for large quantities
    if (quantity > 20) {
      alert(`Generating ${quantity} QR codes... This may take a moment. Please wait.`);
    }

    const codes = [];
    const batchSize = 10; // Process in batches to avoid freezing

    try {
      for (let i = 0; i < quantity; i++) {
        let qrCode;
        do {
          qrCode = generateRandomQR();
        } while (!isQRCodeUnique(qrCode) || codes.some(c => c.code === qrCode));

        const qrDataUrl = await QRCode.toDataURL(qrCode, {
          width: 210,
          margin: 1
        });
        codes.push({ code: qrCode, dataUrl: qrDataUrl });

        // Update UI every batch to show progress
        if ((i + 1) % batchSize === 0 || i === quantity - 1) {
          setInventoryQRCodes([...codes]);
          // Small delay to let UI update
          await new Promise(resolve => setTimeout(resolve, 10));
        }
      }

      // Store QR codes in inventory item and auto-save
      const updatedInventory = {
        uid: selectedInventoryItem.uid,
        refNumber: selectedInventoryItem.refNumber,
        manufacturingType: selectedInventoryItem.manufacturingType,
        item: selectedInventoryItem.item,
        warehouse: selectedInventoryItem.warehouse,
        quantity: selectedInventoryItem.quantity,
        date: selectedInventoryItem.date,
        qrCodes: codes.map(c => c.code),
        printedQRCodes: selectedInventoryItem.printedQRCodes || [],
        qrGenerated: true
      };

      console.log('🔍 Auto-saving generated QR codes to backend');

      // Save to backend
      try {
        await inventoryAPI.update(selectedInventoryItem.uid, updatedInventory);
        console.log('QR codes saved to backend');
      } catch (backendError) {
        console.error('Backend save failed:', backendError);
        alert('Warning: Failed to save to server. Changes are local only.');
      }

      // Update local state
      const newInventoryList = inventoryList.map((item, idx) => {
        if (idx === selectedInventoryItem.index) {
          return { ...updatedInventory };
        }
        return item;
      });

      setInventoryList(newInventoryList);
      setSelectedInventoryItem({ ...updatedInventory, index: selectedInventoryItem.index });

      alert(`✓ ${quantity} QR codes generated and saved successfully!`);
    } catch (err) {
      console.error('Error generating QR codes:', err);
      alert('Error generating QR codes. Please try again.');
    }
  };

  // User Form Handlers
  const handleOpenUserModal = (type) => {
    setUserModalType(type);
    const nextUID = String((uidCounters[type] || 0) + 1).padStart(2, '0');
    setUserFormData({
      uid: nextUID,
      name: '',
      cnic: '',
      city: '',
      country: '',
      address: '',
      mobile: '',
      email: ''
    });
    setShowUserModal(true);
  };

  const handleCloseUserModal = () => {
    setShowUserModal(false);
    setUserModalType('');
    setUserFormData({
      uid: '',
      name: '',
      cnic: '',
      city: '',
      country: '',
      address: '',
      mobile: '',
      email: ''
    });
  };

  const handleUpdateProfile = async () => {
    // Validate phone number
    if (profileData.phone && !/^0[0-9]{10}$/.test(profileData.phone)) {
      alert('⚠️ Phone number must be 11 digits starting with 0 (e.g., 03001234567)');
      return;
    }

    try {
      const response = await authAPI.updateProfile(profileData);

      if (response.data && response.data.user) {
        // Update local user object
        const updatedUser = { ...user, ...response.data.user };
        localStorage.setItem('user', JSON.stringify(updatedUser));

        alert(' Profile updated successfully!');

        // Optionally reload the page to reflect changes everywhere
        window.location.reload();
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert(' Failed to update profile: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New passwords do not match');
      return;
    }

    try {
      await authAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      alert('Password changed successfully!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error('Error changing password:', error);
      alert(error.response?.data?.message || 'Failed to change password');
    }
  };

  const handleSaveUser = async () => {
    // Validate all required fields
    if (!userFormData.name || !userFormData.cnic || !userFormData.city ||
      !userFormData.country || !userFormData.address || !userFormData.mobile || !userFormData.email) {
      alert('Please fill all fields');
      return;
    }

    // Validate CNIC (13 digits without dashes OR 15 characters with dashes: 12345-1234567-1)
    const cnicWithoutDashes = userFormData.cnic.replace(/-/g, '');
    if (cnicWithoutDashes.length !== 13 || !/^\d+$/.test(cnicWithoutDashes)) {
      alert('CNIC must be 13 digits (format: 12345-1234567-1 or 1234512345671)');
      return;
    }

    // Validate Mobile (11 digits starting with 0)
    const mobileRegex = /^0\d{10}$/;
    if (!mobileRegex.test(userFormData.mobile)) {
      alert('Mobile number must be 11 digits starting with 0 (e.g., 03001234567)');
      return;
    }

    // Validate Email (proper Gmail format)
    const emailRegex = /^[a-zA-Z0-9][a-zA-Z0-9._%+-]*@gmail\.com$/;
    if (!emailRegex.test(userFormData.email)) {
      alert('Email must be a valid Gmail address (e.g., example@gmail.com)');
      return;
    }

    const userData = { ...userFormData };

    try {
      await salesAPI.createUser(userModalType, userData);

      if (userModalType === 'franchise') {
        setFranchiseList(prev => [...prev, userData]);
        setUidCounters(prev => ({ ...prev, franchise: prev.franchise + 1 }));
        alert('Franchise added successfully!');
      } else if (userModalType === 'installer') {
        setInstallerList(prev => [...prev, userData]);
        setUidCounters(prev => ({ ...prev, installer: prev.installer + 1 }));
        alert('Installer added successfully!');
      } else if (userModalType === 'endConsumer') {
        setEndConsumerList(prev => [...prev, userData]);
        setUidCounters(prev => ({ ...prev, endConsumer: prev.endConsumer + 1 }));
        alert('End Consumer added successfully!');
      } else if (userModalType === 'shopkeeper') {
        setShopkeeperList(prev => [...prev, userData]);
        setUidCounters(prev => ({ ...prev, shopkeeper: prev.shopkeeper + 1 }));
        alert('Shopkeeper added successfully!');
      }

      // Reload to get updated data and counters from server
      await loadConfigAndInventory();
    } catch (error) {
      console.error(`Error saving ${userModalType}:`, error);
      alert(`Failed to save ${userModalType}: ${error.response?.data?.message || error.message}`);
    }

    handleCloseUserModal();
  };

  // Dispatch Handlers
  const handleDispatchClick = (type) => {
    setDispatchType(type);
    setDispatchFormData({
      franchiseName: '',
      franchiseCity: '',
      shopkeeperName: '',
      shopkeeperCity: '',
      installerName: '',
      installerCity: '',
      endConsumerName: '',
      endConsumerCity: '',
      selectedUserType: '',
      selectedUserName: '',
      selectedUserCity: ''
    });
    setShowDispatchModal(true);
  };

  const handleCloseDispatchModal = () => {
    if (editingDispatchRecord) {
      // User cancelled edit, restore the record to local state
      setDispatchCart(prev => [...prev, editingDispatchRecord]);
      if (editingDispatchRecord.soldQRCodes) {
        setDispatchedQRCodes(prev => [...prev, ...editingDispatchRecord.soldQRCodes]);
      }
      setEditingDispatchRecord(null);
    }

    setShowDispatchModal(false);
    setDispatchType('');
    setShowBatchForm(false); // Hide batch form when closing modal
    setShowQRTable(false); // Hide QR table
    setQRTableData([]); // Clear QR table data
    setSelectedReferenceInventory(null); // Clear selected inventory
    // Reset batch data
    setOutstandingBatchData({
      reference: '',
      date: new Date().toISOString().split('T')[0],
      itemName: '',
      totalManufacturedQR: 0,
      totalPrintedQR: 0,
      dispatchDate: new Date().toISOString().split('T')[0],
      sold: false
    });
    // Reset dispatch form data
    setDispatchFormData({
      franchiseName: '',
      franchiseCity: '',
      shopkeeperName: '',
      shopkeeperCity: '',
      installerName: '',
      installerCity: '',
      endConsumerName: '',
      endConsumerCity: '',
      selectedUserType: '',
      selectedUserName: '',
      selectedUserCity: ''
    });
  };

  const handleCloseOutstandingBatchModal = () => {
    setShowOutstandingBatchModal(false);
    setOutstandingBatchData({
      reference: '',
      date: '',
      itemName: '',
      qrPrinted: 0,
      sold: false
    });
    // Reset dispatch form data when Outstanding Batch modal closes
    setDispatchFormData({
      franchiseName: '',
      franchiseCity: '',
      shopkeeperName: '',
      shopkeeperCity: '',
      installerName: '',
      installerCity: '',
      endConsumerName: '',
      endConsumerCity: '',
      selectedUserType: '',
      selectedUserName: '',
      selectedUserCity: ''
    });
  };

  const handleOutstandingReferenceChange = (refNumber) => {
    const selectedInventory = inventoryList.find(inv => inv.refNumber === refNumber);
    if (selectedInventory) {
      setSelectedReferenceInventory(selectedInventory);
      setOutstandingBatchData(prev => ({
        ...prev,
        reference: refNumber,
        date: selectedInventory.date,
        itemName: selectedInventory.item,
        totalManufacturedQR: selectedInventory.qrCodes?.length || 0,
        totalPrintedQR: selectedInventory.printedQRCodes?.length || 0
      }));
    }
  };

  const handleSaveOutstandingBatch = () => {
    if (!outstandingBatchData.reference) {
      alert('Please select a reference');
      return;
    }

    const cartItem = {
      franchise: dispatchFormData.franchiseName || '-',
      shopkeeper: dispatchFormData.shopkeeperName || '-',
      installer: dispatchFormData.installerName || '-',
      endConsumer: dispatchFormData.endConsumerName || '-',
      reference: outstandingBatchData.reference,
      date: outstandingBatchData.date,
      itemName: outstandingBatchData.itemName,
      totalManufacturedQR: outstandingBatchData.totalManufacturedQR,
      totalPrintedQR: outstandingBatchData.totalPrintedQR,
      sold: outstandingBatchData.sold,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}` // Unique ID with timestamp + random string
    };

    setDispatchCart(prev => [...prev, cartItem]);
    alert('Item added to Outstanding Batch!');

    // Hide the batch form
    setShowBatchForm(false);

    // Reset the outstanding batch form data
    setOutstandingBatchData({
      reference: '',
      date: new Date().toISOString().split('T')[0],
      itemName: '',
      totalManufacturedQR: 0,
      totalPrintedQR: 0,
      sold: false
    });
  };

  const handleUserNameChangeDispatch = (type, name) => {
    let userList = [];
    if (type === 'franchise') userList = franchiseList;
    else if (type === 'shopkeeper') userList = shopkeeperList;
    else if (type === 'installer') userList = installerList;
    else if (type === 'endConsumer') userList = endConsumerList;

    const selectedUser = userList.find(user => user.name === name);

    if (type === 'franchise') {
      setDispatchFormData(prev => ({
        ...prev,
        franchiseName: name,
        franchiseCity: selectedUser ? selectedUser.city : ''
      }));
    } else if (type === 'shopkeeper') {
      setDispatchFormData(prev => ({
        ...prev,
        shopkeeperName: name,
        shopkeeperCity: selectedUser ? selectedUser.city : ''
      }));
    } else if (type === 'installer') {
      setDispatchFormData(prev => ({
        ...prev,
        installerName: name,
        installerCity: selectedUser ? selectedUser.city : ''
      }));
    } else if (type === 'endConsumer') {
      setDispatchFormData(prev => ({
        ...prev,
        endConsumerName: name,
        endConsumerCity: selectedUser ? selectedUser.city : ''
      }));
    }
  };

  const handleLoadBatch = () => {
    // Check if at least one user is selected
    if (!dispatchFormData.franchiseName && !dispatchFormData.shopkeeperName &&
      !dispatchFormData.installerName && !dispatchFormData.endConsumerName) {
      alert('Please select at least one user');
      return;
    }

    // Show batch form below Load Batch button
    setShowBatchForm(true);
    setShowQRTable(false); // Hide QR table initially

    // Reset batch data
    setOutstandingBatchData({
      reference: '',
      date: new Date().toISOString().split('T')[0],
      itemName: '',
      totalManufacturedQR: 0,
      totalPrintedQR: 0,
      dispatchDate: new Date().toISOString().split('T')[0],
      sold: false
    });
  };

  const handleLoadQRData = () => {
    if (!outstandingBatchData.reference) {
      alert('Please select a reference first');
      return;
    }

    if (!selectedReferenceInventory) {
      alert('No inventory data found for selected reference');
      return;
    }

    // Get printed QR codes from selected inventory
    const printedQRs = selectedReferenceInventory.printedQRCodes || [];

    if (printedQRs.length === 0) {
      alert('No printed QR codes found for this reference');
      return;
    }

    // Initialize QR table data with sold status (default false)
    // Mark QR codes as dispatched if they're in the dispatchedQRCodes list
    // DO NOT pre-check based on soldQRCodes - let user select fresh each time
    const qrData = printedQRs.map(qrCode => ({
      qrCode: qrCode,
      sold: false, // Always start unchecked - user must manually select
      dispatched: dispatchedQRCodes.includes(qrCode) // Check if already dispatched
    }));

    console.log('📋 Loaded QR data for reference:', outstandingBatchData.reference);
    console.log('Total QR codes:', printedQRs.length);
    console.log('Already dispatched:', qrData.filter(q => q.dispatched).length);
    console.log('Available for selection:', qrData.filter(q => !q.dispatched).length);

    setQRTableData(qrData);
    setShowQRTable(true);
  };

  const handleToggleQRSold = (qrCode) => {
    // Only update local state - don't persist to backend
    // The "sold" status is temporary for this dispatch session only
    setQRTableData(prev => prev.map(item =>
      item.qrCode === qrCode ? { ...item, sold: !item.sold } : item
    ));

    console.log(`🔄 Toggled QR ${qrCode} selection`);
  };

  const handleSaveBatch = async () => {
    if (!outstandingBatchData.reference) {
      alert('Please select a reference');
      return;
    }

    if (!outstandingBatchData.dispatchDate) {
      alert('Please set dispatch date');
      return;
    }

    // Get the sold QR codes from the QR table
    const soldQRs = qrTableData
      .filter(item => item.sold)
      .map(item => item.qrCode);

    if (soldQRs.length === 0) {
      alert('Please select at least one QR code to dispatch');
      return;
    }

    console.log('Saving batch with QR codes:', soldQRs);
    console.log('Total QR codes in this batch:', soldQRs.length);

    // Get item details from selected inventory
    // IMPROVED: More robust lookup for battery config details
    const itemDetails = selectedReferenceInventory ?
      batteryConfig.items.find(item => item.value === selectedReferenceInventory.item || item.uid === selectedReferenceInventory.item) : null;

    // Create batch item with dispatch information
    const batchItem = {
      franchise: dispatchFormData.franchiseName || '-',
      shopkeeper: dispatchFormData.shopkeeperName || '-',
      installer: dispatchFormData.installerName || '-',
      endConsumer: dispatchFormData.endConsumerName || '-',
      reference: outstandingBatchData.reference,
      date: outstandingBatchData.date,
      dispatchDate: outstandingBatchData.dispatchDate,
      itemName: outstandingBatchData.itemName,
      totalManufacturedQR: outstandingBatchData.totalManufacturedQR,
      totalPrintedQR: outstandingBatchData.totalPrintedQR,
      soldQRCodes: soldQRs, // Array of actual QR codes that were sold
      soldQRCount: soldQRs.length,
      sold: outstandingBatchData.sold,
      // Item details
      itemDetails: itemDetails ? {
        cells: itemDetails.details?.cells || '-',
        watt: itemDetails.details?.watt || '-',
        manufacturer: itemDetails.details?.manufacturer || '-',
        category: itemDetails.details?.category || '-',
        bms: itemDetails.details?.bms || '-',
        numberOfCells: itemDetails.details?.numberOfCells || '-',
        volts: itemDetails?.details?.volts || '-',
        warehouse: selectedReferenceInventory.warehouse || '-'
      } : null,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}` // Unique ID with timestamp + random string
    };

    try {
      if (editingDispatchRecord) {
        // Remove old dispatch record from SQL first
        if (editingDispatchRecord.id) {
          await dispatchAPI.delete(editingDispatchRecord.id);
        }
      }

      await dispatchAPI.create(batchItem);

      // Update inventory to reflect the new sold QR codes (and reclaim old ones if editing)
      let latestInventory = inventoryList.find(inv => inv.refNumber === batchItem.reference);
      if (latestInventory) {
        let currentSoldQRCodes = latestInventory.soldQRCodes || [];

        // Reclaim old QR codes if we are editing and the reference is the same
        if (editingDispatchRecord && latestInventory.refNumber === editingDispatchRecord.reference) {
          currentSoldQRCodes = currentSoldQRCodes.filter(qr => !editingDispatchRecord.soldQRCodes.includes(qr));
        }

        const newSoldQRCodes = [...new Set([...currentSoldQRCodes, ...soldQRs])];
        const updatedInventory = {
          ...latestInventory,
          soldQRCodes: newSoldQRCodes
        };
        await inventoryAPI.update(latestInventory.uid, updatedInventory);

        // Update local inventoryList
        setInventoryList(prev => prev.map(inv => inv.uid === latestInventory.uid ? updatedInventory : inv));
      } else if (editingDispatchRecord && editingDispatchRecord.reference !== batchItem.reference) {
        // If reference completely changed, we must reclaim from the old inventory!
        const oldInventory = inventoryList.find(inv => inv.refNumber === editingDispatchRecord.reference);
        if (oldInventory && editingDispatchRecord.soldQRCodes && editingDispatchRecord.soldQRCodes.length > 0) {
          const updatedOldSoldQRCodes = (oldInventory.soldQRCodes || []).filter(
            qr => !editingDispatchRecord.soldQRCodes.includes(qr)
          );
          const updatedOldInventory = { ...oldInventory, soldQRCodes: updatedOldSoldQRCodes };
          await inventoryAPI.update(oldInventory.uid, updatedOldInventory);
          setInventoryList(prev => prev.map(inv => inv.uid === oldInventory.uid ? updatedOldInventory : inv));
        }
      }

      setDispatchCart(prev => [...prev, batchItem]);
      // Add sold QR codes to dispatched list
      setDispatchedQRCodes(prev => [...prev, ...soldQRs]);

      // If this dispatch comes from a cart item, remove it from database
      if (currentCartItemId) {
        try {
          await cartAPI.delete(currentCartItemId);
          setAddToCartItems(prev => prev.filter(item => item.id !== currentCartItemId));
          setCurrentCartItemId(null);
          console.log('🗑️ Dispatched item removed from cart');
        } catch (cartErr) {
          console.error('Error removing item from cart after dispatch:', cartErr);
        }
      }
    } catch (error) {
      console.error('Error saving dispatch record:', error);
      alert('Error saving dispatch record. Please try again.');
      return;
    }

    console.log('Batch saved:', {
      id: batchItem.id,
      franchise: batchItem.franchise,
      installer: batchItem.installer,
      shopkeeper: batchItem.shopkeeper,
      endConsumer: batchItem.endConsumer,
      qrCount: soldQRs.length,
      qrCodes: soldQRs
    });

    alert(`Batch saved successfully! ${soldQRs.length} QR code(s) dispatched.`);

    // Reset form and hide
    setEditingDispatchRecord(null);
    setShowBatchForm(false);
    setShowQRTable(false);
    setQRTableData([]);
    setSelectedReferenceInventory(null);
    setOutstandingBatchData({
      reference: '',
      date: new Date().toISOString().split('T')[0],
      itemName: '',
      totalManufacturedQR: 0,
      totalPrintedQR: 0,
      dispatchDate: new Date().toISOString().split('T')[0],
      sold: false
    });
  };

  const handleAddToCart = async () => {
    if (!outstandingBatchData.reference) {
      alert('Please select a reference');
      return;
    }

    // Get the sold QR codes from the QR table
    const soldQRs = qrTableData
      .filter(item => item.sold)
      .map(item => item.qrCode);

    if (soldQRs.length === 0) {
      alert('Please select at least one QR code to add to cart');
      return;
    }

    // Get item details from selected inventory
    // IMPROVED: More robust lookup for battery config details
    const itemDetails = selectedReferenceInventory ?
      batteryConfig.items.find(item => item.value === selectedReferenceInventory.item || item.uid === selectedReferenceInventory.item) : null;

    // Create add to cart item
    const cartItem = {
      franchise: dispatchFormData.franchiseName || '-',
      shopkeeper: dispatchFormData.shopkeeperName || '-',
      installer: dispatchFormData.installerName || '-',
      endConsumer: dispatchFormData.endConsumerName || '-',
      reference: outstandingBatchData.reference,
      date: outstandingBatchData.date,
      dispatchDate: outstandingBatchData.dispatchDate || new Date().toISOString().split('T')[0],
      itemName: outstandingBatchData.itemName,
      totalManufacturedQR: outstandingBatchData.totalManufacturedQR,
      totalPrintedQR: outstandingBatchData.totalPrintedQR,
      addToCartQRCodes: soldQRs, // QR codes in cart (not yet saved to batch)
      addToCartQRCount: soldQRs.length,
      itemDetails: itemDetails ? {
        cells: itemDetails.details?.cells || '-',
        watt: itemDetails.details?.watt || '-',
        manufacturer: itemDetails.details?.manufacturer || '-',
        category: itemDetails.details?.category || '-',
        bms: itemDetails.details?.bms || '-',
        numberOfCells: itemDetails.details?.numberOfCells || '-',
        volts: itemDetails?.details?.volts || '-',
        warehouse: selectedReferenceInventory.warehouse || '-'
      } : null,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}` // Unique ID with timestamp + random string
    };

    // Check if item with same reference already exists in cart
    const existingItemIndex = addToCartItems.findIndex(item => item.reference === cartItem.reference);

    if (existingItemIndex !== -1) {
      // Merge QR codes with existing item
      const existingItem = addToCartItems[existingItemIndex];
      const mergedQRs = [...new Set([...existingItem.addToCartQRCodes, ...soldQRs])];

      const updatedItem = {
        ...existingItem,
        addToCartQRCodes: mergedQRs,
        addToCartQRCount: mergedQRs.length
      };

      setAddToCartItems(prev => prev.map((item, idx) =>
        idx === existingItemIndex ? updatedItem : item
      ));
    } else {
      // Add new item to cart
      setAddToCartItems(prev => [...prev, cartItem]);
    }

    try {
      await cartAPI.save(cartItem);
      console.log('🛒 Cart item saved to database:', cartItem.id);
    } catch (error) {
      console.error('Error saving cart item to database:', error);
    }

    alert('Item added to cart! You can view it in Add to Cart Dashboard.');

    // Clear the QR selections
    setQRTableData(prev => prev.map(item => ({ ...item, sold: false })));
  };

  const handleEditDispatchItem = (item) => {
    setEditingDispatchRecord(item);

    // Find cities
    const franchiseCity = franchiseList.find(u => u.name === item.franchise)?.city || '';
    const shopkeeperCity = shopkeeperList.find(u => u.name === item.shopkeeper)?.city || '';
    const installerCity = installerList.find(u => u.name === item.installer)?.city || '';
    const endConsumerCity = endConsumerList.find(u => u.name === item.endConsumer)?.city || '';

    // Pre-fill the dispatch form with the item data
    setDispatchFormData({
      franchiseName: item.franchise !== '-' ? item.franchise : '',
      franchiseCity: franchiseCity,
      shopkeeperName: item.shopkeeper !== '-' ? item.shopkeeper : '',
      shopkeeperCity: shopkeeperCity,
      installerName: item.installer !== '-' ? item.installer : '',
      installerCity: installerCity,
      endConsumerName: item.endConsumer !== '-' ? item.endConsumer : '',
      endConsumerCity: endConsumerCity,
      selectedUserType: '',
      selectedUserName: '',
      selectedUserCity: ''
    });

    // Pre-fill the batch data
    setOutstandingBatchData({
      reference: item.reference,
      date: item.date,
      itemName: item.itemName,
      totalManufacturedQR: item.totalManufacturedQR,
      totalPrintedQR: item.totalPrintedQR,
      dispatchDate: item.dispatchDate,
      sold: item.sold
    });

    // Find and set the selected inventory
    const inventory = inventoryList.find(inv => inv.refNumber === item.reference);
    if (inventory) {
      setSelectedReferenceInventory(inventory);

      // Load QR codes and mark the sold ones
      const printedQRs = inventory.printedQRCodes || [];
      const qrData = printedQRs.map(qrCode => ({
        qrCode: qrCode,
        sold: item.soldQRCodes?.includes(qrCode) || false,
        dispatched: dispatchedQRCodes.includes(qrCode) && !item.soldQRCodes?.includes(qrCode)
      }));
      setQRTableData(qrData);
      setShowQRTable(true);
    }

    // Remove the item from cart (will be re-added when saved)
    setDispatchCart(prev => prev.filter(cartItem => cartItem.id !== item.id));

    // Remove sold QR codes from dispatched list (will be re-added when saved)
    setDispatchedQRCodes(prev => prev.filter(qr => !item.soldQRCodes?.includes(qr)));

    // Show the batch form
    setShowBatchForm(true);

    // Close dispatch dashboard
    setShowDispatchDashboard(false);

    // Open dispatch modal
    setShowDispatchModal(true);


  };

  const handleDeleteDevice = async (id, qrCode) => {
    if (!confirm(`Are you sure you want to delete the device with QR: ${qrCode}?`)) {
      return;
    }

    try {
      if (id) {
        await deviceAPI.delete(id);
        console.log(`✅ Deleted device from SQL database`);
      }
      
      // Update local state
      setDevices(prev => prev.filter(device => device.id !== id));
      
      alert('Device deleted successfully!');
    } catch (error) {
      console.error('Error deleting device:', error);
      alert('Failed to delete device. Please try again.');
    }
  };

  const handleDeleteDispatchItem = async (item) => {
    if (!confirm('Are you sure you want to delete this dispatch record?')) {
      return;
    }

    try {
      // Remove sold QR codes from the inventory in the database
      const inventory = inventoryList.find(inv => inv.refNumber === item.reference);
      if (inventory && item.soldQRCodes && item.soldQRCodes.length > 0) {
        // Remove sold QR codes from soldQRCodes array in inventory
        const updatedSoldQRCodes = (inventory.soldQRCodes || []).filter(
          qr => !item.soldQRCodes.includes(qr)
        );

        const updatedInventory = {
          ...inventory,
          soldQRCodes: updatedSoldQRCodes
        };

        // Update in backend
        await inventoryAPI.update(inventory.uid, updatedInventory);

        // Update local state
        const newInventoryList = inventoryList.map(inv =>
          inv.uid === inventory.uid ? updatedInventory : inv
        );
        setInventoryList(newInventoryList);

        console.log(`✅ Removed ${item.soldQRCodes.length} sold QR codes from inventory`);
      }

      // Delete the dispatch record from the SQL database
      if (item.id) {
        await dispatchAPI.delete(item.id);
        console.log(`✅ Deleted dispatch record from SQL database`);
      }

      // Remove from dispatch cart
      setDispatchCart(prev => prev.filter(cartItem => cartItem.id !== item.id));

      // Remove from dispatched QR codes list
      if (item.soldQRCodes) {
        setDispatchedQRCodes(prev => prev.filter(qr => !item.soldQRCodes.includes(qr)));
      }

      alert('Dispatch record deleted successfully!');
    } catch (error) {
      console.error('Error deleting dispatch record:', error);
      alert('Failed to delete dispatch record. Please try again.');
    }
  };

  const handleViewAddToCartItem = (item) => {
    setCurrentCartItemId(item.id);

    // Find cities
    const franchiseCity = franchiseList.find(u => u.name === item.franchise)?.city || '';
    const shopkeeperCity = shopkeeperList.find(u => u.name === item.shopkeeper)?.city || '';
    const installerCity = installerList.find(u => u.name === item.installer)?.city || '';
    const endConsumerCity = endConsumerList.find(u => u.name === item.endConsumer)?.city || '';

    // Pre-fill the dispatch form with the item data
    setDispatchFormData({
      franchiseName: item.franchise !== '-' ? item.franchise : '',
      franchiseCity: franchiseCity,
      shopkeeperName: item.shopkeeper !== '-' ? item.shopkeeper : '',
      shopkeeperCity: shopkeeperCity,
      installerName: item.installer !== '-' ? item.installer : '',
      installerCity: installerCity,
      endConsumerName: item.endConsumer !== '-' ? item.endConsumer : '',
      endConsumerCity: endConsumerCity,
      selectedUserType: '',
      selectedUserName: '',
      selectedUserCity: ''
    });

    // Pre-fill the batch data
    setOutstandingBatchData({
      reference: item.reference,
      date: item.date,
      itemName: item.itemName,
      totalManufacturedQR: item.totalManufacturedQR,
      totalPrintedQR: item.totalPrintedQR,
      dispatchDate: item.dispatchDate,
      sold: false
    });

    // Find and set the selected inventory
    const inventory = inventoryList.find(inv => inv.refNumber === item.reference);
    if (inventory) {
      setSelectedReferenceInventory(inventory);

      // Load QR codes - ONLY show add to cart QRs, hide dispatched and already sold ones
      const printedQRs = inventory.printedQRCodes || [];
      const addToCartQRs = item.addToCartQRCodes || [];

      // Filter to show only QRs that are in the add to cart list
      // and exclude any that have been dispatched
      const qrData = printedQRs
        .filter(qrCode => {
          // Only include QRs that are in the cart
          const isInCart = addToCartQRs.includes(qrCode);
          // Exclude if already dispatched
          const isDispatched = dispatchedQRCodes.includes(qrCode);
          return isInCart && !isDispatched;
        })
        .map(qrCode => ({
          qrCode: qrCode,
          sold: true, // Mark as selected
          dispatched: false
        }));

      setQRTableData(qrData);
      setShowQRTable(true);
    }

    // Show the batch form
    setShowBatchForm(true);

    // Close add to cart dashboard
    setShowAddToCartDashboard(false);

    // Open dispatch modal
    setShowDispatchModal(true);

    alert('Cart item loaded. Only cart QR codes are shown (dispatched QRs are hidden).');
  };

  const handleRemoveFromCart = (id) => {
    setDispatchCart(prev => prev.filter(item => item.id !== id));
  };

  const handleToggleSold = (id) => {
    setDispatchCart(prev => prev.map(item =>
      item.id === id ? { ...item, sold: !item.sold } : item
    ));
  };

  const handleSaveInventory = async () => {
    if (!inventoryData.refNumber || !inventoryData.manufacturingType || !inventoryData.item ||
      !inventoryData.warehouse || !inventoryData.quantity || !inventoryData.date) {
      alert('Please fill all fields');
      return;
    }

    try {
      // Find the item configuration to get specifications
      const itemConfig = batteryConfig.items.find(item => item.value === inventoryData.item || item.uid === inventoryData.item);

      console.log('🔍 DEBUG - Selected item:', inventoryData.item);
      console.log('🔍 DEBUG - Found item config:', itemConfig);
      console.log('🔍 DEBUG - Item details:', itemConfig?.details);

      // Prepare inventory data with specifications from item details
      const inventoryWithSpecs = {
        ...inventoryData,
        // Add specifications from the item configuration details
        watt: itemConfig?.details?.watt || 'N/A',
        cells: itemConfig?.details?.cells || 'N/A',
        bms: itemConfig?.details?.bms || 'N/A',
        numberOfCells: itemConfig?.details?.numberOfCells || 'N/A',
        volts: itemConfig?.details?.volts || 'N/A',
        manufacturer: itemConfig?.details?.manufacturer || 'KrineX Industries',
        category: itemConfig?.details?.category || 'Battery'
      };

      console.log('📦 DEBUG - Inventory with specs:', inventoryWithSpecs);

      const response = await inventoryAPI.create(inventoryWithSpecs);

      if (response.data.inventory) {
        setInventoryList(prev => [...prev, response.data.inventory]);
      }

      alert('Inventory added successfully!');
      handleCloseTransactionModal();

      // Reload inventory to get updated counter
      await loadConfigAndInventory();
    } catch (error) {
      console.error('Error saving inventory:', error);
      console.error('Error details:', error.response?.data);
      alert('Failed to save inventory. Please try again.');
    }
  };



  const handleClosePrintQR = () => {
    setShowPrintQRModal(false);
    setPrintQRData({
      batteryType: '',
      quantity: 1,
      pricePerUnit: '',
      qrCodes: []
    });
  };

  const generateRandomQR = () => {
    let qrCode = '';
    for (let i = 0; i < 14; i++) {
      qrCode += Math.floor(Math.random() * 10);
    }
    return qrCode;
  };

  const isQRCodeUnique = (qrCode) => {
    return !batteryConfig.universalQR.some(item => item.value === qrCode);
  };

  const generateUID = (type) => {
    const currentCount = uidCounters[type] || 0;
    const nextNumber = currentCount + 1;
    return String(nextNumber).padStart(2, '0');
  };

  const getCurrentUID = () => {
    if (!configType) return '01';
    const currentCount = uidCounters[configType] || 0;
    const nextNumber = currentCount + 1;
    return String(nextNumber).padStart(2, '0');
  };

  const handleSaveConfig = async () => {
    if (configType === 'items') {
      if (!itemFormData.name.trim()) {
        alert('Please enter an item name');
        return;
      }

      const uid = generateUID(configType);
      const itemValue = itemFormData.name;

      const configItem = {
        uid: uid,
        value: itemValue,
        details: {
          watt: itemFormData.watt,
          cells: itemFormData.cells,
          manufacturer: itemFormData.manufacturer,
          category: itemFormData.category,
          bms: itemFormData.bms,
          numberOfCells: itemFormData.numberOfCells,
          volts: itemFormData.volts,
          qrCode: itemFormData.qrCode
        }
      };

      setBatteryConfig(prev => ({
        ...prev,
        items: [...prev.items, configItem]
      }));

      setUidCounters(prev => ({
        ...prev,
        items: prev.items + 1
      }));

      // Save to backend
      try {
        await configAPI.save(
          { ...batteryConfig, items: [...batteryConfig.items, configItem] },
          { ...uidCounters, items: uidCounters.items + 1 }
        );
        console.log('✅ Item saved to backend');
      } catch (error) {
        console.error('❌ Error saving to backend:', error);
      }

      setItemFormData({
        name: '',
        watt: '',
        cells: '',
        manufacturer: '',
        category: '',
        bms: '',
        numberOfCells: '',
        volts: '',
        qrCode: ''
      });

      alert(`Item "${itemValue}" created successfully! You can add more or click Cancel to close.`);
      return;
    }

    if (configType === 'warehouse') {
      if (!warehouseName.trim() || !warehouseAddress.trim()) {
        alert('Please enter both warehouse name and address');
        return;
      }
    } else if (configType === 'universalQR') {
    } else {
      if (!configValue.trim()) {
        alert('Please enter a value');
        return;
      }
    }

    if (editingIndex !== null) {
      if (configType === 'items') {
        if (!itemFormData.name.trim()) {
          alert('Please enter an item name');
          return;
        }

        setBatteryConfig(prev => ({
          ...prev,
          items: prev.items.map((item, idx) =>
            idx === editingIndex ? {
              ...item,
              value: itemFormData.name,
              details: {
                watt: itemFormData.watt,
                cells: itemFormData.cells,
                manufacturer: itemFormData.manufacturer,
                category: itemFormData.category,
                bms: itemFormData.bms,
                numberOfCells: itemFormData.numberOfCells,
                volts: itemFormData.volts,
                qrCode: itemFormData.qrCode
              }
            } : item
          )
        }));
        alert(`Item updated successfully!`);
      } else if (configType === 'warehouse') {
        setBatteryConfig(prev => ({
          ...prev,
          warehouse: prev.warehouse.map((item, idx) =>
            idx === editingIndex ? { ...item, name: warehouseName, address: warehouseAddress } : item
          )
        }));
        alert(`Warehouse updated successfully!`);
      } else {
        setBatteryConfig(prev => ({
          ...prev,
          [configType]: prev[configType].map((item, idx) =>
            idx === editingIndex ? { ...item, value: configValue } : item
          )
        }));
        alert(`${configValue} updated successfully!`);
      }

      setShowConfigModal(false);
      setEditingIndex(null);
      setConfigValue('');
      setWarehouseName('');
      setWarehouseAddress('');
      setItemFormData({
        name: '',
        watt: '',
        cells: '',
        manufacturer: '',
        category: '',
        bms: '',
        numberOfCells: '',
        volts: '',
        qrCode: ''
      });
    } else {
      const uid = generateUID(configType);
      let configItem;

      if (configType === 'warehouse') {
        configItem = {
          uid: uid,
          name: warehouseName,
          address: warehouseAddress
        };
      } else if (configType === 'universalQR') {
        let qrCode;
        do {
          qrCode = generateRandomQR();
        } while (!isQRCodeUnique(qrCode));

        // Generate QR code image
        try {
          const qrImageUrl = await QRCode.toDataURL(qrCode, {
            width: 210,
            margin: 1,
            color: {
              dark: '#000000',
              light: '#FFFFFF'
            }
          });
          setUniversalQRImage(qrImageUrl);
          setUniversalQRValue(qrCode);
        } catch (error) {
          console.error('Error generating QR code image:', error);
        }

        configItem = {
          uid: uid,
          value: qrCode
        };
      } else {
        configItem = {
          uid: uid,
          value: configValue
        };
      }

      setBatteryConfig(prev => ({
        ...prev,
        [configType]: [...prev[configType], configItem]
      }));

      setUidCounters(prev => ({
        ...prev,
        [configType]: prev[configType] + 1
      }));

      setConfigValue('');
      setWarehouseName('');
      setWarehouseAddress('');

      if (configType === 'warehouse') {
        alert(`Warehouse added successfully! You can add more or click Cancel to close.`);
      } else if (configType === 'universalQR') {
        alert(`QR Code ${configItem.value} generated successfully! You can generate more or click Cancel to close.`);
      } else {
        alert(`${configValue} added successfully! You can add more or click Cancel to close.`);
      }
    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sidebarOpen && !e.target.closest('.dashboard-sidebar') && !e.target.closest('.menu-toggle')) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [sidebarOpen]);

  


  return (
    <div className={`dashboard ${darkTheme ? 'dark-theme' : ''}`}>
      {/* Theme Toggle Button */}
      <button 
        className="theme-toggle" 
        onClick={toggleTheme}
        title={darkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        {darkTheme ? '☀️' : '🌙'}
      </button>

      <nav className="dashboard-nav">
        <div className="nav-left">
          <button className="menu-toggle" onClick={(e) => { e.stopPropagation(); setSidebarOpen(!sidebarOpen); }}>
            ☰
          </button>
          <div className="dashboard-logo">
            <img src="/bg.png" alt="KrineX" style={{ height: '35px', width: 'auto' }} />
          </div>
        </div>

        <div className="nav-right">
          <div className="user-info">
            <div className="user-avatar">{user?.fullName?.charAt(0) || 'F'}</div>
            <div className="user-details">
              <span className="user-name">{user?.fullName || 'Factory Manager'}</span>
              <span className="user-role">{user?.role?.replace('-', ' ') || 'Factory Manager'}</span>
            </div>
          </div>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="dashboard-container">
        <div className={`sidebar-overlay ${sidebarOpen ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}></div>

        <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-header">
            <span>Dashboard Menu</span>
            <button className="close-sidebar" onClick={() => setSidebarOpen(false)}>×</button>
          </div>

          <button
            className={`sidebar-btn ${activeTab === 'inventory' ? 'active' : ''}`}
            onClick={() => { setActiveTab('inventory'); setSidebarOpen(false); }}
          >

            <span>Inventory</span>
          </button>

          <button
            className={`sidebar-btn ${activeTab === 'sales-dashboard' ? 'active' : ''}`}
            onClick={() => { setActiveTab('sales-dashboard'); setSidebarOpen(false); }}
          >

            <span>Sales Dashboard</span>
          </button>
          <button
            className={`sidebar-btn ${activeTab === 'installer' ? 'active' : ''}`}
            onClick={() => { setActiveTab('installer'); setSidebarOpen(false); }}
          >

            <span>Installer</span>
          </button>
          <button
            className={`sidebar-btn ${activeTab === 'warranty' ? 'active' : ''}`}
            onClick={() => { setActiveTab('warranty'); setSidebarOpen(false); }}
          >

            <span>Warranty</span>
          </button>
          <button
            className={`sidebar-btn ${activeTab === 'devices' ? 'active' : ''}`}
            onClick={() => { setActiveTab('devices'); setSidebarOpen(false); }}
          >

            <span>Devices</span>
          </button>


          <button
            className={`sidebar-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => { setActiveTab('settings'); setSidebarOpen(false); }}
          >

            <span>Settings</span>
          </button>
        </aside>

        <main className="dashboard-main">
          {activeTab === 'overview' && (
            <>
              <div className="main-header">
                <div>
                  <h1>Dashboard Overview</h1>
                  <p className="subtitle">Welcome back, {user?.fullName || 'Manager'}!</p>
                </div>
              </div>
            </>
          )}

          {activeTab === 'inventory' && (
            <>
              <div className="main-header">
                <div>
                  <h1>Inventory</h1>
                  <p className="subtitle">Manage your battery stock</p>
                </div>
              </div>

              {/* Transaction Box with Filter Buttons */}
              <div style={{
                border: '2px solid #e0e0e0',
                borderRadius: '3px',
                padding: '1rem',
                marginBottom: '0.6rem',
                background: '#fff',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
              }}>
                <h3 style={{
                  margin: '0 0 0.6rem 0',
                  fontSize: '1.2rem',
                  color: '#333',
                  fontWeight: 600
                }}>Transaction</h3>
                <div style={{
                  display: 'flex',
                  gap: '0.3rem',
                  flexWrap: 'wrap'
                }}>
                  <button
                    onClick={() => handleTransactionClick('addInventory')}
                    style={{
                      padding: '0.5rem 0.5rem',
                      background: '#fff',
                      border: '2px solid #4caf50',
                      borderRadius: '8px',
                      color: '#4caf50',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}>
                    Create Production
                  </button>
                  <button
                    onClick={() => handleTransactionClick('outstandingProduction')}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#fff',
                      border: '2px solid #ff9800',
                      borderRadius: '8px',
                      color: '#ff9800',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}>
                    Outstanding Production
                  </button>


                </div>
              </div>

              {/* Report Box with Filter Buttons */}
              <div style={{
                border: '2px solid #e0e0e0',
                borderRadius: '3px',
                padding: '1rem',
                marginBottom: '0.6rem',
                background: '#fff',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
              }}>
                <h3 style={{
                  margin: '0 0 0.6rem 0',
                  fontSize: '1.2rem',
                  color: '#333',
                  fontWeight: 600
                }}>Report</h3>
                <div style={{
                  display: 'flex',
                  gap: '0.3rem',
                  flexWrap: 'wrap'
                }}>


                </div>
              </div>

              {/* Setup Box with Filter Buttons */}
              <div style={{
                border: '2px solid #e0e0e0',
                borderRadius: '3px',
                padding: '1rem',
                marginBottom: '0.3rem',
                background: '#fff',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
              }}>
                <h3 style={{
                  margin: '0 0 1rem 0',
                  fontSize: '1.2rem',
                  color: '#333',
                  fontWeight: 600
                }}>Setup</h3>
                <div style={{
                  display: 'flex',
                  gap: '0.5rem',
                  flexWrap: 'wrap'
                }}>
                  <button
                    onClick={() => handleConfigClick('items')}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#fff',
                      border: '2px solid #ff6b35',
                      borderRadius: '8px',
                      color: '#ff6b35',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}>
                    Item
                  </button>
                  <button
                    onClick={() => handleConfigClick('watts')}
                    style={{
                      padding: '0.6rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #1e88e5',
                      borderRadius: '8px',
                      color: '#1e88e5',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}>
                    Watt
                  </button>
                  <button
                    onClick={() => handleConfigClick('cells')}
                    style={{
                      padding: '0.6rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #4caf50',
                      borderRadius: '8px',
                      color: '#4caf50',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}>
                    Cells
                  </button>
                  <button
                    onClick={() => handleConfigClick('manufacturers')}
                    style={{
                      padding: '0.6rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #f7931e',
                      borderRadius: '8px',
                      color: '#f7931e',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}>
                    Manufacturer
                  </button>
                  <button
                    onClick={() => handleConfigClick('categories')}
                    style={{
                      padding: '0.6rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #9c27b0',
                      borderRadius: '8px',
                      color: '#9c27b0',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}>
                    Category
                  </button>
                  <button
                    onClick={() => handleConfigClick('bms')}
                    style={{
                      padding: '0.6rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #00bcd4',
                      borderRadius: '8px',
                      color: '#00bcd4',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}>
                    BMS
                  </button>
                  <button
                    onClick={() => handleConfigClick('numberOfCells')}
                    style={{
                      padding: '0.6rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #ff5722',
                      borderRadius: '8px',
                      color: '#ff5722',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}>
                    Number of cells
                  </button>
                  <button
                    onClick={() => handleConfigClick('volts')}
                    style={{
                      padding: '0.6rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #607d8b',
                      borderRadius: '8px',
                      color: '#607d8b',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}>
                    Volts
                  </button>
                  <button
                    onClick={() => handleConfigClick('universalQR')}
                    style={{
                      padding: '0.6rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #e91e63',
                      borderRadius: '8px',
                      color: '#e91e63',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}>
                    Universal QR
                  </button>
                  <button
                    onClick={() => handleConfigClick('warehouse')}
                    style={{
                      padding: '0.6rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #009688',
                      borderRadius: '8px',
                      color: '#009688',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}>
                    Warehouse
                  </button>
                  <button
                    onClick={() => setShowWarrantyModal(true)}
                    style={{
                      padding: '0.6rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #ff9800',
                      borderRadius: '8px',
                      color: '#ff9800',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}>
                    Warranty
                  </button>
                </div>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginBottom: '1.5rem',
                padding: '0 0.5rem'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <label style={{ fontWeight: 600, color: '#333' }}>View:</label>
                  <select
                    value={viewSelection}
                    onChange={(e) => setViewSelection(e.target.value)}
                    style={{
                      padding: '0.6rem 1rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                      background: '#fff'
                    }}
                  >
                    <option value="none">No Selection</option>
                    <option value="items">Items</option>
                    <option value="watts">Watt</option>
                    <option value="cells">Cells</option>
                    <option value="manufacturers">Manufacturer</option>
                    <option value="categories">Category</option>
                    <option value="bms">BMS</option>
                    <option value="numberOfCells">Number of Cells</option>
                    <option value="volts">Volts</option>
                    <option value="universalQR">Universal QR</option>                    
                    <option value="warehouse">Warehouse</option>
                    <option value="warranty">Warranty</option>
                  </select>
                </div>
              </div>

              {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>Loading...</div>
              ) : (
                <>
                  {viewSelection !== 'none' && (
                    <div className="dashboard-card" style={{ marginBottom: '1.5rem' }}>
                      <div className="card-header">
                        <h2>{viewSelection === 'items' ? 'Items' : viewSelection === 'watts' ? 'Watt' : viewSelection === 'cells' ? 'Cells' : viewSelection === 'manufacturers' ? 'Manufacturer' : viewSelection === 'categories' ? 'Category' : viewSelection === 'bms' ? 'BMS' : viewSelection === 'numberOfCells' ? 'Number of Cells' : viewSelection === 'volts' ? 'Volts' : viewSelection === 'universalQR' ? 'Universal QR' : viewSelection === 'manufacturingType' ? 'Manufacturing Type' : 'Warehouse'} Configuration</h2>
                      </div>
                      <div className="table-container">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>ID Number</th>
                              {viewSelection === 'warranty' ? (
                                <>
                                  <th>Item</th>
                                  <th>Warranty Duration</th>
                                  <th>Created Date</th>
                                  <th>Status</th>
                                  <th>Activated Date</th>
                                  <th>Expiry Date</th>
                                  <th>Activated By</th>
                                </>
                              ) : viewSelection === 'warehouse' ? (
                                <>
                                  <th>Warehouse Name</th>
                                  <th>Address</th>
                                </>
                              ) : viewSelection === 'items' ? (
                                <>
                                  <th>Item Name</th>
                                  <th>Watt</th>
                                  <th>Cells</th>
                                  <th>Manufacturer</th>
                                  <th>Category</th>
                                  <th>BMS</th>
                                  <th>Number of Cells</th>
                                  <th>Volts</th>
                                  <th>QR Code</th>
                                </>
                              ) : (
                                <th>{viewSelection === 'watts' ? 'Watt Value' : viewSelection === 'cells' ? 'Cell Type' : viewSelection === 'manufacturers' ? 'Manufacturer Name' : viewSelection === 'categories' ? 'Category' : viewSelection === 'bms' ? 'BMS Type' : viewSelection === 'numberOfCells' ? 'Number of Cells' : viewSelection === 'volts' ? 'Voltage' : viewSelection === 'universalQR' ? 'QR Code' : 'Value'}</th>
                              )}
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {viewSelection === 'warranty' ? (
                              warrantyList.length > 0 ? (
                                warrantyList.map((warranty, index) => (
                                  <tr key={index}>
                                    <td><strong>{warranty.uid}</strong></td>
                                    <td>{warranty.item}</td>
                                    <td>{warranty.warrantyValue} {warranty.warrantyUnit}</td>
                                    <td>{warranty.createdDate}</td>
                                    <td>
                                      {warranty.isActive ? (
                                        <span style={{
                                          padding: '0.3rem 0.8rem',
                                          background: '#4caf50',
                                          color: 'white',
                                          borderRadius: '12px',
                                          fontSize: '0.85rem',
                                          fontWeight: 600
                                        }}>
                                          Active
                                        </span>
                                      ) : (
                                        <span style={{
                                          padding: '0.3rem 0.8rem',
                                          background: '#9e9e9e',
                                          color: 'white',
                                          borderRadius: '12px',
                                          fontSize: '0.85rem',
                                          fontWeight: 600
                                        }}>
                                          Inactive
                                        </span>
                                      )}
                                    </td>
                                    <td>{warranty.activatedDate || '-'}</td>
                                    <td>
                                      {warranty.expiryDate ? (
                                        <span style={{
                                          color: new Date(warranty.expiryDate) < new Date() ? '#f44336' : '#4caf50',
                                          fontWeight: 600
                                        }}>
                                          {warranty.expiryDate}
                                        </span>
                                      ) : '-'}
                                    </td>
                                    <td style={{ fontSize: '0.85rem' }}>{warranty.activatedBy || '-'}</td>
                                    <td>
                                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button
                                          onClick={() => handleOpenWarrantyModal(warranty)}
                                          style={{
                                            background: '#1e88e5',
                                            color: 'white',
                                            border: 'none',
                                            padding: '0.4rem 0.8rem',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            fontSize: '0.8rem'
                                          }}
                                        >
                                          Edit
                                        </button>
                                        <button
                                          onClick={() => handleDeleteWarranty(warranty.uid)}
                                          style={{
                                            background: '#ff4444',
                                            color: 'white',
                                            border: 'none',
                                            padding: '0.4rem 0.8rem',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            fontSize: '0.8rem'
                                          }}
                                        >
                                          Delete
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))
                              ) : (
                                <tr>
                                  <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>
                                    No warranties found. Click the Warranty button to add one.
                                  </td>
                                </tr>
                              )
                            ) : batteryConfig[viewSelection] && batteryConfig[viewSelection].length > 0 ? (
                              batteryConfig[viewSelection].map((item, index) => (
                                <tr key={index}>
                                  <td><strong>{item.uid}</strong></td>
                                  {viewSelection === 'warehouse' ? (
                                    <>
                                      <td>{item.name}</td>
                                      <td>{item.address}</td>
                                    </>
                                  ) : viewSelection === 'items' ? (
                                    <>
                                      <td><strong style={{ color: '#ff6b35' }}>{item.value}</strong></td>
                                      <td>{item.details?.watt || '-'}</td>
                                      <td>{item.details?.cells || '-'}</td>
                                      <td>{item.details?.manufacturer || '-'}</td>
                                      <td>{item.details?.category || '-'}</td>
                                      <td>{item.details?.bms || '-'}</td>
                                      <td>{item.details?.numberOfCells || '-'}</td>
                                      <td>{item.details?.volts || '-'}</td>
                                      <td>{item.details?.qrCode || '-'}</td>
                                    </>
                                  ) : (
                                    <td>{item.value}</td>
                                  )}
                                  <td>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                      <button
                                        onClick={() => {
                                          setConfigType(viewSelection);
                                          if (viewSelection === 'warehouse') {
                                            setWarehouseName(item.name);
                                            setWarehouseAddress(item.address);
                                          } else if (viewSelection === 'items') {
                                            setItemFormData({
                                              name: item.value,
                                              watt: item.details?.watt || '',
                                              cells: item.details?.cells || '',
                                              manufacturer: item.details?.manufacturer || '',
                                              category: item.details?.category || '',
                                              bms: item.details?.bms || '',
                                              numberOfCells: item.details?.numberOfCells || '',
                                              volts: item.details?.volts || '',
                                              qrCode: item.details?.qrCode || ''
                                            });
                                          } else {
                                            setConfigValue(item.value);
                                          }
                                          setEditingIndex(index);
                                          setShowConfigModal(true);
                                        }}
                                        style={{
                                          background: '#1e88e5',
                                          color: 'white',
                                          border: 'none',
                                          padding: '0.4rem 0.8rem',
                                          borderRadius: '6px',
                                          cursor: 'pointer',
                                          fontSize: '0.8rem'
                                        }}
                                      >
                                        Edit
                                      </button>
                                      <button
                                        onClick={() => {
                                          const itemName = viewSelection === 'warehouse' ? item.name : item.value;
                                          if (confirm(`Are you sure you want to delete ${itemName}?`)) {
                                            setBatteryConfig(prev => ({
                                              ...prev,
                                              [viewSelection]: prev[viewSelection].filter((_, i) => i !== index)
                                            }));
                                          }
                                        }}
                                        style={{
                                          background: '#ff4444',
                                          color: 'white',
                                          border: 'none',
                                          padding: '0.4rem 0.8rem',
                                          borderRadius: '6px',
                                          cursor: 'pointer',
                                          fontSize: '0.8rem'
                                        }}
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan={viewSelection === 'items' ? '11' : viewSelection === 'warehouse' ? '4' : '3'} style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>
                                  No data available. Click the setup buttons above to add {viewSelection}.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </>
              )}

            </>
          )}

          {activeTab === 'sales-dashboard' && (
            <>
              <div className="main-header">
                <div>
                  <h1>Sales Dashboard</h1>
                  <p className="subtitle">Manage transactions and dispatch</p>
                </div>
              </div>


              {/* Transaction Section */}
              <div style={{
                border: '2px solid #e0e0e0',
                borderRadius: '3px',
                padding: '1rem',
                marginBottom: '0.6rem',
                background: '#fff',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
              }}>
                <h3 style={{
                  margin: '0 0 0.6rem 0',
                  fontSize: '1.2rem',
                  color: '#333',
                  fontWeight: 600
                }}>Transaction</h3>
                <div style={{
                  display: 'flex',
                  gap: '0.3rem',
                  flexWrap: 'wrap',

                }}>
                  <button
                    onClick={() => setShowDispatchModal(true)}
                    style={{
                      padding: '0.5rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #667eea',
                      borderRadius: '8px',
                      color: '#667eea',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Dispatch
                  </button>
                  <button
                    onClick={() => {
                      console.log('Opening Dispatch Dashboard. Total dispatches:', dispatchCart.length);
                      console.log('Dispatch items:', dispatchCart.map(item => ({
                        id: item.id,
                        reference: item.reference,
                        franchise: item.franchise,
                        installer: item.installer,
                        qrCount: item.soldQRCodes?.length || 0
                      })));
                      setShowDispatchDashboard(true);
                    }}
                    style={{
                      padding: '0.5rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #4caf50',
                      borderRadius: '8px',
                      color: '#4caf50',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Dispatch Dashboard
                  </button>
                  <button
                    onClick={() => setShowAddToCartDashboard(true)}
                    style={{
                      padding: '0.5rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #ff9800',
                      borderRadius: '8px',
                      color: '#ff9800',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Add to Cart Dashboard
                  </button>
                </div>
              </div>
              {/* Report Section */}
              <div style={{
                border: '2px solid #e0e0e0',
                borderRadius: '3px',
                padding: '1rem',
                marginBottom: '0.6rem',
                background: '#fff',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
              }}>
                <h3 style={{
                  margin: '0 0 0.6rem 0',
                  fontSize: '1.2rem',
                  color: '#333',
                  fontWeight: 600
                }}>Report</h3>
                <div style={{
                  display: 'flex',
                  gap: '0.3rem',
                  flexWrap: 'wrap'
                }}>

                </div>
              </div>

              {/* Setup Section */}
              <div style={{
                border: '2px solid #e0e0e0',
                borderRadius: '3px',
                padding: '1rem',
                marginBottom: '1.5rem',
                background: '#fff',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
              }}>
                <h3 style={{
                  margin: '0 0 0.6rem 0',
                  fontSize: '1.2rem',
                  color: '#333',
                  fontWeight: 600
                }}>Setup</h3>
                <div style={{
                  display: 'flex',
                  gap: '0.3rem',
                  flexWrap: 'wrap'
                }}>
                  <button
                    onClick={() => handleOpenUserModal('franchise')}
                    style={{
                      padding: '0.5rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #4caf50',
                      borderRadius: '8px',
                      color: '#4caf50',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Add Franchise
                  </button>
                  <button
                    onClick={() => handleOpenUserModal('shopkeeper')}
                    style={{
                      padding: '0.5rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #ff6b35',
                      borderRadius: '8px',
                      color: '#ff6b35',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Add Shopkeeper
                  </button>
                  <button
                    onClick={() => handleOpenUserModal('installer')}
                    style={{
                      padding: '0.5rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #1e88e5',
                      borderRadius: '8px',
                      color: '#1e88e5',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Add Installer
                  </button>
                  <button
                    onClick={() => handleOpenUserModal('endConsumer')}
                    style={{
                      padding: '0.5rem 1.2rem',
                      background: '#fff',
                      border: '2px solid #f7931e',
                      borderRadius: '8px',
                      color: '#f7931e',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Add End-Consumer
                  </button>
                </div>
              </div>
            </>
          )}





          {activeTab === 'warranty' && (
            <>
              <div className="main-header">
                <div>
                  <h1>Warranty Dashboard</h1>
                  <p className="subtitle">View all registered devices with warranty information</p>
                </div>
              </div>
              <div className="dashboard-card">
                <div className="card-header">
                  <h2>Warranty Devices</h2>
                  <span className="badge">{devices.length} Total Devices</span>
                </div>
                <div className="card-body">
                  {devices.length > 0 ? (
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ background: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>QR Code</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Item Name</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Manufacturer</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Watt</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Cells</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>BMS</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Volts</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Warehouse</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Production Date</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Dispatch Date</th>
                            <th style={{ padding: '1rem', textAlign: 'center', fontWeight: 600 }}>Warranty Status</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Registered By</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Date Added</th>
                          </tr>
                        </thead>
                        <tbody>
                          {devices.map((device, index) => {
                            // Get the earliest registration date
                            const getEarliestDate = () => {
                              if (!device.registeredBy || device.registeredBy.length === 0) return '-';
                              const dates = device.registeredBy
                                .map(reg => reg.registeredAt)
                                .filter(date => date)
                                .sort();
                              if (dates.length === 0) return '-';
                              return new Date(dates[0]).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              });
                            };

                            return (
                              <tr key={device.id || index} style={{ borderBottom: '1px solid #e0e0e0', background: index % 2 === 0 ? 'white' : '#fafafa' }}>
                                <td style={{ padding: '1rem', fontFamily: 'monospace', fontWeight: 600, color: '#667eea' }}>
                                  {device.qrCode}
                                </td>
                                <td style={{ padding: '1rem' }}>{device.itemName}</td>
                                <td style={{ padding: '1rem' }}>{device.manufacturer || '-'}</td>
                                <td style={{ padding: '1rem' }}>{device.watt || '-'}</td>
                                <td style={{ padding: '1rem' }}>{device.cells || '-'}</td>
                                <td style={{ padding: '1rem' }}>{device.bms || '-'}</td>
                                <td style={{ padding: '1rem' }}>{device.volts || '-'}</td>
                                <td style={{ padding: '1rem' }}>{device.warehouse || '-'}</td>
                                <td style={{ padding: '1rem' }}>{device.productionDate || '-'}</td>
                                <td style={{ padding: '1rem' }}>{device.dispatchDate || '-'}</td>
                                <td style={{ padding: '1rem', textAlign: 'center' }}>
                                  {(() => {
                                    // Find warranty for this device's item - match by item name and QR code if QR is set, otherwise just by item
                                    const warranty = warrantyList.find(w => {
                                      if (w.qrCode && w.qrCode === device.qrCode) {
                                        return true; // Exact match with QR code
                                      }
                                      // If no QR code on warranty, match by item name only
                                      return w.item === device.itemName && !w.qrCode;
                                    });
                                    
                                    if (warranty) {
                                      const isExpired = warranty.expiryDate && new Date(warranty.expiryDate) < new Date();
                                      const isChecked = warranty.isActive === true || warranty.isActive === 1;
                                      
                                      return (
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                          <input
                                            type="checkbox"
                                            checked={isChecked}
                                            onChange={(e) => handleToggleWarrantyStatus(warranty.uid, e.target.checked, device.qrCode)}
                                            disabled={isExpired}
                                            style={{
                                              width: '20px',
                                              height: '20px',
                                              cursor: isExpired ? 'not-allowed' : 'pointer',
                                              accentColor: '#4caf50',
                                              transform: 'scale(1.2)'
                                            }}
                                          />
                                          {isChecked ? (
                                            isExpired ? (
                                              <span style={{
                                                padding: '0.3rem 0.8rem',
                                                background: '#f44336',
                                                color: 'white',
                                                borderRadius: '12px',
                                                fontSize: '0.85rem',
                                                fontWeight: 600
                                              }}>
                                                Expired
                                              </span>
                                            ) : (
                                              <span style={{
                                                padding: '0.3rem 0.8rem',
                                                background: '#4caf50',
                                                color: 'white',
                                                borderRadius: '12px',
                                                fontSize: '0.85rem',
                                                fontWeight: 600
                                              }}>
                                                Active
                                              </span>
                                            )
                                          ) : (
                                            <span style={{
                                              padding: '0.3rem 0.8rem',
                                              background: '#9e9e9e',
                                              color: 'white',
                                              borderRadius: '12px',
                                              fontSize: '0.85rem',
                                              fontWeight: 600
                                            }}>
                                              Inactive
                                            </span>
                                          )}
                                        </div>
                                      );
                                    } else {
                                      return (
                                        <span style={{
                                          padding: '0.3rem 0.8rem',
                                          background: '#ffc107',
                                          color: 'white',
                                          borderRadius: '12px',
                                          fontSize: '0.85rem',
                                          fontWeight: 600
                                        }}>
                                          No Warranty
                                        </span>
                                      );
                                    }
                                  })()}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                  {device.registeredBy && device.registeredBy.length > 0 ? (
                                    <div style={{ fontSize: '0.85rem' }}>
                                      {device.registeredBy.map((reg, idx) => {
                                        const formatRoleName = (role) => {
                                          if (role === 'end-consumer') return 'End Consumer';
                                          if (role === 'installer') return 'Installer';
                                          if (role === 'shopkeeper') return 'Shopkeeper';
                                          return role;
                                        };
                                        
                                        return (
                                          <div key={idx} style={{ marginBottom: '0.25rem' }}>
                                            <span style={{
                                              display: 'inline-block',
                                              padding: '0.2rem 0.5rem',
                                              borderRadius: '4px',
                                              background: reg.userRole === 'installer' ? '#e3f2fd' : 
                                                         reg.userRole === 'end-consumer' ? '#f3e5f5' : 
                                                         reg.userRole === 'shopkeeper' ? '#fff3e0' : '#f5f5f5',
                                              color: reg.userRole === 'installer' ? '#1976d2' : 
                                                     reg.userRole === 'end-consumer' ? '#7b1fa2' : 
                                                     reg.userRole === 'shopkeeper' ? '#f57c00' : '#666',
                                              fontSize: '0.8rem',
                                              fontWeight: 600
                                            }}>
                                              {reg.userName} ({formatRoleName(reg.userRole)})
                                            </span>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  ) : '-'}
                                </td>
                                <td style={{ padding: '1rem', fontWeight: 600, color: '#667eea' }}>
                                  {getEarliestDate()}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                      <p style={{ color: '#999', fontSize: '1.1rem' }}>
                        No devices registered yet
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {activeTab === 'devices' && (
            <>
              <div className="main-header">
                <div>
                  <h1> Active Devices</h1>
                  <p className="subtitle">View all registered devices in the system</p>
                </div>
              </div>
              <div className="dashboard-card">
                <div className="card-header">
                  <h2>Registered Devices</h2>

                  <div className="card-body">
                    {/* Filters UI */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', alignItems: 'center' }}>
                      {/* Search QR */}
                      <input
                        type="text"
                        placeholder="Search QR Code..."
                        value={deviceSearchFilters.qrCode}
                        onChange={(e) => setDeviceSearchFilters(prev => ({ ...prev, qrCode: e.target.value }))}
                        style={{ padding: '0.6rem', border: '1px solid #ccc', borderRadius: '4px', minWidth: '200px' }}
                      />

                      {/* Shopkeeper Dropdown */}
                      <select
                        value={deviceSearchFilters.shopkeeper}
                        onChange={(e) => setDeviceSearchFilters(prev => ({ ...prev, shopkeeper: e.target.value }))}
                        style={{ padding: '0.6rem', border: '1px solid #ccc', borderRadius: '4px' }}
                      >
                        <option value="">All Shopkeepers</option>
                        {shopkeeperList
                          .map(s => s.name)
                          .sort((a, b) => a.localeCompare(b))
                          .map((name, i) => (
                            <option key={i} value={name}>{name}</option>
                          ))}
                      </select>

                      {/* Installer Dropdown */}
                      <select
                        value={deviceSearchFilters.installer}
                        onChange={(e) => setDeviceSearchFilters(prev => ({ ...prev, installer: e.target.value }))}
                        style={{ padding: '0.6rem', border: '1px solid #ccc', borderRadius: '4px' }}
                      >
                        <option value="">All Installers</option>
                        {installerList
                          .map(inst => inst.name)
                          .sort((a, b) => a.localeCompare(b))
                          .map((name, i) => (
                            <option key={i} value={name}>{name}</option>
                          ))}
                      </select>

                      {/* End Consumer Dropdown */}
                      <select
                        value={deviceSearchFilters.endConsumer}
                        onChange={(e) => setDeviceSearchFilters(prev => ({ ...prev, endConsumer: e.target.value }))}
                        style={{ padding: '0.6rem', border: '1px solid #ccc', borderRadius: '4px' }}
                      >
                        <option value="">All End Consumers</option>
                        {endConsumerList
                          .map(ec => ec.name)
                          .sort((a, b) => a.localeCompare(b))
                          .map((name, i) => (
                            <option key={i} value={name}>{name}</option>
                          ))}
                      </select>

                      {/* Clear Filters Button */}
                      <button
                        onClick={() => setDeviceSearchFilters({ franchise: '', shopkeeper: '', installer: '', endConsumer: '', qrCode: '' })}
                        style={{ padding: '0.6rem 1rem', background: '#f5f5f5', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        Clear
                      </button>
                    </div>

                    {/* Main device table below */}
                  </div>
                  <span className="badge">{devices.filter(device => {
                    
                    // Only show devices registered by installers or end consumers or shopkeepers
                    if (device.registeredBy && Array.isArray(device.registeredBy)) {
                      const hasInstallerOrEndConsumer = device.registeredBy.some(reg =>
                        reg.userRole === 'installer' || reg.userRole === 'end-consumer'|| reg.userRole === 'shopkeeper'
                      );
                      
                    }

                    // QR Code filter
                    if (deviceSearchFilters.qrCode &&
                      !device.qrCode?.toLowerCase().includes(deviceSearchFilters.qrCode.toLowerCase())) {
                      return false;
                    }

                    // Find dispatch record for this device
                    const dispatchRecord = dispatchCart.find(r =>
                      r.soldQRCodes && r.soldQRCodes.includes(device.qrCode)
                    );

                    // Franchise filter
                    if (deviceSearchFilters.franchise) {
                      if (!dispatchRecord || dispatchRecord.franchise !== deviceSearchFilters.franchise) {
                        return false;
                      }
                    }

                    // Shopkeeper filter - check registeredBy array only
                    if (deviceSearchFilters.shopkeeper) {
                      const hasShopkeeper = device.registeredBy?.some(reg =>
                        reg.userRole === 'shopkeeper' && reg.userName === deviceSearchFilters.shopkeeper
                      );
                      if (!hasShopkeeper) {
                        return false;
                      }
                    }

                    // Installer filter - check registeredBy array only
                    if (deviceSearchFilters.installer) {
                      const hasInstaller = device.registeredBy?.some(reg =>
                        reg.userRole === 'installer' && reg.userName === deviceSearchFilters.installer
                      );
                      if (!hasInstaller) {
                        return false;
                      }
                    }

                    // End Consumer filter - check registeredBy array only
                    if (deviceSearchFilters.endConsumer) {
                      const hasEndConsumer = device.registeredBy?.some(reg =>
                        reg.userRole === 'end-consumer' && reg.userName === deviceSearchFilters.endConsumer
                      );
                      if (!hasEndConsumer) {
                        return false;
                      }
                    }

                    return true;
                  }).length} Total</span>
                </div>
                <div className="card-body">
                  {devices.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: '#999' }}>
                      <p style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>No devices registered yet</p>
                      <p>Devices will appear here once they are registered through the app</p>
                    </div>
                  ) : (
                    <div className="table-container">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Date Added</th>
                            <th>Item</th>
                            <th>QR Code</th>
                            <th>Manufacturer</th>
                            <th>Category</th>
                            <th>Watt</th>
                            <th>Cells</th>
                            <th>BMS</th>
                            <th>No. of Cells</th>
                            <th>Volts</th>
                            <th>Warehouse</th>
                            <th>Production Date</th>
                            <th>Dispatch Date</th>
                            <th>Device Registered By</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {devices
                            .filter(device => {
                              // Show all devices including shopkeeper-registered devices
                              
                              // QR Code filter
                              if (deviceSearchFilters.qrCode &&
                                !device.qrCode?.toLowerCase().includes(deviceSearchFilters.qrCode.toLowerCase())) {
                                return false;
                              }

                              // Find dispatch record for this device
                              const dispatchRecord = dispatchCart.find(r =>
                                r.soldQRCodes && r.soldQRCodes.includes(device.qrCode)
                              );

                              // Franchise filter
                              if (deviceSearchFilters.franchise) {
                                if (!dispatchRecord || dispatchRecord.franchise !== deviceSearchFilters.franchise) {
                                  return false;
                                }
                              }

                              // Shopkeeper filter - check registeredBy array only
                              if (deviceSearchFilters.shopkeeper) {
                                const hasShopkeeper = device.registeredBy?.some(reg =>
                                  reg.userRole === 'shopkeeper' && reg.userName === deviceSearchFilters.shopkeeper
                                );
                                if (!hasShopkeeper) {
                                  return false;
                                }
                              }

                              // Installer filter - check registeredBy array only
                              if (deviceSearchFilters.installer) {
                                const hasInstaller = device.registeredBy?.some(reg =>
                                  reg.userRole === 'installer' && reg.userName === deviceSearchFilters.installer
                                );
                                if (!hasInstaller) {
                                  return false;
                                }
                              }

                              // End Consumer filter - check registeredBy array only
                              if (deviceSearchFilters.endConsumer) {
                                const hasEndConsumer = device.registeredBy?.some(reg =>
                                  reg.userRole === 'end-consumer' && reg.userName === deviceSearchFilters.endConsumer
                                );
                                if (!hasEndConsumer) {
                                  return false;
                                }
                              }

                              return true;
                            })
                            .map((device, index) => {
                              // Get the earliest registration date from registeredBy array
                              const getEarliestDate = () => {
                                if (!device.registeredBy || device.registeredBy.length === 0) return '-';
                                const dates = device.registeredBy
                                  .map(reg => reg.registeredAt)
                                  .filter(date => date)
                                  .sort();
                                if (dates.length === 0) return '-';
                                return new Date(dates[0]).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                });
                              };

                              return (
                                <tr key={device.id || index}>
                                  <td style={{ color: '#667eea', fontWeight: 'bold' }}>
                                    {getEarliestDate()}
                                  </td>
                                  <td>{device.itemName || 'N/A'}</td>
                                  <td>
                                    <code style={{
                                      background: '#f5f5f5',
                                      padding: '0.25rem 0.5rem',
                                      borderRadius: '4px',
                                      fontSize: '0.9rem',
                                      fontFamily: 'monospace'
                                    }}>
                                      {device.qrCode}
                                    </code>
                                  </td>
                                  <td>{device.manufacturer || '-'}</td>
                                  <td>{device.category || '-'}</td>
                                  <td>{device.watt || '-'}</td>
                                  <td>{device.cells || '-'}</td>
                                  <td>{device.bms || '-'}</td>
                                  <td>{device.numberOfCells || '-'}</td>
                                  <td>{device.volts || '-'}</td>
                                  <td>{device.warehouse || '-'}</td>
                                  <td>{device.productionDate || '-'}</td>
                                  <td>{device.dispatchDate || '-'}</td>
                                  <td>
                                    {device.registeredBy && device.registeredBy.length > 0 ? (
                                      <div>
                                        {device.registeredBy.map((reg, idx) => (
                                          <div key={idx} style={{ marginBottom: '0.25rem' }}>
                                            <span style={{
                                              background: '#e3f2fd',
                                              padding: '0.2rem 0.5rem',
                                              borderRadius: '4px',
                                              fontSize: '0.85rem'
                                            }}>
                                              {reg.userName} ({formatRoleName(reg.userRole)})
                                            </span>
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      '-'
                                    )}
                                  </td>
                                  <td>
                                    <button 
                                      onClick={() => handleDeleteDevice(device.id, device.qrCode)}
                                      style={{
                                        background: '#ef4444',
                                        color: 'white',
                                        border: 'none',
                                        padding: '0.4rem 0.8rem',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        fontSize: '0.85rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.3rem'
                                      }}
                                      title="Delete Device"
                                    >
                                      Delete
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
          {activeTab === 'installer' && (
            <>
              <div className="main-header">
                <div>
                  <h1>Installer Management</h1>
                  <p className="subtitle">Manage installer devices and commissions</p>
                </div>
              </div>

              {/* Sub-navigation for Installer section */}
              <div style={{
                display: 'flex',
                gap: '1rem',
                marginBottom: '2rem',
                borderBottom: '2px solid #e0e0e0',
                paddingBottom: '0.5rem'
              }}>

                <button
                  onClick={() => setInstallerView('commission-dashboard')}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: installerView === 'commission-dashboard' ? '#667eea' : 'transparent',
                    color: installerView === 'commission-dashboard' ? 'white' : '#666',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                >
                  Commission Dashboard
                </button>

                <button
                  onClick={() => setShowCommissionSetupModal(true)}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: '#4caf50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                >
                  + Commission Setup
                </button>
                
                 <button
                  onClick={() => setInstallerView('commission-view')}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: installerView === 'commission-view' ? '#667eea' : 'transparent',
                    color: installerView === 'commission-view' ? 'white' : '#666',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                >
                  Commission View
                </button>

              </div>



              {/* Commission Dashboard View */}
              {installerView === 'commission-dashboard' && (
                <div className="dashboard-card">
                  <div className="card-header">
                    <h2>Commission Management</h2>
                    <span className="badge">{devices.filter(device => device.registeredBy && device.registeredBy.some(reg => reg.userRole === 'installer')).length} Devices</span>
                  </div>
                  <div className="card-body">
                    {devices.filter(device => device.registeredBy && device.registeredBy.some(reg => reg.userRole === 'installer')).length > 0 ? (
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr style={{ background: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Date Added</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Watt</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Cells</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>BMS</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>No. of Cells</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Volts</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Warehouse</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Production Date</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Dispatch Date</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Registered By</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Commission Amount</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Balance</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Payment Method</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Commission Paid</th>
                            </tr>
                          </thead>
                          <tbody>
                            {devices
                              .filter(device => device.registeredBy && device.registeredBy.some(reg => reg.userRole === 'installer'))
                              .map((device, index) => {
                                // Find commission setup for this item
                                const commissionSetupItem = commissionList.find(c => c.item === device.itemName);
                                const commissionAmount = commissionSetupItem ? commissionSetupItem.commissionAmount : 0;
                                const isPaid = device.commissionPaid >= commissionAmount;

                                // Get the earliest registration date from registeredBy array
                                const getEarliestDate = () => {
                                  if (!device.registeredBy || device.registeredBy.length === 0) return '-';
                                  const dates = device.registeredBy
                                    .map(reg => reg.registeredAt)
                                    .filter(date => date)
                                    .sort();
                                  if (dates.length === 0) return '-';
                                  return new Date(dates[0]).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric'
                                  });
                                };

                                return (
                                  <tr key={device.id || index} style={{ borderBottom: '1px solid #e0e0e0' }}>
                                    <td style={{ padding: '1rem', color: '#667eea', fontWeight: 'bold' }}>
                                      {getEarliestDate()}
                                    </td>
                                    <td style={{ padding: '1rem' }}>{device.watt || '-'}</td>
                                    <td style={{ padding: '1rem' }}>{device.cells || '-'}</td>
                                    <td style={{ padding: '1rem' }}>{device.bms || '-'}</td>
                                    <td style={{ padding: '1rem' }}>{device.numberOfCells || '-'}</td>
                                    <td style={{ padding: '1rem' }}>{device.volts || '-'}</td>
                                    <td style={{ padding: '1rem' }}>{device.warehouse || '-'}</td>
                                    <td style={{ padding: '1rem' }}>{device.productionDate || '-'}</td>
                                    <td style={{ padding: '1rem' }}>{device.dispatchDate || '-'}</td>
                                    <td style={{ padding: '1rem' }}>
                                      {device.registeredBy && device.registeredBy.length > 0 ? (
                                        <div style={{ fontSize: '0.85rem' }}>
                                          {device.registeredBy
                                            .filter(reg => reg.userRole === 'installer')
                                            .map((reg, idx) => (
                                              <div key={idx} style={{ marginBottom: '0.25rem' }}>
                                                {reg.userName} (Installer)
                                              </div>
                                            ))}
                                          {device.registeredBy.filter(reg => reg.userRole === 'installer').length === 0 && '-'}
                                        </div>
                                      ) : '-'}
                                    </td>
                                    <td style={{ padding: '1rem', fontWeight: 600, color: '#4caf50' }}>
                                      PKR {commissionAmount}
                                    </td>
                                    <td style={{ padding: '1rem', fontWeight: 600, color: isPaid ? '#999' : '#ff9800' }}>
                                      PKR {isPaid ? 0 : commissionAmount}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                      {isPaid && device.paymentMethod ? (
                                        <div style={{ fontSize: '0.85rem' }}>
                                          <div style={{ fontWeight: 600, color: '#4caf50', marginBottom: '0.3rem' }}>
                                            {device.paymentMethod === 'easypaisa' ? 'Easypaisa' : 'JazzCash'}
                                          </div>
                                          <div style={{ color: '#666' }}>
                                            TXN: {device.transactionNumber}
                                          </div>
                                          <div style={{ color: '#666', fontSize: '0.8rem' }}>
                                            {device.paymentDate}
                                          </div>
                                        </div>
                                      ) : (
                                        <button
                                          onClick={() => handleOpenPaymentModal(device, commissionAmount)}
                                          style={{
                                            padding: '0.5rem 1rem',
                                            background: '#ff9800',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            fontWeight: 600,
                                            fontSize: '0.85rem'
                                          }}
                                        >
                                          💳 Payment
                                        </button>
                                      )}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                        <input
                                          type="checkbox"
                                          checked={isPaid}
                                          onChange={async (e) => {
                                            const newPaidAmount = e.target.checked ? commissionAmount : 0;
                                            try {
                                              // Update device commission status
                                              await deviceAPI.updateCommission(device.id, {
                                                commissionAmount: commissionAmount,
                                                commissionPaid: newPaidAmount,
                                                commissionBalance: commissionAmount - newPaidAmount
                                              });

                                              // Reload devices
                                              await loadConfigAndInventory();

                                              alert(e.target.checked ? 'Commission marked as paid!' : 'Commission marked as unpaid!');
                                            } catch (error) {
                                              console.error('Error updating commission:', error);
                                              alert('Failed to update commission status');
                                            }
                                          }}
                                          style={{
                                            width: '18px',
                                            height: '18px',
                                            cursor: 'pointer'
                                          }}
                                        />
                                        <span style={{
                                          color: isPaid ? '#4caf50' : '#ff9800',
                                          fontWeight: 600,
                                          fontSize: '0.9rem'
                                        }}>
                                          {isPaid ? '✓ Paid' : '⏳ Unpaid'}
                                        </span>
                                      </label>
                                    </td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '3rem' }}>
                        <p style={{ color: '#999', fontSize: '1.1rem' }}>No devices found for commission management</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Commission Setup View */}
              {installerView === 'commission-setup' && (
                <div className="dashboard-card">
                  <div className="card-header">
                    <h2>Commission Settings</h2>
                  </div>
                  <div className="card-body">
                    {commissionList.length > 0 ? (
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr style={{ background: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Item</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Commission Amount</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {commissionList.map((commission, index) => (
                              <tr key={index} style={{ borderBottom: '1px solid #e0e0e0' }}>
                                <td style={{ padding: '1rem' }}>{commission.item}</td>
                                <td style={{ padding: '1rem' }}>PKR {commission.commissionAmount}</td>
                                <td style={{ padding: '1rem' }}>
                                  <button
                                    onClick={async () => {
                                      if (window.confirm('Are you sure you want to delete this commission setup?')) {
                                        try {
                                          await commissionAPI.deleteSetup(commission.id);
                                          await loadConfigAndInventory();
                                          alert('Commission setup deleted successfully!');
                                        } catch (error) {
                                          console.error('Error deleting commission setup:', error);
                                          alert('Failed to delete commission setup');
                                        }
                                      }
                                    }}
                                    style={{
                                      padding: '0.5rem 1rem',
                                      background: '#ff5252',
                                      color: 'white',
                                      border: 'none',
                                      borderRadius: '6px',
                                      cursor: 'pointer'
                                    }}
                                  >
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '3rem' }}>
                        <p style={{ color: '#999', fontSize: '1.1rem' }}>
                          No commission setups yet. Click "Commission Setup" button in the header to add one.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Commission View - Shows all commission setups in a simple table */}
              {installerView === 'commission-view' && (
                <div className="dashboard-card">
                  <div className="card-header">
                    <h2>Commission View</h2>
                    <span className="badge">{commissionList.length} Items</span>
                  </div>
                  <div className="card-body">
                    {commissionList.length > 0 ? (
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr style={{ background: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>UID</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Item Name</th>
                              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Commission Amount</th>
                              <th style={{ padding: '1rem', textAlign: 'center', fontWeight: 600 }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {commissionList.map((commission, index) => (
                              <tr key={commission.id || index} style={{ borderBottom: '1px solid #e0e0e0', background: index % 2 === 0 ? 'white' : '#fafafa' }}>
                                <td style={{ padding: '1rem', fontFamily: 'monospace', color: '#667eea', fontWeight: 600 }}>
                                  {commission.uid || commission.id || `UID-${index + 1}`}
                                </td>
                                <td style={{ padding: '1rem', fontWeight: 500 }}>
                                  {commission.item}
                                </td>
                                <td style={{ padding: '1rem', fontWeight: 600, color: '#4caf50', fontSize: '1.1rem' }}>
                                  PKR {commission.commissionAmount}
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'center' }}>
                                  <button
                                    onClick={async () => {
                                      if (window.confirm(`Are you sure you want to permanently delete commission setup for "${commission.item}"?`)) {
                                        try {
                                          await commissionAPI.deleteSetup(commission.id);
                                          await loadConfigAndInventory();
                                          alert('✅ Commission setup deleted permanently!');
                                        } catch (error) {
                                          console.error('Error deleting commission setup:', error);
                                          alert('❌ Failed to delete commission setup');
                                        }
                                      }
                                    }}
                                    style={{
                                      padding: '0.5rem 1rem',
                                      background: '#ff5252',
                                      color: 'white',
                                      border: 'none',
                                      borderRadius: '6px',
                                      cursor: 'pointer',
                                      fontSize: '0.9rem',
                                      fontWeight: 600,
                                      transition: 'all 0.3s ease'
                                    }}
                                    onMouseOver={(e) => e.target.style.background = '#ff1744'}
                                    onMouseOut={(e) => e.target.style.background = '#ff5252'}
                                  >
                                    🗑️ Delete
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '3rem' }}>
                        <p style={{ color: '#999', fontSize: '1.1rem' }}>
                          No commission setups yet. Go to "Commission Setup" to add items.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'settings' && (
            <>
              <div className="main-header">
                <div>
                  <h1>Settings</h1>
                  <p className="subtitle">Manage your account and preferences</p>
                </div>
              </div>

              <div className="dashboard-grid">
                <div className="dashboard-card">
                  <div className="card-header">
                    <h2>Profile Information</h2>
                  </div>
                  <div style={{ padding: '0.5rem 0' }}>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#333' }}>
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={profileData.fullName}
                        onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '0.6rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          background: 'white'
                        }}
                      />
                    </div>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#333' }}>
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={user?.email || ''}
                        readOnly
                        style={{
                          width: '100%',
                          padding: '0.6rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          background: '#f8f9fa'
                        }}
                      />
                    </div>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#333' }}>
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        placeholder="03XXXXXXXXX"
                        maxLength="11"
                        pattern="0[0-9]{10}"
                        onInput={(e) => {
                          // Only allow digits
                          e.target.value = e.target.value.replace(/[^0-9]/g, '');
                          // Limit to 11 digits
                          if (e.target.value.length > 11) {
                            e.target.value = e.target.value.slice(0, 11);
                          }
                        }}
                        style={{
                          width: '100%',
                          padding: '0.6rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          background: 'white'
                        }}
                      />
                      <small style={{ color: '#999', fontSize: '0.85rem', marginTop: '0.25rem', display: 'block' }}>
                        Must be 11 digits starting with 0 (e.g., 03001234567)
                      </small>
                    </div>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#333' }}>
                        Address
                      </label>
                      <textarea
                        value={profileData.address}
                        onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '0.6rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          background: 'white',
                          minHeight: '80px',
                          resize: 'vertical'
                        }}
                      />
                    </div>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#333' }}>
                        Role
                      </label>
                      <input
                        type="text"
                        value={user?.role?.replace('-', ' ') || 'Factory Manager'}
                        readOnly
                        style={{
                          width: '100%',
                          padding: '0.6rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          background: '#f8f9fa',
                          textTransform: 'capitalize'
                        }}
                      />
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#333' }}>
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={profileData.companyName}
                        onChange={(e) => setProfileData({ ...profileData, companyName: e.target.value })}
                        placeholder="Enter company name"
                        style={{
                          width: '100%',
                          padding: '0.6rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          background: 'white'
                        }}
                      />
                    </div>
                    <button
                      className="primary-btn"
                      onClick={handleUpdateProfile}
                      style={{ width: '100%', padding: '0.8rem' }}
                    >
                      Save Profile Changes
                    </button>
                  </div>
                </div>

                <div className="dashboard-card">
                  <div className="card-header">
                    <h2>System Information</h2>
                  </div>
                  <div className="products-list">
                    <div className="product-item">
                      <div className="product-info">
                        <h4>Total Batteries</h4>
                        <p>In inventory</p>
                      </div>
                      <div className="product-revenue">{batteries.length}</div>
                    </div>
                    <div className="product-item">
                      <div className="product-info">
                        <h4>Total Orders</h4>
                        <p>All time</p>
                      </div>
                      <div className="product-revenue">{orders.length}</div>
                    </div>
                    <div className="product-item">
                      <div className="product-info">
                        <h4>Total Shopkeepers</h4>
                        <p>Registered</p>
                      </div>
                      <div className="product-revenue">{shopkeepers.length}</div>
                    </div>
                    <div className="product-item">
                      <div className="product-info">
                        <h4>System Status</h4>
                        <p>All systems operational</p>
                      </div>
                      <div className="product-revenue">
                        <span className="status-badge delivered">✓ Active</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>



              <div className="dashboard-card" style={{ marginTop: '2rem' }}>
                <div className="card-header">
                  <h2>Change Password</h2>
                </div>
                <div style={{ padding: '1rem 0' }}>
                  <form onSubmit={handleChangePassword}>
                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#333' }}>
                        Current Password
                      </label>
                      <input
                        type="password"
                        placeholder="Enter current password"
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem'
                        }}
                        required
                      />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#333' }}>
                        New Password
                      </label>
                      <input
                        type="password"
                        placeholder="Enter new password"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem'
                        }}
                        required
                      />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#333' }}>
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        placeholder="Confirm new password"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem'
                        }}
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="primary-btn"
                      style={{ width: '100%', padding: '0.8rem' }}
                    >
                      Change Password
                    </button>
                  </form>
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      {showAddOrderModal && (
        <AddOrderModal
          onClose={() => setShowAddOrderModal(false)}
          onSuccess={loadDashboardData}
        />
      )}

      {showAddShopkeeperModal && (
        <AddShopkeeperModal
          onClose={() => setShowAddShopkeeperModal(false)}
          onSuccess={loadDashboardData}
        />
      )}

      {/* Battery Configuration Modal */}
      {showConfigModal && (
        <div className="modal-overlay" onClick={handleCloseConfigModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            {/* Breadcrumb */}
            <div style={{
              padding: '0.5rem 1.5rem',
              background: '#f5f5f5',
              borderBottom: '1px solid #e0e0e0',
              fontSize: '0.9rem',
              color: '#666',
              fontWeight: 500
            }}>
              Inventory / {configType === 'items' ? 'Item' : configType === 'watts' ? 'Watt' : configType === 'cells' ? 'Cells' : configType === 'manufacturers' ? 'Manufacturer' : configType === 'categories' ? 'Category' : configType === 'bms' ? 'BMS' : configType === 'numberOfCells' ? 'Number of Cells' : configType === 'volts' ? 'Volts' : configType === 'universalQR' ? 'Universal QR' : configType === 'manufacturingType' ? 'Manufacturing Type' : 'Warehouse'}
            </div>

            <div className="modal-header">
              <h2>{editingIndex !== null ? 'Edit' : 'Add'} {configType === 'items' ? 'Item' : configType === 'watts' ? 'Watt' : configType === 'cells' ? 'Cells' : configType === 'manufacturers' ? 'Manufacturer' : configType === 'categories' ? 'Category' : configType === 'bms' ? 'BMS' : configType === 'numberOfCells' ? 'Number of Cells' : configType === 'volts' ? 'Volts' : configType === 'universalQR' ? 'Universal QR' : configType === 'manufacturingType' ? 'Manufacturing Type' : 'Warehouse'}</h2>
              <button className="close-btn" onClick={handleCloseConfigModal}>×</button>
            </div>

            <div className="modal-form">
              {configType === 'items' ? (
                <div>
                  <h3 style={{ marginBottom: '1rem', color: '#333' }}>Create Item from Configuration</h3>

                  {/* Item Name */}
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Item Name *</label>
                    <input
                      type="text"
                      placeholder="e.g., Li-Ion 12V 100Ah Battery"
                      value={itemFormData.name}
                      onChange={(e) => setItemFormData({ ...itemFormData, name: e.target.value })}
                      style={{ width: '100%', padding: '0.8rem', border: '2px solid #e0e0e0', borderRadius: '8px' }}
                    />
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Select Watt</label>
                    <select
                      value={itemFormData.watt}
                      onChange={(e) => setItemFormData({ ...itemFormData, watt: e.target.value })}
                      style={{ width: '100%', padding: '0.8rem', border: '2px solid #e0e0e0', borderRadius: '8px' }}
                    >
                      <option value="">Choose Watt</option>
                      {batteryConfig.watts.map((w, i) => <option key={i} value={w.value}>{w.value} (UID: {w.uid})</option>)}
                    </select>
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Select Cells</label>
                    <select
                      value={itemFormData.cells}
                      onChange={(e) => setItemFormData({ ...itemFormData, cells: e.target.value })}
                      style={{ width: '100%', padding: '0.8rem', border: '2px solid #e0e0e0', borderRadius: '8px' }}
                    >
                      <option value="">Choose Cells</option>
                      {batteryConfig.cells.map((c, i) => <option key={i} value={c.value}>{c.value} (UID: {c.uid})</option>)}
                    </select>
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Select Manufacturer</label>
                    <select
                      value={itemFormData.manufacturer}
                      onChange={(e) => setItemFormData({ ...itemFormData, manufacturer: e.target.value })}
                      style={{ width: '100%', padding: '0.8rem', border: '2px solid #e0e0e0', borderRadius: '8px' }}
                    >
                      <option value="">Choose Manufacturer</option>
                      {batteryConfig.manufacturers.map((m, i) => <option key={i} value={m.value}>{m.value} (UID: {m.uid})</option>)}
                    </select>
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Select Category</label>
                    <select
                      value={itemFormData.category}
                      onChange={(e) => setItemFormData({ ...itemFormData, category: e.target.value })}
                      style={{ width: '100%', padding: '0.8rem', border: '2px solid #e0e0e0', borderRadius: '8px' }}
                    >
                      <option value="">Choose Category</option>
                      {batteryConfig.categories.map((c, i) => <option key={i} value={c.value}>{c.value} (UID: {c.uid})</option>)}
                    </select>
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Select BMS</label>
                    <select
                      value={itemFormData.bms}
                      onChange={(e) => setItemFormData({ ...itemFormData, bms: e.target.value })}
                      style={{ width: '100%', padding: '0.8rem', border: '2px solid #e0e0e0', borderRadius: '8px' }}
                    >
                      <option value="">Choose BMS</option>
                      {batteryConfig.bms.map((b, i) => <option key={i} value={b.value}>{b.value} (UID: {b.uid})</option>)}
                    </select>
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Select Number of Cells</label>
                    <select
                      value={itemFormData.numberOfCells}
                      onChange={(e) => setItemFormData({ ...itemFormData, numberOfCells: e.target.value })}
                      style={{ width: '100%', padding: '0.8rem', border: '2px solid #e0e0e0', borderRadius: '8px' }}
                    >
                      <option value="">Choose Number of Cells</option>
                      {batteryConfig.numberOfCells.map((n, i) => <option key={i} value={n.value}>{n.value} (UID: {n.uid})</option>)}
                    </select>
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Select Volts</label>
                    <select
                      value={itemFormData.volts}
                      onChange={(e) => setItemFormData({ ...itemFormData, volts: e.target.value })}
                      style={{ width: '100%', padding: '0.8rem', border: '2px solid #e0e0e0', borderRadius: '8px' }}
                    >
                      <option value="">Choose Volts</option>
                      {batteryConfig.volts.map((v, i) => <option key={i} value={v.value}>{v.value} (UID: {v.uid})</option>)}
                    </select>
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Select QR Code</label>
                    <select
                      value={itemFormData.qrCode}
                      onChange={(e) => setItemFormData({ ...itemFormData, qrCode: e.target.value })}
                      style={{ width: '100%', padding: '0.8rem', border: '2px solid #e0e0e0', borderRadius: '8px' }}
                    >
                      <option value="">Choose QR Code</option>
                      {batteryConfig.universalQR.map((qr, i) => <option key={i} value={qr.value}>{qr.value} (UID: {qr.uid})</option>)}
                    </select>
                  </div>
                </div>
              ) : configType === 'warehouse' ? (
                <div>
                  {/* UID Display */}
                  <div style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    padding: '1rem 1.5rem',
                    borderRadius: '8px',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '1rem'
                  }}>
                    <div style={{
                      color: 'rgba(255,255,255,0.9)',
                      fontSize: '1rem',
                      fontWeight: 600
                    }}>
                      ID Number:
                    </div>
                    <div style={{
                      color: '#fff',
                      fontSize: '1.5rem',
                      fontWeight: 700,
                      letterSpacing: '2px',
                      fontFamily: 'monospace'
                    }}>
                      {getCurrentUID()}
                    </div>
                  </div>

                  {/* Warehouse Name */}
                  <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem'
                    }}>
                      <label style={{
                        minWidth: '150px',
                        fontWeight: 600,
                        margin: 0
                      }}>
                        Warehouse Name:
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., Main Warehouse"
                        value={warehouseName}
                        onChange={(e) => setWarehouseName(e.target.value)}
                        style={{
                          flex: 1,
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem'
                        }}
                      />
                    </div>
                  </div>

                  {/* Warehouse Address */}
                  <div className="form-group">
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem'
                    }}>
                      <label style={{
                        minWidth: '150px',
                        fontWeight: 600,
                        margin: 0
                      }}>
                        Address:
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., 123 Industrial Area, Karachi"
                        value={warehouseAddress}
                        onChange={(e) => setWarehouseAddress(e.target.value)}
                        style={{
                          flex: 1,
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem'
                        }}
                      />
                    </div>
                  </div>
                </div>
              ) : configType === 'universalQR' ? (
                <div>
                  {/* UID Display */}
                  <div style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    padding: '1rem 1.5rem',
                    borderRadius: '8px',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '1rem'
                  }}>
                    <div style={{
                      color: 'rgba(255,255,255,0.9)',
                      fontSize: '1rem',
                      fontWeight: 600
                    }}>
                      ID Number:
                    </div>
                    <div style={{
                      color: '#fff',
                      fontSize: '1.5rem',
                      fontWeight: 700,
                      letterSpacing: '2px',
                      fontFamily: 'monospace'
                    }}>
                      {getCurrentUID()}
                    </div>
                  </div>

                  <div style={{
                    background: 'white',
                    padding: '2rem',
                    borderRadius: '12px',
                    textAlign: 'center',
                    border: '2px dashed #e0e0e0'
                  }}>
                    <div style={{
                      fontSize: '3rem',
                      marginBottom: '1rem'
                    }}>
                      📱
                    </div>
                    <h3 style={{
                      margin: '0 0 0.5rem 0',
                      color: '#333'
                    }}>
                      Generate Universal QR Code
                    </h3>
                    <p style={{
                      margin: '0 0 1rem 0',
                      color: '#666',
                      fontSize: '0.9rem'
                    }}>
                      Click "{editingIndex !== null ? 'Update' : 'Generate'}" to create a unique 14-digit QR code
                    </p>
                    {editingIndex === null && !universalQRImage && (
                      <div style={{
                        background: '#fff',
                        padding: '1rem',
                        borderRadius: '8px',
                        marginTop: '1rem',
                        border: '2px solid #e91e63'
                      }}>
                        <div style={{
                          fontSize: '0.8rem',
                          color: '#666',
                          marginBottom: '0.5rem'
                        }}>
                          QR Code will be auto-generated
                        </div>
                        <div style={{
                          fontSize: '1.2rem',
                          fontWeight: 700,
                          color: '#e91e63',
                          fontFamily: 'monospace',
                          letterSpacing: '2px'
                        }}>
                          14-DIGIT CODE
                        </div>
                      </div>
                    )}
                    {universalQRImage && (
                      <div style={{
                        background: '#fff',
                        padding: '1.5rem',
                        borderRadius: '8px',
                        marginTop: '1rem',
                        border: '2px solid #4caf50'
                      }}>
                        <div style={{
                          fontSize: '0.9rem',
                          color: '#4caf50',
                          marginBottom: '1rem',
                          fontWeight: 600
                        }}>
                          ✓ QR Code Generated Successfully
                        </div>
                        <img
                          src={universalQRImage}
                          alt="Universal QR Code"
                          style={{
                            width: '210px',
                            height: '210px',
                            border: '2px solid #e0e0e0',
                            borderRadius: '8px',
                            marginBottom: '1rem'
                          }}
                        />
                        <div style={{
                          fontSize: '1rem',
                          fontWeight: 700,
                          color: '#333',
                          fontFamily: 'monospace',
                          letterSpacing: '2px',
                          marginTop: '0.5rem'
                        }}>
                          {universalQRValue}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  {/* UID Display */}
                  <div style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    padding: '1rem 1.5rem',
                    borderRadius: '8px',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '1rem'
                  }}>
                    <div style={{
                      color: 'rgba(255,255,255,0.9)',
                      fontSize: '1rem',
                      fontWeight: 600
                    }}>
                      ID Number:
                    </div>
                    <div style={{
                      color: '#fff',
                      fontSize: '1.5rem',
                      fontWeight: 700,
                      letterSpacing: '2px',
                      fontFamily: 'monospace'
                    }}>
                      {getCurrentUID()}
                    </div>
                  </div>

                  <div className="form-group">
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem'
                    }}>
                      <label style={{
                        minWidth: '150px',
                        fontWeight: 600,
                        margin: 0
                      }}>
                        {configType === 'manufacturingType' ? 'Manufacturing Type' : `Enter ${configType === 'watts' ? 'Watt Value' : configType === 'cells' ? 'Cell Type' : configType === 'manufacturers' ? 'Manufacturer Name' : configType === 'categories' ? 'Category' : configType === 'bms' ? 'BMS Type' : configType === 'numberOfCells' ? 'Number of Cells' : configType === 'volts' ? 'Voltage' : configType === 'universalQR' ? 'Universal QR' : 'Warehouse'}`}:
                      </label>
                      {configType === 'manufacturingType' ? (
                        <select
                          value={configValue}
                          onChange={(e) => setConfigValue(e.target.value)}
                          style={{
                            flex: 1,
                            padding: '0.8rem',
                            border: '2px solid #e0e0e0',
                            borderRadius: '8px',
                            fontSize: '1rem'
                          }}
                        >
                          <option value="">Select Type</option>
                          <option value="Assembled">Assembled</option>
                          <option value="Unassembled">Unassembled</option>
                        </select>
                      ) : (
                        <input
                          type="text"
                          placeholder={`e.g., ${configType === 'watts' ? '1000W' : configType === 'cells' ? 'Lithium-Ion' : configType === 'manufacturers' ? 'AGS' : configType === 'categories' ? '12V' : configType === 'bms' ? 'Smart BMS' : configType === 'numberOfCells' ? '4' : configType === 'volts' ? '12V' : configType === 'universalQR' ? 'QR-12345' : 'Warehouse 1'}`}
                          value={configValue}
                          onChange={(e) => setConfigValue(e.target.value)}
                          style={{
                            flex: 1,
                            padding: '0.8rem',
                            border: '2px solid #e0e0e0',
                            borderRadius: '8px',
                            fontSize: '1rem'
                          }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={handleCloseConfigModal}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveConfig}
                  className="btn-primary"
                >
                  {editingIndex !== null ? 'Update' : (configType === 'items' ? 'Create Item' : configType === 'universalQR' ? 'Generate QR' : 'Add')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Print QR Codes Modal */}
      {showPrintQRModal && (
        <div className="modal-overlay" onClick={handleClosePrintQRModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px' }}>
            <div style={{
              padding: '0.5rem 1.5rem',
              background: '#f5f5f5',
              borderBottom: '1px solid #e0e0e0',
              fontSize: '0.9rem',
              color: '#666',
              fontWeight: 500
            }}>
              Inventory / Print QR Codes
            </div>

            <div className="modal-header">
              <h2>🖨️ Print Battery QR Codes</h2>
              <button className="close-btn" onClick={handleClosePrintQRModal}>×</button>
            </div>

            <div className="modal-form">
              {/* Battery Type */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Battery Type:
                  </label>
                  <select
                    value={qrPrintData.batteryType}
                    onChange={(e) => setQrPrintData({ ...qrPrintData, batteryType: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  >
                    <option value="">Select Battery Type</option>
                    {batteryConfig.items.map((item, i) => (
                      <option key={i} value={item.value}>{item.value}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quantity */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Quantity:
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    placeholder="e.g., 10"
                    value={qrPrintData.quantity}
                    onChange={(e) => setQrPrintData({ ...qrPrintData, quantity: parseInt(e.target.value) || 1 })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                </div>
              </div>

              {/* Price */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Price (PKR):
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g., 85000"
                    value={qrPrintData.price}
                    onChange={(e) => setQrPrintData({ ...qrPrintData, price: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                </div>
              </div>

              {/* Generate Button */}
              <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                <button
                  onClick={generateQRCodes}
                  style={{
                    padding: '0.8rem 2rem',
                    background: '#e91e63',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Generate QR Codes
                </button>
              </div>

              {/* QR Codes Preview */}
              {qrPrintData.qrCodes.length > 0 && (
                <>
                  <div style={{
                    border: '2px solid #e0e0e0',
                    borderRadius: '8px',
                    padding: '1rem',
                    marginBottom: '1rem',
                    maxHeight: '400px',
                    overflowY: 'auto'
                  }}>
                    <h3 style={{ margin: '0 0 1rem 0', color: '#333' }}>Preview ({qrPrintData.qrCodes.length} QR Codes)</h3>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                      gap: '1rem'
                    }}>
                      {qrPrintData.qrCodes.map((qr, index) => (
                        <div key={index} style={{
                          border: '1px solid #ddd',
                          borderRadius: '8px',
                          padding: '1rem',
                          textAlign: 'center',
                          background: '#fff'
                        }}>
                          <img src={qr.dataUrl} alt={`QR ${index + 1}`} style={{ width: '100%', height: 'auto' }} />
                          <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.5rem', fontFamily: 'monospace' }}>
                            {qr.code}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Print Button */}
                  <div style={{ textAlign: 'center' }}>
                    <button
                      onClick={handlePrint}
                      style={{
                        padding: '0.8rem 2rem',
                        background: '#4caf50',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      🖨️ Print QR Codes
                    </button>
                  </div>
                </>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={handleClosePrintQRModal}
                  className="btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden Print Component */}
      <div style={{ display: 'none' }}>
        <div ref={printRef} style={{ padding: '20px' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '15px',
            pageBreakInside: 'avoid',
            maxWidth: '100%'
          }}>
            {qrPrintData.qrCodes.map((qr, index) => (
              <div key={index} style={{
                border: '2px solid #000',
                borderRadius: '8px',
                padding: '12px',
                textAlign: 'center',
                pageBreakInside: 'avoid',
                background: '#fff',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: 'bold' }}>
                  KrineX Battery
                </h3>
                <div style={{ fontSize: '12px', marginBottom: '8px', fontWeight: 600 }}>
                  {qrPrintData.batteryType}
                </div>
                <img src={qr.dataUrl} alt={`QR ${index + 1}`} style={{ width: '140px', height: '140px', margin: '8px auto' }} />
                <div style={{ fontSize: '9px', color: '#666', marginTop: '6px', fontFamily: 'monospace', wordBreak: 'break-all', width: '100%' }}>
                  {qr.code}
                </div>
                <div style={{
                  fontSize: '16px',
                  fontWeight: 'bold',
                  marginTop: '8px',
                  color: '#e91e63',
                  borderTop: '2px solid #e0e0e0',
                  paddingTop: '8px',
                  width: '100%'
                }}>
                  PKR {parseInt(qrPrintData.price).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Inventory Print Component */}
        <div ref={inventoryPrintRef} style={{ padding: '20px' }}>
          <style>
            {`
              @media print {
                @page {
                  size: A4;
                  margin: 10mm;
                }
                body {
                  print-color-adjust: exact;
                  -webkit-print-color-adjust: exact;
                }
              }
            `}
          </style>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '12px',
            pageBreakInside: 'avoid',
            maxWidth: '100%'
          }}>
            {inventoryQRCodes
              .filter((_, index) => selectedOutstandingQRCodes.includes(index))
              .map((qr, index) => (
                <div key={index} style={{
                  border: '2px solid #000',
                  borderRadius: '4px',
                  padding: '10px',
                  textAlign: 'center',
                  pageBreakInside: 'avoid',
                  background: '#fff',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}>
                  <h3 style={{ margin: '0 0 6px 0', fontSize: '12px', fontWeight: 'bold' }}>
                    KrineX Battery
                  </h3>
                  <div style={{ fontSize: '10px', marginBottom: '6px', fontWeight: 600 }}>
                    {selectedInventoryItem?.item || inventoryData.item}
                  </div>
                  <img src={qr.dataUrl} alt={`QR ${index + 1}`} style={{ width: '120px', height: '120px', margin: '6px auto', display: 'block' }} />
                  <div style={{ fontSize: '8px', color: '#666', marginTop: '4px', fontFamily: 'monospace', wordBreak: 'break-all', width: '100%' }}>
                    {qr.code}
                  </div>
                  <div style={{
                    fontSize: '9px',
                    fontWeight: 'bold',
                    marginTop: '6px',
                    color: '#333',
                    borderTop: '1px solid #e0e0e0',
                    paddingTop: '4px',
                    width: '100%'
                  }}>
                    {selectedInventoryItem?.manufacturingType || inventoryData.manufacturingType} | {selectedInventoryItem?.warehouse || inventoryData.warehouse}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Transaction Modal - Create Production */}
      {showTransactionModal && transactionType === 'addInventory' && (
        <div className="modal-overlay" onClick={handleCloseTransactionModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            {/* Breadcrumb */}
            <div style={{
              padding: '0.5rem 1.5rem',
              background: '#f5f5f5',
              borderBottom: '1px solid #e0e0e0',
              fontSize: '0.9rem',
              color: '#666',
              fontWeight: 500
            }}>
              Inventory / Transaction / Create Production
            </div>

            <div className="modal-header">
              <h2>Create Production</h2>
              <button className="close-btn" onClick={handleCloseTransactionModal}>×</button>
            </div>

            <div className="modal-form">
              {/* Ref Number */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Ref Number:
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., REF-001"
                    value={inventoryData.refNumber}
                    onChange={(e) => setInventoryData({ ...inventoryData, refNumber: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                </div>
              </div>

              {/* Manufacturing Type */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Manufacturing Type:
                  </label>
                  <select
                    value={inventoryData.manufacturingType}
                    onChange={(e) => setInventoryData({ ...inventoryData, manufacturingType: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  >
                    <option value="">Select Type</option>
                    <option value="Assembled">Assembled</option>
                    <option value="Unassembled">Unassembled</option>
                  </select>
                </div>
              </div>

              {/* Item */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Item:
                  </label>
                  <select
                    value={inventoryData.item}
                    onChange={(e) => setInventoryData({ ...inventoryData, item: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  >
                    <option value="">Select Item</option>
                    {batteryConfig.items.map((item, i) => (
                      <option key={i} value={item.value}>{item.value}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Warehouse */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Warehouse:
                  </label>
                  <select
                    value={inventoryData.warehouse}
                    onChange={(e) => setInventoryData({ ...inventoryData, warehouse: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  >
                    <option value="">Select Warehouse</option>
                    {batteryConfig.warehouse.map((wh, i) => (
                      <option key={i} value={wh.name}>{wh.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quantity */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Quantity:
                  </label>
                  <input
                    type="number"
                    placeholder="e.g., 100"
                    value={inventoryData.quantity}
                    onChange={(e) => setInventoryData({ ...inventoryData, quantity: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                </div>
              </div>

              {/* Date */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Date:
                  </label>
                  <input
                    type="date"
                    value={inventoryData.date}
                    onChange={(e) => setInventoryData({ ...inventoryData, date: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={handleCloseTransactionModal}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveInventory}
                  className="btn-primary"
                >
                  Create Production
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Outstanding Production Modal */}
      {showTransactionModal && transactionType === 'outstandingProduction' && (
        <div className="modal-overlay" onClick={handleCloseTransactionModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '95%', maxHeight: '90vh' }}>
            <div style={{
              padding: '0.5rem 1.5rem',
              background: '#f5f5f5',
              borderBottom: '1px solid #e0e0e0',
              fontSize: '0.9rem',
              color: '#666',
              fontWeight: 500
            }}>
              Inventory / Outstanding Production
            </div>

            <div className="modal-header">
              <h2>Outstanding Production</h2>
              <button className="close-btn" onClick={handleCloseTransactionModal}>×</button>
            </div>

            <div className="modal-form" style={{ padding: '1.5rem', overflowX: 'auto' }}>
              {inventoryList.length > 0 ? (
                <div className="table-container">
                  <table className="data-table" style={{ minWidth: '1400px' }}>
                    <thead>
                      <tr>
                        <th>Enable/Disable</th>
                        <th>Date</th>
                        <th>Ref</th>
                        <th>Manufacture QR</th>
                        <th>Item Name</th>
                        <th>Cells</th>
                        <th>Watts</th>
                        <th>Manufacturer Type</th>
                        <th>Manufacturer</th>
                        <th>Category</th>
                        <th>BMS</th>
                        <th>No. of Cells</th>
                        <th>Volts</th>
                        <th>Warehouse Name</th>
                        <th>Manufactured QR</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inventoryList.map((inventory, index) => {
                        // IMPROVED: Better detail lookup to ensure Cells, Watts, etc. show up
                        const matchedConfig = batteryConfig.items.find(item =>
                          item.value === inventory.item || item.uid === inventory.item
                        );
                        const itemDetailsFromConfig = matchedConfig?.details || {};

                        // Use details from inventory object if available (preferred) 
                        // or fallback to config lookup
                        const details = {
                          cells: inventory.cells && inventory.cells !== 'N/A' ? inventory.cells : (itemDetailsFromConfig.cells || '-'),
                          watt: inventory.watt && inventory.watt !== 'N/A' ? inventory.watt : (itemDetailsFromConfig.watt || '-'),
                          manufacturer: inventory.manufacturer && inventory.manufacturer !== 'N/A' ? inventory.manufacturer : (itemDetailsFromConfig.manufacturer || '-'),
                          category: inventory.category && inventory.category !== 'N/A' ? inventory.category : (itemDetailsFromConfig.category || '-'),
                          bms: inventory.bms && inventory.bms !== 'N/A' ? inventory.bms : (itemDetailsFromConfig.bms || '-'),
                          numberOfCells: inventory.numberOfCells && inventory.numberOfCells !== 'N/A' ? inventory.numberOfCells : (itemDetailsFromConfig.numberOfCells || '-'),
                          volts: inventory.volts && inventory.volts !== 'N/A' ? inventory.volts : (itemDetailsFromConfig.volts || '-')
                        };

                        const hasQRCodes = inventory.qrGenerated || (inventory.qrCodes && inventory.qrCodes.length > 0);
                        const isDisabled = inventory.disabled || false;
                        return (
                          <>
                            <tr key={index} style={{
                              background: hasQRCodes ? '#e8f5e9' : 'transparent',
                              opacity: isDisabled ? 0.5 : 1
                            }}>
                              <td style={{ textAlign: 'center' }}>
                                <input
                                  type="checkbox"
                                  checked={!isDisabled}
                                  onChange={() => handleToggleInventoryStatus(index)}
                                  style={{
                                    width: '20px',
                                    height: '20px',
                                    cursor: 'pointer'
                                  }}
                                />
                              </td>
                              <td style={{ whiteSpace: 'nowrap' }}>{inventory.date}</td>
                              <td><strong>{inventory.refNumber}</strong></td>
                              <td>
                                <span style={{
                                  background: hasQRCodes ? '#4caf50' : '#e91e63',
                                  color: 'white',
                                  padding: '0.3rem 0.6rem',
                                  borderRadius: '4px',
                                  fontSize: '0.85rem',
                                  fontWeight: 600
                                }}>
                                  {inventory.printedQRCodes?.length || 0}
                                </span>
                              </td>
                              <td><strong style={{ color: '#ff6b35' }}>{inventory.item}</strong></td>
                              <td>{details.cells}</td>
                              <td>{details.watt}</td>
                              <td>{inventory.manufacturingType}</td>
                              <td>{details.manufacturer}</td>
                              <td>{details.category}</td>
                              <td>{details.bms}</td>
                              <td>{details.numberOfCells}</td>
                              <td>{details.volts}</td>
                              <td>{inventory.warehouse}</td>
                              <td>
                                <button
                                  onClick={() => handleOutstandingQRClick(inventory, index)}
                                  disabled={isDisabled}
                                  style={{
                                    background: isDisabled ? '#ccc' : (hasQRCodes ? '#4caf50' : '#2196f3'),
                                    color: 'white',
                                    border: 'none',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '6px',
                                    cursor: isDisabled ? 'not-allowed' : 'pointer',
                                    fontSize: '0.85rem',
                                    fontWeight: 600,
                                    whiteSpace: 'nowrap'
                                  }}
                                >
                                  {hasQRCodes ? '✓ View' : 'View'}
                                </button>
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '0.5rem', whiteSpace: 'nowrap' }}>
                                  <button
                                    onClick={() => handleEditInventory(inventory, index)}
                                    disabled={isDisabled}
                                    style={{
                                      background: isDisabled ? '#ccc' : '#ff9800',
                                      color: 'white',
                                      border: 'none',
                                      padding: '0.5rem 0.8rem',
                                      borderRadius: '6px',
                                      cursor: isDisabled ? 'not-allowed' : 'pointer',
                                      fontSize: '0.85rem',
                                      fontWeight: 600
                                    }}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteInventory(index)}
                                    disabled={isDisabled}
                                    style={{
                                      background: isDisabled ? '#ccc' : '#f44336',
                                      color: 'white',
                                      border: 'none',
                                      padding: '0.5rem 0.8rem',
                                      borderRadius: '6px',
                                      cursor: isDisabled ? 'not-allowed' : 'pointer',
                                      fontSize: '0.85rem',
                                      fontWeight: 600
                                    }}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          </>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{
                  textAlign: 'center',
                  padding: '3rem',
                  color: '#999'
                }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
                  <h3>No Outstanding Production</h3>
                  <p>Add Production items to see them here</p>
                </div>
              )}

              <div className="modal-actions" style={{ marginTop: '1.5rem' }}>
                <button
                  type="button"
                  onClick={handleCloseTransactionModal}
                  className="btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Outstanding Production QR Generator Modal */}
      {showOutstandingQRModal && selectedInventoryItem && (
        <div className="modal-overlay" onClick={handleCloseOutstandingQRModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px' }}>
            <div style={{
              padding: '0.5rem 1.5rem',
              background: '#f5f5f5',
              borderBottom: '1px solid #e0e0e0',
              fontSize: '0.9rem',
              color: '#666',
              fontWeight: 500
            }}>
              Outstanding Production / Generate QR Codes
            </div>

            <div className="modal-header">
              <h2>🖨️ Generate QR Codes for Production</h2>
              <button className="close-btn" onClick={handleCloseOutstandingQRModal}>×</button>
            </div>

            <div className="modal-form">
              {/* Display Item Information */}
              <div style={{
                background: 'white',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '1.5rem',
                border: '2px solid #e0e0e0'
              }}>
                <h3 style={{ margin: '0 0 1rem 0', color: '#333' }}>Item Details</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <strong>Ref Number:</strong> {selectedInventoryItem.refNumber}
                  </div>
                  <div>
                    <strong>Item Name:</strong> {selectedInventoryItem.item}
                  </div>
                  <div>
                    <strong>Quantity:</strong> {selectedInventoryItem.quantity}
                  </div>
                  <div>
                    <strong>Warehouse:</strong> {selectedInventoryItem.warehouse}
                  </div>
                  <div>
                    <strong>Manufacturing Type:</strong> {selectedInventoryItem.manufacturingType}
                  </div>
                  <div>
                    <strong>Date:</strong> {selectedInventoryItem.date}
                  </div>
                </div>
              </div>

              {/* Generate Button */}
              <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                {inventoryQRCodes.length === 0 && (
                  <button
                    onClick={generateOutstandingQRCodes}
                    style={{
                      padding: '0.8rem 2rem',
                      background: '#4caf50',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Generate {selectedInventoryItem.quantity} QR Codes
                  </button>
                )}
                {inventoryQRCodes.length > 0 && (
                  <div style={{
                    padding: '0.8rem 2rem',
                    background: '#e8f5e9',
                    border: '2px solid #4caf50',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontWeight: 600,
                    color: '#2e7d32'
                  }}>
                    ✓ {inventoryQRCodes.length} QR Code(s) Loaded
                  </div>
                )}
              </div>

              {/* QR Codes Preview */}
              {inventoryQRCodes.length > 0 && (
                <>
                  {/* Selection Controls */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1rem',
                    padding: '1rem',
                    background: 'white',
                    borderRadius: '8px',
                    border: '2px solid #e0e0e0'
                  }}>
                    <div style={{ fontWeight: 600, color: '#333' }}>
                      Selected: {selectedOutstandingQRCodes.length} / {inventoryQRCodes.length}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={handleSelectAllOutstandingQR}
                        style={{
                          padding: '0.5rem 1rem',
                          background: '#4caf50',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '0.9rem',
                          fontWeight: 600
                        }}
                      >
                        Select All
                      </button>
                      <button
                        onClick={handleDeselectAllOutstandingQR}
                        style={{
                          padding: '0.5rem 1rem',
                          background: '#ff9800',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '0.9rem',
                          fontWeight: 600
                        }}
                      >
                        Deselect All
                      </button>
                    </div>
                  </div>

                  <div style={{
                    border: '2px solid #e0e0e0',
                    borderRadius: '8px',
                    padding: '1rem',
                    marginBottom: '1rem',
                    maxHeight: '400px',
                    overflowY: 'auto'
                  }}>
                    <h3 style={{ margin: '0 0 1rem 0', color: '#333' }}>Generated QR Codes ({inventoryQRCodes.length})</h3>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: '1.5rem',
                      justifyItems: 'center'
                    }}>
                      {inventoryQRCodes.map((qr, index) => {
                        const printedQRCodes = selectedInventoryItem.printedQRCodes || [];
                        const isPrinted = printedQRCodes.includes(qr.code);
                        const isSelected = selectedOutstandingQRCodes.includes(index);

                        return (
                          <div key={index} style={{
                            border: isSelected ? '3px solid #4caf50' : isPrinted ? '2px solid #999' : '2px solid #ddd',
                            borderRadius: '8px',
                            padding: '0.5rem',
                            textAlign: 'center',
                            background: isSelected ? '#e8f5e9' : isPrinted ? '#f5f5f5' : '#fff',
                            cursor: isPrinted ? 'not-allowed' : 'pointer',
                            position: 'relative',
                            width: '100%',
                            maxWidth: '130px',
                            opacity: isPrinted ? 0.5 : 1
                          }}>
                            {/* Checkbox */}
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleSelectOutstandingQR(index)}
                              disabled={isPrinted}
                              style={{
                                position: 'absolute',
                                top: '0.5rem',
                                left: '0.5rem',
                                width: '20px',
                                height: '20px',
                                cursor: isPrinted ? 'not-allowed' : 'pointer',
                                zIndex: 10
                              }}
                            />
                            {isPrinted && (
                              <div style={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                background: 'rgba(76, 175, 80, 0.9)',
                                color: 'white',
                                padding: '0.3rem 0.6rem',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                zIndex: 5
                              }}>
                                ✓ PRINTED
                              </div>
                            )}
                            <div onClick={() => handleSelectOutstandingQR(index)} style={{ paddingTop: '0.5rem' }}>
                              <img
                                src={qr.dataUrl}
                                alt={`QR ${index + 1}`}
                                style={{
                                  width: '100px',
                                  height: '100px',
                                  display: 'block',
                                  margin: '0 auto',
                                  opacity: isPrinted ? 0.4 : 1
                                }}
                              />
                              <div style={{
                                fontSize: '0.7rem',
                                color: isPrinted ? '#999' : '#333',
                                marginTop: '0.4rem',
                                fontWeight: 500,
                                fontFamily: 'monospace',
                                wordBreak: 'break-all',
                                lineHeight: '1.2'
                              }}>
                                {qr.code}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button
                      onClick={handleGeneratePDF}
                      disabled={selectedOutstandingQRCodes.length === 0}
                      style={{
                        padding: '0.8rem 2rem',
                        background: selectedOutstandingQRCodes.length === 0 ? '#ccc' : '#2196f3',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        fontWeight: 600,
                        cursor: selectedOutstandingQRCodes.length === 0 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      📄 Generate PDF ({selectedOutstandingQRCodes.length})
                    </button>
                  </div>
                </>
              )}

              <div className="modal-actions" style={{ marginTop: '1.5rem' }}>
                <button
                  type="button"
                  onClick={handleCloseOutstandingQRModal}
                  className="btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Inventory Modal */}
      {showEditInventoryModal && editingInventory && (
        <div className="modal-overlay" onClick={handleCloseEditInventoryModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{
              padding: '0.5rem 1.5rem',
              background: '#f5f5f5',
              borderBottom: '1px solid #e0e0e0',
              fontSize: '0.9rem',
              color: '#666',
              fontWeight: 500
            }}>
              Inventory / Edit Inventory
            </div>

            <div className="modal-header">
              <h2>Edit Inventory</h2>
              <button className="close-btn" onClick={handleCloseEditInventoryModal}>×</button>
            </div>

            <div className="modal-form">
              {/* UID Display */}
              <div style={{
                background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
                padding: '1rem 1.5rem',
                borderRadius: '8px',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1rem'
              }}>
                <div style={{
                  color: 'rgba(255,255,255,0.9)',
                  fontSize: '1rem',
                  fontWeight: 600
                }}>
                  UID:
                </div>
                <div style={{
                  color: '#fff',
                  fontSize: '1.5rem',
                  fontWeight: 700,
                  letterSpacing: '2px',
                  fontFamily: 'monospace'
                }}>
                  {editingInventory.uid}
                </div>
              </div>



              {/* Manufacturing Type */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Manufacturing Type:
                  </label>
                  <select
                    value={editingInventory.manufacturingType}
                    onChange={(e) => setEditingInventory({ ...editingInventory, manufacturingType: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  >
                    <option value="">Select Type</option>
                    <option value="Assembled">Assembled</option>
                    <option value="Unassembled">Unassembled</option>
                  </select>
                </div>
              </div>

              {/* Item */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Item:
                  </label>
                  <select
                    value={editingInventory.item}
                    onChange={(e) => setEditingInventory({ ...editingInventory, item: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  >
                    <option value="">Select Item</option>
                    {batteryConfig.items.map((item, i) => (
                      <option key={i} value={item.value}>{item.value}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Warehouse */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Warehouse:
                  </label>
                  <select
                    value={editingInventory.warehouse}
                    onChange={(e) => setEditingInventory({ ...editingInventory, warehouse: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  >
                    <option value="">Select Warehouse</option>
                    {batteryConfig.warehouse.map((wh, i) => (
                      <option key={i} value={wh.name}>{wh.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quantity */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Quantity:
                  </label>
                  <input
                    type="number"
                    value={editingInventory.quantity}
                    onChange={(e) => setEditingInventory({ ...editingInventory, quantity: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                </div>
              </div>

              {/* Date */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Date:
                  </label>
                  <input
                    type="date"
                    value={editingInventory.date}
                    onChange={(e) => setEditingInventory({ ...editingInventory, date: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={handleCloseEditInventoryModal}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEditInventory}
                  className="btn-primary"
                >
                  Update Inventory
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Modal (Franchise, Shopkeeper, Installer, End Consumer) */}
      {showUserModal && (
        <div className="modal-overlay" onClick={handleCloseUserModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2>
                {userModalType === 'franchise' && 'Add Franchise'}
                {userModalType === 'shopkeeper' && 'Add Shopkeeper'}
                {userModalType === 'installer' && 'Add Installer'}
                {userModalType === 'endConsumer' && 'Add End Consumer'}
              </h2>
              <button className="modal-close" onClick={handleCloseUserModal}>X</button>
            </div>
            <div className="modal-body" style={{ padding: '2rem' }}>
              <div style={{ marginBottom: '2rem' }}>
                {/* UID Display */}
                <div style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  padding: '1.2rem 1.5rem',
                  borderRadius: '8px',
                  marginBottom: '2rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '1rem'
                }}>
                  <div style={{
                    color: 'rgba(255,255,255,0.9)',
                    fontSize: '1.1rem',
                    fontWeight: 600
                  }}>
                    UID:
                  </div>
                  <div style={{
                    color: '#fff',
                    fontSize: '1.6rem',
                    fontWeight: 700,
                    letterSpacing: '2px',
                    fontFamily: 'monospace'
                  }}>
                    {userFormData.uid}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div className="form-group">
                    <label style={{
                      display: 'block',
                      marginBottom: '0.5rem',
                      fontWeight: 600,
                      color: '#333',
                      fontSize: '0.95rem'
                    }}>Name *</label>
                    <input
                      type="text"
                      value={userFormData.name}
                      onChange={(e) => setUserFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter full name"
                      style={{
                        width: '100%',
                        padding: '0.8rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        transition: 'border-color 0.3s'
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label style={{
                      display: 'block',
                      marginBottom: '0.5rem',
                      fontWeight: 600,
                      color: '#333',
                      fontSize: '0.95rem'
                    }}>CNIC *</label>
                    <input
                      type="text"
                      value={userFormData.cnic}
                      onChange={(e) => setUserFormData(prev => ({ ...prev, cnic: e.target.value }))}
                      placeholder="Enter CNIC number"
                      style={{
                        width: '100%',
                        padding: '0.8rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        transition: 'border-color 0.3s'
                      }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                    <div className="form-group">
                      <label style={{
                        display: 'block',
                        marginBottom: '0.5rem',
                        fontWeight: 600,
                        color: '#333',
                        fontSize: '0.95rem'
                      }}>City *</label>
                      <input
                        type="text"
                        value={userFormData.city}
                        onChange={(e) => setUserFormData(prev => ({ ...prev, city: e.target.value }))}
                        placeholder="Enter city"
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          transition: 'border-color 0.3s'
                        }}
                      />
                    </div>

                    <div className="form-group">
                      <label style={{
                        display: 'block',
                        marginBottom: '0.5rem',
                        fontWeight: 600,
                        color: '#333',
                        fontSize: '0.95rem'
                      }}>Country *</label>
                      <input
                        type="text"
                        value={userFormData.country}
                        onChange={(e) => setUserFormData(prev => ({ ...prev, country: e.target.value }))}
                        placeholder="Enter country"
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          transition: 'border-color 0.3s'
                        }}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label style={{
                      display: 'block',
                      marginBottom: '0.5rem',
                      fontWeight: 600,
                      color: '#333',
                      fontSize: '0.95rem'
                    }}>Address *</label>
                    <input
                      type="text"
                      value={userFormData.address}
                      onChange={(e) => setUserFormData(prev => ({ ...prev, address: e.target.value }))}
                      placeholder="Enter complete address"
                      style={{
                        width: '100%',
                        padding: '0.8rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        transition: 'border-color 0.3s'
                      }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                    <div className="form-group">
                      <label style={{
                        display: 'block',
                        marginBottom: '0.5rem',
                        fontWeight: 600,
                        color: '#333',
                        fontSize: '0.95rem'
                      }}>Mobile *</label>
                      <input
                        type="text"
                        value={userFormData.mobile}
                        onChange={(e) => setUserFormData(prev => ({ ...prev, mobile: e.target.value }))}
                        placeholder="Enter mobile number"
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          transition: 'border-color 0.3s'
                        }}
                      />
                    </div>

                    <div className="form-group">
                      <label style={{
                        display: 'block',
                        marginBottom: '0.5rem',
                        fontWeight: 600,
                        color: '#333',
                        fontSize: '0.95rem'
                      }}>Email *</label>
                      <input
                        type="email"
                        value={userFormData.email}
                        onChange={(e) => setUserFormData(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="Enter email address"
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          transition: 'border-color 0.3s'
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer" style={{ padding: '1.5rem 2rem' }}>
              <button
                type="button"
                onClick={handleCloseUserModal}
                className="btn-secondary"
                style={{ padding: '0.8rem 1.5rem', fontSize: '1rem' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveUser}
                className="btn-primary"
                style={{ padding: '0.8rem 1.5rem', fontSize: '1rem' }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dispatch Modal */}
      {showDispatchModal && (
        <div className="modal-overlay" onClick={handleCloseDispatchModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{
            maxWidth: '800px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}>
            <div className="modal-header" style={{ flexShrink: 0 }}>
              <h2>Dispatch</h2>
              <button className="modal-close" onClick={handleCloseDispatchModal}>X</button>
            </div>

            {/* Scrollable Body */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              overflowX: 'hidden'
            }}>
              <div className="modal-body" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {/* Franchise */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr', gap: '1rem', alignItems: 'center' }}>
                    <label style={{ fontWeight: 600, color: '#4caf50', fontSize: '1rem', minWidth: '120px' }}>
                      Franchise:
                    </label>
                    <select
                      value={dispatchFormData.franchiseName}
                      onChange={(e) => handleUserNameChangeDispatch('franchise', e.target.value)}
                      style={{
                        padding: '0.5rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="">Select Name</option>
                      {franchiseList.length === 0 ? (
                        <option disabled>No franchises registered yet</option>
                      ) : (
                        franchiseList.map((user, idx) => (
                          <option key={idx} value={user.name}>{user.name}</option>
                        ))
                      )}
                    </select>
                    <input
                      type="text"
                      value={dispatchFormData.franchiseCity}
                      readOnly
                      placeholder="City"
                      style={{
                        padding: '0.58rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        background: '#f5f5f5',
                        cursor: 'not-allowed'
                      }}
                    />
                  </div>

                  {/* Shopkeeper */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr', gap: '1rem', alignItems: 'center' }}>
                    <label style={{ fontWeight: 600, color: '#ff6b35', fontSize: '1rem', minWidth: '120px' }}>
                      Shopkeeper:
                    </label>
                    <select
                      value={dispatchFormData.shopkeeperName}
                      onChange={(e) => handleUserNameChangeDispatch('shopkeeper', e.target.value)}
                      style={{
                        padding: '0.5rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="">Select Name</option>
                      {shopkeeperList.length === 0 ? (
                        <option disabled>No shopkeepers registered yet</option>
                      ) : (
                        shopkeeperList.map((user, idx) => (
                          <option key={idx} value={user.name}>{user.name}</option>
                        ))
                      )}
                    </select>
                    <input
                      type="text"
                      value={dispatchFormData.shopkeeperCity}
                      readOnly
                      placeholder="City"
                      style={{
                        padding: '0.58rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        background: '#f5f5f5',
                        cursor: 'not-allowed'
                      }}
                    />
                  </div>

                  {/* Installer */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr', gap: '1rem', alignItems: 'center' }}>
                    <label style={{ fontWeight: 600, color: '#1e88e5', fontSize: '1rem', minWidth: '120px' }}>
                      Installer:
                    </label>
                    <select
                      value={dispatchFormData.installerName}
                      onChange={(e) => handleUserNameChangeDispatch('installer', e.target.value)}
                      style={{
                        padding: '0.5rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="">Select Name</option>
                      {installerList.length === 0 ? (
                        <option disabled>No installers registered yet</option>
                      ) : (
                        installerList.map((user, idx) => (
                          <option key={idx} value={user.name}>{user.name}</option>
                        ))
                      )}
                    </select>
                    <input
                      type="text"
                      value={dispatchFormData.installerCity}
                      readOnly
                      placeholder="City"
                      style={{
                        padding: '0.58rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        background: '#f5f5f5',
                        cursor: 'not-allowed'
                      }}
                    />
                  </div>

                  {/* End Consumer */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr', gap: '1rem', alignItems: 'center' }}>
                    <label style={{ fontWeight: 600, color: '#f7931e', fontSize: '1rem', minWidth: '120px' }}>
                      End Consumer:
                    </label>
                    <select
                      value={dispatchFormData.endConsumerName}
                      onChange={(e) => handleUserNameChangeDispatch('endConsumer', e.target.value)}
                      style={{
                        padding: '0.5rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="">Select Name</option>
                      {endConsumerList.length === 0 ? (
                        <option disabled>No end consumers registered yet</option>
                      ) : (
                        endConsumerList.map((user, idx) => (
                          <option key={idx} value={user.name}>{user.name}</option>
                        ))
                      )}
                    </select>
                    <input
                      type="text"
                      value={dispatchFormData.endConsumerCity}
                      readOnly
                      placeholder="City"
                      style={{
                        padding: '0.58rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        background: '#f5f5f5',
                        cursor: 'not-allowed'
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Outstanding Batch Form - Shows after Load Data is clicked */}
              {showBatchForm && (
                <div style={{
                  padding: '1rem',
                  background: 'white',
                  borderTop: '2px solid #e0e0e0'
                }}>
                  <h3 style={{
                    margin: '0 0 1.5rem 0',
                    fontSize: '1.2rem',
                    color: '#333',
                    fontWeight: 600
                  }}>Outstanding Batch Form</h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                    <div className="form-group">
                      <label style={{

                        marginBottom: '0.5rem',
                        fontWeight: 600,
                        color: '#333',
                        fontSize: '0.95rem'
                      }}>Reference</label>
                      <select
                        value={outstandingBatchData.reference}
                        onChange={(e) => handleOutstandingReferenceChange(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="">Select Reference</option>
                        {inventoryList.map((inv, idx) => (
                          <option key={idx} value={inv.refNumber}>
                            {inv.refNumber} - {inv.item} ({inv.date})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label style={{
                          display: 'block',
                          marginBottom: '0.5rem',
                          fontWeight: 600,
                          color: '#333',
                          fontSize: '0.95rem'
                        }}>Date</label>
                        <input
                          type="date"
                          value={outstandingBatchData.date}
                          readOnly
                          style={{
                            width: '100%',
                            padding: '0.8rem',
                            border: '2px solid #e0e0e0',
                            borderRadius: '8px',
                            fontSize: '1rem',
                            background: '#f5f5f5',
                            cursor: 'not-allowed'
                          }}
                        />
                      </div>

                      <div className="form-group">
                        <label style={{
                          display: 'block',
                          marginBottom: '0.5rem',
                          fontWeight: 600,
                          color: '#333',
                          fontSize: '0.95rem'
                        }}>Dispatch Date *</label>
                        <input
                          type="date"
                          value={outstandingBatchData.dispatchDate}
                          onChange={(e) => setOutstandingBatchData(prev => ({ ...prev, dispatchDate: e.target.value }))}
                          style={{
                            width: '100%',
                            padding: '0.8rem',
                            border: '2px solid #e0e0e0',
                            borderRadius: '8px',
                            fontSize: '1rem',
                            cursor: 'pointer'
                          }}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label style={{
                        display: 'block',
                        marginBottom: '0.5rem',
                        fontWeight: 600,
                        color: '#333',
                        fontSize: '0.95rem'
                      }}>Item Name</label>
                      <input
                        type="text"
                        value={outstandingBatchData.itemName}
                        readOnly
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          background: '#f5f5f5',
                          cursor: 'not-allowed'
                        }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label style={{
                          display: 'block',
                          marginBottom: '0.5rem',
                          fontWeight: 600,
                          color: '#333',
                          fontSize: '0.95rem'
                        }}>Total Manufactured QR</label>
                        <input
                          type="number"
                          value={outstandingBatchData.totalManufacturedQR}
                          readOnly
                          style={{
                            width: '100%',
                            padding: '0.8rem',
                            border: '2px solid #e0e0e0',
                            borderRadius: '8px',
                            fontSize: '1rem',
                            background: '#f5f5f5',
                            cursor: 'not-allowed'
                          }}
                        />
                      </div>

                      <div className="form-group">
                        <label style={{
                          display: 'block',
                          marginBottom: '0.5rem',
                          fontWeight: 600,
                          color: '#333',
                          fontSize: '0.95rem'
                        }}>Total Printed QR</label>
                        <input
                          type="number"
                          value={outstandingBatchData.totalPrintedQR}
                          readOnly
                          style={{
                            width: '100%',
                            padding: '0.8rem',
                            border: '2px solid #e0e0e0',
                            borderRadius: '8px',
                            fontSize: '1rem',
                            background: '#f5f5f5',
                            cursor: 'not-allowed'
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                      <button
                        onClick={() => {
                          setShowBatchForm(false);
                          setShowQRTable(false);
                        }}
                        style={{
                          padding: '0.8rem 1.5rem',
                          background: '#6c757d',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleLoadQRData}
                        style={{
                          padding: '0.8rem 1.5rem',
                          background: '#4caf50',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        Load Data
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* QR Table - Shows after Load Data is clicked */}
              {showQRTable && qrTableData.length > 0 && (
                <div style={{
                  padding: '1rem',
                  background: '#ffffff',
                  borderTop: '2px solid #e0e0e0',
                  maxHeight: '400px',
                  overflowY: 'auto'
                }}>
                  <h3 style={{
                    margin: '0 0 0.5rem 0',
                    fontSize: '1.2rem',
                    color: '#333',
                    fontWeight: 600
                  }}>QR Codes for {outstandingBatchData.reference}</h3>

                  <div className="table-container">
                    <table className="data-table" style={{ width: '100%' }}>
                      <thead>
                        <tr>
                          <th style={{ textAlign: 'left', padding: '0.8rem' }}>QR Number</th>
                          <th style={{ textAlign: 'center', padding: '0.8rem', width: '150px' }}>Item Sold</th>
                        </tr>
                      </thead>
                      <tbody>
                        {qrTableData.map((item, index) => (
                          <tr key={index} style={{
                            opacity: item.dispatched ? 0.5 : 1,
                            background: item.dispatched ? '#f5f5f5' : 'transparent'
                          }}>
                            <td style={{ padding: '0.8rem', fontFamily: 'monospace', fontSize: '0.95rem' }}>
                              {item.qrCode}
                              {item.dispatched && (
                                <span style={{
                                  marginLeft: '0.5rem',
                                  padding: '0.2rem 0.5rem',
                                  background: '#ff6b35',
                                  color: 'white',
                                  borderRadius: '4px',
                                  fontSize: '0.7rem',
                                  fontWeight: 600
                                }}>
                                  ✓ DISPATCHED
                                </span>
                              )}
                            </td>
                            <td style={{ padding: '0.8rem', textAlign: 'center' }}>
                              <input
                                type="checkbox"
                                checked={item.sold}
                                onChange={() => handleToggleQRSold(item.qrCode)}
                                disabled={item.dispatched}
                                style={{
                                  width: '20px',
                                  height: '20px',
                                  cursor: item.dispatched ? 'not-allowed' : 'pointer'
                                }}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Add to Cart and Save Batch Buttons - Appears after QR table */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginTop: '1.5rem' }}>
                    <button
                      onClick={handleAddToCart}
                      style={{
                        padding: '0.8rem 2rem',
                        background: '#4caf50',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                      }}
                    >
                      Add to Cart
                    </button>
                    <button
                      onClick={handleSaveBatch}
                      style={{
                        padding: '0.8rem 2rem',
                        background: '#ff6b35',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                      }}
                    >
                      Save Batch
                    </button>
                  </div>
                </div>
              )}
            </div>
            {/* End of scrollable body */}

            {/* Fixed Footer */}
            <div className="modal-footer" style={{
              padding: '1.5rem 2rem',
              display: 'flex',
              justifyContent: 'space-between',
              borderTop: '1px solid #e0e0e0',
              flexShrink: 0,
              background: '#fff'
            }}>
              <button
                type="button"
                onClick={handleCloseDispatchModal}
                className="btn-secondary"
                style={{ padding: '0.8rem 1.5rem', fontSize: '1rem' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLoadBatch}
                className="btn-primary"
                style={{ padding: '0.8rem 1.5rem', fontSize: '1rem' }}
              >
                Load Batch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Outstanding Batch Modal */}
      {showOutstandingBatchModal && (
        <div className="modal-overlay" onClick={handleCloseOutstandingBatchModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2>Outstanding Batch Form</h2>
              <button className="modal-close" onClick={handleCloseOutstandingBatchModal}>X</button>
            </div>
            <div className="modal-body" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                <div className="form-group">
                  <label style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    fontWeight: 600,
                    color: '#333',
                    fontSize: '0.95rem'
                  }}>Reference *</label>
                  <select
                    value={outstandingBatchData.reference}
                    onChange={(e) => handleOutstandingReferenceChange(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="">Select Reference</option>
                    {inventoryList.map((inv, idx) => (
                      <option key={idx} value={inv.refNumber}>
                        {inv.refNumber} - {inv.item} ({inv.date})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label style={{
                      display: 'block',
                      marginBottom: '0.5rem',
                      fontWeight: 600,
                      color: '#333',
                      fontSize: '0.95rem'
                    }}>Date</label>
                    <input
                      type="text"
                      value={outstandingBatchData.date}
                      readOnly
                      style={{
                        width: '100%',
                        padding: '0.8rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        background: '#f5f5f5',
                        cursor: 'not-allowed'
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label style={{
                      display: 'block',
                      marginBottom: '0.5rem',
                      fontWeight: 600,
                      color: '#333',
                      fontSize: '0.95rem'
                    }}>Item Name</label>
                    <input
                      type="text"
                      value={outstandingBatchData.itemName}
                      readOnly
                      style={{
                        width: '100%',
                        padding: '0.8rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        background: '#f5f5f5',
                        cursor: 'not-allowed'
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label style={{
                      display: 'block',
                      marginBottom: '0.5rem',
                      fontWeight: 600,
                      color: '#333',
                      fontSize: '0.95rem'
                    }}>Manufactured QR</label>
                    <input
                      type="text"
                      value={outstandingBatchData.qrPrinted}
                      readOnly
                      style={{
                        width: '100%',
                        padding: '0.8rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        background: '#f5f5f5',
                        cursor: 'not-allowed'
                      }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontWeight: 600,
                    color: '#333',
                    fontSize: '0.95rem',
                    cursor: 'pointer'
                  }}>

                  </label>
                </div>
              </div>
            </div>
            <div className="modal-footer" style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between' }}>
              <button
                type="button"
                onClick={handleCloseOutstandingBatchModal}
                className="btn-secondary"
                style={{ padding: '0.8rem 1.5rem', fontSize: '1rem' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveOutstandingBatch}
                className="btn-primary"
                style={{ padding: '0.8rem 1.5rem', fontSize: '1rem' }}
              >
                Save to Batch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dispatch Dashboard Modal */}
      {showDispatchDashboard && (
        <div className="modal-overlay" onClick={() => setShowDispatchDashboard(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ width: '95vw', maxWidth: '1600px', height: '95vh', maxHeight: '95vh', display: 'flex', flexDirection: 'column' }}>
            <div className="modal-header">
              <h2>Dispatch Dashboard</h2>
              <button className="modal-close" onClick={() => setShowDispatchDashboard(false)}>X</button>
            </div>
            <div className="modal-body" style={{ padding: '2rem', overflowY: 'auto', flex: 1 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', alignItems: 'center' }}>
                {/* Search QR */}
                <input
                  type="text"
                  placeholder="Search QR Code..."
                  value={dispatchSearchFilters.qrCode}
                  onChange={(e) => setDispatchSearchFilters(prev => ({ ...prev, qrCode: e.target.value }))}
                  style={{ padding: '0.6rem', border: '1px solid #ccc', borderRadius: '4px', minWidth: '200px' }}
                />

                {/* Franchise Dropdown */}
                <select
                  value={dispatchSearchFilters.franchise}
                  onChange={(e) => setDispatchSearchFilters(prev => ({ ...prev, franchise: e.target.value }))}
                  style={{ padding: '0.6rem', border: '1px solid #ccc', borderRadius: '4px' }}
                >
                  <option value="">All Franchises</option>
                  {franchiseList.map((franchise) => (
                    <option key={franchise.uid} value={franchise.name}>{franchise.name}</option>
                  ))}
                </select>

                {/* Shopkeeper Dropdown */}
                <select
                  value={dispatchSearchFilters.shopkeeper}
                  onChange={(e) => setDispatchSearchFilters(prev => ({ ...prev, shopkeeper: e.target.value }))}
                  style={{ padding: '0.6rem', border: '1px solid #ccc', borderRadius: '4px' }}
                >
                  <option value="">All Shopkeepers</option>
                  {shopkeeperList.map((shopkeeper) => (
                    <option key={shopkeeper.uid} value={shopkeeper.name}>{shopkeeper.name}</option>
                  ))}
                </select>

                {/* Installer Dropdown */}
                <select
                  value={dispatchSearchFilters.installer}
                  onChange={(e) => setDispatchSearchFilters(prev => ({ ...prev, installer: e.target.value }))}
                  style={{ padding: '0.6rem', border: '1px solid #ccc', borderRadius: '4px' }}
                >
                  <option value="">All Installers</option>
                  {installerList.map((installer) => (
                    <option key={installer.uid} value={installer.name}>{installer.name}</option>
                  ))}
                </select>

                {/* End Consumer Dropdown */}
                <select
                  value={dispatchSearchFilters.endConsumer}
                  onChange={(e) => setDispatchSearchFilters(prev => ({ ...prev, endConsumer: e.target.value }))}
                  style={{ padding: '0.6rem', border: '1px solid #ccc', borderRadius: '4px' }}
                >
                  <option value="">All End Consumers</option>
                  {endConsumerList.map((consumer) => (
                    <option key={consumer.uid} value={consumer.name}>{consumer.name}</option>
                  ))}
                </select>

                {/* Clear Filters Button */}
                <button
                  onClick={() => setDispatchSearchFilters({ franchise: '', shopkeeper: '', installer: '', endConsumer: '', qrCode: '' })}
                  style={{ padding: '0.6rem 1rem', background: '#f5f5f5', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Clear
                </button>
              </div>

              {(() => {
                const isFiltering = !!(dispatchSearchFilters.franchise || dispatchSearchFilters.shopkeeper || dispatchSearchFilters.installer || dispatchSearchFilters.endConsumer || dispatchSearchFilters.qrCode);

                const filteredCart = dispatchCart.filter(record => {
                  if (dispatchSearchFilters.franchise && record.franchise !== dispatchSearchFilters.franchise) return false;
                  if (dispatchSearchFilters.shopkeeper && record.shopkeeper !== dispatchSearchFilters.shopkeeper) return false;
                  if (dispatchSearchFilters.installer && record.installer !== dispatchSearchFilters.installer) return false;
                  if (dispatchSearchFilters.endConsumer && record.endConsumer !== dispatchSearchFilters.endConsumer) return false;
                  if (dispatchSearchFilters.qrCode) {
                    if (!record.soldQRCodes || !record.soldQRCodes.some(qr => qr.toLowerCase().includes(dispatchSearchFilters.qrCode.toLowerCase()))) {
                      return false;
                    }
                  }
                  return true;
                });

                return filteredCart.length > 0 ? (
                  <div className="table-container">
                    <table className="data-table" style={{ width: '100%', minWidth: '900px' }}>
                      <thead>
                        <tr>
                          <th>Dispatch Date</th>
                          <th>Reference</th>
                          <th>Item</th>
                          <th>Watt</th>
                          <th>Cells</th>
                          <th>Mfr. Type</th>
                          <th>Manufacturer</th>
                          <th>Category</th>
                          <th>BMS</th>
                          <th>No. of Cells</th>
                          <th>Volts</th>
                          <th>Warehouse</th>
                          <th>Production Date</th>
                          <th>Universal QR</th>
                          <th>Franchise</th>
                          <th>Shopkeeper</th>
                          <th>Installer</th>
                          <th>End Consumer</th>
                          <th>QRs Dispatched</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCart.map((record, idx) => {
                          const inventory = inventoryList.find(inv => inv.refNumber === record.reference) || {};
                          const matchedConfig = batteryConfig.items.find(item =>
                            item.value === (inventory.item || record.itemName) || item.uid === (inventory.item || record.itemName)
                          );
                          const itemDetailsFromConfig = matchedConfig?.details || {};

                          const details = {
                            cells: inventory.cells && inventory.cells !== 'N/A' ? inventory.cells : (itemDetailsFromConfig.cells || '-'),
                            watt: inventory.watt && inventory.watt !== 'N/A' ? inventory.watt : (itemDetailsFromConfig.watt || '-'),
                            manufacturer: inventory.manufacturer && inventory.manufacturer !== 'N/A' ? inventory.manufacturer : (itemDetailsFromConfig.manufacturer || '-'),
                            category: inventory.category && inventory.category !== 'N/A' ? inventory.category : (itemDetailsFromConfig.category || '-'),
                            bms: inventory.bms && inventory.bms !== 'N/A' ? inventory.bms : (itemDetailsFromConfig.bms || '-'),
                            numberOfCells: inventory.numberOfCells && inventory.numberOfCells !== 'N/A' ? inventory.numberOfCells : (itemDetailsFromConfig.numberOfCells || '-'),
                            volts: inventory.volts && inventory.volts !== 'N/A' ? inventory.volts : (itemDetailsFromConfig.volts || '-'),
                            universalQR: inventory.universalQR || itemDetailsFromConfig.qrCode || '-'
                          };

                          return (
                            <tr key={record.id || idx} style={{ backgroundColor: isFiltering ? '#fff9c4' : 'inherit' }}>
                              <td style={{ whiteSpace: 'nowrap' }}>{record.dispatchDate || record.date}</td>
                              <td><strong>{record.reference}</strong></td>
                              <td>{record.itemName}</td>
                              <td>{details.watt}</td>
                              <td>{details.cells}</td>
                              <td>{inventory.manufacturingType || '-'}</td>
                              <td>{details.manufacturer}</td>
                              <td>{details.category}</td>
                              <td>{details.bms}</td>
                              <td>{details.numberOfCells}</td>
                              <td>{details.volts}</td>
                              <td>{inventory.warehouse || '-'}</td>
                              <td style={{ whiteSpace: 'nowrap' }}>{inventory.date || '-'}</td>
                              <td>{details.universalQR}</td>
                              <td>{record.franchise !== '-' ? record.franchise : '-'}</td>
                              <td>{record.shopkeeper !== '-' ? record.shopkeeper : '-'}</td>
                              <td>{record.installer !== '-' ? record.installer : '-'}</td>
                              <td>{record.endConsumer !== '-' ? record.endConsumer : '-'}</td>
                              <td style={{ textAlign: 'center' }}>
                                {record.soldQRCodes && record.soldQRCodes.length > 0 ? (
                                  <div style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '0.2rem',
                                    maxHeight: '120px',
                                    overflowY: 'auto',
                                    padding: '0.2rem'
                                  }}>
                                    {record.soldQRCodes.map((qr, i) => (
                                      <span key={i} style={{
                                        background: '#e0ece4',
                                        color: '#2e7d32',
                                        padding: '0.2rem 0.4rem',
                                        borderRadius: '4px',
                                        fontWeight: '500',
                                        fontSize: '0.75rem',
                                        whiteSpace: 'nowrap',
                                        border: '1px solid #c8e6c9'
                                      }}>
                                        {qr}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <span style={{ color: '#999', fontSize: '0.85rem' }}>No QRs</span>
                                )}
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                  <button
                                    onClick={() => handleEditDispatchItem(record)}
                                    style={{
                                      background: '#2196f3',
                                      color: 'white',
                                      border: 'none',
                                      padding: '0.4rem 0.8rem',
                                      borderRadius: '4px',
                                      cursor: 'pointer',
                                      fontSize: '0.8rem',
                                      fontWeight: 600
                                    }}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteDispatchItem(record)}
                                    style={{
                                      background: '#f44336',
                                      color: 'white',
                                      border: 'none',
                                      padding: '0.4rem 0.8rem',
                                      borderRadius: '4px',
                                      cursor: 'pointer',
                                      fontSize: '0.8rem',
                                      fontWeight: 600
                                    }}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
                    <h3>No Dispatch Records</h3>
                    <p>There are no dispatch records available.</p>
                  </div>
                );
              })()}
            </div>
            <div className="modal-footer" style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowDispatchDashboard(false)}
                className="btn-secondary"
                style={{ padding: '0.8rem 1.5rem', fontSize: '1rem' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add to Dashboard Modal */}
      {showAddToCartDashboard && (
        <div className="modal-overlay" onClick={() => setShowAddToCartDashboard(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px', maxHeight: '90vh' }}>
            <div className="modal-header">
              <h2>Add to Cart Dashboard</h2>
              <button className="modal-close" onClick={() => setShowAddToCartDashboard(false)}>X</button>
            </div>
            <div className="modal-body" style={{ padding: '2rem', overflowY: 'auto' }}>
              {addToCartItems.length > 0 ? (
                <div className="table-container">
                  <table className="data-table" style={{ width: '100%' }}>
                    <thead>
                      <tr>
                        <th>Reference Number</th>
                        <th>Item Name</th>
                        <th>QR Count</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {addToCartItems.map((item, index) => (
                        <tr key={item.id}>
                          <td><strong>{item.reference}</strong></td>
                          <td>{item.itemName}</td>
                          <td>{item.addToCartQRCount}</td>
                          <td>
                            <button
                              onClick={() => {
                                // Load this item for viewing/editing
                                handleViewAddToCartItem(item);
                              }}
                              style={{
                                background: '#ff9800',
                                color: 'white',
                                border: 'none',
                                padding: '0.4rem 0.8rem',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '0.8rem'
                              }}
                            >
                              View Add to Cart
                            </button>
                            <button
                              onClick={async () => {
                                if (window.confirm('Remove from cart?')) {
                                  try {
                                    await cartAPI.delete(item.id);
                                    setAddToCartItems(prev => prev.filter(ci => ci.id !== item.id));
                                  } catch (err) {
                                    alert('Failed to remove item');
                                  }
                                }
                              }}
                              style={{
                                background: '#f44336',
                                color: 'white',
                                border: 'none',
                                padding: '0.4rem 0.8rem',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '0.8rem',
                                marginLeft: '0.5rem'
                              }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p style={{ textAlign: 'center', color: '#999', padding: '2rem' }}>
                  No items in cart. Use the Add to Cart button in the dispatch form to add items.
                </p>
              )}
            </div>
            <div className="modal-footer" style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowAddToCartDashboard(false)}
                className="btn-secondary"
                style={{ padding: '0.8rem 1.5rem', fontSize: '1rem' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Commission Setup Modal */}
      {showCommissionSetupModal && (
        <div className="modal-overlay" onClick={() => setShowCommissionSetupModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Commission Setup</h2>
              <button className="modal-close" onClick={() => setShowCommissionSetupModal(false)}>×</button>
            </div>
            <div className="modal-body" style={{ padding: '2rem' }}>
              <form onSubmit={async (e) => {
                e.preventDefault();
                if (!commissionSetup.item || !commissionSetup.commissionAmount) {
                  alert('Please fill all fields');
                  return;
                }

                try {
                  await commissionAPI.createSetup({
                    item: commissionSetup.item,
                    commissionAmount: parseInt(commissionSetup.commissionAmount)
                  });

                  // Reset form
                  setCommissionSetup({
                    item: '',
                    commissionAmount: ''
                  });

                  setShowCommissionSetupModal(false);
                  alert('Commission setup added successfully!');

                  // Reload data
                  await loadConfigAndInventory();
                } catch (error) {
                  console.error('Error saving commission setup:', error);
                  alert('Failed to save commission setup');
                }
              }}>
                {/* Item Dropdown */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#333' }}>
                    Select Item
                  </label>
                  <select
                    value={commissionSetup.item}
                    onChange={(e) => setCommissionSetup({ ...commissionSetup, item: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                    required
                  >
                    <option value="">Select Item</option>
                    {batteryConfig.items.map((item, i) => (
                      <option key={i} value={item.value}>{item.value}</option>
                    ))}
                  </select>
                </div>

                {/* Commission Amount */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#333' }}>
                    Commission Amount (PKR)
                  </label>
                  <input
                    type="number"
                    placeholder="Enter commission amount"
                    value={commissionSetup.commissionAmount}
                    onChange={(e) => setCommissionSetup({ ...commissionSetup, commissionAmount: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                    required
                  />
                </div>

                {/* Buttons */}
                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowCommissionSetupModal(false)}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      background: 'white',
                      color: '#666',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      background: '#4caf50',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Save Commission
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && selectedDeviceForPayment && (
        <div className="modal-overlay" onClick={handleClosePaymentModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Record Payment</h2>
              <button className="modal-close" onClick={handleClosePaymentModal}>×</button>
            </div>
            <div className="modal-body" style={{ padding: '2rem' }}>
              {/* Commission Amount Display */}
              <div style={{ 
                marginBottom: '1.5rem', 
                padding: '1rem', 
                background: '#f0f8ff', 
                borderRadius: '8px',
                border: '2px solid #2196f3'
              }}>
                <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.3rem' }}>
                  Commission Amount
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2196f3' }}>
                  PKR {selectedDeviceForPayment.commissionAmount}
                </div>
              </div>

              {/* Payment Method Dropdown */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#333' }}>
                  Payment Method *
                </label>
                <select
                  value={paymentFormData.paymentMethod}
                  onChange={(e) => setPaymentFormData({ ...paymentFormData, paymentMethod: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.8rem',
                    border: '2px solid #e0e0e0',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    cursor: 'pointer'
                  }}
                >
                  <option value="easypaisa">Easypaisa</option>
                  <option value="jazzcash">JazzCash</option>
                </select>
              </div>

              {/* Transaction Number */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#333' }}>
                  Transaction Number *
                </label>
                <input
                  type="text"
                  placeholder="Enter transaction number"
                  value={paymentFormData.transactionNumber}
                  onChange={(e) => setPaymentFormData({ ...paymentFormData, transactionNumber: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.8rem',
                    border: '2px solid #e0e0e0',
                    borderRadius: '8px',
                    fontSize: '1rem'
                  }}
                  required
                />
              </div>

              {/* Payment Date */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#333' }}>
                  Payment Date *
                </label>
                <input
                  type="date"
                  value={paymentFormData.paymentDate}
                  onChange={(e) => setPaymentFormData({ ...paymentFormData, paymentDate: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.8rem',
                    border: '2px solid #e0e0e0',
                    borderRadius: '8px',
                    fontSize: '1rem'
                  }}
                  required
                />
              </div>

              {/* Buttons */}
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button
                  onClick={handleClosePaymentModal}
                  style={{
                    flex: 1,
                    padding: '0.8rem',
                    background: 'white',
                    color: '#666',
                    border: '2px solid #e0e0e0',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handlePaymentSubmit}
                  style={{
                    flex: 1,
                    padding: '0.8rem',
                    background: '#4caf50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  ✓ Paid
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Warranty Modal */}
      {showWarrantyModal && (
        <div className="modal-overlay" onClick={handleCloseWarrantyModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
            <div style={{
              padding: '0.5rem 1.5rem',
              background: '#f5f5f5',
              borderBottom: '1px solid #e0e0e0',
              fontSize: '0.9rem',
              color: '#666',
              fontWeight: 500
            }}>
              Inventory / Setup / Warranty
            </div>

            <div className="modal-header">
              <h2>{editingWarranty ? 'Edit Warranty' : 'Add Warranty'}</h2>
              <button className="close-btn" onClick={handleCloseWarrantyModal}>×</button>
            </div>

            <div className="modal-form">
              {/* UID Display */}
              {!editingWarranty && (
                <div style={{
                  background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
                  padding: '1rem 1.5rem',
                  borderRadius: '8px',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '1rem'
                }}>
                  <div style={{
                    color: 'rgba(255,255,255,0.9)',
                    fontSize: '1rem',
                    fontWeight: 600
                  }}>
                    Warranty ID:
                  </div>
                  <div style={{
                    color: '#fff',
                    fontSize: '1.5rem',
                    fontWeight: 700,
                    letterSpacing: '2px',
                    fontFamily: 'monospace'
                  }}>
                    W{String((warrantyList.reduce((max, w) => {
                      const num = parseInt(w.uid.substring(1));
                      return num > max ? num : max;
                    }, 0)) + 1).padStart(3, '0')}
                  </div>
                </div>
              )}

              {/* Item Dropdown */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Item:
                  </label>
                  <select
                    value={warrantyFormData.item}
                    onChange={(e) => setWarrantyFormData({ ...warrantyFormData, item: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  >
                    <option value="">Select Item</option>
                    {batteryConfig.items.map((item, i) => (
                      <option key={i} value={item.value}>{item.value}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Warranty Value */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Warranty Duration:
                  </label>
                  <input
                    type="number"
                    placeholder="e.g., 12"
                    value={warrantyFormData.warrantyValue}
                    onChange={(e) => setWarrantyFormData({ ...warrantyFormData, warrantyValue: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  />
                </div>
              </div>

              {/* Warranty Unit */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <label style={{ minWidth: '150px', fontWeight: 600, margin: 0 }}>
                    Unit:
                  </label>
                  <select
                    value={warrantyFormData.warrantyUnit}
                    onChange={(e) => setWarrantyFormData({ ...warrantyFormData, warrantyUnit: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.8rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem'
                    }}
                  >
                    <option value="days">Days</option>
                    <option value="months">Months</option>
                    <option value="years">Years</option>
                  </select>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={handleCloseWarrantyModal}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveWarranty}
                  className="btn-primary"
                >
                  {editingWarranty ? 'Update' : 'Save'} Warranty
                </button>
              </div>

              {/* Warranty List */}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FactoryDashboard;


