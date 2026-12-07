import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, Check, FileText } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import WorkshopNavigation from "../components/workshop/WorkshopNavigation";
import {
  getMyPayments,
  getPaymentById,
  createSubscriptionPayment,
  submitSubscriptionShamCash,
} from "../services/payments.service";
import {
  getSubscriptionById,
} from "../services/subscriptions.service";
import "./WorkshopSubscriptionPaymentPage.css";

function getErrorMessage(error) {
  if (error?.status === 401) return "انتهت صلاحية الجلسة. سجّل الدخول مجدداً.";
  if (error?.status === 403) return "لا تملك صلاحية الدفع، أو أن الورشة أو الاشتراك لم يُعتمد بعد.";
  if (error?.status === 404) return "لم يعثر الخادم على الاشتراك أو سجل الدفع.";
  if (error?.status === 409) return "يوجد سجل دفع لهذا الاشتراك مسبقاً. أعد تحميل الصفحة.";
  if (error?.name === "ApiError" && error.message) return error.message;
  if (error?.message) return error.message;
  return "تعذر إكمال الدفع. تحقق من اتصال الخادم وحاول مجدداً.";
}

const subscriptionStatusLabels = {
  PENDING: "بانتظار موافقة الإدارة",
  APPROVED: "تمت الموافقة، بانتظار الدفع",
  ACTIVE: "فعّال",
  REJECTED: "مرفوض",
  EXPIRED: "منتهي",
  CANCELLED: "ملغى",
};

const paymentStatusLabels = {
  PENDING: "بانتظار مرجع التحويل",
  PROCESSING: "التحويل قيد المراجعة",
  PAID: "مدفوع",
  FAILED: "فشل الدفع",
  CANCELLED: "ملغى",
  REFUNDED: "مسترد",
};

