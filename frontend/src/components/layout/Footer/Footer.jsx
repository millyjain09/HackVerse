import { useState } from 'react';
import { Link } from 'react-router-dom';
import './footer.css';
import { FaXTwitter, FaInstagram, FaLinkedinIn, FaGithub } from 'react-icons/fa6';
import Logo from '../Logo/Logo';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <div className="footer-wrapper">
      <footer className="footer">
        <div className="footer-top">
          <div className="footer-brand-column">
            <div className="footer-brand-logo">
              <Logo size={34} />
              <span className="footer-brand-name">HACKVERSE</span>
            </div>
            <p className="footer-description">
              Empowering innovators to build the future through collaboration, creativity, and code.
            </p>
            <div className="social-row">
              <a href="#twitter" aria-label="X (Twitter)"><FaXTwitter /></a>
              <a href="#linkedin" aria-label="LinkedIn"><FaLinkedinIn /></a>
              <a href="#github" aria-label="GitHub"><FaGithub /></a>
              <a href="#instagram" aria-label="Instagram"><FaInstagram /></a>
            </div>
          </div>

          <div className="footer-links-column">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/hackathons">Hackathons</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          <div className="footer-links-column">
            <h4>Resources</h4>
            <ul>
              <li><a href="#guidelines">Rules &amp; Guidelines</a></li>
              <li><a href="#faq">FAQ</a></li>
              <li><a href="#support">Help Center</a></li>
              <li><a href="#privacy">Privacy Policy</a></li>
            </ul>
          </div>

          <div className="footer-newsletter-column">
            <h4>Stay Connected</h4>
            <p>Get the latest hackathon updates and news delivered straight to your inbox.</p>
            <form className="newsletter-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-label="Email subscription address"
              />
              <button type="submit">Subscribe</button>
            </form>
            {subscribed && <p className="newsletter-success">Thank you for subscribing!</p>}
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 HackVerse. All rights reserved.</p>
          <div className="footer-bottom-links">
            <a href="#terms">Terms</a>
            <a href="#privacy">Privacy</a>
            <a href="#cookies">Cookies</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Footer;
