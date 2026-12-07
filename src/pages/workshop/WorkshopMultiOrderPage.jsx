import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Box,
  FileText,
  Pencil,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import WorkshopNavigation from "../../components/workshop/WorkshopNavigation";
import {
  getWorkshopWorkspace,
  saveWorkshopOrderDraft,
} from "../../utils/workshopWorkspace";
import "./WorkshopMultiOrderPage.css";

const MAX_ORDER_ITEMS = 6;

function createPart() {
  return {
    id: `PART-${Date.now().toString().slice(-6)}`,
    title: "",
    process: "تصميم + طباعة 3D",
    material: "",
    dimensions: "",
    quantity: "1",
  };
}

function validPart(part) {
  return Boolean(part.title.trim() && part.material.trim() && Number(part.quantity) > 0);
}

function PartEditor({ part, onChange, onSave, onCancel }) {
  return (
    <div className="workshop-part-editor">
      <label>
        اسم القطعة <b>*</b>
        <input value={part.title} onChange={(event) => onChange("title", event.target.value)} placeholder="مثال: ترس نقل حركة محوري" autoFocus />
      </label>
      <label>
        نوع التصنيع
        <select value={part.process} onChange={(event) => onChange("process", event.target.value)}>
          <option>تصميم + طباعة 3D</option>
          <option>طباعة ثلاثية الأبعاد</option>
          <option>قص وتصنيع</option>
          <option>تصنيع حسب الرسم الهندسي</option>
        </select>
      </label>
      <label>
        المادة <b>*</b>
        <input value={part.material} onChange={(event) => onChange("material", event.target.value)} placeholder="مثال: PA12 أو ABS" />
      </label>
      <label>
        الأبعاد بالملم
        <input value={part.dimensions} onChange={(event) => onChange("dimensions", event.target.value)} placeholder="مثال: 64 × 64 × 22" dir="ltr" />
      </label>
      <label>
        الكمية المطلوبة <b>*</b>
        <input type="number" min="1" step="1" value={part.quantity} onChange={(event) => onChange("quantity", event.target.value)} />
      </label>
      <div className="workshop-part-editor-actions">
        <button className="is-primary" type="button" onClick={onSave} disabled={!validPart(part)}><FileText size={12} /> حفظ القطعة</button>
        <button type="button" onClick={onCancel}>إلغاء</button>
      </div>
    </div>
  );
}

function PartCard({ part, editing, onEdit, onDelete, onChange, onSave, onCancel }) {
  if (editing) {
    return (
      <article className="workshop-multi-part-card is-editing">
        <PartEditor part={part} onChange={onChange} onSave={onSave} onCancel={onCancel} />
      </article>
    );
  }

  return (
    <article className="workshop-multi-part-card">
      <span className="workshop-multi-part-thumbnail"><Box size={18} /></span>
      <div className="workshop-multi-part-info">
        <span className="workshop-multi-part-code">{part.id}</span>
        <strong>{part.title}</strong>
        <small>{part.process} · المادة {part.material} {part.dimensions ? `· ${part.dimensions} mm` : ""}</small>
      </div>
      <span className="workshop-multi-part-quantity">الكمية: {Number(part.quantity).toLocaleString("ar-SA")}</span>
      <div className="workshop-multi-part-actions">
        <button type="button" onClick={onEdit} aria-label={`تعديل ${part.title}`}><Pencil size={12} /> تعديل</button>
        <button type="button" className="is-delete" onClick={onDelete} aria-label={`حذف ${part.title}`}><Trash2 size={12} /> حذف</button>
      </div>
    </article>
  );
}

