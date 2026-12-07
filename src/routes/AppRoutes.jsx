
import { lazy, Suspense, useContext } from "react";
import { Routes, Route } from "react-router-dom";
import LandingPage from "../pages/LandingPage";
import AccountTypeSelectionPage from "../pages/AccountTypeSelectionPage";
import CustomerDashboardPage from "../pages/customer/CustomerDashboardPage";
import CustomerCatalogPage from "../pages/customer/CustomerCatalogPage";
import CustomerOrdersPage from "../pages/customer/CustomerOrdersPage";
import CustomerCustomRequestPage from "../pages/customer/CustomerCustomRequestPage";
import CustomerCartPage from "../pages/customer/CustomerCartPage";
import CustomerAccountPage from "../pages/customer/CustomerAccountPage";
import CustomerNotificationsPage from "../pages/customer/CustomerNotificationsPage";
import CustomerRequestSuccessPage from "../pages/customer/CustomerRequestSuccessPage";
import CustomerPaymentPage from "../pages/customer/CustomerPaymentPage";
import CustomerPaymentStatusPage from "../pages/customer/CustomerPaymentStatusPage";
import CustomerPaymentsPage from "../pages/customer/CustomerPaymentsPage";
import CustomerPointsPage from "../pages/customer/CustomerPointsPage";
import NotFoundPage from "../pages/NotFoundPage";
import AuthContext from "../context/AuthContextValue";
import AdminRoute from "./AdminRoute";
import RoleRoute from "./RoleRoute";

const WorkshopSubscriptionPaymentPage = lazy(() => import("../pages/WorkshopSubscriptionPaymentPage"));
const WorkshopDashboardPage = lazy(() => import("../pages/workshop/WorkshopDashboardPage"));
const WorkshopAccountPage = lazy(() => import("../pages/workshop/WorkshopAccountPage"));
const WorkshopPlansPage = lazy(() => import("../pages/workshop/WorkshopPlansPage"));
const WorkshopOrderDetailsPage = lazy(() => import("../pages/workshop/WorkshopOrderDetailsPage"));
const WorkshopOrdersPage = lazy(() => import("../pages/workshop/WorkshopOrdersPage"));
const WorkshopReadyProductsPage = lazy(() => import("../pages/workshop/WorkshopReadyProductsPage"));
const WorkshopCartPage = lazy(() => import("../pages/workshop/WorkshopCartPage"));
const WorkshopRequestPage = lazy(() => import("../pages/workshop/WorkshopRequestPage"));
const WorkshopRequestReviewPage = lazy(() => import("../pages/workshop/WorkshopRequestReviewPage"));
const AdminDashboardPage = lazy(() => import("../pages/admin/AdminDashboardPage"));
const AdminPreviewPage = import.meta.env.DEV
  ? lazy(() => import("../pages/admin/AdminPreviewPage"))
  : null;

function DemoSessionNotice() {
  const auth = useContext(AuthContext);
  const isDemoSession = auth?.isDemoSession;
  if (!isDemoSession) return null;

  return (
    <div
      className="sticky top-0 z-[100] border-b border-[#927229] bg-[#332a14] px-3 py-2 text-center text-xs text-[#f2d074]"
      dir="rtl"
      role="status"
    >
      وضع عرض تجريبي محلي — لا يتم الاتصال بالخادم ولا تُحفظ أو تُنفذ عمليات فعلية.
    </div>
  );
}

function AppRoutes() {
  return (
    <>
      <DemoSessionNotice />
      <Suspense fallback={<div className="min-h-screen bg-[#141819] p-6 text-center text-[#929c9e]" role="status">جارٍ تحميل الصفحة...</div>}>
        <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/account-type" element={<AccountTypeSelectionPage />} />

        <Route element={<RoleRoute allowedRoles={["CUSTOMER"]} />}>
          <Route path="/customer/dashboard" element={<CustomerDashboardPage />} />
          <Route path="/customer/catalog" element={<CustomerCatalogPage />} />
          <Route path="/customer/orders" element={<CustomerOrdersPage />} />
          <Route path="/customer/requests/new" element={<CustomerCustomRequestPage />} />
          <Route path="/customer/requests/success/:orderId" element={<CustomerRequestSuccessPage />} />
          <Route path="/customer/cart" element={<CustomerCartPage />} />
          <Route path="/customer/account" element={<CustomerAccountPage />} />
          <Route path="/customer/notifications" element={<CustomerNotificationsPage />} />
          <Route path="/customer/payment" element={<CustomerPaymentPage />} />
          <Route path="/customer/payment/status/:paymentId" element={<CustomerPaymentStatusPage />} />
          <Route path="/customer/payments" element={<CustomerPaymentsPage />} />
          <Route path="/customer/points" element={<CustomerPointsPage />} />
        </Route>

        <Route element={<RoleRoute allowedRoles={["BUSINESS_OWNER"]} />}>
          <Route path="/workshop/dashboard" element={<WorkshopDashboardPage />} />
          <Route path="/workshop/account" element={<WorkshopAccountPage />} />
          <Route path="/workshop/orders" element={<WorkshopOrdersPage />} />
          <Route path="/workshop/orders/:orderId" element={<WorkshopOrderDetailsPage />} />
          <Route path="/workshop/products" element={<WorkshopReadyProductsPage />} />
          <Route path="/workshop/cart" element={<WorkshopCartPage />} />
          <Route path="/workshop/requests/new" element={<WorkshopRequestPage />} />
          <Route path="/workshop/requests/review" element={<WorkshopRequestReviewPage />} />
          <Route path="/workshop/plans" element={<WorkshopPlansPage />} />
          <Route path="/workshop/payment" element={<WorkshopSubscriptionPaymentPage />} />
        </Route>
        {import.meta.env.DEV && (
          <Route path="/admin-preview/*" element={<AdminPreviewPage />} />
        )}
        <Route
          path="/admin/*"
          element={
            <AdminRoute>
              <AdminDashboardPage />
            </AdminRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default AppRoutes;
