import { ClipboardList, CreditCard, Grid2X2, Store } from "lucide-react";
import { Link } from "react-router-dom";
import WorkshopNavigation from "../../components/workshop/WorkshopNavigation";
import "./WorkshopDashboardPage.css";

export default function WorkshopDashboardPage() {
  return (
    <div className="workshop-dashboard-page" dir="rtl">
      <WorkshopNavigation activePage="dashboard" />
      <main className="workshop-dashboard-main">
        <div className="workshop-dashboard-breadcrumb">
          <span>حساب الورشة</span><i aria-hidden="true" /><span>الرئيسية</span>
        </div>

        <section className="workshop-state-banner">
          <span className="workshop-state-banner-icon"><Store size={23} /></span>
          <div className="workshop-state-banner-copy">
            <span className="workshop-state-badge">حالة الاعتماد غير متاحة</span>
            <h1>لوحة الورشة</h1>
            <p>
              لا يوفر Backend الحالي واجهة لقراءة حالة اعتماد الورشة أو إحصائياتها. لذلك لا يمكن تأكيد حالة الحساب أو عرض أرقام محلية على أنها بيانات فعلية.
            </p>
            <div className="workshop-state-banner-actions">
              <Link className="is-primary" to="/workshop/plans"><CreditCard size={13} /> عرض الخطط والاشتراكات</Link>
              <Link to="/workshop/account">إدارة الحساب</Link>
            </div>
          </div>
        </section>

        <div className="workshop-state-grid">
          <section className="workshop-state-panel">
            <header className="workshop-state-panel-heading">
              <h2>الطلبات</h2>
              <span className="workshop-locked-label">حسب الصلاحيات الحالية</span>
            </header>
            <div className="workshop-dashboard-empty">
              <span><ClipboardList size={18} /></span>
              <strong>قائمة الطلبات غير متاحة للورشة</strong>
              <p>واجهة GET /orders مخصصة للإدارة. يمكنك فتح طلب محدد إذا كان لديك رقمه.</p>
              <Link to="/workshop/orders">الانتقال إلى الطلبات</Link>
            </div>
          </section>

          <section className="workshop-state-panel">
            <header className="workshop-state-panel-heading">
              <h2>المنتجات الجاهزة</h2>
              <span className="workshop-locked-label">من الخادم</span>
            </header>
            <div className="workshop-dashboard-empty">
              <span><Grid2X2 size={18} /></span>
              <strong>عرض كتالوج المنتجات</strong>
              <p>تُحمّل المنتجات من API عند فتح الكتالوج. لن تظهر بيانات بديلة عند تعذر الاتصال.</p>
              <Link to="/workshop/products">فتح المنتجات الجاهزة</Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
