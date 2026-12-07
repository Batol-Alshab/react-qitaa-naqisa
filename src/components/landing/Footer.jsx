import logo from "../../assets/images/Group (1).svg";

const services = [
  { label: "الهندسة العكسية للقطع الميكانيكية", href: "#services" },
  { label: "الطباعة ثلاثية الأبعاد", href: "#services" },
  { label: "تدعيم القطع ودفعات الورش", href: "#services" },
];

const quickLinks = [
  { label: "دليل تصوير القطعة وقياسها", href: "#measurement" },
  { label: "القطع الجاهزة", href: "#products" },
  { label: "لمن نقدم خدماتنا", href: "#clients" },
  { label: "كيف نعمل", href: "#how-it-works" },
];

function FooterLinks({ title, links }) {
  return (
    <section className="landing-footer-links">
      <h2>{title}</h2>
      <ul>
        {links.map((link) => (
          <li key={link.label}><a href={link.href}>{link.label}</a></li>
        ))}
      </ul>
    </section>
  );
}

export default function Footer() {
  return (
    <footer id="footer" className="landing-footer">
      <div className="landing-container">
        <div className="landing-footer-grid" dir="rtl">
          <section className="landing-footer-brand">
            <a href="#home">
              <img src={logo} alt="" />
              <span>قطعة ناقصة</span>
            </a>
            <p>
              نكمّل النقص — منصة هندسية دقيقة لإعادة إنتاج القطع المفقودة،
              التالفة، والنادرة باستخدام تقنيات المسح ثلاثي الأبعاد والطباعة
              الإضافية المتقدمة.
            </p>
            <span className="landing-footer-location">حماه <i /> سوريا</span>
          </section>

          <FooterLinks title="الخدمات الأساسية" links={services} />
          <FooterLinks title="روابط سريعة" links={quickLinks} />

          <section className="landing-footer-contact">
            <h2>التواصل والاعتماد</h2>
            <p dir="ltr">QITAA NAAQSA // v1.0</p>
            <p>عرض السعر خلال 24 ساعة</p>
            <p>حماه — الجمهورية العربية السورية</p>
          </section>

          <div className="landing-footer-mobile-row">
            <a href="#home">قطعة ناقصة</a>
            <span>«نكمل النقص»</span>
            <p>حماه | سوريا</p>
            <p>عرض السعر خلال 24 ساعة</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
