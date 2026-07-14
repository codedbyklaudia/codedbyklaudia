import { useEffect, useState } from 'react';
import '../SASS/_testimonials.scss';

const testimonials = [
  {
    text: "Klaudia was an absolute pleasure to work with. She understood the brief instantly and delivered beyond expectations.",
    author: "Pawel Bielecki",
    role: "Business Owner"
  },
  {
    text: "Beautiful design, clean code, and great communication throughout the project. Outstanding work!",
    author: "Yash",
    role: "Synapse Film Director"
  },
  {
    text: "The app feels premium, modern, and exactly aligned with our game.",
    author: "H",
    role: "Game Designer"
  },
  {
    text: "Klaudia brought my vision to life with incredible attention to detail, and was very responsive to feedback!",
    author: "Henry Claud N'guetta",
    role: "VFX Arist"
  },
  {
    text: "Professional, creative, and delivers exceptional results every time.",
    author: "Pawel Bielecki",
    role: "Business Owner"
  },
  {
    text: "Her attention to user experience made all the difference to our project.",
    author: "Magda",
    role: "Product Manager"
  }
];

const Testimonials = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <section className={`testimonials-container ${isLoaded ? 'loaded' : ''}`}>
      <div className="testimonials-content">
        {/* Header */}
        <div className="testimonials-header">
          <h1 className="testimonials-greeting">KIND WORDS</h1>
          <p className="testimonials-subtitle">What my clients say about working with me</p>
        </div>

        {/* Scrolling Testimonials */}
        <div className="testimonials-marquee">
          <div className="testimonials-track">
            {[...testimonials, ...testimonials].map((item, index) => (
              <div className="testimonial-card" key={index}>
                <div className="quote-icon">❝</div>
                <p className="testimonial-text">{item.text}</p>
                <div className="testimonial-footer">
                  <div className="testimonial-author">
                    <strong>{item.author}</strong>
                    <span>{item.role}</span>
                  </div>
                  <div className="star-rating">
                    <span>⭐</span>
                    <span>⭐</span>
                    <span>⭐</span>
                    <span>⭐</span>
                    <span>⭐</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="testimonials-cta">
          <p>Want to work together?</p>
          <a href="/contact" className="testimonials-button">
            <span>Let's Talk</span>
            <img src="/images/icons/top-right.svg" alt="arrow" className="arrow-icon" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;