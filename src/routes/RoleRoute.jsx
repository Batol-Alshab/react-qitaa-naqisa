import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";

const roleHome = {
  ADMIN: "/admin/dashboard",
  CUSTOMER: "/customer/dashboard",
  BUSINESS_OWNER: "/workshop/dashboard",
};

function RoleRoute({ allowedRoles }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <main
        className="min-h-screen bg-surface-900 p-6 text-center text-content-secondary"
        dir="rtl"
        role="status"
      >
        جارٍ التحقق من الحساب...
      </main>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/account-type"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={roleHome[user.role] ?? "/account-type"} replace />;
  }

  return <Outlet />;
}

export default RoleRoute;
