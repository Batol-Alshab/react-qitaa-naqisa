import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Box, CalendarDays, FileText } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import WorkshopNavigation from "../../components/workshop/WorkshopNavigation";
import { getOrderById } from "../../services/orders.service";
import "./WorkshopOrderDetailsPage.css";

const orderStatuses = {
  PENDING: "بانتظار المعالجة",
  CONFIRMED: "مؤكد",
  IN_PROGRESS: "قيد التنفيذ",
  READY: "جاهز للتسليم",
  OUT_FOR_DELIVERY: "خرج للتوصيل",
  DELIVERED: "تم التسليم",
  CANCELLED: "ملغي",
};

const paymentStatuses = {
  PENDING: "بانتظار الدفع",
  PROCESSING: "الدفع قيد المراجعة",
  PAID: "مدفوع",
  FAILED: "فشل الدفع",
  CANCELLED: "ملغى",
  REFUNDED: "مسترد",
};

function OrderContent({ order }) {
  const items = Array.isArray(order.items) ? order.items : [];
  const totalUnits = items.reduce((total, item) => total + Number(item.quantity || 0), 0);
  const currency = order.currency === "SYP" || !order.currency ? "ل.س" : order.currency;
  const createdAt = new Date(order.createdAt);
  const createdAtLabel = Number.isNaN(createdAt.getTime())
    ? "—"
    : createdAt.toLocaleString("ar-SY");

  return (
    <>
      <header className="workshop-order-details-heading">
        <div>
          <Link to="/workshop/orders"><ArrowRight size={12} /> العودة إلى الطلبات</Link>
          <h1>تفاصيل الطلب</h1>
        </div>
        <span className="workshop-order-details-status"><i /> {orderStatuses[order.status] || "حالة غير معروفة"}</span>
      </header>
      <div className="workshop-order-details-identity">
        <div>
          <small dir="ltr">#{order.orderNumber || order.id}</small>
          <strong>{order.orderType === "READY_PRODUCTS" ? "طلب منتجات جاهزة" : order.orderType === "CUSTOM" ? "طلب تصنيع مخصص" : "نوع الطلب غير معروف"}</strong>
        </div>
        <span><CalendarDays size={11} /> {createdAtLabel}</span>
        <span className="workshop-order-payment-state">{paymentStatuses[order.payment?.status] || "لا يوجد سجل دفع"}</span>
      </div>

      <div className="workshop-order-details-layout">
        <div className="workshop-order-details-column">
          <section className="workshop-order-details-panel">
            <header><h2>المنتجات المشمولة في الطلب</h2><span>{items.length} عناصر · {totalUnits} وحدات</span></header>
            {items.length ? (
              <div className="workshop-order-details-items">
                {items.map((item) => (
                  <article key={item.id}>
                    <span className="workshop-order-part-icon"><Box size={17} /></span>
                    <div className="workshop-order-part-copy">
                      <span>{item.itemName || item.product?.name || "عنصر"}</span>
                      <strong>{item.product?.name || item.itemName || "عنصر"}</strong>
                      <small>سعر الوحدة: {Number(item.unitPrice).toLocaleString("ar-SY")} {currency}</small>
                    </div>
                    <span className="workshop-order-part-quantity">الكمية: {Number(item.quantity || 0).toLocaleString("ar-SA")}</span>
                  </article>
                ))}
              </div>
            ) : (
              <div className="workshop-order-details-no-parts">لم يُرجع الخادم عناصر لهذا الطلب.</div>
            )}
          </section>
          <section className="workshop-order-details-panel workshop-order-delivery">
            <header><h2>بيانات الطلب والتوصيل</h2><span>من الخادم</span></header>
            <div>
              <span><small>عنوان التسليم</small><strong>{order.deliveryAddress || "غير محدد"}</strong></span>
              <span><small>ملاحظات</small><strong>{order.notes || "لا توجد"}</strong></span>
              <span><small>رقم الطلب</small><strong dir="ltr">{order.orderNumber || order.id}</strong></span>
            </div>
          </section>
        </div>

        <aside className="workshop-order-details-summary">
          <header><h2>ملخص الطلب</h2><span dir="ltr">#{order.id}</span></header>
          <dl>
            <div><dt>العناصر</dt><dd>{items.length}</dd></div>
            <div><dt>إجمالي الوحدات</dt><dd>{totalUnits}</dd></div>
            <div><dt>حالة الطلب</dt><dd>{orderStatuses[order.status] || "حالة غير معروفة"}</dd></div>
            <div className="is-total"><dt>قيمة الطلب</dt><dd>{Number(order.totalAmount).toLocaleString("ar-SY")} {currency}</dd></div>
          </dl>
          <p>هذه البيانات تعكس استجابة الخادم فقط. تواصل مع الإدارة للاستفسار عن تحديث الحالة أو السعر.</p>
          <Link to="/workshop/orders"><ArrowLeft size={11} /> العودة إلى الطلبات</Link>
        </aside>
      </div>
    </>
  );
}

export default function WorkshopOrderDetailsPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;
    const loadOrder = async () => {
      setOrder(null);
      setError("");
      if (!/^\d+$/.test(orderId || "")) {
        setError("معرّف الطلب غير صالح.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const result = await getOrderById(orderId);
        if (isCurrent) setOrder(result);
      } catch (requestError) {
        if (isCurrent) {
          setError(requestError?.name === "ApiError"
            ? requestError.message
            : "تعذر تحميل بيانات الطلب من الخادم.");
        }
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    };

    loadOrder();
    return () => { isCurrent = false; };
  }, [orderId]);

  return (
    <div className="workshop-order-details-page" dir="rtl">
      <WorkshopNavigation activePage="orders" />
      <main className="workshop-order-details-main">
        {isLoading ? (
          <section className="workshop-order-details-empty" role="status">جارٍ تحميل الطلب من الخادم...</section>
        ) : error ? (
          <section className="workshop-order-details-empty" role="alert">
            <span><FileText size={19} /></span>
            <h2>تعذر عرض الطلب</h2>
            <p>{error}</p>
            <Link className="is-primary" to="/workshop/orders">العودة إلى طلبات الورشة</Link>
          </section>
        ) : order ? (
          <OrderContent order={order} />
        ) : null}
      </main>
    </div>
  );
}
