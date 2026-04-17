import './AboutUsPage.css';

const AboutUsPage = ({ onNavigate }) => {
  const stats = [
    { number: '10K+', label: 'Happy Customers' },
    { number: '50+', label: 'Cities Covered' },
    { number: '99.9%', label: 'Uptime' },
    { number: '24/7', label: 'Support' }
  ];

  const values = [
    {
      icon: '🎯',
      title: 'Our Mission',
      description: 'To revolutionize the battery distribution industry in Pakistan by providing a seamless, technology-driven platform that connects manufacturers, distributors, and consumers.'
    },
    {
      icon: '👁️',
      title: 'Our Vision',
      description: 'To become the leading battery management platform in South Asia, empowering businesses with innovative solutions for inventory, sales, and customer management.'
    },
    {
      icon: '💎',
      title: 'Our Values',
      description: 'Integrity, Innovation, Customer-First approach, and Sustainability drive everything we do. We believe in building long-term relationships based on trust and excellence.'
    }
  ];

  const team = [
    {
      name: 'Ahmed Hassan',
      role: 'CEO & Founder',
      avatar: '👨‍💼',
      description: '15+ years in energy sector'
    },
    {
      name: 'Fatima Khan',
      role: 'CTO',
      avatar: '👩‍💻',
      description: 'Tech innovator & strategist'
    },
    {
      name: 'Ali Raza',
      role: 'Head of Operations',
      avatar: '👨‍🔧',
      description: 'Supply chain expert'
    },
    {
      name: 'Sara Ahmed',
      role: 'Customer Success',
      avatar: '👩‍💼',
      description: 'Customer experience specialist'
    }
  ];

  return (
    <div className="about-us-page">
      {/* Navbar */}
      <nav className="about-navbar">
        <div className="navbar-container">
          <div className="navbar-logo" onClick={() => onNavigate('home')} style={{ cursor: 'pointer' }}>
            <img src="/bg.png" alt="KrineX Logo" style={{ height: '40px', width: 'auto' }} />
          </div>
          <button className="back-btn" onClick={() => onNavigate('home')}>
            ← Back to Home
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="about-hero">
        <div className="about-hero-content">
          <h1 className="about-title">About KrineX</h1>
          <p className="about-subtitle">Powering Pakistan's Battery Industry with Innovation</p>
        </div>
      </section>

      {/* Story Section */}
      <section className="about-story">
        <div className="about-container">
          {/* Facility Image */}
          <div className="facility-showcase">
            <div className="facility-image">
              <img src="/WhatsApp Image 2026-04-11 at 4.07.48 PM.jpeg" alt="KrineX Facility" />
              <div className="image-overlay"></div>
            </div>
          </div>

          <div className="story-content">
            <h2 className="section-title">Our Story</h2>
            <div className="story-text">
              <p>
                Founded in 2024, KrineX emerged from a simple observation: the battery distribution industry in Pakistan needed a modern, efficient solution. What started as a small project to help local battery manufacturers has grown into a comprehensive platform serving thousands of businesses across the country.
              </p>
              <p>
                Today, KrineX connects factory managers, shopkeepers, installers, and end consumers through a seamless digital ecosystem. Our platform handles everything from inventory management and QR code generation to warranty tracking and commission payments.
              </p>
              <p>
                We're proud to be at the forefront of digital transformation in Pakistan's energy sector, helping businesses grow while making quality batteries more accessible to everyone.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="about-stats">
        <div className="about-container">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-item">
                <div className="stat-number">{stat.number}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="about-values">
        <div className="about-container">
          <h2 className="section-title">What Drives Us</h2>
          <div className="values-grid">
            {values.map((value, index) => (
              <div key={index} className="value-card">
                <div className="value-icon">{value.icon}</div>
                <h3 className="value-title">{value.title}</h3>
                <p className="value-description">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="about-team">
        <div className="about-container">
          <h2 className="section-title">Meet Our Team</h2>
          <p className="section-subtitle">The people behind KrineX</p>
          <div className="team-grid">
            {team.map((member, index) => (
              <div key={index} className="team-card">
                <div className="team-avatar">{member.avatar}</div>
                <h3 className="team-name">{member.name}</h3>
                <p className="team-role">{member.role}</p>
                <p className="team-description">{member.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="about-cta">
        <div className="about-container">
          <div className="cta-content">
            <h2>Ready to Transform Your Business?</h2>
            <p>Join thousands of businesses already using KrineX</p>
            <div className="cta-buttons">
              <button className="cta-btn primary" onClick={() => onNavigate('register')}>
                Get Started
              </button>
              <button className="cta-btn secondary" onClick={() => onNavigate('contact')}>
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUsPage;
