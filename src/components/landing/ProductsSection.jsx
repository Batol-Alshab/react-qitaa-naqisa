import { ChevronLeft } from "lucide-react";
import gearArtwork from "../../assets/images/SVG (4).svg";
import washerClipArtwork from "../../assets/images/SVG (5).svg";
import drawerClipArtwork from "../../assets/images/SVG (6).svg";
import ringArtwork from "../../assets/images/SVG (7).svg";
import hingeCoverArtwork from "../../assets/images/SVG (8).svg";

const products = [
  {
    name: "مشبك درج",
    description: "مثبت سكة درج مقاوم للرطوبة والالتواء.",
    material: "PETG",
    image: drawerClipArtwork,
  },
  {
    name: "مقبض تحكم غسالة",
    description: "مقبض برامج مقوى من الداخل لمقاومة الكسر المتكرر.",
    material: "ABS",
    image: washerClipArtwork,
  },
  {
    name: "ترس مسنن 24 سن",
    description: "ترس نقل حركة للخلاطات والمعدات الميكانيكية الدقيقة.",
    material: "PA12",
    image: gearArtwork,
  },
  {
    name: "حلقة عزل مرنة",
    description: "امتصاص اهتزاز وعزل للمضخات والمعدات.",
    material: "TPU",
    image: ringArtwork,
  },
  {
    name: "غطاء مفصلة",
    description: "غطاء حماية ومثبت لمفصلات الأبواب والأجهزة.",
    material: "ABS",
    image: hingeCoverArtwork,
  },
];

function ProductCard({ product, index }) {
  const featured = index < 2;
  return (
    <article className={`landing-product-card${featured ? " is-featured" : ""}`}>
      <div className="landing-product-art">
        <img src={product.image} alt="" aria-hidden="true" />
      </div>
      <div className="landing-product-info">
        <div className="landing-product-badges">
          <span className="landing-product-available">متوفر</span>
          <span className="landing-product-material" dir="ltr">{product.material}</span>
        </div>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <footer>
          <span>السعر عند الطلب</span>
          <a href="#request">
            اطلب الآن <ChevronLeft size={14} aria-hidden="true" />
          </a>
        </footer>
      </div>
    </article>
  );
}

export default function ProductsSection() {
  return (
    <section id="products" className="landing-section landing-products">
      <div className="landing-container">
        <header className="landing-section-heading">
          <div>
            <span className="landing-section-kicker" dir="ltr">READY TO ORDER</span>
            <h2>قطع جاهزة للطلب</h2>
            <p>قطع مصممة وجاهزة للتصنيع الفوري</p>
          </div>
          <a className="landing-text-link" href="#products">
            تصفح الكل <ChevronLeft size={16} aria-hidden="true" />
          </a>
        </header>
        <div className="landing-product-grid" dir="rtl">
          {products.map((product, index) => (
            <ProductCard key={product.name} product={product} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
