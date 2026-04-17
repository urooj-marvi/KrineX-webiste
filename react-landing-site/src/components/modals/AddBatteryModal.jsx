import { useState } from 'react';
import { batteryAPI } from '../../services/api';
import './Modal.css';

const AddBatteryModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    manufacturer: '',
    stock: '',
    price: '',
    category: '12V'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('🔋 Submitting battery data:', formData);
      console.log('🔑 Token in localStorage:', localStorage.getItem('token') ? 'Present' : 'Missing');
      
      const response = await batteryAPI.create(formData);
      console.log('✅ Battery created successfully:', response.data);
      onSuccess();
      onClose();
    } catch (error) {
      console.error('❌ Error adding battery:', error);
      console.error('❌ Error response:', error.response?.data);
      
      if (error.response?.status === 401 || error.response?.status === 403) {
        setError('Session expired. Please logout and login again.');
      } else {
        setError(error.response?.data?.message || 'Failed to add battery. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Battery</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label>Battery Name *</label>
            <input
              type="text"
              placeholder="e.g., Li-Ion 12V 100Ah"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>Manufacturer *</label>
            <input
              type="text"
              placeholder="e.g., AGS, Phoenix, Atlas"
              value={formData.manufacturer}
              onChange={(e) => setFormData({...formData, manufacturer: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>Category *</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({...formData, category: e.target.value})}
              required
            >
              <option value="12V">12V</option>
              <option value="24V">24V</option>
              <option value="48V">48V</option>
            </select>
          </div>

          <div className="form-group">
            <label>Stock Quantity *</label>
            <input
              type="number"
              min="0"
              placeholder="e.g., 100"
              value={formData.stock}
              onChange={(e) => setFormData({...formData, stock: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>Price (PKR) *</label>
            <input
              type="number"
              min="0"
              placeholder="e.g., 85000"
              value={formData.price}
              onChange={(e) => setFormData({...formData, price: e.target.value})}
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Adding...' : 'Add Battery'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddBatteryModal;
