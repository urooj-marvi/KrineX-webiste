import './Hero.css';

const Hero = ({ onNavigate }) => {
  return (
    <section id="home" className="hero">
      <div className="hero-content">
        <h1 className="hero-title">
          Power Your Future with KrineX
        </h1>
        <p className="hero-subtitle">
          Premium lithium batteries from trusted manufacturers worldwide
        </p>
        
      </div>
      <div className="hero-decoration">
        <div className="circle circle-1"></div>
        <div className="circle circle-2"></div>
        <div className="circle circle-3"></div>
      </div>
    </section>
  );
};

export default Hero;
