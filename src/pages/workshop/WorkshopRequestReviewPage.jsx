import { ArrowLeft, ArrowRight, Box, Send } from "lucide-react";
import { Link } from "react-router-dom";
import WorkshopNavigation from "../../components/workshop/WorkshopNavigation";
import { getWorkshopWorkspace } from "../../utils/workshopWorkspace";
import "./WorkshopRequestReviewPage.css";

export default function WorkshopRequestReviewPage() {
  const workspace = getWorkshopWorkspace();
  const items = (workspace.currentOrderDraft?.items || []).filter((item) => item.title.trim());
  const totalUnits = items.reduce((total, item) => total + Number(item.quantity || 0), 0);

  return (
    <div className="workshop-review-page" dir="rtl">
      <WorkshopNavigation activePage="orders" />
      <main className="workshop-review-main">
        <Link className="workshop-review-back" to="/workshop/requests/new?type=multiple">
          <ArrowRight size={13} /> العودة إلى تعديل القطع
        </Link>
        <header className="workshop-review-heading">
          <div>
            <h1>مراجعة الطلب متعدد القطع</h1>
            <p>راجع تفاصيل المسودة المحفوظة محلياً. لن يتم إرسال طلب قبل توفر واجهة Backend معتمدة.</p>
          </div>
          <div className="workshop-order-progress">
            <span>القطع {items.length}/6</span>
            <span className="is-active">مراجعة المسودة</span>
          </div>
        </header>

        {!items.length ? (
          <section className="workshop-review-empty">
            <span><Box size={20} /></span>
            <h2>لا توجد قطع للمراجعة حالياً</h2>
            <p>أضف قطعاً إلى المسودة أولاً. المسودة تحفظ على هذا الجهاز فقط.</p>
            <div>
              <Link className="is-primary" to="/workshop/requests/new?type=multiple"><Box size={13} /> أضف القطع</Link>
              <Link to="/workshop/dashboard">العودة إلى لوحة الورشة</Link>
            </div>
          </section>
        ) : (
          <>
            <div className="workshop-review-layout">
              <section className="workshop-review-details">
                <article className="workshop-review-panel">
                  <header><h2>بيانات الورشة والتوصيل</h2><span>غير متاحة من Backend</span></header>
                  <p className="workshop-review-unavailable">
                    لا توجد حالياً واجهة تتيح قراءة بيانات الورشة أو إرسال عنوان تسليم لهذا النوع من الطلبات.
                  </p>
                </article>

                <article className="workshop-review-panel">
                  <header><h2>القطع في المسودة</h2><span>{items.length} قطع</span></header>
                  <div className="workshop-review-item-list">
                    {items.map((item) => (
                      <article key={item.id}>
                        <span className="workshop-review-item-thumbnail"><Box size={15} /></span>
                        <div>
                          <span className="workshop-review-item-code">{item.id}</span>
                          <strong>{item.title}</strong>
                          <small>{item.process} · {item.material} · {item.dimensions || "الأبعاد غير محددة"} mm</small>
                        </div>
                        <span className="workshop-review-item-quantity">الكمية: {Number(item.quantity).toLocaleString("ar-SA")}</span>
                      </article>
                    ))}
                  </div>
                </article>
              </section>

              <aside className="workshop-review-summary">
                <header><span>مسودة محلية</span><h2>ملخص المراجعة</h2></header>
                <dl>
                  <div><dt>القطع المختلفة</dt><dd>{items.length}</dd></div>
                  <div><dt>إجمالي الوحدات</dt><dd>{totalUnits}</dd></div>
                </dl>
                <div className="workshop-review-price">
                  <span>حالة الإرسال</span>
                  <strong>غير متاح</strong>
                  <small>Backend لا يفعّل حالياً endpoint لاستقبال طلبات التصنيع المخصص.</small>
                </div>
                <button type="button" disabled><Send size={12} /> الإرسال غير متاح حالياً</button>
                <Link to="/workshop/requests/new?type=multiple"><ArrowLeft size={12} /> العودة لتعديل القطع</Link>
              </aside>
            </div>
            <p className="workshop-review-disclaimer" role="note">
              هذه مسودة محلية وليست طلباً مسجلاً. لم يتم إرسالها إلى الخادم ولم يتم إنشاء رقم طلب.
            </p>
          </>
        )}
      </main>
    </div>
  );
}
