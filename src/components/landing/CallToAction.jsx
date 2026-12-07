import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import cubeIcon from "../../assets/images/Background+Border (7).svg";

const trustPoints = [
  "عرض السعر خلال 24 ساعة",
  "دقة هندسية مضمونة",
  "خامات صناعية عالية التحمل",
];

export default function CallToAction() {
  return (
    <section id="request" className="landing-section landing-cta">
      <div className="landing-container">
        <div className="landing-cta-card">
          <img src={cubeIcon} alt="" aria-hidden="true" />
          <p className="landing-cta-kicker" dir="ltr">READY FOR PRODUCTION</p>
          <h2>صمم طلبك الآن</h2>
          <p className="landing-cta-description">
            ارفع صور القطعة وأدخل قياساتها اليدوية، وسندرسها هندسياً ثم نرسل لك
            عرض السعر المناسب.
          </p>
          <div className="landing-cta-button-frame">
            <Link to="/account-type">
              صمم طلبك الآن <ArrowLeft size={17} aria-hidden="true" />
            </Link>
          </div>
          <ul>
            {trustPoints.map((point) => (
              <li key={point}><i />{point}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
