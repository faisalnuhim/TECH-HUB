import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/Auth/AutchContext";

const AdminRoute = () => {
  const { isAdmin } = useAuth();
  // Outlet = الصفحة المطلوبة
  return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
};

export default AdminRoute;