import aboutArtwork from "../../assets/images/Background+Border.svg";

const materials = [
  {
    title: "متانة فائقة",
    name: "PA12 / Carbon",
    detail: "للتروس والأحمال",
    color: "#F2B632",
  },
  {
    title: "مقاومة للحرارة",
    name: "ABS / Nylon PA12",
    detail: "حتى 130° مئوية",
    color: "#5BB4BD",
  },
  {
    title: "مرونة",
    name: "TPU / PETG",
    detail: "جوانات ومثبتات",
    color: "#F2B632",
  },
  {
    title: "دقة عالية",
    name: "±0.1 mm",
    detail: "مطابقة هندسية",
    color: "#5BB4BD",
  },
];

function MaterialCard({ title, name, detail, color }) {
  return (
    <article className="landing-material-card">
      <h3>{title}</h3>
      <p className="landing-material-spec" dir="ltr" style={{ color }}>{name}</p>
      <p>{detail}</p>
    </article>
  );
}

function DraftingSheet() {
  return (
    <figure className="landing-drafting-sheet">
      <figcaption>
        <span>مقبض تالف</span>
        <span dir="ltr">REVERSE ENGINEERING</span>
      </figcaption>
      <div>
        <img
          src={aboutArtwork}
          alt="رسم هندسي لجهاز وقطعة بديلة"
        />
      </div>
      <p>إنتاج بديل مطابق</p>
    </figure>
  );
}

export default function AboutSection() {
  return (
    <section id="about" className="landing-section landing-about">
      <div className="landing-container">
        <div className="landing-about-card" dir="rtl">
          <div className="landing-about-copy">
            <header className="landing-section-heading is-inline">
              <h2>من نحن</h2>
            </header>
            <p className="landing-about-description">
              نحن منصة متخصصة في إعادة تصميم وتصنيع القطع التالفة والمفقودة،
              لننهي معاناة البحث الطويل لقطع الغيار النادرة والمكلفة. نستخدم
              أحدث تقنيات التصميم والطباعة ثلاثية الأبعاد لإعادة إنتاج القطع
              بدقة عالية وخامات هندسية متينة تضمن عودة أجهزتك للعمل.
            </p>
            <div className="landing-materials-heading">
              <span />
              <strong>خامات التصنيع المعتمدة</strong>
              <span />
            </div>
            <div className="landing-material-grid">
              {materials.map((material) => (
                <MaterialCard key={material.name} {...material} />
              ))}
            </div>
          </div>
          <DraftingSheet />
        </div>
      </div>
    </section>
  );
}
