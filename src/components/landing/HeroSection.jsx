import { ChevronLeft, Ruler } from "lucide-react";
import { Link } from "react-router-dom";
import missingPart from "../../assets/images/قطعة متحركة ناقصة.gif";

const stats = [
  { label: "MATERIALS", value: "خامات هندسية", tone: "teal" },
  { label: "QUOTE SLA", value: "خلال 24 ساعة", tone: "gold" },
  { label: "TOLERANCE", value: "±0.1 mm", tone: "light" },
];

function StatCard({ label, value, tone }) {
  return (
    <div className={`landing-stat-card is-${tone}`} dir="rtl">
      <span dir="ltr">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function PuzzleCard() {
  return (
    <figure className="landing-puzzle-card">
      <figcaption className="landing-puzzle-labels">
        <span>نكمل النقص</span>
        <span dir="ltr">CAD · 3D SCAN</span>
      </figcaption>
      <div className="landing-puzzle-image">
        <img
          src={missingPart}
          alt="قطعة ميكانيكية تتحرك لتكمل شكلها"
        />
      </div>
    </figure>
  );
}

export default function HeroSection() {
  return (
    <section
      id="home"
      dir="rtl"
      aria-label="ما تخلي قطعة توقف الشغل"
      className="landing-hero"
    >
      <div className="landing-hero-inner">
        <div className="landing-hero-copy">
          <span className="landing-eyebrow">
            <i />
            «نكمل النقص» · تصنيع هندسي ثلاثي الأبعاد
          </span>
          <h1>
            ما تخلي{" "}
            <span className="landing-hero-highlight">قطعة</span>{" "}
            توقف الشغل.
          </h1>
          <p>
            نعيد تصنيع وطباعة أي قطعة تالفة بتقنية الـ 3D بدقة عالية وخامات هندسية
            متينة لتعود أجهزتك للعمل وتوفير تكلفة الاستبدال.
          </p>
          <PuzzleCard />
          <div className="landing-stats">
            {stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
          </div>
          <div className="landing-hero-actions">
            <Link className="landing-button landing-button-primary" to="/account-type">
              صمم طلبك الآن <ChevronLeft size={17} aria-hidden="true" />
            </Link>
            <a className="landing-button landing-button-secondary" href="#measurement">
              <Ruler size={16} aria-hidden="true" /> دليل القياس
            </a>
          </div>
        </div>
        <div className="landing-hero-visual">
          <PuzzleCard />
        </div>
      </div>
    </section>
  );
}
