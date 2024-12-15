import { Navigate, Outlet } from "react-router-dom";
import { ROLE_TYPES } from "../enums/roleEnums";

interface RoleBasedRouteProps {
  allowedRoles: ROLE_TYPES[];
}

const RoleBasedRoute: React.FC<RoleBasedRouteProps> = ({ allowedRoles }) => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role') as ROLE_TYPES;
  if (!token) {
    return <Navigate to="/" replace />; // Redirect if not logged in
  }

  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />; // Redirect if role is not allowed
  }

  return <Outlet />;
};

export default RoleBasedRoute;
