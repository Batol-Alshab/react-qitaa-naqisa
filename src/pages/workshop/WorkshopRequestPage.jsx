import { useState } from "react";
import { ArrowRight, FileText, Plus, Send, Wrench } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import WorkshopMultiOrderPage from "./WorkshopMultiOrderPage";
import "./WorkshopRequestPage.css";

export default function WorkshopRequestPage() {
  const [searchParams] = useSearchParams();
  if (searchParams.get("type") !== "single") {
    return <WorkshopMultiOrderPage />;
  }
  return <SingleWorkshopRequestPage />;
}

function SingleWorkshopRequestPage() {
  const [title, setTitle] = useState("");
  const [material, setMaterial] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [details, setDetails] = useState("");

  return (
    <div className="workshop-request-page" dir="rtl">
      <WorkshopNavigation activePage="orders" />
      <main className="workshop-request-main">
        <Link className="workshop-request-back" to="/workshop/dashboard">
          <ArrowRight size={14} /> العودة إلى لوحة الورشة
        </Link>
        <header className="workshop-request-heading">
          <span><Wrench size={20} /></span>
          <div>
            <h1>طلب تصنيع قطعة واحدة</h1>
            <p>أدخل تفاصيل الطلب، أو احفظه كمسودة لتكملته لاحقاً.</p>
          </div>
        </header>

        <form className="workshop-request-form" onSubmit={(event) => event.preventDefault()}>
          <label>
            اسم الطلب <b>*</b>
            <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="مثال: مجموعة تروس خط التصنيع" required />
          </label>
          <label>
            المادة المطلوبة
            <input value={material} onChange={(event) => setMaterial(event.target.value)} placeholder="مثال: PA12 أو ABS" />
          </label>
          <label>
            عدد القطع <b>*</b>
            <input type="number" min="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} required />
          </label>
          <label className="workshop-request-wide">
            تفاصيل وملاحظات
            <textarea value={details} onChange={(event) => setDetails(event.target.value)} rows="4" placeholder="أضف الأبعاد أو تعليمات التصنيع المطلوبة." />
          </label>
          <div className="workshop-request-actions">
            <button type="submit" className="is-primary" disabled><Send size={13} /> الإرسال غير متاح حالياً</button>
            <button type="button" disabled><FileText size={13} /> حفظ كمسودة غير متاح</button>
            <Link to="/workshop/dashboard">إلغاء</Link>
          </div>
          <p className="workshop-request-demo-note" role="note">
            لا يفعّل Backend حالياً واجهة طلب تصنيع مخصص، لذلك لا يمكن إرسال الطلب أو حفظه كمسودة على الخادم.
          </p>
        </form>

        <Link className="workshop-request-add-another" to="/workshop/requests/new?type=multiple">
          <Plus size={13} /> التبديل إلى طلب متعدد القطع
        </Link>
      </main>
    </div>
  );
}
