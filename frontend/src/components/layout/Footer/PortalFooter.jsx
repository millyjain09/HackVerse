import { Link } from "react-router-dom";
import Logo from "../Logo/Logo";

export default function PortalFooter() {
  return (
    <footer
      style={{
        background: "linear-gradient(145deg, #10284B 0%, #0A1B36 100%)",
        color: "#C3D4EA",
        borderRadius: "24px",
        padding: "20px 26px",
        marginTop: "12px",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        boxShadow: "0 16px 38px -12px rgba(10, 27, 54, 0.35)",
      }}
      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
    >
      <div className="flex items-center gap-3">
        <Logo size={30} />
        <div>
          <div className="text-sm font-extrabold text-white tracking-wide">
            HACKVERSE
          </div>
          <div className="text-[11px] text-[#9FB5D2]">
            © 2026 HackVerse. Build. Innovate. Inspire.
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#C3D4EA]">
        <Link to="/" className="hover:text-white transition-colors">
          Home
        </Link>
        <Link to="/hackathons" className="hover:text-white transition-colors">
          Hackathons
        </Link>
        <Link to="/about" className="hover:text-white transition-colors">
          Guidelines
        </Link>
        <Link to="/contact" className="hover:text-white transition-colors">
          Support
        </Link>
      </div>
    </footer>
  );
}