export default function WorkshopMultiOrderPage() {
  const navigate = useNavigate();
  const workspace = getWorkshopWorkspace();
  const [draft, setDraft] = useState(() => workspace.currentOrderDraft || { items: [], details: "" });
  const [editingPartId, setEditingPartId] = useState(null);
  const items = draft.items || [];
  const totalUnits = items.reduce((total, item) => total + Number(item.quantity || 0), 0);
  const canReview = items.length > 0 && items.every(validPart) && editingPartId === null;
  const canSaveDraft = items.length > 0 && items.every(validPart) && editingPartId === null;

  const persistDraft = (nextDraft) => {
    const savedDraft = saveWorkshopOrderDraft(nextDraft);
    setDraft(savedDraft);
  };

  const addPart = () => {
    if (items.length >= MAX_ORDER_ITEMS) return;
    const part = createPart();
    persistDraft({ ...draft, items: [...items, part] });
    setEditingPartId(part.id);
  };

  const updatePart = (id, field, value) => {
    persistDraft({
      ...draft,
      items: items.map((item) => item.id === id ? { ...item, [field]: value } : item),
    });
  };

  const removePart = (id) => {
    const nextItems = items.filter((item) => item.id !== id);
    persistDraft({ ...draft, items: nextItems });
    if (editingPartId === id) setEditingPartId(null);
  };

  const cancelEdit = (part) => {
    if (!part.title.trim()) removePart(part.id);
    setEditingPartId(null);
  };

  const saveDraftAndReturn = () => {
    if (!canSaveDraft) return;
    saveWorkshopOrderDraft(draft);
    navigate("/workshop/dashboard");
  };

  return (
    <div className="workshop-multi-order-page" dir="rtl">
      <WorkshopNavigation activePage="orders" />
      <main className="workshop-multi-order-main">
        <Link className="workshop-multi-order-back" to="/workshop/dashboard">
          <ArrowRight size={13} /> العودة إلى لوحة الورشة
        </Link>

        <header className="workshop-multi-order-heading">
          <div>
            <h1>الطلب متعدد القطع</h1>
            <p>جهّز تفاصيل القطع واحفظ المسودة على هذا الجهاز. إرسال طلب التصنيع غير متاح حالياً عبر Backend.</p>
          </div>
          <div className="workshop-order-progress">
            <span className="is-active">قطع الطلب {items.length ? "5/6" : "0/6"}</span>
            <span>مراجعة الطلب {items.length ? "6/6" : "0/6"}</span>
          </div>
        </header>

        <div className="workshop-multi-order-layout">
          <section className="workshop-multi-order-content">
            <header className="workshop-multi-order-list-heading">
              <div><h2>القطع المضافة في الطلب</h2><span>{items.length} قطع</span></div>
              <button type="button" onClick={addPart} disabled={items.length >= MAX_ORDER_ITEMS}>
                <Plus size={13} /> أضف قطعة
              </button>
            </header>

            {items.length ? (
              <div className="workshop-multi-part-list">
                {items.map((part) => (
                  <PartCard
                    key={part.id}
                    part={part}
                    editing={editingPartId === part.id}
                    onEdit={() => setEditingPartId(part.id)}
                    onDelete={() => removePart(part.id)}
                    onChange={(field, value) => updatePart(part.id, field, value)}
                    onSave={() => setEditingPartId(null)}
                    onCancel={() => cancelEdit(part)}
                  />
                ))}
                {items.length >= MAX_ORDER_ITEMS && <p className="workshop-order-max-note">وصلت إلى الحد الأعلى: 6 قطع مختلفة في الطلب الواحد.</p>}
              </div>
            ) : (
              <div className="workshop-multi-order-empty">
                <span><Box size={20} /></span>
                <strong>لا توجد قطع مضافة في هذا الطلب بعد</strong>
                <p>يمكن للورشة إضافة أكثر من قطعة في نفس الطلب وتعديلها أو حذفها قبل الإرسال للمراجعة.</p>
                <button type="button" onClick={addPart}><Plus size={13} /> أضف القطعة الأولى</button>
              </div>
            )}

          </section>

          <aside className="workshop-order-summary">
            <header><span>STEP {items.length ? "5/6" : "0/6"}</span><h2>ملخص الطلب</h2></header>
            <dl>
              <div><dt>عدد القطع المختلفة</dt><dd>{items.length}</dd></div>
              <div><dt>إجمالي الوحدات</dt><dd>{totalUnits}</dd></div>
            </dl>
            <p>لا يوجد حالياً endpoint فعّال لإرسال طلبات التصنيع المخصص.</p>
            <button type="button" className="is-primary" disabled={!canReview} onClick={() => navigate("/workshop/requests/review")}>
              <Send size={12} /> متابعة إلى مراجعة الطلب <ArrowLeft size={12} />
            </button>
            <button type="button" disabled={!canSaveDraft} onClick={saveDraftAndReturn}>
              <FileText size={12} /> حفظ المسودة على هذا الجهاز
            </button>
            <Link to="/workshop/dashboard">إلغاء والعودة</Link>
          </aside>
        </div>

        <p className="workshop-multi-order-disclaimer">المسودة محفوظة محلياً في هذا المتصفح فقط، ولا تُرسل إلى الخادم. لن يتم إنشاء طلب أو عرض نجاح وهمي.</p>
      </main>
    </div>
  );
}
