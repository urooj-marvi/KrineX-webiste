import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Features from './components/Features'
import HowItWorks from './components/HowItWorks'
import Testimonials from './components/Testimonials'
import ContactPage from './components/ContactPage'
import AboutUsPage from './components/AboutUsPage'
import Login from './components/Login'
import Register from './components/Register'
import AdminLogin from './components/AdminLogin'
import AdminDashboard from './components/AdminDashboard'
import FactoryDashboard from './components/FactoryDashboard'
import InstallerDashboard from './components/InstallerDashboard'
import ShopkeeperDashboard from './components/ShopkeeperDashboard'
import EndUserDashboard from './components/EndUserDashboard'
import ProductionInfo from './components/ProductionInfo'
import './App.css'

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [user, setUser] = useState(null);
  const [registrationRole, setRegistrationRole] = useState('factory-manager');

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      
      // Navigate to appropriate dashboard based on role
      if (userData.role === 'admin') {
        setCurrentPage('admin-dashboard');
      } else if (userData.role === 'factory-manager') {
        setCurrentPage('factory-dashboard');
      } else if (userData.role === 'installer') {
        setCurrentPage('installer-dashboard');
      } else if (userData.role === 'shopkeeper') {
        setCurrentPage('shopkeeper-dashboard');
      } else if (userData.role === 'end-consumer') {
        setCurrentPage('end-consumer-dashboard');
      }
    }
  }, []);

  const handleLogin = (role, userData) => {
    setUser(userData);
    if (role === 'admin') {
      setCurrentPage('admin-dashboard');
    } else if (role === 'factory-manager') {
      setCurrentPage('factory-dashboard');
    } else if (role === 'installer') {
      setCurrentPage('installer-dashboard');
    } else if (role === 'shopkeeper') {
      setCurrentPage('shopkeeper-dashboard');
    } else if (role === 'end-consumer') {
      setCurrentPage('end-consumer-dashboard');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCurrentPage('home');
  };

  const handleNavigateToRegister = (role = 'factory-manager') => {
    setRegistrationRole(role);
    setCurrentPage('register');
  };

  const renderPage = () => {
    switch(currentPage) {
      case 'login':
        return <Login onNavigate={setCurrentPage} onLogin={handleLogin} />;
      case 'register':
        return <Register onNavigate={setCurrentPage} role={registrationRole} />;
      case 'admin-login':
        return <AdminLogin onNavigate={setCurrentPage} onLogin={handleLogin} />;
      case 'admin-dashboard':
        return <AdminDashboard user={user} onLogout={handleLogout} />;
      case 'production-info':
        return <ProductionInfo onNavigate={setCurrentPage} />;
      case 'contact':
        return <ContactPage onNavigate={setCurrentPage} />;
      case 'about-us':
        return <AboutUsPage onNavigate={setCurrentPage} />;
      case 'factory-dashboard':
        return <FactoryDashboard user={user} onLogout={handleLogout} />;
      case 'installer-dashboard':
        return <InstallerDashboard user={user} onLogout={handleLogout} />;
      case 'shopkeeper-dashboard':
        return <ShopkeeperDashboard user={user} onLogout={handleLogout} />;
      case 'end-consumer-dashboard':
        return <EndUserDashboard user={user} onLogout={handleLogout} />;
      default:
        return (
          <>
            <Navbar onNavigate={setCurrentPage} onNavigateToRegister={handleNavigateToRegister} />
            <Hero onNavigate={setCurrentPage} />
            <About />
            <Features />
            <HowItWorks />
            <Testimonials />
          </>
        );
    }
  };

  return (
    <div className="app">
      {renderPage()}
    </div>
  )
}

export default App
