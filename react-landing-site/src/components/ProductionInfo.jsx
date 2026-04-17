import { useState } from 'react';
import { inventoryAPI, warrantyAPI } from '../services/api';
import './ProductionInfo.css';

const ProductionInfo = ({ onNavigate }) => {
  const [qrCode, setQrCode] = useState('');
  const [productInfo, setProductInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!qrCode.trim()) {
      setError('Please enter a QR code');
      return;
    }

    setLoading(true);
    setError('');
    setProductInfo(null);

    try {
      // Fetch inventory data
      const inventoryRes = await inventoryAPI.getAll();
      const inventoryList = inventoryRes.data.inventoryList || [];
      
      // Find product by QR code
      let foundProduct = null;
      for (const inventory of inventoryList) {
        if (inventory.qrCodes && inventory.qrCodes.includes(qrCode)) {
          foundProduct = {
            qrCode: qrCode,
            itemName: inventory.item || 'Unknown',
            manufacturer: inventory.manufacturer || 'N/A',
            category: 'Battery',
            watt: inventory.watt || 'N/A',
            cells: inventory.cells || 'N/A',
            bms: inventory.bms || 'N/A',
            numberOfCells: inventory.numberOfCells || 'N/A',
            volts: inventory.volts || 'N/A',
            warehouse: inventory.warehouse || 'N/A',
            productionDate: inventory.date || 'N/A',
            refNumber: inventory.refNumber || 'N/A',
            manufacturingType: inventory.manufacturingType || 'N/A'
          };
          break;
        }
      }

      if (!foundProduct) {
        setError('Product not found with this QR code');
        setLoading(false);
        return;
      }

      // Fetch warranty information
      try {
        const warrantyRes = await warrantyAPI.getAll();
        const warrantyList = Array.isArray(warrantyRes.data) ? warrantyRes.data : [];
        
        // Find warranty for this product
        const warranty = warrantyList.find(w => 
          w.qrCode === qrCode || (w.item === foundProduct.itemName && !w.qrCode)
        );

        if (warranty) {
          foundProduct.warranty = {
            duration: `${warranty.warrantyValue} ${warranty.warrantyUnit}`,
            status: warranty.isActive ? 'Active' : 'Inactive',
            activatedDate: warranty.activatedDate || 'Not activated',
            expiryDate: warranty.expiryDate || 'N/A',
            activatedBy: warranty.activatedBy || 'N/A'
          };
        } else {
          foundProduct.warranty = {
            duration: 'No warranty',
            status: 'N/A',
            activatedDate: 'N/A',
            expiryDate: 'N/A',
            activatedBy: 'N/A'
          };
        }
      } catch (warrantyError) {
        console.error('Error fetching warranty:', warrantyError);
        foundProduct.warranty = {
          duration: 'Unable to fetch',
          status: 'N/A',
          activatedDate: 'N/A',
          expiryDate: 'N/A',
          activatedBy: 'N/A'
        };
      }

      setProductInfo(foundProduct);
    } catch (err) {
      console.error('Error fetching product:', err);
      setError('Failed to fetch product information. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="production-info-page">
      <nav className="production-nav">
        <div className="nav-container">
          <div className="nav-logo">
            <img src="/bg.png" alt="KrineX Logo" style={{ height: '40px', width: 'auto' }} />
          </div>
          <button className="btn-back" onClick={() => onNavigate('home')}>
            ← Back to Home
          </button>
        </div>
      </nav>

      <div className="production-content">
        <div className="search-section">
          <h1>Production Information</h1>
          <p className="subtitle">Enter QR code to view complete product details</p>
          
          <div className="search-box">
            <input
              type="text"
              placeholder="Enter QR Code..."
              value={qrCode}
              onChange={(e) => setQrCode(e.target.value)}
              onKeyPress={handleKeyPress}
              className="qr-input"
            />
            <button 
              onClick={handleSearch} 
              className="btn-search"
              disabled={loading}
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
        </div>

        {productInfo && (
          <div className="product-details">
            <div className="details-header">
              <h2>{productInfo.itemName}</h2>
              <span className="qr-badge">QR: {productInfo.qrCode}</span>
            </div>

            <div className="details-grid">
              {/* Warranty Information */}
              <div className="detail-card warranty-card">
                <h3>🛡️ Warranty Information</h3>
                <div className="detail-row">
                  <span className="label">Duration:</span>
                  <span className="value">{productInfo.warranty.duration}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Status:</span>
                  <span className={`value status-${productInfo.warranty.status.toLowerCase()}`}>
                    {productInfo.warranty.status}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="label">Activated Date:</span>
                  <span className="value">{productInfo.warranty.activatedDate}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Expiry Date:</span>
                  <span className="value">{productInfo.warranty.expiryDate}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Activated By:</span>
                  <span className="value">{productInfo.warranty.activatedBy}</span>
                </div>
              </div>

              {/* Product Specifications */}
              <div className="detail-card">
                <h3>⚡ Product Specifications</h3>
                <div className="detail-row">
                  <span className="label">Manufacturer:</span>
                  <span className="value">{productInfo.manufacturer}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Category:</span>
                  <span className="value">{productInfo.category}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Watt:</span>
                  <span className="value">{productInfo.watt}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Volts:</span>
                  <span className="value">{productInfo.volts}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Cells:</span>
                  <span className="value">{productInfo.cells}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Number of Cells:</span>
                  <span className="value">{productInfo.numberOfCells}</span>
                </div>
                <div className="detail-row">
                  <span className="label">BMS:</span>
                  <span className="value">{productInfo.bms}</span>
                </div>
              </div>

              {/* Manufacturing Details */}
              <div className="detail-card">
                <h3>🏭 Manufacturing Details</h3>
                <div className="detail-row">
                  <span className="label">Production Date:</span>
                  <span className="value">{productInfo.productionDate}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Manufacturing Type:</span>
                  <span className="value">{productInfo.manufacturingType}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Reference Number:</span>
                  <span className="value">{productInfo.refNumber}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Warehouse:</span>
                  <span className="value">{productInfo.warehouse}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductionInfo;
