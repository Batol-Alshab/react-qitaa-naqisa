import { Award, CircleHelp, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import CustomerNavigation from "../../components/customer/CustomerNavigation";
import "./CustomerPointsPage.css";

export default function CustomerPointsPage() {
  return (
    <div className="customer-dashboard points-page" dir="rtl">
      <CustomerNavigation activePage="points" />
      <main className="customer-points-main">
        <header className="customer-points-heading">
          <div>
            <h1>نقاطي</h1>
            <p>رصيد النقاط وسجل الحركات يحتاجان إلى API من الخادم.</p>
          </div>
          <span className="customer-points-heading-icon"><Award size={20} /></span>
        </header>

        <section className="customer-points-balance">
          <div className="customer-points-balance-copy">
            <span>رصيدك الحالي</span>
            <strong>— <small>غير متاح</small></strong>
            <p>لم يوفر الخادم نقطة نهاية لقراءة رصيد النقاط؛ لم نستخدم رصيداً محلياً تجريبياً.</p>
          </div>
          <div className="customer-points-progress">
            <div className="customer-points-progress-label">
              <CircleHelp size={13} />
              <span>لا يمكن التحقق من حد الاستبدال حالياً</span>
            </div>
          </div>
        </section>

        <section className="customer-points-panel">
          <header className="customer-points-panel-heading">
            <div>
              <h2>سجل النقاط</h2>
              <p>لا يوجد endpoint في Backend لعرض أو تعديل رصيد النقاط.</p>
            </div>
            <span>غير متاح</span>
          </header>
          <div className="customer-points-empty">
            <span><Wallet size={19} /></span>
            <strong>تعذر تحميل سجل النقاط</strong>
            <p>لا تُعرض نقاط أو مكافآت محلية باعتبارها رصيداً فعلياً.</p>
            <Link to="/customer/catalog">تصفح المنتجات</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
