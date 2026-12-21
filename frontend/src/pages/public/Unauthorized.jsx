import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react";

function Unauthorized() {
  return (
    <div
      className="d-flex align-items-center justify-content-center min-vh-100 p-4"
      style={{
        background: 'linear-gradient(155deg, #E8EEF6 0%, #F2F6FB 55%, #E5EDF7 100%)'
      }}
    >
      <div
        className="text-center p-5 circle-card"
        style={{
          maxWidth: '500px',
          width: '100%',
          background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.94) 0%, rgba(227, 239, 253, 0.78) 100%)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(196, 217, 242, 0.9)',
          borderRadius: '28px',
          boxShadow: '0 20px 50px rgba(14, 35, 66, 0.1)'
        }}
      >
        <div
          className="mx-auto mb-4 d-flex align-items-center justify-content-center"
          style={{
            width: '72px',
            height: '72px',
            borderRadius: '50%',
            background: '#FEE2E2',
            color: '#DC2626'
          }}
        >
          <ShieldAlert size={36} />
        </div>

        <h1 className="h3 fw-bold mb-2" style={{ color: '#0E2342' }}>Access Restricted</h1>

        <p className="small mb-4" style={{ color: '#5E7594' }}>
          You don't have authorization or role permissions to access this page. Please return to the homepage or sign in with an authorized account.
        </p>

        <Link
          to="/"
          className="circle-btn-primary d-inline-flex align-items-center gap-2 py-2.5 px-5 text-decoration-none"
        >
          <ArrowLeft size={16} /> Return to Home
        </Link>
      </div>
    </div>
  );
}

export default Unauthorized;
