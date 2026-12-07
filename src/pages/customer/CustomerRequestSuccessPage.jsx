import { useEffect, useState } from "react";
import { AlertCircle, Check, Package } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import CustomerNavigation from "../../components/customer/CustomerNavigation";
import { getOrderById } from "../../services/orders.service";
import "./CustomerRequestSuccessPage.css";

const orderStatuses = {
  PENDING: "بانتظار المعالجة",
  CONFIRMED: "مؤكد",
  IN_PROGRESS: "قيد التنفيذ",
  READY: "جاهز للتسليم",
  OUT_FOR_DELIVERY: "خرج للتوصيل",
  DELIVERED: "تم التسليم",
  CANCELLED: "ملغي",
};

export default function CustomerRequestSuccessPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;
    const loadOrder = async () => {
      try {
        if (!/^\d+$/.test(orderId || "")) {
          throw new Error("معرّف الطلب غير صالح؛ لا يوجد سجل فعلي لهذا الرابط.");
        }
        const result = await getOrderById(orderId);
        if (isCurrent) setOrder(result);
      } catch (requestError) {
        if (isCurrent) {
          setError(requestError?.name === "ApiError"
            ? requestError.message
            : requestError.message);
        }
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    };
    loadOrder();
    return () => { isCurrent = false; };
  }, [orderId]);

  const isCustomRequest = order?.orderType === "CUSTOM";

  return (
    <div className="customer-dashboard request-success-page" dir="rtl">
      <CustomerNavigation activePage="orders" />
      <main className="request-success-main">
        <section className="request-success-card" aria-live="polite">
          {isLoading ? (
            <p role="status">جارٍ التحقق من الطلب لدى الخادم...</p>
          ) : isCustomRequest ? (
            <>
              <div className="request-success-heading">
                <span className="request-success-check"><Check size={22} /></span>
                <span className="request-success-status"><i /> سجل الخادم الطلب</span>
                <h1>الطلب موجود لدى الخادم</h1>
                <p>رقم الطلب: <b>#{order.orderNumber}</b> · الحالة: {orderStatuses[order.status] ?? "غير معروفة"}</p>
              </div>
              <Link className="request-success-primary" to={`/customer/orders?order=${order.id}`}>
                عرض تفاصيل الطلب
              </Link>
            </>
          ) : (
            <>
              <div className="request-success-heading">
                <span className="request-success-check"><AlertCircle size={22} /></span>
                <span className="request-success-status">تعذر التحقق</span>
                <h1>لم نؤكد استلام طلب تصنيع</h1>
                <p>{error || "الرابط لا يشير إلى طلب تصنيع موجود في الخادم."}</p>
              </div>
              <p className="request-success-guidance">
                واجهة Backend الحالية لا توفر API لإنشاء طلب تصنيع مخصص؛ لم نستخدم بيانات محلية لعرض نجاح وهمي.
              </p>
            </>
          )}
        </section>
        <section className="request-success-summary">
          <h2>متابعة الطلب</h2>
          {isCustomRequest ? (
            <div className="request-success-product">
              <span className="request-success-product-art"><Package size={18} /></span>
              <div className="request-success-product-name">
                <strong>{order.orderNumber}</strong>
                <span>الطلب المسجل لدى الخادم</span>
                <small>{order.items?.length ?? 0} عناصر</small>
              </div>
            </div>
          ) : (
            <p>يمكنك العودة إلى صفحة الطلبات؛ لا توجد عملية إرسال مؤكدة من هذا الرابط.</p>
          )}
        </section>
        <div className="request-success-actions">
          <Link className="request-success-secondary" to="/customer/orders">العودة إلى الطلبات</Link>
          <Link className="request-success-secondary" to="/customer/dashboard">العودة للرئيسية</Link>
        </div>
      </main>
    </div>
  );
}
