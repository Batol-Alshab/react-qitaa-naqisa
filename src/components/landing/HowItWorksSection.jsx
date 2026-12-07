import { useState } from "react";
import photoIcon from "../../assets/images/SVG.svg";
import fileIcon from "../../assets/images/SVG (1).svg";
import paymentIcon from "../../assets/images/SVG (2).svg";
import deliveryIcon from "../../assets/images/SVG (3).svg";

const paymentMethods = [
  {
    value: "شام كاش (QR / حساب الشركة)",
    label: "شام كاش (QR / حساب الشركة)",
    desktopLabel: "دفع إلكتروني",
  },
  {
    value: "الدفع عند الاستلام",
    label: "الدفع عند الاستلام",
    desktopLabel: "الدفع نقداً عند الاستلام",
  },
  {
    value: "شام كاش عند الاستلام",
    label: "شام كاش عند الاستلام",
  },
  {
    value: "الدفع بالنقاط (+100 نقطة)",
    label: "الدفع بالنقاط (+100 نقطة)",
    desktopLabel: "الدفع بالنقاط",
  },
];

const desktopPaymentMethods = paymentMethods.filter((method) => method.desktopLabel);

const steps = [
  {
    number: "01",
    title: "صوّر وارفع طلبك.",
    description:
      "ارفع صور القطعة من الزوايا المحددة وأدخل المقاسات يدوياً عبر نموذج الطلب.",
    footer: "الصيغ: JPG, PNG, HEIC",
    icon: photoIcon,
  },
  {
    number: "02",
    title: "نراجع ونرسل عرض السعر",
    description:
      "يدرس الفريق الصور والمقاسات ويرسل لك عرض السعر النهائي خلال 24 ساعة.",
    footer: "QUOTE SLA: 24H",
    icon: fileIcon,
  },
  {
    number: "03",
    title: "اختر طريقة الدفع",
    methods: true,
    footer: "4 APPROVED METHODS",
    icon: paymentIcon,
  },
  {
    number: "04",
    title: "خدمة التوصيل",
    description:
      "توصيل القطعة المنجزة إلى عنوانك ومطابقة التركيب النهائي لتعود معداتك للعمل فوراً.",
    footer: "DELIVERY & FIT",
    icon: deliveryIcon,
  },
];

function PaymentMethodList({ methods, selectedPayment, onChange, desktop = false }) {
  return (
    <fieldset className={`landing-payment-methods${desktop ? " is-desktop" : " is-mobile"}`}>
      <legend className="sr-only">اختر طريقة الدفع</legend>
      {methods.map((method) => {
        const selected =
          selectedPayment === method.value ||
          (desktop &&
            method.value === paymentMethods[0].value &&
            selectedPayment === paymentMethods[2].value);

        return (
          <label key={method.value} className={selected ? "is-selected" : ""}>
            <input
              type="radio"
              name={desktop ? "payment-method-desktop" : "payment-method-mobile"}
              value={method.value}
              checked={selected}
              onChange={() => onChange(method.value)}
            />
            <i aria-hidden="true" />
            {desktop ? method.desktopLabel : method.label}
          </label>
        );
      })}
    </fieldset>
  );
}

function StepCard({ step, selectedPayment, onPaymentChange }) {
  return (
    <article className={`landing-step-card${step.number === "04" ? " is-delivery" : ""}${step.methods ? " is-payment" : ""}`}>
      <header>
        <span>{step.number}</span>
        <img src={step.icon} alt="" aria-hidden="true" />
      </header>
      <h3>{step.title}</h3>
      {step.description && <p>{step.description}</p>}
      {step.methods && (
        <>
          <PaymentMethodList
            methods={paymentMethods}
            selectedPayment={selectedPayment}
            onChange={onPaymentChange}
          />
          <PaymentMethodList
            methods={desktopPaymentMethods}
            selectedPayment={selectedPayment}
            onChange={onPaymentChange}
            desktop
          />
        </>
      )}
      <footer dir="ltr">{step.footer}</footer>
    </article>
  );
}

export default function HowItWorksSection() {
  const [selectedPayment, setSelectedPayment] = useState(paymentMethods[3].value);

  return (
    <section id="how-it-works" className="landing-section landing-how">
      <div className="landing-container">
        <header className="landing-section-heading">
          <div>
            <span className="landing-section-kicker" dir="ltr">THE PROCESS</span>
            <h2>كيف نعمل؟</h2>
          </div>
          <p>من صورة على هاتفك إلى قطعة جاهزة بيدك</p>
        </header>
        <div className="landing-step-grid">
          {steps.map((step) => (
            <StepCard
              key={step.number}
              step={step}
              selectedPayment={selectedPayment}
              onPaymentChange={setSelectedPayment}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
