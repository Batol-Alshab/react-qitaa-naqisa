import { useState } from "react";
import {
  ArrowLeft,
  Check,
  CreditCard,
  FileText,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import CustomerNavigation from "../../components/customer/CustomerNavigation";
import { customerPaymentMethods as paymentMethods } from "../../data/customerPaymentMethods";
import { saveCustomerCart } from "../../utils/customerCart";
import {
  getCustomerWorkspace,
  updateCustomerWorkspace,
} from "../../utils/customerWorkspace";
import { createOrder, getOrderById } from "../../services/orders.service";
import {
  createOrderPayment,
  getMyPayments,
  getPaymentById,
  submitOrderShamCash,
} from "../../services/payments.service";
import "./CustomerPaymentPage.css";

class PaymentFlowError extends Error {}

function getPaymentErrorMessage(error) {
  if (error?.status === 400) return "تعذر قبول الطلب أو بيانات الدفع. تحقق من المنتجات والبيانات وحاول مجدداً.";
  if (error?.status === 409) return "يوجد طلب دفع مسجل مسبقاً. تحقق من سجل المدفوعات قبل إعادة الإرسال.";
  if (error?.name === "ApiError" && error.message) return error.message;
  if (error instanceof PaymentFlowError) return error.message;
  if (error instanceof TypeError) return "بيانات الطلب غير صالحة. راجع السلة وحاول مجدداً.";
  if (error instanceof DOMException) return "تم إنشاء الطلب، لكن تعذر تحديث بيانات السلة المحفوظة على هذا الجهاز.";
  return "تعذر إكمال الطلب أو الدفع. لم يتم عرض نجاح غير مؤكد.";
}

function PaymentEmptyState() {
  return (
    <section className="payment-empty-card">
      <span className="payment-empty-icon"><CreditCard size={24} /></span>
      <h2>لا توجد طلبات جاهزة للدفع حالياً</h2>
      <p>
        سلة الطلب فارغة، أو لم يتم اختيار طلب أو عرض سعر مقبول للدفع بعد.
        عند توفر طلب جاهز ستظهر هنا طرق الدفع وملخص الفاتورة.
      </p>
      <div className="payment-empty-actions">
        <Link className="payment-primary-button" to="/customer/orders">العودة إلى الطلبات</Link>
        <Link className="payment-secondary-button" to="/customer/catalog">تصفح المنتجات الجاهزة</Link>
      </div>
    </section>
  );
}

function PaymentMethodOption({ method, selected, disabled = false, onSelect }) {
  const Icon = method.icon;
  return (
    <button
      type="button"
      className={`payment-method-option${selected ? " is-selected" : ""}${disabled ? " is-disabled" : ""}`}
      onClick={onSelect}
      aria-pressed={selected}
      disabled={disabled}
    >
      <span className="payment-method-radio" />
      <span className="payment-method-copy">
        <strong>{method.title}</strong>
        <small>{method.detail}</small>
      </span>
      <span className="payment-method-icon"><Icon size={16} /></span>
    </button>
  );
}

function CustomerPaymentPage() {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(() => getCustomerWorkspace().checkoutDraft);
  const [method, setMethod] = useState(() => draft?.paymentMethod || draft?.method || "SHAM_CASH");
  const [providerReference, setProviderReference] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmissionUncertain, setIsSubmissionUncertain] = useState(false);

  const saveDraft = (nextDraft) => {
    setDraft(nextDraft);
    try {
      updateCustomerWorkspace({ checkoutDraft: nextDraft });
    } catch (storageError) {
      if (!(storageError instanceof DOMException)) throw storageError;
      setError("تعذر حفظ معرّف الطلب على هذا الجهاز؛ لا تُعد الإرسال قبل التحقق من حالة الطلب.");
    }
  };

  if (!draft || !draft.items?.length || !draft.shipping) {
    return (
      <div className="customer-dashboard payment-page" dir="rtl">
        <CustomerNavigation activePage="payments" />
        <main className="payment-main">
          <header className="payment-page-heading">
            <div>
              <h1>إتمام الدفع</h1>
              <p>اختر طريقة الدفع المناسبة وراجع بيانات الاستلام قبل التأكيد.</p>
            </div>
            <Link to="/customer/cart" aria-label="العودة إلى السلة"><ArrowLeft size={16} /></Link>
          </header>
          <PaymentEmptyState />
        </main>
      </div>
    );
  }

  const submitPayment = async (event) => {
    event.preventDefault();
    if (isSubmitting || isSubmissionUncertain) return;
    const reference = providerReference.trim();
    if (method === "SHAM_CASH" && (reference.length < 3 || reference.length > 150)) {
      setError("أدخل مرجع تحويل صحيحاً بطول 3 إلى 150 محرفاً.");
      return;
    }

    const items = draft.items.map((item) => ({
      productId: Number(item.productId),
      quantity: Number(item.quantity),
    }));
    if (
      items.some((item) =>
        !Number.isInteger(item.productId) ||
        item.productId < 1 ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1)
    ) {
      setError("تحتوي السلة على منتج قديم أو غير صالح. أزل المنتجات وأضفها من الكتالوج المتصل بالخادم.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    let knownOrderId = draft.orderId || null;
    try {
      let order;
      if (draft.orderId) {
        order = await getOrderById(draft.orderId);
      } else {
        const address = [
          draft.shipping.recipient,
          draft.shipping.phone,
          draft.shipping.city,
          draft.shipping.address,
        ].filter(Boolean).join("، ");
        if (address.length > 1000) {
          throw new PaymentFlowError("العنوان أطول من الحد الذي يقبله الخادم.");
        }
        const response = await createOrder({
          items,
          deliveryAddress: address,
          notes: draft.shipping.notes || undefined,
        });
        order = response?.order;
        if (!order?.id) {
          throw new PaymentFlowError("لم يُرجع الخادم معرّف الطلب؛ لم نتابع إنشاء الدفع.");
        }
        knownOrderId = order.id;
        const nextDraft = {
          ...draft,
          orderId: order.id,
          orderNumber: order.orderNumber,
          total: Number(order.totalAmount),
          currency: order.currency,
        };
        saveDraft(nextDraft);
      }

      let payment = order?.payment;
      if (!payment) {
        const existingPayments = await getMyPayments();
        if (!Array.isArray(existingPayments)) {
          throw new PaymentFlowError("استجابة سجل المدفوعات من الخادم غير صالحة.");
        }
        payment = existingPayments.find(
          (item) => Number(item.order?.id) === Number(order.id),
        );
      }
      if (!payment) {
        payment = await createOrderPayment(order.id, {
          paymentMethod: method,
        });
      }
      if (!payment?.id) {
        throw new PaymentFlowError("لم يُرجع الخادم معرّف الدفع؛ راجع حالة الطلب قبل إعادة الإرسال.");
      }
      if (payment.paymentMethod && payment.paymentMethod !== method) {
        throw new PaymentFlowError("طريقة الدفع لهذا الطلب محددة مسبقاً ولا يمكن تغييرها.");
      }

      const currentDraft = {
        ...draft,
        orderId: order.id,
        orderNumber: order.orderNumber,
        paymentId: payment.id,
        paymentMethod: method,
        total: Number(order.totalAmount),
        currency: order.currency,
      };
      saveDraft(currentDraft);

      if (method === "SHAM_CASH") {
        const paymentDetails = await getPaymentById(payment.id);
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
          throw new PaymentFlowError("يوجد تحويل قيد التحقق لهذا الدفع؛ لا ترسل مرجعاً آخر.");
        }
        if (!alreadySubmitted) {
          await submitOrderShamCash(order.id, {
            providerReference: reference,
          });
        }
      }

      try {
        saveCustomerCart([]);
        updateCustomerWorkspace({ checkoutDraft: null });
      } catch (storageError) {
        if (!(storageError instanceof DOMException)) throw storageError;
      }
      navigate(`/customer/payment/status/${payment.id}`);
    } catch (requestError) {
      if (!knownOrderId && ["network", "timeout"].includes(requestError?.kind)) {
        setIsSubmissionUncertain(true);
        setError("انقطع الاتصال أثناء إنشاء الطلب. قد يكون الخادم قد سجّله؛ لا تعاود الإرسال قبل التحقق من سجل الطلبات.");
      } else {
        setError(getPaymentErrorMessage(requestError));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const itemCount = draft.items.reduce((count, item) => count + item.quantity, 0);

  return (
    <div className="customer-dashboard payment-page" dir="rtl">
      <CustomerNavigation activePage="payments" />
      <main className="payment-main">
        <header className="payment-page-heading">
          <div>
            <h1>إتمام الدفع</h1>
            <p>اختر طريقة الدفع المناسبة وراجع بيانات الاستلام قبل التأكيد.</p>
          </div>
          <Link to="/customer/cart" aria-label="العودة إلى السلة"><ArrowLeft size={16} /></Link>
        </header>

        <form className="payment-layout" onSubmit={submitPayment}>
          <div className="payment-content-column">
            <section className="payment-panel">
              <header className="payment-panel-heading">
                <h2>طرق الدفع المتاحة</h2>
                <span>{paymentMethods.length} خيارات</span>
              </header>
              <div className="payment-method-list">
                {paymentMethods.map((item) => (
                  <PaymentMethodOption
                    key={item.id}
                    method={item}
                    selected={method === item.id}
                    disabled={Boolean(draft.paymentId)}
                    onSelect={() => { setMethod(item.id); setError(""); }}
                  />
                ))}
              </div>

              {method === "SHAM_CASH" && (
                <div className="payment-shamcash-details">
                  <p className="payment-shamcash-intro">
                    أدخل مرجع التحويل الصادر من شام كاش. سيرسل المرجع إلى الخادم للمراجعة ولا يعني ذلك تأكيد الدفع.
                  </p>
                  <div className="payment-shamcash-options">
                    <label className="payment-shamcash-account" htmlFor="shamcash-provider-reference">
                      <span>مرجع التحويل</span>
                      <input
                        id="shamcash-provider-reference"
                        type="text"
                        inputMode="text"
                        autoComplete="off"
                        dir="ltr"
                        minLength={3}
                        maxLength={150}
                        value={providerReference}
                        onChange={(event) => {
                          setProviderReference(event.target.value);
                          setError("");
                        }}
                        placeholder="Reference ID"
                        required
                      />
                    </label>
                  </div>
                  <small className="payment-shamcash-limit">الحد الأقصى 150 محرفاً · لا يدعم API رفع ملفات الإثبات.</small>
                </div>
              )}
            </section>

            <section className="payment-panel">
              <header className="payment-panel-heading">
                <h2>بيانات الاستلام</h2>
                <Link to="/customer/cart">تعديل العنوان</Link>
              </header>
              <div className="payment-delivery-details">
                <div><small>اسم المستلم</small><strong>{draft.shipping.recipient}</strong></div>
                <div><small>عنوان التوصيل</small><strong>{draft.address}</strong></div>
                <div><small>رقم التواصل</small><strong dir="ltr">{draft.shipping.phone}</strong></div>
                {draft.shipping.notes && <div><small>ملاحظات</small><strong>{draft.shipping.notes}</strong></div>}
              </div>
            </section>

            <p className="payment-demo-disclaimer">
              <FileText size={13} />
              المبلغ النهائي يحسبه الخادم. تحويل شام كاش يبقى قيد المراجعة إلى أن يؤكده مسؤول النظام.
            </p>
          </div>

          <aside className="payment-summary-column">
            <section className="payment-panel payment-summary">
              <h2>ملخص الطلب والفاتورة</h2>
              <div className="payment-summary-items">
                {draft.items.map((item) => (
                  <div className="payment-summary-item" key={item.code}>
                    {item.image && <img src={item.image} alt="" />}
                    <span>{item.name} <small>× {item.quantity}</small></span>
                    <strong>{(item.price * item.quantity).toLocaleString("ar-SA")} ل.س</strong>
                  </div>
                ))}
              </div>
              <dl>
                <div><dt>عدد القطع</dt><dd>{itemCount}</dd></div>
                <div><dt>المجموع التقديري</dt><dd>{draft.subtotal.toLocaleString("ar-SA")} ل.س</dd></div>
                <div><dt>رسوم التوصيل</dt><dd>{draft.shippingFee.toLocaleString("ar-SA")} ل.س</dd></div>
                <div className="payment-total">
                  <dt>{draft.orderId ? "الإجمالي المعتمد من الخادم" : "الإجمالي التقديري"}</dt>
                  <dd>
                    {Number(draft.total).toLocaleString("ar-SA")}
                    <small>{draft.currency === "SYP" || !draft.currency ? "ل.س" : draft.currency}</small>
                  </dd>
                </div>
              </dl>
              {error && <p className="payment-error" role="alert">{error}</p>}
              <button className="payment-submit-button" type="submit" disabled={isSubmitting || isSubmissionUncertain}>
                <Check size={14} />
                {isSubmitting
                  ? "جارٍ تسجيل الطلب..."
                  : isSubmissionUncertain
                    ? "تحقق من الطلب قبل إعادة الإرسال"
                    : "إنشاء الطلب وإرسال الدفع"}
              </button>
              <p className="payment-security-note">لن تعرض الصفحة نجاحاً إلا بعد استلام استجابة الخادم.</p>
            </section>
            <Link className="payment-history-link" to="/customer/payments">عرض سجل المدفوعات</Link>
          </aside>
        </form>
      </main>
    </div>
  );
}

export default CustomerPaymentPage;
