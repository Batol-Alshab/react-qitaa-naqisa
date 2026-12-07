import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, Check, Clock3, RefreshCw } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import CustomerNavigation from "../../components/customer/CustomerNavigation";
import { getPaymentById } from "../../services/payments.service";
import "./CustomerPaymentStatusPage.css";

const paymentStates = {
  PENDING: {
    title: "الدفع بانتظار الإجراء",
    detail: "سُجلت العملية لدى الخادم وهي بانتظار الخطوة التالية.",
    label: "قيد الانتظار",
    icon: Clock3,
    tone: "pending",
  },
  PROCESSING: {
    title: "التحويل بانتظار التحقق",
    detail: "وصل مرجع التحويل إلى الخادم، ولم يؤكد مسؤول النظام استلام المبلغ بعد.",
    label: "قيد المراجعة",
    icon: Clock3,
    tone: "pending",
  },
  PAID: {
    title: "تم تأكيد الدفع",
    detail: "أكد الخادم استلام الدفعة.",
    label: "مدفوع",
    icon: Check,
    tone: "success",
  },
  FAILED: {
    title: "تعذر تأكيد الدفع",
    detail: "سجل الخادم فشل عملية الدفع. لم نعتبرها ناجحة.",
    label: "فشل الدفع",
    icon: AlertCircle,
    tone: "failed",
  },
  CANCELLED: {
    title: "تم إلغاء الدفع",
    detail: "تم إلغاء عملية الدفع لدى الخادم.",
    label: "ملغى",
    icon: AlertCircle,
    tone: "failed",
  },
  REFUNDED: {
    title: "تم استرداد المبلغ",
    detail: "سجل الخادم عملية استرداد لهذه الدفعة.",
    label: "مسترد",
    icon: RefreshCw,
    tone: "pending",
  },
};

const paymentMethodLabels = {
  SHAM_CASH: "شام كاش",
  CASH_ON_DELIVERY: "الدفع عند الاستلام",
};

function getErrorMessage(error) {
  if (error?.name === "ApiError" && error.message) return error.message;
  return "تعذر تحميل حالة الدفع من الخادم.";
}

export default function CustomerPaymentStatusPage() {
  const { paymentId } = useParams();
  const [payment, setPayment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;
    const loadPayment = async () => {
      setIsLoading(true);
      setError("");
      try {
        if (!/^\d+$/.test(paymentId || "")) {
          setPayment(null);
          setError("رقم عملية الدفع غير صالح.");
          return;
        }
        const result = await getPaymentById(paymentId);
        if (isCurrent) setPayment(result);
      } catch (requestError) {
        if (isCurrent) {
          setPayment(null);
          setError(getErrorMessage(requestError));
        }
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    };
    loadPayment();
    return () => { isCurrent = false; };
  }, [paymentId]);

  const state = paymentStates[payment?.status] ?? null;
  const Icon = state?.icon ?? AlertCircle;
  const currency = payment?.currency === "SYP" || !payment?.currency
    ? "ل.س"
    : payment.currency;
  const orderHref = payment?.order?.id
    ? `/customer/orders?order=${encodeURIComponent(payment.order.id)}`
    : "/customer/orders";

  return (
    <div className="customer-dashboard payment-status-page" dir="rtl">
      <CustomerNavigation activePage="payments" />
      <main className="payment-status-main">
        <Link className="payment-status-back" to="/customer/payments"><ArrowLeft size={14} /> سجل المدفوعات</Link>
        <section className={`payment-status-card${state ? ` is-${state.tone}` : ""}`}>
          {isLoading ? (
            <p role="status">جارٍ تحميل حالة الدفع...</p>
          ) : error ? (
            <>
              <span className="payment-status-icon"><AlertCircle size={25} /></span>
              <span className="payment-status-label">تعذر التحقق</span>
              <h1>حالة الدفع غير متاحة</h1>
              <p role="alert">{error}</p>
            </>
          ) : payment ? (
            <>
              <span className="payment-status-icon"><Icon size={25} /></span>
              <span className="payment-status-label">{state?.label ?? "حالة غير معروفة"}</span>
              <h1>{state?.title ?? "حالة الدفع غير معروفة"}</h1>
              <p>{state?.detail ?? "أعاد الخادم حالة غير معروفة؛ لا يمكن تأكيد نجاح الدفع."}</p>
              <dl className="payment-status-details">
                <div><dt>رقم العملية</dt><dd dir="ltr">{payment.id}</dd></div>
                <div><dt>رقم الطلب</dt><dd dir="ltr">{payment.order?.orderNumber ?? payment.order?.id ?? "—"}</dd></div>
                <div><dt>طريقة الدفع</dt><dd>{paymentMethodLabels[payment.paymentMethod] ?? "غير معروفة"}</dd></div>
                <div><dt>المبلغ</dt><dd>{Number(payment.amount).toLocaleString("ar-SA")} {currency}</dd></div>
                <div><dt>تاريخ الإنشاء</dt><dd>{new Date(payment.createdAt).toLocaleString("ar-SY")}</dd></div>
              </dl>
              {payment.transactions?.length > 0 && (
                <div className="payment-status-items">
                  <span>حالة مرجع التحويل</span>
                  <ul>
                    {payment.transactions.map((transaction) => (
                      <li key={transaction.id}>
                        <span>
                          {transaction.status === "PENDING"
                            ? "بانتظار المراجعة"
                            : transaction.status === "APPROVED"
                              ? "تمت الموافقة"
                              : transaction.status === "REJECTED"
                                ? "مرفوض"
                                : "حالة غير معروفة"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {payment.status === "FAILED" && (
                <p className="payment-status-disclaimer">
                  لإعادة المحاولة، أنشئ طلب دفع جديداً بعد مراجعة حالة الطلب أو تواصل مع الإدارة.
                </p>
              )}
            </>
          ) : null}
          <div className="payment-status-actions">
            <Link className="payment-status-primary" to={orderHref}>
              {payment?.order?.id ? "عرض تفاصيل الطلب" : "الطلبات"}
            </Link>
            <Link className="payment-status-secondary" to="/customer/payments">عرض سجل المدفوعات</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
