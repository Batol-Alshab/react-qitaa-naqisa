import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  PackageCheck,
  Plus,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import WorkshopNavigation from "../../components/workshop/WorkshopNavigation";
import {
  createSubscription,
  getMySubscriptions,
  getSubscriptionPlans,
} from "../../services/subscriptions.service";
import "./WorkshopPlansPage.css";

function getErrorMessage(error, action) {
  if (error?.status === 401) return "انتهت صلاحية الجلسة. سجّل الدخول مجدداً.";
  if (error?.status === 403) return "لا تملك صلاحية تنفيذ هذا الإجراء، أو أن الورشة لم تُعتمد بعد.";
  if (error?.status === 404) return "لم يعثر الخادم على الخطة أو الورشة المعتمدة المطلوبة.";
  if (error?.status === 409) return "يوجد طلب اشتراك بهذه الخطة قيد المراجعة.";
  if (error?.name === "ApiError" && error.message) return error.message;
  return `تعذر ${action} من الخادم.`;
}

function PlanRequestBanner({ subscriptions }) {
  const activeSubscription = subscriptions.find((item) => item.status === "ACTIVE");
  const currentRequest = subscriptions.find((item) =>
    ["PENDING", "APPROVED"].includes(item.status),
  );
  const latestRejected = subscriptions.find((item) => item.status === "REJECTED");

  if (activeSubscription) {
    return (
      <section className="workshop-plan-request-banner is-active">
        <span className="workshop-plan-request-icon"><Check size={17} /></span>
        <div>
          <strong>الاشتراك فعّال: {activeSubscription.plan?.name ?? "الخطة"}</strong>
          <p>
            الحالة مؤكدة من الخادم حتى{" "}
            {activeSubscription.endsAt
              ? new Date(activeSubscription.endsAt).toLocaleDateString("ar-SY")
              : "إشعار آخر"}.
          </p>
        </div>
      </section>
    );
  }

  if (currentRequest?.status === "APPROVED") {
    return (
      <section className="workshop-plan-request-banner is-pending">
        <span className="workshop-plan-request-icon"><Check size={17} /></span>
        <div>
          <strong>تمت الموافقة على: {currentRequest.plan?.name ?? "طلب الاشتراك"}</strong>
          <p>لم يتفعّل الاشتراك بعد. راجع صفحة الدفع لإكمال الخطوة التالية.</p>
        </div>
        <Link to={`/workshop/payment?subscription=${currentRequest.id}`}>متابعة الدفع</Link>
      </section>
    );
  }

  if (currentRequest) {
    return (
      <section className="workshop-plan-request-banner is-pending">
        <span className="workshop-plan-request-icon"><Clock3 size={17} /></span>
        <div>
          <span className="workshop-plan-request-status">بانتظار موافقة الإدارة</span>
          <strong>طلب اشتراك مُرسل: {currentRequest.plan?.name ?? "خطة"}</strong>
          <p>حالة الطلب مأخوذة من الخادم؛ لا يمكن إلغاء الطلب عبر الواجهة الحالية.</p>
        </div>
      </section>
    );
  }

  if (latestRejected) {
    return (
      <section className="workshop-plan-request-banner is-pending">
        <span className="workshop-plan-request-icon"><X size={17} /></span>
        <div>
          <strong>رُفض طلب: {latestRejected.plan?.name ?? "الاشتراك"}</strong>
          <p>{latestRejected.rejectionReason || "لم يرسل الخادم سبباً للرفض."}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="workshop-plan-request-banner is-empty">
      <span className="workshop-plan-request-icon"><CalendarDays size={17} /></span>
      <div>
        <strong>لا يوجد اشتراك مسجل</strong>
        <p>لم يُرجع الخادم أي اشتراكات لهذا الحساب.</p>
      </div>
    </section>
  );
}

function EmptyPlans() {
  return (
    <section className="workshop-plans-empty">
      <span className="workshop-plans-empty-icon"><CalendarDays size={20} /></span>
      <h2>لا توجد خطط شهرية متاحة حالياً</h2>
      <p>لم يُرجع الخادم أي خطط نشطة للورشة.</p>
      <div><Link to="/workshop/dashboard">العودة إلى لوحة الورشة</Link></div>
    </section>
  );
}

function PlanCard({ plan, subscriptions, hasActiveSubscription, submitting, onRequest }) {
  const pendingRequest = subscriptions.find((item) =>
    item.plan?.id === plan.id && item.status === "PENDING",
  );
  const planPrice = Number(plan.price);
  const currency = plan.currency === "SYP" ? "ل.س" : plan.currency;
  const discount = Number(plan.discountPercentage);
  const features = [
    plan.description,
    `مدة الخطة ${plan.durationInDays} يوم`,
    `الخصم المسجل ${Number.isFinite(discount) ? discount : 0}%`,
  ].filter(Boolean);

  return (
    <article className="workshop-plan-card">
      <header>
        <span className="workshop-plan-card-icon"><PackageCheck size={16} /></span>
        <h2>{plan.name}</h2>
        <span className={`workshop-plan-card-badge${pendingRequest ? " is-pending" : ""}`}>
          {pendingRequest ? "بانتظار الموافقة" : "متاحة"}
        </span>
      </header>
      <div className="workshop-plan-card-price">
        <strong>
          {Number.isFinite(planPrice) ? planPrice.toLocaleString("ar-SY") : "—"} {currency}
        </strong>
        <span>{plan.durationInDays} يوم</span>
      </div>
      <ul>
        {features.map((feature) => (
          <li key={feature}><Check size={11} /> {feature}</li>
        ))}
      </ul>
      <button
        className={pendingRequest ? "is-pending" : ""}
        type="button"
        disabled={hasActiveSubscription || Boolean(pendingRequest) || submitting}
        onClick={() => onRequest(plan)}
      >
        {submitting
          ? "جارٍ إرسال الطلب..."
          : hasActiveSubscription
            ? "لديك اشتراك فعّال"
            : pendingRequest
              ? "بانتظار موافقة الإدارة"
              : "إرسال طلب اشتراك"}
      </button>
    </article>
  );
}

function SubscriptionSteps() {
  const steps = [
    ["01", "إرسال طلب الاشتراك", "تختار الورشة الخطة وترسل طلبها إلى الخادم."],
    ["02", "مراجعة الإدارة", "تراجع الإدارة الطلب وتحدّث حالته."],
    ["03", "الدفع والتفعيل", "بعد الموافقة، تُستكمل الدفعة ويحدّث الخادم حالة الاشتراك."],
  ];
  return (
    <section className="workshop-plan-steps">
      <h2>كيف يتم الاشتراك في الخطة؟</h2>
      <div>
        {steps.map(([number, title, detail]) => (
          <article key={number}>
            <span>{number}</span>
            <div><strong>{title}</strong><p>{detail}</p></div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function WorkshopPlansPage() {
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [submittingPlanId, setSubmittingPlanId] = useState(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [planResult, subscriptionResult] = await Promise.all([
        getSubscriptionPlans(),
        getMySubscriptions(),
      ]);
      if (!Array.isArray(planResult) || !Array.isArray(subscriptionResult)) {
        throw new Error("استجابة الخطط أو الاشتراكات من الخادم غير صالحة.");
      }
      setPlans(planResult);
      setSubscriptions(subscriptionResult);
    } catch (requestError) {
      setPlans([]);
      setSubscriptions([]);
      setError(getErrorMessage(requestError, "تحميل الخطط والاشتراكات"));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRequest = async (plan) => {
    if (submittingPlanId !== null) return;
    setSubmittingPlanId(plan.id);
    setActionError("");
    try {
      await createSubscription({ planId: plan.id });
      await loadData();
    } catch (requestError) {
      setActionError(getErrorMessage(requestError, "إرسال طلب الاشتراك"));
    } finally {
      setSubmittingPlanId(null);
    }
  };

  const hasActiveSubscription = subscriptions.some((item) => item.status === "ACTIVE");

  return (
    <div className="workshop-plans-page" dir="rtl">
      <WorkshopNavigation activePage="plans" />
      <main className="workshop-plans-main">
        <header className="workshop-plans-heading">
          <div>
            <span className="workshop-plans-eyebrow">حساب الورشة · الاشتراكات</span>
            <h1>الخطط الشهرية للورش</h1>
            <p>استعرض الخطط التي يوفرها الخادم وأرسل طلب الاشتراك لمراجعته.</p>
          </div>
          <span className="workshop-plans-approved">بيانات الخادم <i /></span>
        </header>

        {!isLoading && !error && <PlanRequestBanner subscriptions={subscriptions} />}
        {actionError && <p className="workshop-plans-error" role="alert">{actionError}</p>}

        {isLoading ? (
          <section className="workshop-plans-empty" role="status"><h2>جارٍ تحميل الخطط...</h2></section>
        ) : error ? (
          <section className="workshop-plans-empty" role="alert">
            <h2>تعذر تحميل بيانات الاشتراك</h2>
            <p>{error}</p>
            <button type="button" onClick={loadData}>إعادة المحاولة</button>
          </section>
        ) : plans.length ? (
          <>
            <section className="workshop-plans-grid" aria-label="الخطط المتاحة">
              {plans.map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  subscriptions={subscriptions}
                  hasActiveSubscription={hasActiveSubscription}
                  submitting={submittingPlanId === plan.id}
                  onRequest={handleRequest}
                />
              ))}
            </section>
            <p className="workshop-plans-price-note">
              السعر والمدة والخصم المعروضة مأخوذة من الخطة المسجلة في الخادم.
            </p>
          </>
        ) : (
          <EmptyPlans />
        )}

        <SubscriptionSteps />
        <Link className="workshop-plans-back" to="/workshop/dashboard"><ArrowLeft size={12} /> العودة إلى لوحة الورشة</Link>
      </main>
    </div>
  );
}
