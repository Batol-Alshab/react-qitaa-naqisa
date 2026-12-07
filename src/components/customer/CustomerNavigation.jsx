import { useEffect, useState } from "react";
import {
  Bell,
  Grid2X2,
  Home,
  Package,
  Plus,
  ShoppingCart,
} from "lucide-react";
import logo from "../../assets/images/Group (1).svg";
import {
  customerCartChangeEvent,
  getCustomerCart,
  getCustomerCartCount,
} from "../../utils/customerCart";
import {
  customerWorkspaceChangeEvent,
  getCustomerWorkspace,
} from "../../utils/customerWorkspace";
import "./CustomerNavigation.css";

export default function CustomerNavigation({ activePage }) {
  const [cartCount, setCartCount] = useState(() => getCustomerCartCount());
  const [workspace, setWorkspace] = useState(() => getCustomerWorkspace());
  const unreadNotifications = workspace.notifications.filter((notification) => notification.unread).length;

  useEffect(() => {
    const updateCartCount = () => setCartCount(getCustomerCartCount(getCustomerCart()));
    const updateWorkspace = () => setWorkspace(getCustomerWorkspace());
    window.addEventListener(customerCartChangeEvent, updateCartCount);
    window.addEventListener(customerWorkspaceChangeEvent, updateWorkspace);
    return () => {
      window.removeEventListener(customerCartChangeEvent, updateCartCount);
      window.removeEventListener(customerWorkspaceChangeEvent, updateWorkspace);
    };
  }, []);

  return (
    <>
      <header className="customer-header">
        <a className="customer-brand" href="/" aria-label="قطعة ناقصة - الرئيسية">
          <img src={logo} alt="" />
          <span className="customer-brand-copy">
            <strong>قطعة ناقصة</strong>
            <small>للطباعة ثلاثية الأبعاد</small>
          </span>
        </a>

        <nav className="customer-main-nav" aria-label="التنقل الرئيسي">
          <a
            className={activePage === "dashboard" ? "is-current" : ""}
            href="/customer/dashboard"
            aria-current={activePage === "dashboard" ? "page" : undefined}
          >
            الرئيسية
          </a>
          <a
            className={activePage === "orders" ? "is-current" : ""}
            href="/customer/orders"
            aria-current={activePage === "orders" ? "page" : undefined}
          >
            طلباتي
          </a>
          <a
            className={activePage === "catalog" ? "is-current" : ""}
            href="/customer/catalog"
            aria-current={activePage === "catalog" ? "page" : undefined}
          >
            الكتالوج
          </a>
          <a
            className={`customer-nav-notifications${activePage === "notifications" ? " is-current" : ""}`}
            href="/customer/notifications"
            aria-current={activePage === "notifications" ? "page" : undefined}
          >
            التنبيهات
            {unreadNotifications > 0 && <span className="customer-nav-dot" aria-label={`${unreadNotifications} تنبيهات غير مقروءة`} />}
          </a>
        </nav>

        <div className="customer-header-actions">
          <a
            className={`customer-header-new-order${activePage === "request" ? " is-current" : ""}`}
            href="/customer/requests/new"
            aria-current={activePage === "request" ? "page" : undefined}
          >
            <Plus size={14} /> صمم طلبك الآن
          </a>
          <a
            className={`customer-cart${activePage === "cart" ? " is-current" : ""}`}
            href="/customer/cart"
            aria-label={`سلة المشتريات: ${cartCount}`}
            aria-current={activePage === "cart" ? "page" : undefined}
          >
            <ShoppingCart size={15} />
            <span>{cartCount}</span>
          </a>
          <a
            className={`customer-account${activePage === "account" ? " is-current" : ""}`}
            href="/customer/account"
            aria-label={`حسابي: ${workspace.profile.name}`}
          >
            <span>حسابي</span>
            <span className="customer-account-avatar" aria-hidden="true">
              {workspace.profile.name?.trim().charAt(0) || "أ"}
            </span>
          </a>
        </div>
      </header>

      <nav className="customer-mobile-nav" aria-label="التنقل السفلي">
        <a
          href="/customer/dashboard"
          className={activePage === "dashboard" ? "is-current" : ""}
          aria-current={activePage === "dashboard" ? "page" : undefined}
        >
          <Home size={16} /><span>الرئيسية</span>
        </a>
        <a
          href="/customer/orders"
          className={activePage === "orders" ? "is-current" : ""}
          aria-current={activePage === "orders" ? "page" : undefined}
        >
          <Package size={16} /><span>طلباتي</span>
        </a>
        <a className="customer-mobile-add" href="/customer/requests/new" aria-label="صمم طلبك">
          <Plus size={22} />
          <span>صمم</span>
        </a>
        <a
          href="/customer/catalog"
          className={activePage === "catalog" ? "is-current" : ""}
          aria-current={activePage === "catalog" ? "page" : undefined}
        >
          <Grid2X2 size={16} /><span>الكتالوج</span>
        </a>
        <a
          href="/customer/notifications"
          className={activePage === "notifications" ? "is-current" : ""}
          aria-current={activePage === "notifications" ? "page" : undefined}
        >
          <Bell size={16} /><span>التنبيهات</span>
          {unreadNotifications > 0 && <i className="customer-nav-dot" aria-label={`${unreadNotifications} تنبيهات غير مقروءة`} />}
        </a>
      </nav>
    </>
  );
}
