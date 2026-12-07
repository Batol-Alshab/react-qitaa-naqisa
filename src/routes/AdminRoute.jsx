import { Link, Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

function AdminRoute({ children }) {
  const {
    user,
    isLoading,
    authError,
    restoreSession,
    logout,
  } = useAuth();

  if (isLoading) {
    return (
      <main className="min-h-screen bg-surface-900 p-6 text-center text-content-secondary">
        جارٍ التحقق من الحساب...
      </main>
    );
  }

  if (!user && authError) {
    return (
      <main
        className="min-h-screen bg-surface-900 p-6 text-content-primary"
        dir="rtl"
      >
        <section className="mx-auto mt-16 max-w-xl rounded-card border border-border bg-surface-800 p-6">
          <h1 className="mb-3 text-lg font-semibold">تعذر التحقق من الجلسة</h1>
          <p className="mb-5 text-content-secondary">{authError.message}</p>
          <div className="flex flex-wrap gap-3">
            <button className="btn-primary" onClick={restoreSession} type="button">
              إعادة المحاولة
            </button>
            <button className="btn-secondary" onClick={logout} type="button">
              تسجيل الخروج
            </button>
            <Link className="btn-secondary" to="/account-type">
              العودة لتسجيل الدخول
            </Link>
          </div>
        </section>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/account-type" replace />;
  }

  if (user.role !== "ADMIN") {
    const roleRoute =
      user.role === "CUSTOMER"
        ? "/customer/dashboard"
        : user.role === "BUSINESS_OWNER"
          ? "/workshop/dashboard"
          : "/account-type";
    return <Navigate to={roleRoute} replace />;
  }

  return children;
}

export default AdminRoute;
