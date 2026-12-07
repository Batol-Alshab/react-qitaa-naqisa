import workshopIcon from "../../assets/images/Background+Border (1).svg";
import homeIcon from "../../assets/images/Background+Border (5).svg";
import holderArtwork from "../../assets/images/Background+Border (2).svg";
import centeringArtwork from "../../assets/images/Background+Border (3).svg";
import screwArtwork from "../../assets/images/Background+Border (4).svg";
import individualArtwork from "../../assets/images/Background+Border (6).svg";

const audiences = [
  {
    title: "الأفراد والمنازل",
    description:
      "تصنيع قطعة واحدة مكسورة أو مفقودة لأجهزتك المنزلية أو سيارتك دون الحاجة لشراء جهاز جديد.",
    icon: homeIcon,
    summaryColor: "#F2B632",
    detailColor: "#5BB4BD",
    summary: "قطعة واحدة",
    detail: "سهولة الإرسال عبر صورة وإن أمكن مسطرة",
    tags: ["قطع أجهزة منزلية", "أغطية ووصلات", "مقابض وأزرار"],
    artwork: [{ image: individualArtwork, label: "رسم توضيحي لقطعة منزلية" }],
    individual: true,
  },
  {
    title: "الحرفيون والورشات",
    description:
      "قطع دقيقة، متكررة، ومتعددة في طلب واحد لخدمة ورش الصيانة والمصانع الصغيرة.",
    icon: workshopIcon,
    summaryColor: "#028B99",
    detailColor: "#F2B632",
    summary: "طلبات متعددة",
    detail: "دقة هندسية متكررة",
    tags: [
      "حوامل ومثبتات",
      "جلب وعوازل",
      "دفعات متعددة",
      "تروس ومسننات",
    ],
    artwork: [
      { image: holderArtwork, label: "حامل مجس" },
      { image: centeringArtwork, label: "جلبة تمركز" },
      { image: screwArtwork, label: "مسنن حاد" },
    ],
  },
];

function AudienceCard({ audience }) {
  return (
    <article className={`landing-audience-card${audience.individual ? " is-individual" : " is-workshop"}`}>
      <div className="landing-audience-title">
        <img src={audience.icon} alt="" aria-hidden="true" />
        <span className={audience.individual ? "is-gold" : "is-teal"}>{audience.summary}</span>
      </div>
      <h3>{audience.title}</h3>
      <p className="landing-audience-description">{audience.description}</p>
      {audience.individual ? (
        <div className="landing-audience-individual-art">
          <img src={audience.artwork[0].image} alt={audience.artwork[0].label} />
        </div>
      ) : (
        <div className="landing-audience-artworks">
          {audience.artwork.map(({ image, label }) => (
            <div key={label}>
              <img src={image} alt={label} />
              <small>{label}</small>
            </div>
          ))}
        </div>
      )}
      <div className="landing-audience-tags">
        {audience.tags.map((tag) => <span key={tag}>{tag}</span>)}
      </div>
      <footer>
        <span style={{ color: audience.summaryColor }}>{audience.summary}</span>
        <span style={{ color: audience.detailColor }}>{audience.detail}</span>
      </footer>
    </article>
  );
}

export default function AudienceSection() {
  return (
    <section id="clients" className="landing-section landing-audiences">
      <div className="landing-container">
        <header className="landing-section-heading">
          <div>
            <span className="landing-section-kicker" dir="ltr">B2C · B2B</span>
            <h2>لمن نقدم خدماتنا؟</h2>
          </div>
        </header>
        <div className="landing-audience-grid" dir="rtl">
          {audiences.map((audience) => (
            <AudienceCard key={audience.title} audience={audience} />
          ))}
        </div>
      </div>
    </section>
  );
}
