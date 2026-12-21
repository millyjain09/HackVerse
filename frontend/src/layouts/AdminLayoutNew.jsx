import { Outlet } from "react-router-dom";
import Sidebar from "../components/admin/layout/Sidebar";
import { SidebarProvider } from "../features/admin/context/SidebarContext";
import "./AdminLayoutNew.css";
import "../styles/admin/admin-theme.css";
import "../styles/admin/admin-utilities.css";

function AdminLayoutContent() {
  return (
    <div className="circle-app-wrapper admin-theme">
      <div className="circle-outer-shell">
        <Sidebar />

        <div className="circle-main-column">
          <main className="circle-floating-panel">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  return (
    <SidebarProvider>
      <AdminLayoutContent />
    </SidebarProvider>
  );
}
