import { useState, useEffect } from 'react';
import { batteryAPI, shopkeeperAPI, orderAPI } from '../../services/api';
import './Modal.css';

const AddOrderModal = ({ onClose, onSuccess }) => {
  const [batteries, setBatteries] = useState([]);
  const [shopkeepers, setShopkeepers] = useState([]);
  const [formData, setFormData] = useState({
    shopkeeper: '',
    batteryId: '',
    quantity: ''
  });
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setDataLoading(true);
      const [batteriesRes, shopkeepersRes] = await Promise.all([
        batteryAPI.getAll(),
        shopkeeperAPI.getAll()
      ]);
      
      console.log('Batteries:', batteriesRes.data);
      console.log('Shopkeepers:', shopkeepersRes.data);
      
      setBatteries(batteriesRes.data);
      setShopkeepers(shopkeepersRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load data. Please try again.');
    } finally {
      setDataLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const selectedBattery = batteries.find(b => b.id === parseInt(formData.batteryId));
      const amount = selectedBattery.price * parseInt(formData.quantity);

      await orderAPI.create({
        shopkeeper: formData.shopkeeper,
        batteryId: formData.batteryId,
        batteryName: selectedBattery.name,
        quantity: formData.quantity,
        amount
      });

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error creating order:', error);
      setError('Failed to create order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create New Order</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        {dataLoading ? (
          <div style={{padding: '2rem', textAlign: 'center'}}>Loading...</div>
        ) : (
          <form onSubmit={handleSubmit} className="modal-form">
            {error && <div className="error-message">{error}</div>}
            
            <div className="form-group">
              <label>Shopkeeper *</label>
              <select
                value={formData.shopkeeper}
                onChange={(e) => setFormData({...formData, shopkeeper: e.target.value})}
                required
              >
                <option value="">Select Shopkeeper</option>
                {shopkeepers.map(s => (
                  <option key={s.id} value={s.name}>{s.name} - {s.city}</option>
                ))}
              </select>
              {shopkeepers.length === 0 && <small style={{color: '#666'}}>No shopkeepers available</small>}
            </div>

            <div className="form-group">
              <label>Battery *</label>
              <select
                value={formData.batteryId}
                onChange={(e) => setFormData({...formData, batteryId: e.target.value})}
                required
              >
                <option value="">Select Battery</option>
                {batteries.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.name} - PKR {b.price.toLocaleString()} (Stock: {b.stock})
                  </option>
                ))}
              </select>
              {batteries.length === 0 && <small style={{color: '#666'}}>No batteries available</small>}
            </div>

            <div className="form-group">
              <label>Quantity *</label>
              <input
                type="number"
                min="1"
                placeholder="Enter quantity"
                value={formData.quantity}
                onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                required
              />
            </div>

            {formData.batteryId && formData.quantity && (
              <div style={{
                padding: '1rem',
                background: '#f8f9fa',
                borderRadius: '8px',
                marginBottom: '1rem'
              }}>
                <strong>Total Amount: PKR {(
                  batteries.find(b => b.id === parseInt(formData.batteryId))?.price * parseInt(formData.quantity || 0)
                ).toLocaleString()}</strong>
              </div>
            )}

            <div className="modal-actions">
              <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={loading || batteries.length === 0 || shopkeepers.length === 0} className="btn-primary">
                {loading ? 'Creating...' : 'Create Order'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AddOrderModal;
