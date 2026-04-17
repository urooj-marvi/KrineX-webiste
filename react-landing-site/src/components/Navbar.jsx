import { useState } from 'react';
import './Navbar.css';

const Navbar = ({ onNavigate, onNavigateToRegister }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showRegisterDropdown, setShowRegisterDropdown] = useState(false);

  const handleRegisterClick = (role) => {
    if (onNavigateToRegister) {
      onNavigateToRegister(role);
    } else {
      onNavigate('register');
    }
    setShowRegisterDropdown(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-logo">
          <img src="/bg.png" alt="KrineX Logo" style={{ height: '40px', width: 'auto' }} />
        </div>
        
        <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
          <a href="#home" className="navbar-link">Home</a>
          <button 
            className="navbar-link navbar-btn-link" 
            onClick={() => onNavigate && onNavigate('about-us')}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '0',
              font: 'inherit',
              color: 'inherit'
            }}
          >
            About Us
          </button>
          <a href="#testimonials" className="navbar-link">Testimonials</a>
          <button 
            className="navbar-link navbar-btn-link" 
            onClick={() => onNavigate && onNavigate('production-info')}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '0',
              font: 'inherit',
              color: 'inherit'
            }}
          >
            Production Info
          </button>
          <button 
            className="navbar-link navbar-btn-link" 
            onClick={() => onNavigate && onNavigate('contact')}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '0',
              font: 'inherit',
              color: 'inherit'
            }}
          >
            Contact
          </button>
        </div>

        <div className="navbar-buttons">
          <button className="btn btn-login" onClick={() => onNavigate('login')}>Login</button>
          <div style={{ position: 'relative' }}>
            <button 
              className="btn btn-register" 
              onClick={() => setShowRegisterDropdown(!showRegisterDropdown)}
            >
              Register ▼
            </button>
            {showRegisterDropdown && (
              <div style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: '0.5rem',
                background: 'white',
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                minWidth: '200px',
                zIndex: 1000
              }}>
                <button
                  onClick={() => handleRegisterClick('factory-manager')}
                  style={{
                    width: '100%',
                    padding: '0.8rem 1rem',
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: '0.95rem',
                    color: '#333',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.background = '#f5f5f5'}
                  onMouseLeave={(e) => e.target.style.background = 'transparent'}
                >
                  Factory Manager
                </button>
                <button
                  onClick={() => handleRegisterClick('installer')}
                  style={{
                    width: '100%',
                    padding: '0.8rem 1rem',
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: '0.95rem',
                    color: '#333',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.background = '#f5f5f5'}
                  onMouseLeave={(e) => e.target.style.background = 'transparent'}
                >
                  Installer
                </button>
                <button
                  onClick={() => handleRegisterClick('shopkeeper')}
                  style={{
                    width: '100%',
                    padding: '0.8rem 1rem',
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: '0.95rem',
                    color: '#333',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.background = '#f5f5f5'}
                  onMouseLeave={(e) => e.target.style.background = 'transparent'}
                >
                  Shopkeeper
                </button>
                <button
                  onClick={() => handleRegisterClick('end-consumer')}
                  style={{
                    width: '100%',
                    padding: '0.8rem 1rem',
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: '0.95rem',
                    color: '#333',
                    borderRadius: '0 0 8px 8px',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.background = '#f5f5f5'}
                  onMouseLeave={(e) => e.target.style.background = 'transparent'}
                >
                  End Consumer
                </button>
                {/* Hidden Admin Link - Triple click to reveal */}
                <button
                  onClick={() => {
                    setShowRegisterDropdown(false);
                    onNavigate && onNavigate('admin-login');
                  }}
                  style={{
                    width: '100%',
                    padding: '0.8rem 1rem',
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: '0.95rem',
                    color: '#ff0000',
                    borderTop: '1px solid #e0e0e0',
                    transition: 'background 0.2s',
                    fontWeight: 600
                  }}
                  onMouseEnter={(e) => e.target.style.background = '#fff5f5'}
                  onMouseLeave={(e) => e.target.style.background = 'transparent'}
                >
                  🔐 Admin Access
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="hamburger" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
