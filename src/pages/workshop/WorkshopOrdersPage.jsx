import { useState } from "react";
import { ClipboardList, FileText } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import WorkshopNavigation from "../../components/workshop/WorkshopNavigation";
import "./WorkshopOrdersPage.css";

export default function WorkshopOrdersPage() {
  const [orderId, setOrderId] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const openOrder = (event) => {
    event.preventDefault();
    const normalizedId = orderId.trim();
    if (!/^\d+$/.test(normalizedId)) {
      setError("أدخل رقم طلب صحيحاً.");
      return;
    }
    setError("");
    navigate(`/workshop/orders/${encodeURIComponent(normalizedId)}`);
  };

  return (
    <div className="workshop-orders-page" dir="rtl">
      <WorkshopNavigation activePage="orders" />
      <main className="workshop-orders-main">
        <div className="workshop-orders-breadcrumb"><span>حساب الورشة</span><i /> طلبات الورشة</div>
        <header className="workshop-orders-page-heading">
          <div>
            <span className="workshop-orders-eyebrow"><ClipboardList size={13} /> إدارة الطلبات</span>
            <h1>طلبات الورشة</h1>
            <p>يمكن عرض تفاصيل الطلب عند معرفة رقمه.</p>
          </div>
          <Link to="/workshop/products">تصفح المنتجات الجاهزة</Link>
        </header>

        <section className="workshop-orders-empty">
          <span><FileText size={21} /></span>
          <h2>قائمة الطلبات غير متاحة للورشة</h2>
          <p>
            واجهة GET /orders مخصصة للإدارة. يمكنك عرض طلب تملكه عبر GET /orders/:id، كما ستنتقل تلقائياً إلى تفاصيل الطلب بعد إرساله بنجاح.
          </p>
          <form className="workshop-orders-order-lookup" onSubmit={openOrder}>
            <label htmlFor="workshop-order-id">رقم الطلب</label>
            <div>
              <input
                id="workshop-order-id"
                inputMode="numeric"
                value={orderId}
                onChange={(event) => setOrderId(event.target.value)}
                placeholder="مثال: 123"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "workshop-order-id-error" : undefined}
              />
              <button type="submit">عرض التفاصيل</button>
            </div>
            {error && <small id="workshop-order-id-error" role="alert">{error}</small>}
          </form>
        </section>
      </main>
    </div>
  );
}
