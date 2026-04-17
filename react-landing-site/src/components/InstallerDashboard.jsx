import { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { inventoryAPI, deviceAPI, dispatchAPI, notificationAPI, commissionAPI, authAPI, warrantyAPI } from '../services/api';
import './Dashboard.css';
import './DarkTheme.css';
import './LightTheme.css';

const InstallerDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('device-dashboard');
  const [darkTheme, setDarkTheme] = useState(() => {
    const saved = localStorage.getItem('darkTheme');
    return saved ? JSON.parse(saved) : true; // Default to light theme (true means light)
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [devices, setDevices] = useState([]);
  const [commissionList, setCommissionList] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [warranties, setWarranties] = useState([]);
  const [showScanModal, setShowScanModal] = useState(false);
  const [scanMode, setScanMode] = useState('scan'); // 'scan' or 'manual'
  const [manualQRCode, setManualQRCode] = useState('');
  const [scannedDeviceInfo, setScannedDeviceInfo] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const [showNotificationPopup, setShowNotificationPopup] = useState(false);
  const [latestNotification, setLatestNotification] = useState(null);
  const html5QrCodeRef = useRef(null);
  const scannerInitialized = useRef(false);
  
  // Settings form state
  const [settingsForm, setSettingsForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    companyName: user?.companyName || '',
    address: user?.address || ''
  });
  
  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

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

  // Load devices from backend on mount
  useEffect(() => {
    const loadDevices = async () => {
      try {
        // Wait for user to be loaded
        if (!user || !user.email) {
          console.log('⏳ [Installer] Waiting for user to load...');
          return;
        }
        
        console.log('🔍 Loading devices for user:', user);
        console.log('   User ID:', user.id);
        console.log('   User Email:', user.email);
        
        // Use email as primary identifier (must match backend registeredBy.userId)
        const userId = user.email;
        console.log('   Using userId:', userId);
        
        const [deviceRes, dispatchRes, notificationRes, commissionRes, warrantyRes] = await Promise.all([
          deviceAPI.getByUser(userId),
          dispatchAPI.getAll().catch(() => ({ data: [] })),
          notificationAPI.getByUser(userId).catch(() => ({ data: { notifications: [] } })),
          commissionAPI.getSetup().catch(() => ({ data: [] })),
          warrantyAPI.getAll().catch(() => ({ data: [] }))
        ]);
        
        console.log('Device API Response:', deviceRes.data);
        console.log('Dispatch API Response:', dispatchRes.data);
        console.log('Notification API Response:', notificationRes.data);
        console.log('Commission API Response:', commissionRes.data);
        
        if (deviceRes.data && deviceRes.data.devices) {
          // Ensure dispatchList is an array
          const dispatchList = Array.isArray(dispatchRes.data) 
            ? dispatchRes.data 
            : (dispatchRes.data?.dispatchRecords || []);
          
          const warrantyList = Array.isArray(warrantyRes.data) ? warrantyRes.data : [];
          setWarranties(warrantyList);
          
          console.log('Dispatch list:', dispatchList.length, 'records');
          
          // Enrich devices with dispatch date if missing
          const enrichedDevices = deviceRes.data.devices.map(device => {
            if (!device.dispatchDate || device.dispatchDate === 'N/A') {
              const dispatchRecord = dispatchList.find(record => 
                record.soldQRCodes && Array.isArray(record.soldQRCodes) && record.soldQRCodes.includes(device.qrCode)
              );
              device.dispatchDate = dispatchRecord ? (dispatchRecord.dispatchDate || dispatchRecord.date) : 'N/A';
            }
            
            // Find warranty for this device
            const warranty = warrantyList.find(w => w.qrCode === device.qrCode);
            if (warranty) {
              device.warrantyActive = warranty.isActive;
              device.warrantyExpiry = warranty.expiryDate;
              device.warrantyActivated = warranty.activatedDate;
            }
            
            return device;
          });
          
          console.log('✅ Loaded devices:', enrichedDevices.length);
          console.log('   Devices:', enrichedDevices);
          setDevices(enrichedDevices);
        } else {
          console.log('⚠️ No devices found in response');
          setDevices([]);
        }
        
        // Load notifications
        if (notificationRes.data && notificationRes.data.notifications) {
          console.log('✅ Loaded notifications:', notificationRes.data.notifications.length);
          setNotifications(notificationRes.data.notifications);
        }
        
        // Load commission setup
        if (commissionRes.data) {
          const commissions = Array.isArray(commissionRes.data) ? commissionRes.data : [];
          console.log('✅ Loaded commission setups:', commissions.length);
          console.log('   Commissions:', commissions);
          setCommissionList(commissions);
        }
      } catch (error) {
        console.error('❌ Error loading devices:', error);
        console.error('   Error details:', error.response?.data);
        console.error('   Error message:', error.message);
        // Set empty arrays on error so UI doesn't break
        setDevices([]);
        setCommissionList([]);
      }
    };
    
    if (user && user.email) {
      loadDevices();
    }
  }, [user]);

  // Fetch device info from QR code by searching inventory
  const fetchDeviceInfo = async (qrCode) => {
    try {
      // Fetch all inventory items and dispatch records from backend
      const [invResponse, dispatchResponse] = await Promise.all([
        inventoryAPI.getAll(),
        dispatchAPI.getAll().catch(() => ({ data: [] }))
      ]);
      const inventoryList = invResponse.data.inventoryList || [];
      
      // Ensure dispatchList is an array
      const dispatchList = Array.isArray(dispatchResponse.data) 
        ? dispatchResponse.data 
        : (dispatchResponse.data?.dispatchRecords || []);
      
      console.log('Searching for QR code:', qrCode);
      console.log('Total inventory items:', inventoryList.length);
      console.log('Total dispatch records:', dispatchList.length);
      
      // Search for the QR code in all inventory items
      let foundDevice = null;
      for (const inventory of inventoryList) {
        if (inventory.qrCodes && inventory.qrCodes.includes(qrCode)) {
          console.log('✅ Found inventory item:', inventory);
          
          // Find matching dispatch record to get the dispatch date
          const dispatchRecord = dispatchList.find(record => 
            record.soldQRCodes && Array.isArray(record.soldQRCodes) && record.soldQRCodes.includes(qrCode)
          );
          const dispatchDate = dispatchRecord ? (dispatchRecord.dispatchDate || dispatchRecord.date) : new Date().toISOString().split('T')[0];

          foundDevice = {
            qrCode: qrCode,
            itemName: inventory.item || 'Unknown Item',
            manufacturer: inventory.manufacturer || 'Unknown manufacturer',
            category: 'Battery',
            watt: inventory.watt || 'N/A',
            cells: inventory.cells || 'N/A',
            bms: inventory.bms || 'N/A',
            numberOfCells: inventory.numberOfCells || 'N/A',
            volts: inventory.volts || 'N/A',
            warehouse: inventory.warehouse || 'N/A',
            dispatchDate: dispatchDate,
            scanningDate: new Date().toISOString().split('T')[0],
            franchise: inventory.franchise || '-',
            installer: inventory.installer || '-',
            shopkeeper: inventory.shopkeeper || '-',
            productionDate: inventory.date || 'N/A',
            refNumber: inventory.refNumber || 'N/A',
            manufacturingType: inventory.manufacturingType || 'N/A'
          };
          console.log('📱 Device info created:', foundDevice);
          break;
        }
      }
      
      if (!foundDevice) {
        throw new Error('QR Code not found in inventory');
      }
      
      return foundDevice;
    } catch (error) {
      console.error('Error fetching device info:', error);
      throw error;
    }
  };

  const handleScanDevice = () => {
    setShowScanModal(true);
    setScanMode('scan');
    setManualQRCode('');
    setScannedDeviceInfo(null);
    setScanError('');
  };

  const handleManualEntry = () => {
    setScanMode('manual');
    stopScanning();
  };

  const startScanning = async () => {
    try {
      setIsScanning(true);
      setScanError('');
      
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode("qr-reader");
      }

      const config = { fps: 10, qrbox: { width: 250, height: 250 } };
      
      await html5QrCodeRef.current.start(
        { facingMode: "environment" },
        config,
        async (decodedText) => {
          console.log('QR Code scanned:', decodedText);
          await stopScanning();
          
          try {
            const deviceInfo = await fetchDeviceInfo(decodedText);
            setScannedDeviceInfo(deviceInfo);
          } catch (error) {
            setScanError(error.message || 'Device not found');
            setIsScanning(false);
          }
        },
        (errorMessage) => {
          // Scanning error (can be ignored for continuous scanning)
        }
      );
      
      scannerInitialized.current = true;
    } catch (error) {
      console.error('Error starting scanner:', error);
      setScanError('Failed to start camera. Please check permissions.');
      setIsScanning(false);
    }
  };

  const stopScanning = async () => {
    try {
      if (html5QrCodeRef.current && scannerInitialized.current) {
        await html5QrCodeRef.current.stop();
        scannerInitialized.current = false;
      }
      setIsScanning(false);
    } catch (error) {
      console.error('Error stopping scanner:', error);
    }
  };

  const handleManualSubmit = async () => {
    if (!manualQRCode.trim()) {
      alert('Please enter a QR code');
      return;
    }
    
    try {
      setScanError('');
      const deviceInfo = await fetchDeviceInfo(manualQRCode);
      setScannedDeviceInfo(deviceInfo);
    } catch (error) {
      setScanError(error.message || 'Device not found');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    
    // Validate phone number
    if (settingsForm.phone && !/^0[0-9]{10}$/.test(settingsForm.phone)) {
      alert('⚠️ Phone number must be 11 digits starting with 0 (e.g., 03001234567)');
      return;
    }
    
    try {
      const response = await authAPI.updateProfile(settingsForm);
      
      if (response.data && response.data.user) {
        // Update local user object
        const updatedUser = { ...user, ...response.data.user };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        alert('✅ Profile updated successfully!');
        
        // Optionally reload the page to reflect changes everywhere
        window.location.reload();
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('❌ Failed to update profile: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    // Validate passwords
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      alert('⚠️ Please fill in all password fields');
      return;
    }
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('⚠️ New passwords do not match');
      return;
    }
    
    if (passwordForm.newPassword.length < 6) {
      alert('⚠️ New password must be at least 6 characters long');
      return;
    }
    
    try {
      await authAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      
      alert('✅ Password changed successfully!');
      
      // Clear form
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('Error changing password:', error);
      alert('❌ ' + (error.response?.data?.message || 'Failed to change password'));
    }
  };

  const handleAddDevice = async () => {
    if (!scannedDeviceInfo) return;
    
    try {
      let registeredBy = [];
      
      // Check if device is already registered (404 means it doesn't exist yet)
      try {
        const existingDevice = await deviceAPI.getByQRCode(scannedDeviceInfo.qrCode);
        if (existingDevice.data && existingDevice.data.registeredBy) {
          registeredBy = existingDevice.data.registeredBy;
        }
      } catch (checkError) {
        // 404 means device doesn't exist yet, which is fine
        if (checkError.response?.status !== 404) {
          throw checkError; // Re-throw if it's not a 404
        }
        console.log('Device not found in backend, will create new registration');
      }
      
      // Add current user to registeredBy list if not already there
      const currentUserInfo = {
        userId: user?.email,  // ALWAYS use email as primary identifier
        userEmail: user?.email,
        userName: user?.fullName || 'Installer',
        userRole: user?.role || 'installer',
        registeredAt: new Date().toISOString()
      };
      
      console.log('👤 Current user info for registration:', currentUserInfo);
      
      if (!registeredBy.find(u => u.userId === currentUserInfo.userId)) {
        registeredBy.push(currentUserInfo);
      }
      
      console.log('📝 Final registeredBy array:', registeredBy);
      
      // Register device with backend
      const deviceData = {
        qrCode: scannedDeviceInfo.qrCode,
        itemName: scannedDeviceInfo.itemName,
        manufacturer: scannedDeviceInfo.manufacturer,
        category: scannedDeviceInfo.category,
        watt: scannedDeviceInfo.watt,
        cells: scannedDeviceInfo.cells,
        bms: scannedDeviceInfo.bms,
        numberOfCells: scannedDeviceInfo.numberOfCells,
        volts: scannedDeviceInfo.volts,
        warehouse: scannedDeviceInfo.warehouse,
        dispatchDate: scannedDeviceInfo.dispatchDate,
        productionDate: scannedDeviceInfo.productionDate,
        refNumber: scannedDeviceInfo.refNumber,
        manufacturingType: scannedDeviceInfo.manufacturingType,
        registeredBy: registeredBy,
        addedDate: new Date().toISOString().split('T')[0]
      };
      
      await deviceAPI.register(deviceData);
      
      // Add to local state with registeredBy info
      const newDevice = {
        id: devices.length + 1,
        ...deviceData,
        scanningDate: new Date().toISOString().split('T')[0]
      };
      
      setDevices([...devices, newDevice]);
      setShowScanModal(false);
      setScannedDeviceInfo(null);
      setManualQRCode('');
      setScanError('');
      
      // Create and save notification to backend
      const newNotification = {
        userId: user?.id,
        message: `Device "${deviceData.itemName}" (QR: ${deviceData.qrCode}) added successfully`,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString(),
        read: false,
        type: 'success'
      };
      
      try {
        const savedNotification = await notificationAPI.create(newNotification);
        setNotifications(prev => [savedNotification.data, ...prev]);
        setLatestNotification(savedNotification.data);
      } catch (notifError) {
        console.error('Error saving notification:', notifError);
        // Fallback to local state if backend fails
        setNotifications(prev => [{ ...newNotification, id: Date.now() }, ...prev]);
        setLatestNotification({ ...newNotification, id: Date.now() });
      }
      
      setShowNotificationPopup(true);
      
      // Auto-hide notification popup after 5 seconds
      setTimeout(() => {
        setShowNotificationPopup(false);
      }, 5000);
      
      // Show who has registered this device
      const otherUsers = registeredBy.filter(u => u.userId !== currentUserInfo.userId);
      if (otherUsers.length > 0) {
        const userNames = otherUsers.map(u => `${u.userName} (${u.userRole})`).join(', ');
        alert(`Device added successfully!\n\nThis device is also registered by: ${userNames}`);
      }
    } catch (error) {
      console.error('Error registering device:', error);
      
      // Check if it's a duplicate registration error
      if (error.response?.status === 400 && error.response?.data?.alreadyRegistered) {
        alert('⚠️ You have already registered this device!\n\nYou cannot register the same device multiple times on your dashboard.');
        setShowScanModal(false);
        setScannedDeviceInfo(null);
        setManualQRCode('');
        setScanError('');
        return;
      }
      
      // Fallback to local storage if backend fails
      const newDevice = {
        id: devices.length + 1,
        ...scannedDeviceInfo,
        addedDate: new Date().toISOString().split('T')[0],
        registeredBy: [{
          userId: user?.email,  // ALWAYS use email as primary identifier
          userEmail: user?.email,
          userName: user?.fullName || 'Installer',
          userRole: user?.role || 'installer',
          registeredAt: new Date().toISOString()
        }]
      };
      
      setDevices([...devices, newDevice]);
      setShowScanModal(false);
      setScannedDeviceInfo(null);
      setManualQRCode('');
      setScanError('');
      
      // Add notification
      const newNotification = {
        id: Date.now(),
        message: `Device "${scannedDeviceInfo.itemName}" (QR: ${scannedDeviceInfo.qrCode}) added successfully (Offline mode)`,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString(),
        read: false,
        type: 'warning'
      };
      setNotifications(prev => [newNotification, ...prev]);
      setLatestNotification(newNotification);
      setShowNotificationPopup(true);
      
      // Auto-hide notification popup after 5 seconds
      setTimeout(() => {
        setShowNotificationPopup(false);
      }, 5000);
      
      alert('Device added successfully! (Offline mode)');
    }
  };

  const handleCloseScanModal = async () => {
    await stopScanning();
    setShowScanModal(false);
    setScannedDeviceInfo(null);
    setManualQRCode('');
    setScanMode('scan');
    setScanError('');
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (html5QrCodeRef.current && scannerInitialized.current) {
        html5QrCodeRef.current.stop().catch(console.error);
      }
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sidebarOpen && !e.target.closest('.dashboard-sidebar') && !e.target.closest('.menu-toggle')) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [sidebarOpen]);

  // Sync user data with settings form when user changes
  useEffect(() => {
    if (user) {
      setSettingsForm({
        fullName: user.fullName || '',
        phone: user.phone || '',
        companyName: user.companyName || '',
        address: user.address || ''
      });
    }
  }, [user]);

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
            <div className="user-avatar">{user?.fullName?.charAt(0) || 'I'}</div>
            <div className="user-details">
              <span className="user-name">{user?.fullName || 'Installer'}</span>
              <span className="user-role">Installer</span>
            </div>
          </div>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="dashboard-container">
        <div className={`sidebar-overlay ${sidebarOpen ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}></div>
        
        <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-header">
            <span>Installer Menu</span>
            <button className="close-sidebar" onClick={() => setSidebarOpen(false)}>×</button>
          </div>
          <button 
            className={`sidebar-btn ${activeTab === 'add-device' ? 'active' : ''}`}
            onClick={() => { setActiveTab('add-device'); setSidebarOpen(false); }}
          >
            <span className="btn-icon">➕</span>
            <span>Add Device</span>
          </button>
          <button 
            className={`sidebar-btn ${activeTab === 'device-dashboard' ? 'active' : ''}`}
            onClick={() => { setActiveTab('device-dashboard'); setSidebarOpen(false); }}
          >
            
            <span>Device Dashboard</span>
          </button>
          <button 
            className={`sidebar-btn ${activeTab === 'warranty-check' ? 'active' : ''}`}
            onClick={() => { setActiveTab('warranty-check'); setSidebarOpen(false); }}
          >
            <span className="btn-icon">🛡️</span>
            <span>Warranty Check</span>
          </button>
          <button 
            className={`sidebar-btn ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => { setActiveTab('notifications'); setSidebarOpen(false); }}
          >
            
            <span>Notifications</span>
          </button>
          <button 
            className={`sidebar-btn ${activeTab === 'commission-dashboard' ? 'active' : ''}`}
            onClick={() => { setActiveTab('commission-dashboard'); setSidebarOpen(false); }}
          >
            
            <span>Commission Dashboard</span>
          </button>
          <button 
            className={`sidebar-btn ${activeTab === 'my-settings' ? 'active' : ''}`}
            onClick={() => { setActiveTab('my-settings'); setSidebarOpen(false); }}
          >
            
            <span>My Settings</span>
          </button>
        </aside>

        <main className="dashboard-main">
          {activeTab === 'add-device' && (
            <>
              <div className="main-header">
                <div>
                  <h1>Add Device</h1>
                  <p className="subtitle">Register a new battery device</p>
                </div>
              </div>
              
              <div className="dashboard-card">
                <div className="card-body" style={{ textAlign: 'center', padding: '3rem' }}>
                  <button
                    onClick={handleScanDevice}
                    style={{
                      padding: '1.5rem 3rem',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '1.2rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
                    onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
                  >
                    📷 Scan Device
                  </button>
                  <p style={{ marginTop: '1rem', color: '#666' }}>
                    Click to scan QR code or enter manually
                  </p>
                </div>
              </div>
            </>
          )}

          {activeTab === 'device-dashboard' && (
            <>
              <div className="main-header">
                <div>
                  <h1>Device Dashboard</h1>
                  <p className="subtitle">Monitor your registered devices</p>
                </div>
              </div>
              
              {devices.length > 0 ? (
                <div className="dashboard-card">
                  <div style={{overflowX: 'auto'}}>
                    <table style={{width: '100%', borderCollapse: 'collapse'}}>
                      <thead>
                        <tr style={{background: '#f5f5f5', borderBottom: '2px solid #ddd'}}>
                          <th style={{padding: '1rem', textAlign: 'left', fontWeight: 600}}>Item Name</th>
                          <th style={{padding: '1rem', textAlign: 'left', fontWeight: 600}}>QR Code</th>
                          <th style={{padding: '1rem', textAlign: 'left', fontWeight: 600}}>Date Added</th>
                          <th style={{padding: '1rem', textAlign: 'left', fontWeight: 600}}>Manufacturer</th>
                          <th style={{padding: '1rem', textAlign: 'left', fontWeight: 600}}>Category</th>
                          <th style={{padding: '1rem', textAlign: 'left', fontWeight: 600}}>Watt</th>
                          <th style={{padding: '1rem', textAlign: 'left', fontWeight: 600}}>Cells</th>
                          <th style={{padding: '1rem', textAlign: 'left', fontWeight: 600}}>BMS</th>
                          <th style={{padding: '1rem', textAlign: 'left', fontWeight: 600}}>No. of Cells</th>
                          <th style={{padding: '1rem', textAlign: 'left', fontWeight: 600}}>Volts</th>
                          <th style={{padding: '1rem', textAlign: 'left', fontWeight: 600}}>Warehouse</th>
                          <th style={{padding: '1rem', textAlign: 'left', fontWeight: 600}}>Production Date</th>
                          <th style={{padding: '1rem', textAlign: 'left', fontWeight: 600}}>Dispatch Date</th>
                          <th style={{padding: '1rem', textAlign: 'left', fontWeight: 600}}>Registered By</th>
                          <th style={{padding: '1rem', textAlign: 'left', fontWeight: 600}}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {devices.map((device, index) => {
                          // Find when current user added this device
                          const currentUserReg = device.registeredBy?.find(reg => 
                            reg.userId === user?.email || reg.userEmail === user?.email
                          );
                          const dateAdded = currentUserReg?.registeredAt 
                            ? new Date(currentUserReg.registeredAt).toLocaleDateString()
                            : (device.addedDate || device.scanningDate || '-');

                          return (
                            <tr key={device.id} style={{borderBottom: '1px solid #e0e0e0', background: index % 2 === 0 ? 'white' : '#fafafa'}}>
                              <td style={{padding: '1rem'}}>{device.itemName}</td>
                              <td style={{padding: '1rem', fontFamily: 'monospace'}}>{device.qrCode}</td>
                              <td style={{padding: '1rem', fontWeight: 600, color: '#667eea'}}>{dateAdded}</td>
                              <td style={{padding: '1rem'}}>{device.manufacturer}</td>
                              <td style={{padding: '1rem'}}>{device.category}</td>
                              <td style={{padding: '1rem'}}>{device.watt}</td>
                              <td style={{padding: '1rem'}}>{device.cells}</td>
                              <td style={{padding: '1rem'}}>{device.bms}</td>
                              <td style={{padding: '1rem'}}>{device.numberOfCells}</td>
                              <td style={{padding: '1rem'}}>{device.volts}</td>
                              <td style={{padding: '1rem'}}>{device.warehouse}</td>
                              <td style={{padding: '1rem'}}>{device.productionDate}</td>
                              <td style={{padding: '1rem'}}>{device.dispatchDate}</td>
                              <td style={{padding: '1rem'}}>
                                {device.registeredBy && device.registeredBy.length > 0 ? (
                                  <div style={{fontSize: '0.85rem'}}>
                                    {device.registeredBy.map((reg, idx) => (
                                      <div key={idx} style={{marginBottom: '0.25rem'}}>
                                        {reg.userName} ({reg.userRole === 'end-consumer' ? 'End Consumer' : reg.userRole === 'installer' ? 'Installer' : reg.userRole})
                                      </div>
                                    ))}
                                  </div>
                                ) : '-'}
                              </td>
                              <td style={{padding: '1rem'}}>
                                <span className="status-badge active">Active</span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="dashboard-card">
                  <div className="card-body" style={{ textAlign: 'center', padding: '3rem' }}>
                    <p style={{ color: '#999', fontSize: '1.1rem' }}>
                      No devices registered yet. Add your first device to get started!
                    </p>
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'notifications' && (
            <>
              <div className="main-header">
                <div>
                  <h1>Notifications</h1>
                  <p className="subtitle">Stay updated with your devices</p>
                </div>
              </div>
              
              <div className="dashboard-card">
                <div className="card-body">
                  {notifications.length > 0 ? (
                    <div>
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          style={{
                            padding: '1rem',
                            borderBottom: '1px solid #e0e0e0',
                            background: notification.read ? 'white' : '#f0f8ff'
                          }}
                        >
                          <p style={{ margin: '0 0 0.5rem 0', fontWeight: notification.read ? 'normal' : 600 }}>
                            {notification.message}
                          </p>
                          <p style={{ margin: 0, fontSize: '0.85rem', color: '#666' }}>
                            {notification.date} {notification.time && `at ${notification.time}`}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ textAlign: 'center', color: '#999', padding: '2rem' }}>
                      No notifications
                    </p>
                  )}
                </div>
              </div>
            </>
          )}

          {activeTab === 'warranty-check' && (
            <>
              <div className="main-header">
                <div>
                  <h1>Warranty Check</h1>
                  <p className="subtitle">Check warranty status of your registered devices</p>
                </div>
              </div>
              
              <div className="dashboard-card">
                <div className="card-body">
                  {devices.length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem', padding: '1rem' }}>
                      {devices.map((device) => {
                        const getWarrantyProgress = () => {
                          const warrantyActive = device.warrantyActive || false;
                          const warrantyExpiry = device.warrantyExpiry || null;
                          
                          if (!warrantyActive || !warrantyExpiry) {
                            return { percentage: 0, status: 'inactive', daysLeft: 0, color: '#9e9e9e' };
                          }
                          
                          const today = new Date();
                          const expiryDate = new Date(warrantyExpiry);
                          const activatedDate = new Date(device.warrantyActivated || today);
                          
                          const totalDays = Math.ceil((expiryDate - activatedDate) / (1000 * 60 * 60 * 24));
                          const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
                          
                          if (daysLeft <= 0) {
                            return { percentage: 0, status: 'expired', daysLeft: 0, color: '#f44336' };
                          }
                          
                          const percentage = Math.max(0, Math.min(100, (daysLeft / totalDays) * 100));
                          
                          let color = '#4caf50';
                          if (percentage < 25) color = '#f44336';
                          else if (percentage < 50) color = '#ff9800';
                          
                          return { percentage, status: 'active', daysLeft, color };
                        };
                        
                        const warranty = getWarrantyProgress();
                        const circumference = 2 * Math.PI * 45;
                        const strokeDashoffset = circumference - (warranty.percentage / 100) * circumference;
                        
                        return (
                          <div key={device.id} style={{
                            background: 'white',
                            borderRadius: '12px',
                            padding: '1.5rem',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '1rem'
                          }}>
                            <div style={{ position: 'relative', width: '120px', height: '120px' }}>
                              <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
                                <circle cx="60" cy="60" r="45" fill="none" stroke="#e0e0e0" strokeWidth="10" />
                                <circle
                                  cx="60" cy="60" r="45" fill="none" stroke={warranty.color} strokeWidth="10"
                                  strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
                                  strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                                />
                              </svg>
                              <div style={{
                                position: 'absolute', top: '50%', left: '50%',
                                transform: 'translate(-50%, -50%)', textAlign: 'center'
                              }}>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: warranty.color }}>
                                  {warranty.status === 'inactive' ? '—' : `${Math.round(warranty.percentage)}%`}
                                </div>
                                <div style={{ fontSize: '0.7rem', color: '#666', marginTop: '0.2rem' }}>
                                  {warranty.status === 'inactive' ? 'Inactive' : 
                                   warranty.status === 'expired' ? 'Expired' : `${warranty.daysLeft}d left`}
                                </div>
                              </div>
                            </div>
                            <div style={{ textAlign: 'center', width: '100%' }}>
                              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#333' }}>
                                {device.itemName}
                              </h3>
                              <p style={{ margin: '0 0 0.3rem 0', fontSize: '0.9rem', color: '#666', fontFamily: 'monospace' }}>
                                QR: {device.qrCode}
                              </p>
                              <div style={{ marginTop: '1rem' }}>
                                <span style={{
                                  padding: '0.4rem 1rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600,
                                  background: warranty.status === 'active' ? '#e8f5e9' : 
                                             warranty.status === 'expired' ? '#ffebee' : '#f5f5f5',
                                  color: warranty.status === 'active' ? '#2e7d32' : 
                                         warranty.status === 'expired' ? '#c62828' : '#757575'
                                }}>
                                  {warranty.status === 'active' ? '✓ Warranty Active' : 
                                   warranty.status === 'expired' ? '✗ Warranty Expired' : '○ No Warranty'}
                                </span>
                              </div>
                              {warranty.status !== 'inactive' && device.warrantyExpiry && (
                                <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#666' }}>
                                  <p style={{ margin: '0.3rem 0' }}>
                                    Expires: {new Date(device.warrantyExpiry).toLocaleDateString()}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                      <p style={{ color: '#999', fontSize: '1.1rem' }}>
                        No devices registered yet. Add your first device to check warranty!
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {activeTab === 'commission-dashboard' && (
            <>
              <div className="main-header">
                <div>
                  <h1>Commission Dashboard</h1>
                  <p className="subtitle">Track your commissions and earnings</p>
                </div>
              </div>

              {(() => {
                // Calculate commission totals
                let totalCommission = 0;
                let paidCommission = 0;
                let pendingCommission = 0;

                console.log('💰 Calculating commissions for', devices.length, 'devices');
                console.log('💰 Commission setups available:', commissionList.length);

                devices.forEach(device => {
                  // Find commission setup for this device
                  const commissionSetup = commissionList.find(c => c.item === device.itemName);
                  const commissionAmount = commissionSetup ? commissionSetup.commissionAmount : 0;
                  
                  console.log(`   Device: ${device.itemName}, Setup Amount: ${commissionAmount}, Paid: ${device.commissionPaid || 0}`);
                  
                  totalCommission += commissionAmount;
                  
                  if (device.commissionPaid >= commissionAmount) {
                    paidCommission += commissionAmount;
                  } else {
                    pendingCommission += commissionAmount;
                  }
                });

                console.log('💰 Total:', totalCommission, 'Paid:', paidCommission, 'Pending:', pendingCommission);

                return (
                  <div className="stats-grid">
                    <div className="stat-card">
                      <div className="stat-header">
                        <div className="stat-icon" style={{background: '#ff6b3515', color: '#ff6b35'}}>
                          💰
                        </div>
                        <span className="stat-change positive">+0%</span>
                      </div>
                      <div className="stat-body">
                        <h3>PKR {totalCommission}</h3>
                        <p>Total Earnings</p>
                      </div>
                    </div>

                    <div className="stat-card">
                      <div className="stat-header">
                        <div className="stat-icon" style={{background: '#9c27b015', color: '#9c27b0'}}>
                          ⏳
                        </div>
                        <span className="stat-change">+0%</span>
                      </div>
                      <div className="stat-body">
                        <h3>PKR {pendingCommission}</h3>
                        <p>Pending</p>
                      </div>
                    </div>

                    <div className="stat-card">
                      <div className="stat-header">
                        <div className="stat-icon" style={{background: '#f4433615', color: '#f44336'}}>
                          ✅
                        </div>
                        <span className="stat-change positive">+0%</span>
                      </div>
                      <div className="stat-body">
                        <h3>PKR {paidCommission}</h3>
                        <p>Paid</p>
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="dashboard-card" style={{marginTop: '2rem'}}>
                <div className="card-header">
                  <h2>Commission History</h2>
                </div>
                <div className="card-body">
                  {devices.length > 0 ? (
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ background: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Ref/QR</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Item Name</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Commission Amount</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Commission Pending</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Payment Details</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Commission Paid</th>
                          </tr>
                        </thead>
                        <tbody>
                          {devices.map((device, index) => {
                            // Find commission setup for this device
                            const commissionSetup = commissionList.find(c => c.item === device.itemName);
                            const commissionAmount = commissionSetup ? commissionSetup.commissionAmount : 0;
                            const isPaid = device.commissionPaid >= commissionAmount;
                            const pendingAmount = isPaid ? 0 : commissionAmount;
                            const paidAmount = isPaid ? commissionAmount : 0;

                            return (
                              <tr key={device.id || index} style={{ borderBottom: '1px solid #e0e0e0' }}>
                                <td style={{ padding: '1rem', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                                  {device.qrCode}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                  {device.itemName || 'N/A'}
                                </td>
                                <td style={{ padding: '1rem', fontWeight: 600, color: '#667eea' }}>
                                  PKR {commissionAmount}
                                </td>
                                <td style={{ padding: '1rem', fontWeight: 600, color: pendingAmount > 0 ? '#ff9800' : '#999' }}>
                                  PKR {pendingAmount}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                  {isPaid && device.paymentMethod ? (
                                    <div style={{ fontSize: '0.85rem' }}>
                                      <div style={{ fontWeight: 600, color: '#4caf50', marginBottom: '0.3rem' }}>
                                        Paid by: {device.paymentMethod === 'easypaisa' ? 'Easypaisa' : 'JazzCash'}
                                      </div>
                                      <div style={{ color: '#666' }}>
                                        Account: Factory Manager
                                      </div>
                                      <div style={{ color: '#666' }}>
                                        TXN: {device.transactionNumber}
                                      </div>
                                      <div style={{ color: '#666', fontSize: '0.8rem' }}>
                                        Date: {device.paymentDate}
                                      </div>
                                    </div>
                                  ) : (
                                    <span style={{ color: '#999', fontSize: '0.85rem' }}>-</span>
                                  )}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                  {isPaid ? (
                                    <span style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '0.5rem',
                                      padding: '0.5rem 1rem',
                                      background: '#4caf5015',
                                      color: '#4caf50',
                                      borderRadius: '6px',
                                      fontWeight: 600
                                    }}>
                                      ✓ Paid (PKR {paidAmount})
                                    </span>
                                  ) : (
                                    <span style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '0.5rem',
                                      padding: '0.5rem 1rem',
                                      background: '#ff980015',
                                      color: '#ff9800',
                                      borderRadius: '6px',
                                      fontWeight: 600
                                    }}>
                                      ⏳ Pending
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div style={{ padding: '2rem', textAlign: 'center', color: '#999' }}>
                      <p>No commission records yet.</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {activeTab === 'my-settings' && (
            <>
              <div className="main-header">
                <div>
                  <h1>My Settings</h1>
                  <p className="subtitle">Manage your account and preferences</p>
                </div>
              </div>

              <div className="dashboard-card">
                <div style={{padding: '2rem'}}>
                  <h3 style={{marginBottom: '1.5rem', fontSize: '1.2rem', color: '#333'}}>Profile Information</h3>
                  <form onSubmit={handleSaveSettings} style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
                    <div>
                      <label style={{fontWeight: 600, display: 'block', marginBottom: '0.5rem', color: '#666'}}>Full Name</label>
                      <input
                        type="text"
                        value={settingsForm.fullName}
                        onChange={(e) => setSettingsForm(prev => ({ ...prev, fullName: e.target.value }))}
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{fontWeight: 600, display: 'block', marginBottom: '0.5rem', color: '#666'}}>Email Address</label>
                      <input
                        type="email"
                        value={user?.email || ''}
                        disabled
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          backgroundColor: '#f5f5f5',
                          cursor: 'not-allowed',
                          color: '#999'
                        }}
                      />
                      <small style={{ color: '#999', fontSize: '0.85rem', marginTop: '0.25rem', display: 'block' }}>
                        Email cannot be changed after registration
                      </small>
                    </div>
                    <div>
                      <label style={{fontWeight: 600, display: 'block', marginBottom: '0.5rem', color: '#666'}}>Phone Number</label>
                      <input
                        type="tel"
                        value={settingsForm.phone}
                        onChange={(e) => setSettingsForm(prev => ({ ...prev, phone: e.target.value }))}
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
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem'
                        }}
                      />
                      <small style={{ color: '#999', fontSize: '0.85rem', marginTop: '0.25rem', display: 'block' }}>
                        Must be 11 digits starting with 0 (e.g., 03001234567)
                      </small>
                    </div>
                    <div>
                      <label style={{fontWeight: 600, display: 'block', marginBottom: '0.5rem', color: '#666'}}>Company Name</label>
                      <input
                        type="text"
                        value={settingsForm.companyName}
                        onChange={(e) => setSettingsForm(prev => ({ ...prev, companyName: e.target.value }))}
                        placeholder="Enter company name"
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{fontWeight: 600, display: 'block', marginBottom: '0.5rem', color: '#666'}}>Address</label>
                      <textarea
                        value={settingsForm.address}
                        onChange={(e) => setSettingsForm(prev => ({ ...prev, address: e.target.value }))}
                        placeholder="Enter address"
                        rows="3"
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          resize: 'vertical'
                        }}
                      />
                    </div>

                    <div style={{marginTop: '1rem'}}>
                      <button 
                        type="submit"
                        style={{
                          padding: '0.8rem 1.5rem',
                          background: '#1e88e5',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontSize: '1rem',
                          fontWeight: 600
                        }}
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              <div className="dashboard-card" style={{marginTop: '2rem'}}>
                <div style={{padding: '2rem'}}>
                  <h3 style={{marginBottom: '1.5rem', fontSize: '1.2rem', color: '#333'}}>Change Password</h3>
                  <form style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}} onSubmit={handleChangePassword}>
                    <div>
                      <label style={{fontWeight: 600, display: 'block', marginBottom: '0.5rem', color: '#666'}}>Current Password</label>
                      <input
                        type="password"
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                        placeholder="Enter current password"
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{fontWeight: 600, display: 'block', marginBottom: '0.5rem', color: '#666'}}>New Password</label>
                      <input
                        type="password"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                        placeholder="Enter new password"
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem'
                        }}
                      />
                      <small style={{ color: '#999', fontSize: '0.85rem', marginTop: '0.25rem', display: 'block' }}>
                        Must be at least 6 characters long
                      </small>
                    </div>
                    <div>
                      <label style={{fontWeight: 600, display: 'block', marginBottom: '0.5rem', color: '#666'}}>Confirm New Password</label>
                      <input
                        type="password"
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        placeholder="Confirm new password"
                        style={{
                          width: '100%',
                          padding: '0.8rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem'
                        }}
                      />
                    </div>

                    <div style={{marginTop: '1rem'}}>
                      <button 
                        type="submit"
                        style={{
                          padding: '0.8rem 1.5rem',
                          background: '#ff6b35',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontSize: '1rem',
                          fontWeight: 600
                        }}
                      >
                        Change Password
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      {/* Scan Device Modal - Same as End Consumer */}
      {showScanModal && (
        <div className="modal-overlay" onClick={handleCloseScanModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2>Scan Device</h2>
              <button className="modal-close" onClick={handleCloseScanModal}>×</button>
            </div>
            <div className="modal-body" style={{ padding: '2rem' }}>
              {!scannedDeviceInfo ? (
                <>
                  {/* Mode Selection */}
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                    <button
                      onClick={() => setScanMode('scan')}
                      style={{
                        flex: 1,
                        padding: '1rem',
                        background: scanMode === 'scan' ? '#667eea' : 'white',
                        color: scanMode === 'scan' ? 'white' : '#333',
                        border: '2px solid #667eea',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      📷 Scan QR
                    </button>
                    <button
                      onClick={handleManualEntry}
                      style={{
                        flex: 1,
                        padding: '1rem',
                        background: scanMode === 'manual' ? '#667eea' : 'white',
                        color: scanMode === 'manual' ? 'white' : '#333',
                        border: '2px solid #667eea',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      ⌨️ Manual Entry
                    </button>
                  </div>

                  {scanMode === 'scan' ? (
                    <div style={{ textAlign: 'center' }}>
                      <div 
                        id="qr-reader" 
                        style={{
                          width: '100%',
                          marginBottom: '1.5rem',
                          borderRadius: '12px',
                          overflow: 'hidden',
                          display: isScanning ? 'block' : 'none'
                        }}
                      />
                      
                      {!isScanning && (
                        <div style={{
                          width: '100%',
                          height: '300px',
                          background: '#f5f5f5',
                          borderRadius: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginBottom: '1.5rem',
                          border: '2px dashed #ccc'
                        }}>
                          <div>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📱</div>
                            <p style={{ color: '#666' }}>Click Start Scanning to activate camera</p>
                          </div>
                        </div>
                      )}
                      
                      {scanError && (
                        <div style={{
                          padding: '1rem',
                          background: '#ffebee',
                          color: '#c62828',
                          borderRadius: '8px',
                          marginBottom: '1rem',
                          fontSize: '0.9rem'
                        }}>
                          {scanError}
                        </div>
                      )}
                      
                      <button
                        onClick={isScanning ? stopScanning : startScanning}
                        style={{
                          padding: '1rem 2rem',
                          background: isScanning ? '#ff5252' : '#667eea',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          width: '100%'
                        }}
                      >
                        {isScanning ? '⏹ Stop Scanning' : '📷 Start Scanning'}
                      </button>
                    </div>
                  ) : (
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>
                        Enter QR Code Number
                      </label>
                      <input
                        type="text"
                        value={manualQRCode}
                        onChange={(e) => setManualQRCode(e.target.value)}
                        placeholder="Enter QR code"
                        style={{
                          width: '100%',
                          padding: '1rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          marginBottom: '1.5rem'
                        }}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleManualSubmit();
                          }
                        }}
                      />
                      
                      {scanError && (
                        <div style={{
                          padding: '1rem',
                          background: '#ffebee',
                          color: '#c62828',
                          borderRadius: '8px',
                          marginBottom: '1rem',
                          fontSize: '0.9rem'
                        }}>
                          {scanError}
                        </div>
                      )}
                      
                      <button
                        onClick={handleManualSubmit}
                        style={{
                          padding: '1rem 2rem',
                          background: '#667eea',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '1rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          width: '100%'
                        }}
                      >
                        Add Device
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div style={{
                    background: '#f8f9fa',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    marginBottom: '1.5rem'
                  }}>
                    <h3 style={{ marginTop: 0, marginBottom: '1rem', color: '#667eea' }}>
                      Device Information
                    </h3>
                    <div style={{ display: 'grid', gap: '0.8rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #e0e0e0' }}>
                        <strong>QR Code:</strong>
                        <span>{scannedDeviceInfo.qrCode}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #e0e0e0' }}>
                        <strong>Item Name:</strong>
                        <span>{scannedDeviceInfo.itemName}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #e0e0e0' }}>
                        <strong>Manufacturer:</strong>
                        <span>{scannedDeviceInfo.manufacturer}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #e0e0e0' }}>
                        <strong>Category:</strong>
                        <span>{scannedDeviceInfo.category}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #e0e0e0' }}>
                        <strong>Watt:</strong>
                        <span>{scannedDeviceInfo.watt}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #e0e0e0' }}>
                        <strong>Cells:</strong>
                        <span>{scannedDeviceInfo.cells}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #e0e0e0' }}>
                        <strong>BMS:</strong>
                        <span>{scannedDeviceInfo.bms}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #e0e0e0' }}>
                        <strong>No. of Cells:</strong>
                        <span>{scannedDeviceInfo.numberOfCells}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #e0e0e0' }}>
                        <strong>Volts:</strong>
                        <span>{scannedDeviceInfo.volts}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #e0e0e0' }}>
                        <strong>Warehouse:</strong>
                        <span>{scannedDeviceInfo.warehouse}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #e0e0e0' }}>
                        <strong>Production Date:</strong>
                        <span>{scannedDeviceInfo.productionDate}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #e0e0e0' }}>
                        <strong>Dispatch Date:</strong>
                        <span>{scannedDeviceInfo.dispatchDate}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #e0e0e0' }}>
                        <strong>Franchise:</strong>
                        <span>{scannedDeviceInfo.franchise}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0' }}>
                        <strong>Installer:</strong>
                        <span>{scannedDeviceInfo.installer}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                      onClick={handleCloseScanModal}
                      style={{
                        flex: 1,
                        padding: '1rem',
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
                      onClick={handleAddDevice}
                      style={{
                        flex: 1,
                        padding: '1rem',
                        background: '#4caf50',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Add Device
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Notification Popup */}
      {showNotificationPopup && latestNotification && (
        <div style={{
          position: 'fixed',
          top: '80px',
          right: '20px',
          background: latestNotification.type === 'success' ? '#4caf50' : '#ff9800',
          color: 'white',
          padding: '1rem 1.5rem',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 10000,
          maxWidth: '400px',
          animation: 'slideIn 0.3s ease-out'
        }}>
          <div style={{display: 'flex', alignItems: 'flex-start', gap: '1rem'}}>
            <div style={{fontSize: '1.5rem'}}>
              {latestNotification.type === 'success' ? '✅' : '⚠️'}
            </div>
            <div style={{flex: 1}}>
              <div style={{fontWeight: 600, marginBottom: '0.25rem'}}>
                {latestNotification.type === 'success' ? 'Success!' : 'Notice'}
              </div>
              <div style={{fontSize: '0.9rem'}}>
                {latestNotification.message}
              </div>
            </div>
            <button
              onClick={() => setShowNotificationPopup(false)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'white',
                fontSize: '1.5rem',
                cursor: 'pointer',
                padding: 0,
                lineHeight: 1
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstallerDashboard;
