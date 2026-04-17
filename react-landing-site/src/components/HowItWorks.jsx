import './HowItWorks.css';

const HowItWorks = () => {
  const steps = [
    {
      number: '01',
      title: 'Register Your Account',
      description: 'Sign up as a Factory Manager, Installer, Shopkeeper, or End Consumer. Choose the role that fits your business needs.',
      icon: '📝'
    },
    {
      number: '02',
      title: 'Manage Inventory',
      description: 'Add your battery products, generate QR codes, and track inventory levels in real-time from your dashboard.',
      icon: '📦'
    },
    {
      number: '03',
      title: 'Process Orders',
      description: 'Receive and manage orders, dispatch products, and track deliveries across your distribution network.',
      icon: '🚚'
    },
    {
      number: '04',
      title: 'Track & Grow',
      description: 'Monitor sales, commissions, warranties, and analytics. Scale your battery business with data-driven insights.',
      icon: '📈'
    }
  ];

  return (
    <section id="how-it-works" className="how-it-works">
      <div className="how-it-works-container">
        <div className="how-it-works-header">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">Get started in 4 simple steps</p>
        </div>

        {/* Production Line Image */}
        <div className="production-showcase">
          <div className="production-image">
            <img src="/WhatsApp Image 2026-04-11 at 4.07.47 PM.jpeg" alt="KrineX Production Line" />
            <div className="image-overlay"></div>
          </div>
        </div>

        <div className="steps-container">
          {steps.map((step, index) => (
            <div key={index} className="step-card">
              <div className="step-number">{step.number}</div>
              <div className="step-icon">{step.icon}</div>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-description">{step.description}</p>
              {index < steps.length - 1 && <div className="step-connector"></div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
