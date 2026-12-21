import { useNavigate } from 'react-router-dom';
import './benefits.css';
import { FiUsers, FiZap, FiGlobe, FiGift } from 'react-icons/fi';

const Benefits = () => {
  const navigate = useNavigate();
  const points = [
    { title: 'Learn & Grow', desc: 'Gain new skills and learn from industry experts.', Icon: FiUsers },
    { title: 'Real Impact', desc: 'Build solutions that create real-world impact.', Icon: FiZap },
    { title: 'Community', desc: 'Connect with like-minded innovators and creators.', Icon: FiGlobe },
    { title: 'Exciting Prizes', desc: 'Win amazing prizes, goodies, and rewards.', Icon: FiGift },
  ];

  return (
    <section className="benefits-section">
      <div className="benefits-left">
        <h2>Why Join HackVerse Hackathons?</h2>
        <p>Our hackathons are designed to help you learn, collaborate, and grow.</p>
        <button className="btn-join-now" type="button" onClick={() => navigate('/signup')}>Join Now &rarr;</button>
      </div>
      <div className="benefits-right">
        {points.map((p, idx) => (
          <div key={idx} className="benefit-item-box">
            <div className="benefit-icon-square"><p.Icon /></div>
            <h3>{p.title}</h3>
            <p>{p.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Benefits;
