import {
  CalendarDays,
  ClipboardList,
  Grid2X2,
  Home,
  Plus,
  Store,
} from "lucide-react";
import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import logo from "../../assets/images/Group (1).svg";
import "./WorkshopNavigation.css";

const approvalLabels = {
  pending: "بانتظار موافقة الإدارة",
  rejected: "طلب الاعتماد مرفوض",
  approved: "تم اعتماد الورشة",
};

export default function WorkshopNavigation({ activePage = "dashboard" }) {
  const { user } = useAuth();
  const status = "unknown";

  return (
    <>
      <header className="workshop-header">
        <Link className="workshop-brand" to="/" aria-label="قطعة ناقصة - الرئيسية">
          <img src={logo} alt="" />
          <span>قطعة ناقصة</span>
        </Link>
        <nav className="workshop-main-nav" aria-label="تنقل الورشة">
          <Link className={activePage === "dashboard" ? "is-current" : ""} to="/workshop/dashboard">
            <Home size={14} /> الرئيسية
          </Link>
          <Link className={activePage === "products" ? "is-current" : ""} to="/workshop/products">
            <Grid2X2 size={14} /> المنتجات الجاهزة
          </Link>
          <Link className={activePage === "orders" ? "is-current" : ""} to="/workshop/orders">
            <ClipboardList size={14} /> طلبات الورشة
          </Link>
          <Link className={activePage === "plans" ? "is-current" : ""} to="/workshop/plans">
            <CalendarDays size={14} /> الخطط الشهرية
          </Link>
        </nav>
        <div className="workshop-header-actions">
          <span className={`workshop-approval-chip is-${status}`}>
            <i /> {approvalLabels[status] ?? "حالة الاعتماد غير معروفة"}
          </span>
          <Link className={`workshop-account-chip${activePage === "account" ? " is-current" : ""}`} to="/workshop/account" aria-label="حساب الورشة">
            <Store size={13} />
            <span>{user?.fullName || user?.name || "حساب الورشة"}</span>
          </Link>
        </div>
      </header>

      <nav className="workshop-mobile-nav" aria-label="التنقل السفلي للورشة">
        <Link className={activePage === "dashboard" ? "is-current" : ""} to="/workshop/dashboard">
          <Home size={16} /><span>الرئيسية</span>
        </Link>
        <Link className={activePage === "orders" ? "is-current" : ""} to="/workshop/orders">
          <ClipboardList size={16} /><span>الطلبات</span>
        </Link>
        <Link className="workshop-mobile-add" to="/workshop/requests/new" aria-label="طلب تصنيع جديد">
          <Plus size={19} />
        </Link>
        <Link className={activePage === "products" ? "is-current" : ""} to="/workshop/products">
          <Grid2X2 size={16} /><span>المنتجات</span>
        </Link>
        <Link className={activePage === "plans" ? "is-current" : ""} to="/workshop/plans">
          <CalendarDays size={16} /><span>الخطط</span>
        </Link>
      </nav>
    </>
  );
}
