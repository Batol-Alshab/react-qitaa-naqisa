import { SearchX } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "../assets/images/Group (1).svg";
import "./NotFoundPage.css";

export default function NotFoundPage() {
  return (
    <div className="not-found-page" dir="rtl">
      <header className="not-found-header">
        <Link className="not-found-brand" to="/" aria-label="قطعة ناقصة - الرئيسية">
          <img src={logo} alt="" />
          <span>قطعة ناقصة</span>
        </Link>
        <Link className="not-found-home-link" to="/">العودة للرئيسية</Link>
      </header>
      <main className="not-found-main">
        <section className="not-found-card">
          <span className="not-found-icon"><SearchX size={25} /></span>
          <h1>الصفحة غير موجودة</h1>
          <p>يبدو أن الرابط الذي تحاول الوصول إليه غير صحيح أو تم نقله. يمكنك العودة إلى الرئيسية أو متابعة طلباتك.</p>
          <div className="not-found-actions">
            <Link className="not-found-primary" to="/">العودة إلى الرئيسية</Link>
            <Link className="not-found-secondary" to="/customer/orders">الانتقال إلى طلباتي</Link>
          </div>
          <span className="not-found-code">ERROR 404</span>
        </section>
      </main>
    </div>
  );
}