export default function WorkshopSubscriptionPaymentPage() {
  const [searchParams] = useSearchParams();
  const subscriptionId = searchParams.get("subscription");
  const [subscription, setSubscription] = useState(null);
  const [payment, setPayment] = useState(null);
  const [providerReference, setProviderReference] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      if (!/^\d+$/.test(subscriptionId || "")) {
        throw new Error("معرّف الاشتراك غير صالح.");
      }
      const [subscriptionResult, paymentsResult] = await Promise.all([
        getSubscriptionById(subscriptionId),
        getMyPayments(),
      ]);
      if (!Array.isArray(paymentsResult)) {
        throw new Error("استجابة المدفوعات من الخادم غير صالحة.");
      }
      const linkedPayment = paymentsResult.find(
        (item) => Number(item.subscription?.id) === Number(subscriptionId),
      ) ?? null;
      setSubscription(subscriptionResult);
      setPayment(linkedPayment);
    } catch (requestError) {
      setSubscription(null);
      setPayment(null);
      setError(requestError?.name === "ApiError"
        ? getErrorMessage(requestError)
        : requestError.message);
    } finally {
      setIsLoading(false);
    }
  }, [subscriptionId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    const reference = providerReference.trim();
    if (reference.length < 3 || reference.length > 150) {
      setError("أدخل مرجع تحويل بطول 3 إلى 150 محرفاً.");
      return;
    }
    if (subscription?.status !== "APPROVED") {
      setError("لا يمكن إنشاء الدفع قبل موافقة الإدارة على الاشتراك.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setSuccess("");
    try {
      let existingPayment = payment;
      if (!existingPayment) {
        const payments = await getMyPayments();
        if (!Array.isArray(payments)) {
          throw new Error("استجابة سجل المدفوعات غير صالحة.");
        }
        existingPayment = payments.find(
          (item) => Number(item.subscription?.id) === Number(subscriptionId),
        ) ?? null;
      }
      if (!existingPayment) {
        existingPayment = await createSubscriptionPayment(subscriptionId);
      }
      if (!existingPayment?.id) {
        throw new Error("لم يُرجع الخادم معرّف عملية الدفع.");
      }

      const paymentDetails = await getPaymentById(existingPayment.id);
      const transactions = Array.isArray(paymentDetails?.transactions)
        ? paymentDetails.transactions
        : [];
      const alreadySubmitted = transactions.some(
        (transaction) => transaction.providerReference === reference,
      );
      const otherPendingTransaction = transactions.some(
        (transaction) => transaction.status === "PENDING" &&
          transaction.providerReference !== reference,
      );
      if (otherPendingTransaction && !alreadySubmitted) {
        throw new Error("يوجد مرجع تحويل آخر قيد المراجعة لهذا الاشتراك.");
      }
      if (!alreadySubmitted && paymentDetails.status !== "PAID") {
        await submitSubscriptionShamCash(subscriptionId, {
          providerReference: reference,
        });
      }

      setSuccess("أرسل الخادم مرجع التحويل بنجاح؛ حالة الدفع لا تصبح مدفوعة قبل مراجعة الإدارة.");
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  };

  const amount = Number(subscription?.planPrice);
  const currency = subscription?.currency === "SYP" || !subscription?.currency
    ? "ل.س"
    : subscription.currency;
  const canSubmit = subscription?.status === "APPROVED" &&
    (!payment || ["PENDING", "FAILED"].includes(payment.status));

  return (
    <div className="workshop-subscription-page" dir="rtl">
      <WorkshopNavigation activePage="plans" />
      <main className="workshop-subscription-main">
        <header className="workshop-subscription-heading">
          <div>
            <h1>دفع الاشتراك</h1>
            <p>أرسل مرجع تحويل شام كاش المرتبط باشتراكك المعتمد.</p>
          </div>
          <Link to="/workshop/plans" aria-label="العودة إلى الخطط"><ArrowLeft size={15} /></Link>
        </header>

        {isLoading ? (
          <section className="workshop-pay-panel" role="status">جارٍ تحميل بيانات الاشتراك...</section>
        ) : error && !subscription ? (
          <section className="workshop-pay-panel" role="alert">
            <p className="workshop-payment-error">{error}</p>
            <button type="button" className="workshop-confirm-payment" onClick={loadData}>إعادة المحاولة</button>
          </section>
        ) : subscription ? (
          <div className="workshop-checkout-layout">
            <div className="workshop-checkout-main-column">
              <section className="workshop-plan-banner">
                <div className="workshop-plan-badge">حالة الاشتراك من الخادم</div>
                <div className="workshop-plan-banner-copy">
                  <span className="workshop-plan-code" dir="ltr">#{subscription.id}</span>
                  <h2>{subscription.plan?.name ?? "اشتراك الورشة"}</h2>
                  <p>{subscription.plan?.description || "لا يوجد وصف للخطة في بيانات الخادم."}</p>
                </div>
                <span className="workshop-plan-price">
                  {Number.isFinite(amount) ? amount.toLocaleString("ar-SY") : "—"} {currency}
                </span>
              </section>

              <section className="workshop-pay-panel">
                <header className="workshop-pay-panel-heading">
                  <h2>حالة الاشتراك والدفع</h2>
                  <span>{subscriptionStatusLabels[subscription.status] ?? "حالة غير معروفة"}</span>
                </header>
                <div className="workshop-subscription-details">
                  <div><small>الخطة</small><strong>{subscription.plan?.name ?? "—"}</strong></div>
                  <div><small>المدة</small><strong>{subscription.durationInDays} يوم</strong></div>
                  <div><small>الحسم المسجل</small><strong>{Number(subscription.discountPercentage)}%</strong></div>
                  <div><small>حالة الدفع</small><strong>{paymentStatusLabels[payment?.status] ?? "لا يوجد سجل دفع"}</strong></div>
                </div>
              </section>

              {canSubmit && (
                <form className="workshop-pay-panel" onSubmit={handleSubmit}>
                  <header className="workshop-pay-panel-heading">
                    <h2>مرجع تحويل شام كاش</h2>
                    <span>مطلوب</span>
                  </header>
                  <label className="workshop-account-input">
                    رقم/مرجع التحويل
                    <input
                      value={providerReference}
                      onChange={(event) => setProviderReference(event.target.value)}
                      minLength={3}
                      maxLength={150}
                      autoComplete="off"
                      dir="ltr"
                      required
                    />
                  </label>
                  {error && <p className="workshop-payment-error" role="alert">{error}</p>}
                  {success && <p role="status">{success}</p>}
                  <button className="workshop-confirm-payment" type="submit" disabled={isSubmitting}>
                    <Check size={13} /> {isSubmitting ? "جارٍ الإرسال..." : "إرسال المرجع للمراجعة"}
                  </button>
                  <p className="workshop-payment-disclaimer">
                    <FileText size={12} /> إرسال المرجع لا يؤكد استلام المبلغ؛ الإدارة هي من تتحقق منه.
                  </p>
                </form>
              )}
              {payment?.status === "PAID" && (
                <section className="workshop-pay-panel" role="status">
                  <p>أكد الخادم دفع الاشتراك.</p>
                  {subscription.endsAt && (
                    <p>ينتهي الاشتراك في {new Date(subscription.endsAt).toLocaleDateString("ar-SY")}.</p>
                  )}
                </section>
              )}
            </div>

            <aside className="workshop-invoice-column">
              <section className="workshop-pay-panel workshop-invoice-panel">
                <header className="workshop-pay-panel-heading">
                  <h2>ملخص الاشتراك</h2>
                  <CalendarDays size={14} />
                </header>
                <dl className="workshop-invoice-totals">
                  <div><dt>الخطة</dt><dd>{subscription.plan?.name ?? "—"}</dd></div>
                  <div><dt>السعر المسجل</dt><dd>{Number.isFinite(amount) ? amount.toLocaleString("ar-SY") : "—"} {currency}</dd></div>
                  <div><dt>طريقة الدفع</dt><dd>شام كاش</dd></div>
                  <div><dt>حالة الدفع</dt><dd>{paymentStatusLabels[payment?.status] ?? "لا يوجد سجل"}</dd></div>
                  <div className="workshop-invoice-total">
                    <dt>المبلغ</dt>
                    <dd>{Number.isFinite(amount) ? amount.toLocaleString("ar-SY") : "—"} {currency}</dd>
                  </div>
                </dl>
                {error && !canSubmit && <p className="workshop-payment-error" role="alert">{error}</p>}
              </section>
            </aside>
          </div>
        ) : null}
      </main>
    </div>
  );
}
