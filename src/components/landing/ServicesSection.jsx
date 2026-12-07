import { ChevronLeft } from "lucide-react";
import partDesign from "../../assets/images/SVG (10).svg";
import partPrint from "../../assets/images/SVGS (9).svg";
import partReinforcement from "../../assets/images/SVG (9).svg";

const services = [
  {
    number: "01",
    title: "الهندسة العكسية للقطع المكسورة",
    description:
      "تحويل القطعة المكسورة أو التالفة إلى ملف تصميم ثلاثي الأبعاد مطابق للأصل بدقة هندسية.",
    image: partDesign,
    specs: "CAD · STEP · STL",
    detail: "مطابقة الأبعاد",
  },
  {
    number: "02",
    title: "الطباعة المخصصة 3D",
    description:
      "إنتاج القطعة بخامات هندسية تتحمل الحرارة والاحتكاك والضغط الميكانيكي اليومي.",
    image: partPrint,
    specs: "PA12 · ABS · PETG",
    detail: "خامات صناعية",
  },
  {
    number: "03",
    title: "تدعيم نقاط الكسر ودفعات الورش",
    description:
      "تقوية المناطق الضعيفة في التصميم وتوفير دفعات متعددة لطلبات الورشات الفنية.",
    image: partReinforcement,
    specs: "BATCH · REINFORCED",
    detail: "تدعيم وهندسة",
  },
];

function ServiceCard({ service }) {
  const isCenter = service.number === "02";
  return (
    <article className={`landing-service-card${isCenter ? " is-featured" : ""}`}>
      <div className="landing-service-card-top">
        <span className="landing-service-number">{service.number}</span>
        <span className="landing-service-spec" dir="ltr">{service.specs}</span>
      </div>
      <div className="landing-service-art">
        <img src={service.image} alt="" aria-hidden="true" />
      </div>
      <h3>{service.title}</h3>
      <p>{service.description}</p>
      <footer>
        <a href="#request">
          اطلب الآن <ChevronLeft size={15} aria-hidden="true" />
        </a>
        <span>{service.detail}</span>
      </footer>
    </article>
  );
}

export default function ServicesSection() {
  return (
    <section id="services" className="landing-section landing-services">
      <div className="landing-container">
        <header className="landing-section-heading">
          <div>
            <span className="landing-section-kicker" dir="ltr">01 // SERVICES MATRIX</span>
            <h2>خدماتنا</h2>
          </div>
          <p>حلول تصنيع هندسية حسب الطلب</p>
        </header>
        <div className="landing-service-grid" dir="rtl">
          {services.map((service) => (
            <ServiceCard key={service.number} service={service} />
          ))}
        </div>
      </div>
    </section>
  );
}
