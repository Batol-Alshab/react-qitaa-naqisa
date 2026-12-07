import { Bell } from "lucide-react";
import CustomerNavigation from "../../components/customer/CustomerNavigation";
import "./CustomerNotificationsPage.css";

export default function CustomerNotificationsPage() {
  return (
    <div className="customer-notifications-page" dir="rtl">
      <CustomerNavigation activePage="notifications" />
      <main className="notifications-main">
        <header className="notifications-page-heading">
          <div>
            <div className="notifications-title-row">
              <h1>مركز التنبيهات</h1>
              <span>غير متاح</span>
            </div>
            <p>لن نعرض إشعارات محلية على أنها تحديثات فعلية لطلباتك.</p>
          </div>
        </header>
        <section className="notifications-list" aria-label="حالة التنبيهات">
          <div className="notifications-empty">
            <span className="notifications-empty-icon"><Bell size={18} /></span>
            <h2>خدمة الإشعارات غير جاهزة</h2>
            <p>
              واجهة الخادم الحالية تعيد نصوصاً ثابتة ولا توفر إشعارات خاصة بالمستخدم أو حالة قراءة موثوقة؛ لم نرسل طلباً أو نعرض بيانات تجريبية.
            </p>
            <div className="notifications-empty-actions">
              <a href="/customer/dashboard">العودة إلى الرئيسية</a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
