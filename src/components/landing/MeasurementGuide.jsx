import { useState } from "react";
import { Ruler } from "lucide-react";
import measurementArtwork from "../../assets/images/الأبعاد الأساسية الخمسة.svg";

const photoAngles = [
  { number: "1", title: "الأمام", detail: "الواجهة الرئيسية" },
  { number: "2", title: "الخلف", detail: "قاعدة التثبيت" },
  { number: "3", title: "الجانب", detail: "السماكة" },
  { number: "4", title: "مكان الكسر", detail: "صورة مقربة" },
  { number: "5", title: "مكان التركيب", detail: "داخل الجهاز" },
];

const dimensions = [
  { number: "1", title: "الطول" },
  { number: "2", title: "العرض" },
  { number: "3", title: "الارتفاع" },
  { number: "4", title: "القطر" },
  { number: "5", title: "السماكة" },
];

function PhotoAngleCard({ angle, selectedAngle, onSelect }) {
  const isSelected = selectedAngle === angle.number;
  return (
    <label className={`landing-angle-card${isSelected ? " is-selected" : ""}${angle.number === "5" ? " is-wide" : ""}`}>
      <input
        type="radio"
        name="photo-angle"
        value={angle.number}
        checked={isSelected}
        onChange={() => onSelect(angle.number)}
      />
      <span>{angle.number}. {angle.title}</span>
      <small>{angle.detail}</small>
    </label>
  );
}

export default function MeasurementGuide() {
  const [selectedAngle, setSelectedAngle] = useState("4");
  const [selectedDimension, setSelectedDimension] = useState("4");

  return (
    <section id="measurement" dir="rtl" className="landing-section landing-measurement">
      <div className="landing-container">
        <div className="landing-measurement-card">
          <header className="landing-section-heading is-inline">
            <h2>دليل تصوير القطعة وقياسها</h2>
          </header>
          <div className="landing-measurement-grid">
            <div className="landing-measurement-side">
              <div>
                <h3>زوايا التصوير المطلوبة (5 زوايا)</h3>
                <p>صوّر القطعة بإضاءة واضحة ومن الزوايا الخمس لتسهيل المراجعة الهندسية:</p>
              </div>
              <fieldset className="landing-angle-grid">
                <legend className="sr-only">اختر زاوية تصوير القطعة</legend>
                {photoAngles.map((angle) => (
                  <PhotoAngleCard
                    key={angle.number}
                    angle={angle}
                    selectedAngle={selectedAngle}
                    onSelect={setSelectedAngle}
                  />
                ))}
              </fieldset>
              <div className="landing-ruler-note">
                <Ruler size={17} aria-hidden="true" />
                <p>ضع مسطرة بجانب القطعة عند التصوير وأدخل المقاسات يدوياً.</p>
              </div>
            </div>

            <div className="landing-measurement-side">
              <div>
                <h3>الأبعاد الأساسية الخمسة (إدخال يدوي بالمليمتر)</h3>
                <p>الأبعاد الأساسية الخمسة لتوثيق قياسات القطعة:</p>
              </div>
              <figure className="landing-dimensions-art">
                <img
                  src={measurementArtwork}
                  alt="رسم يوضح أبعاد القطعة الأساسية الخمسة"
                />
              </figure>
              <fieldset className="landing-dimension-options">
                <legend className="sr-only">اختر البعد الذي تريد قياسه</legend>
                {dimensions.map((dimension) => {
                  const isSelected = selectedDimension === dimension.number;
                  return (
                    <label key={dimension.number} className={isSelected ? "is-selected" : ""}>
                      <input
                        type="radio"
                        name="measurement-dimension"
                        value={dimension.number}
                        checked={isSelected}
                        onChange={() => setSelectedDimension(dimension.number)}
                      />
                      <span>{dimension.number}. {dimension.title}</span>
                    </label>
                  );
                })}
              </fieldset>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
