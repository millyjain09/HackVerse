import "./HackathonCard.css";
import { FiCalendar, FiUsers } from "react-icons/fi";

const HackathonCard = ({
  title = "Code the Future",
  description = "",
  image = "https://as1.ftcdn.net/v2/jpg/05/77/04/14/1000_F_577041412_9A0YnuYIe5oSNSjWMuYwmzjw7vGqXq69.jpg",
  status = "Upcoming",
  date = "",
  participants = "",
}) => {
  return (
    <div className="hackathon-card">
      <div className="card-image">
        <img src={image} alt={title} loading="lazy" />

        <span className={`status ${status.toLowerCase().replace(/\s+/g,"-")}`}>
          {status}
        </span>

        <div className="card-overlay">
          <h2>{title}</h2>
          <span>2026</span>
        </div>
      </div>

      <div className="card-body">
        <h3>{title}</h3>
        <p>{description}</p>
        <div className="card-footer">
          <div><FiCalendar /> {date}</div>
          <div><FiUsers /> {participants}</div>
        </div>
      </div>
    </div>
  );
};

export default HackathonCard;
