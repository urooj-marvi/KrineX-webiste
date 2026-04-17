import './Features.css';

const Features = () => {
  const features = [
    {
      icon: '📊',
      title: 'Real-Time Analytics',
      description: 'Track your battery inventory, sales, and performance metrics in real-time with our advanced dashboard.',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      icon: '🔐',
      title: 'Secure & Reliable',
      description: 'Enterprise-grade security with JWT authentication, encrypted data, and secure payment processing.',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    {
      icon: '📱',
      title: 'QR Code Management',
      description: 'Generate, track, and manage QR codes for every battery. Scan to access complete product information.',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    },
    {
      icon: '🚀',
      title: 'Fast Dispatch',
      description: 'Streamlined dispatch system to manage orders from factory to end consumers efficiently.',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
    },
    {
      icon: '💰',
      title: 'Commission Tracking',
      description: 'Automated commission calculation and payment tracking for installers and shopkeepers.',
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
    },
    {
      icon: '🛡️',
      title: 'Warranty Management',
      description: 'Digital warranty activation and tracking with automated expiry notifications.',
      gradient: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)'
    }
  ];

  return (
    <section id="features" className="features">
      <div className="features-container">
        <div className="features-header">
          <h2 className="section-title">Powerful Features</h2>
          <p className="section-subtitle">Everything you need to manage your battery business</p>
        </div>
        
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card" style={{ '--gradient': feature.gradient }}>
              <div className="feature-icon-wrapper">
                <div className="feature-icon">{feature.icon}</div>
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
              <div className="feature-glow"></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
