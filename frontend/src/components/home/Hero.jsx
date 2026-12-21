import { useNavigate } from 'react-router-dom';
import './hero.css';

const Hero = () => {
  const navigate = useNavigate();

  return (
    <section className="hero-section">
      <div className="hero-inner">
      <div className="hero-content">
        <h1 className="hero-title">
          Build. Innovate.<br />
          <span className="accent-text">Inspire.</span>
        </h1>
        <p className="hero-subtitle">
          HackVerse is your gateway to exciting hackathons, collaboration, and innovation.
          <span className="highlight-text"> Compete. Learn. Create Impact.</span>
        </p>

        <div className="hero-actions">
          <button className="btn-primary" type="button" onClick={() => navigate('/explorer')}>Explore Hackathons &rarr;</button>
          <button className="btn-secondary" type="button" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>
            How It Works <span className="play-icon">&#9658;</span>
          </button>
        </div>

        <div className="hero-features">
          <div className="feature-pill">
            <span className="pill-icon">🏆</span>
            <div>
              <strong>Exciting Prizes</strong>
              <p>Win amazing rewards</p>
            </div>
          </div>
          <div className="feature-pill">
            <span className="pill-icon">👥</span>
            <div>
              <strong>Learn &amp; Network</strong>
              <p>Connect with experts</p>
            </div>
          </div>
          <div className="feature-pill">
            <span className="pill-icon">&lt;/&gt;</span>
            <div>
              <strong>Build Real Solutions</strong>
              <p>Solve real-world problems</p>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-graphic-container">
        <div className="abstract-card main-card wobble-slow">
          <div className="card-header-mock">
            <span>Live Hackathon Sprint 2026</span>
          </div>
          <div className="card-body-mock">
            <div className="mock-line accent" style={{ width: '80%' }}></div>
            <div className="mock-line" style={{ width: '60%' }}></div>
            <div className="mock-line" style={{ width: '40%' }}></div>
          </div>
        </div>

        <div className="abstract-card floating-card-left wobble-medium"></div>
        <div className="abstract-card floating-card-right wobble-fast">
          <span>&lt;/&gt;</span>
        </div>
      </div>
      </div>
    </section>
  );
};

export default Hero;
