import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CreditCard, ExternalLink, ReceiptText } from "lucide-react";
import { Link } from "react-router-dom";
import CustomerNavigation from "../../components/customer/CustomerNavigation";
import { getMyPayments } from "../../services/payments.service";
import "./CustomerPaymentsPage.css";

const paymentStatusLabels = {
  PENDING: "قيد الانتظار",
  PROCESSING: "بانتظار التحقق",
  PAID: "مدفوع",
  FAILED: "فشل الدفع",
  CANCELLED: "ملغى",
  REFUNDED: "مسترد",
};

const paymentMethodLabels = {
  SHAM_CASH: "شام كاش",
  CASH_ON_DELIVERY: "الدفع عند الاستلام",
};

function PaymentHistoryRow({ payment }) {
  const date = new Date(payment.createdAt);
  const formattedDate = Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("ar-SY", { year: "numeric", month: "short", day: "numeric" });
  const currency = payment.currency === "SYP" || !payment.currency ? "ل.س" : payment.currency;

  return (
    <article className="customer-payment-row">
      <span className="customer-payment-row-icon"><ReceiptText size={17} /></span>
      <div className="customer-payment-row-copy">
        <strong>{paymentMethodLabels[payment.paymentMethod] ?? "طريقة دفع غير معروفة"}</strong>
        <small>{payment.order?.orderNumber ? `رقم الطلب: ${payment.order.orderNumber}` : `عملية ${payment.id}`}</small>
        <small>{formattedDate}</small>
      </div>
      <div className="customer-payment-row-total">
        <strong>{Number(payment.amount).toLocaleString("ar-SA")} <small>{currency}</small></strong>
        <span className={`customer-payment-status is-${String(payment.status).toLowerCase()}`}>
          {paymentStatusLabels[payment.status] ?? "الحالة غير معروفة"}
        </span>
      </div>
      <Link to={`/customer/payment/status/${payment.id}`} aria-label={`تفاصيل العملية ${payment.id}`}>
        <ExternalLink size={14} />
      </Link>
    </article>
  );
}

function getErrorMessage(error) {
  if (error?.name === "ApiError" && error.message) return error.message;
  return "تعذر تحميل سجل المدفوعات من الخادم.";
}

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPayments = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const result = await getMyPayments();
      if (!Array.isArray(result)) {
        throw new Error("استجابة سجل المدفوعات غير صالحة.");
      }
      setPayments(result);
    } catch (requestError) {
      setPayments([]);
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  return (
    <div className="customer-dashboard payments-history-page" dir="rtl">
      <CustomerNavigation activePage="payments" />
      <main className="customer-payments-main">
        <header className="customer-payments-heading">
          <div>
            <h1>مدفوعاتي</h1>
            <p>تابع حالات الدفع التي سجلها الخادم لطلباتك.</p>
          </div>
          <Link to="/customer/payment" aria-label="إتمام الدفع"><ArrowLeft size={15} /></Link>
        </header>
        {isLoading ? (
          <section className="customer-payments-empty" role="status">
            <span className="customer-payments-empty-icon"><CreditCard size={22} /></span>
            <h2>جارٍ تحميل المدفوعات...</h2>
          </section>
        ) : error ? (
          <section className="customer-payments-empty" role="alert">
            <span className="customer-payments-empty-icon"><CreditCard size={22} /></span>
            <h2>تعذر عرض المدفوعات</h2>
            <p>{error}</p>
            <button type="button" className="customer-payments-primary" onClick={loadPayments}>
              إعادة المحاولة
            </button>
          </section>
        ) : payments.length === 0 ? (
          <section className="customer-payments-empty">
            <span className="customer-payments-empty-icon"><CreditCard size={22} /></span>
            <h2>لا توجد مدفوعات مسجلة حالياً</h2>
            <p>لم يُرجع الخادم أي دفعات مرتبطة بحسابك.</p>
            <Link className="customer-payments-primary" to="/customer/cart">العودة إلى السلة</Link>
            <Link className="customer-payments-secondary" to="/customer/catalog">تصفح المنتجات الجاهزة</Link>
          </section>
        ) : (
          <section className="customer-payments-list" aria-label="سجل المدفوعات">
            <header><h2>سجل العمليات</h2><span>{payments.length} عملية</span></header>
            {payments.map((payment) => <PaymentHistoryRow key={payment.id} payment={payment} />)}
          </section>
        )}
      </main>
    </div>
  );
}
