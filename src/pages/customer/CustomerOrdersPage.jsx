import { useEffect, useState } from "react";
import { ArrowLeft, Package, ShoppingBag } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import CustomerNavigation from "../../components/customer/CustomerNavigation";
import { getOrderById } from "../../services/orders.service";
import "./CustomerOrdersPage.css";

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

function getErrorMessage(error) {
  if (error?.name === "ApiError" && error.message) return error.message;
  return "تعذر تحميل بيانات الطلب من الخادم.";
}

function OrderDetails({ order }) {
  const currency = order.currency === "SYP" || !order.currency ? "ل.س" : order.currency;
  const createdAt = new Date(order.createdAt);
  const createdAtLabel = Number.isNaN(createdAt.getTime())
    ? "—"
    : createdAt.toLocaleString("ar-SY");

  return (
    <article className="orders-details-card">
      <div className="orders-details-banner">
        <span>{order.orderNumber}</span>
        <strong>{Number(order.totalAmount).toLocaleString("ar-SY")} {currency}</strong>
      </div>
      <div className="orders-details-info">
        <span className="orders-details-meta">
          رقم الطلب: <b>{order.id}</b> · {createdAtLabel}
        </span>
        <h2>{order.orderType === "READY_PRODUCTS" ? "طلب منتجات جاهزة" : order.orderType === "CUSTOM" ? "طلب تصنيع مخصص" : "نوع طلب غير معروف"}</h2>
        <div className="orders-details-badges">
          <span className="orders-status orders-status--progress">
            {orderStatuses[order.status] ?? "حالة غير معروفة"}
          </span>
        </div>
      </div>

      <section className="orders-quote">
        <div className="orders-quote-header">
          <div className="orders-quote-heading">
            <strong>المنتجات</strong>
            <small>الكميات والأسعار المسجلة لدى الخادم</small>
          </div>
          <span>{order.items?.length ?? 0} عناصر</span>
        </div>
        <div className="orders-quote-specs">
          {(order.items ?? []).map((item) => (
            <span key={item.id}>
              <small>{item.itemName || item.product?.name || "عنصر"}</small>
              <b>{item.quantity} × {Number(item.unitPrice).toLocaleString("ar-SY")} {currency}</b>
            </span>
          ))}
        </div>
      </section>

      <dl className="orders-server-order-details">
        <div><dt>العنوان</dt><dd>{order.deliveryAddress || "غير محدد"}</dd></div>
        <div><dt>ملاحظات</dt><dd>{order.notes || "لا توجد"}</dd></div>
        <div><dt>حالة الدفع</dt><dd>{paymentStatuses[order.payment?.status] ?? "لا يوجد سجل دفع"}</dd></div>
      </dl>
      {order.payment?.id && (
        <Link className="orders-primary-button" to={`/customer/payment/status/${order.payment.id}`}>
          عرض تفاصيل الدفع
        </Link>
      )}
    </article>
  );
}

function UnavailableOrderList() {
  return (
    <div className="orders-empty-layout">
      <section className="orders-empty-card">
        <div className="orders-empty-illustration"><Package size={24} /></div>
        <h2>قائمة الطلبات غير متاحة من الخادم</h2>
        <p>
          واجهة قائمة الطلبات مخصصة للإدارة فقط. يمكن عرض طلب محدد عبر رابط تفاصيله، لكن لا توجد حالياً واجهة آمنة لعرض جميع طلبات العميل.
        </p>
        <Link className="orders-primary-button" to="/customer/payments">
          <ShoppingBag size={14} /> عرض سجل المدفوعات
        </Link>
        <Link className="orders-secondary-button" to="/customer/catalog">تصفح المنتجات الجاهزة</Link>
      </section>
    </div>
  );
}

export default function CustomerOrdersPage() {
  const [searchParams] = useSearchParams();
  const requestedOrderId = searchParams.get("order");
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(requestedOrderId));
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;
    if (!requestedOrderId) {
      setOrder(null);
      setError("");
      setIsLoading(false);
      return () => { isCurrent = false; };
    }

    const loadOrder = async () => {
      setIsLoading(true);
      setError("");
      try {
        if (!/^\d+$/.test(requestedOrderId)) {
          throw new Error("معرّف الطلب غير صالح.");
        }
        const result = await getOrderById(requestedOrderId);
        if (isCurrent) setOrder(result);
      } catch (requestError) {
        if (isCurrent) {
          setOrder(null);
          setError(requestError?.name === "ApiError"
            ? getErrorMessage(requestError)
            : requestError.message);
        }
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    };
    loadOrder();
    return () => { isCurrent = false; };
  }, [requestedOrderId]);

  return (
    <div className="customer-dashboard orders-page" dir="rtl">
      <CustomerNavigation activePage="orders" />
      <main className="orders-main">
        <header className="orders-page-heading">
          <div>
            <span className="orders-page-eyebrow"><i /> سجل الطلبات</span>
            <h1>طلباتي</h1>
            <p>تعرض هذه الصفحة بيانات الطلب التي أعادها الخادم فقط.</p>
          </div>
          {requestedOrderId && (
            <Link to="/customer/payments" className="orders-primary-button">
              <ArrowLeft size={13} /> سجل المدفوعات
            </Link>
          )}
        </header>

        {isLoading ? (
          <section className="orders-empty-card" role="status">جارٍ تحميل الطلب...</section>
        ) : error ? (
          <section className="orders-empty-card" role="alert">
            <h2>تعذر عرض الطلب</h2>
            <p>{error}</p>
            <Link className="orders-secondary-button" to="/customer/payments">العودة إلى المدفوعات</Link>
          </section>
        ) : order ? (
          <div className="orders-content">
            <OrderDetails order={order} />
          </div>
        ) : (
          <UnavailableOrderList />
        )}
      </main>
    </div>
  );
}
