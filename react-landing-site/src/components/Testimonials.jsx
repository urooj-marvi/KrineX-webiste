import './Testimonials.css';

const Testimonials = () => {
  const testimonials = [
    {
      name: "Ahmed Khan",
      role: "Factory Manager, Karachi",
      text: "KrineX has streamlined our entire battery distribution process. Excellent platform!",
      avatar: "👨‍💼"
    },
    {
      name: "Fatima Ali",
      role: "Shopkeeper, Lahore",
      text: "Easy to manage inventory and orders. My customers love the quality batteries!",
      avatar: "👩‍💼"
    },
    {
      name: "Hassan Raza",
      role: "Installer, Islamabad",
      text: "Reliable supply and great support. KrineX makes my installation work seamless!",
      avatar: "👨‍🔧"
    }
  ];

  return (
    <section id="testimonials" className="testimonials">
      <div className="testimonials-container">
        <h2 className="section-title">What Our Partners Say</h2>
        <p className="section-subtitle">Trusted by thousands across Pakistan</p>
        
        <div className="testimonials-grid">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="testimonial-card">
              <div className="testimonial-avatar">{testimonial.avatar}</div>
              <p className="testimonial-text">"{testimonial.text}"</p>
              <h4 className="testimonial-name">{testimonial.name}</h4>
              <p className="testimonial-role">{testimonial.role}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
