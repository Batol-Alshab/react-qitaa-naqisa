import { useState } from "react";
import { FileUp, FileText, ImagePlus, Minus, Plus, Ruler, Truck, X } from "lucide-react";
import CustomerNavigation from "../../components/customer/CustomerNavigation";
import createImagePreview from "../../utils/createImagePreview";
import cadPreview from "../../assets/images/Precision CAD Viewport.svg";
import "./CustomerCustomRequestPage.css";

const materials = [
  { id: "PA12", title: "نايلون صناعي", detail: "قوي ومتين" },
  { id: "PETG", title: "PETG", detail: "مرن ومقاوم" },
  { id: "ABS+", title: "ABS+", detail: "مقاوم للصدمات" },
  { id: "SLA", title: "SLA", detail: "دقة فائقة" },
];

const trackingSteps = [
  "لم يتم إرسال الطلب أو حفظه.",
  "الملفات المختارة تبقى في المتصفح فقط.",
  "يلزم تفعيل نقطة API لطلبات التصنيع في الخادم.",
];

function FormStep({ number, title, meta, icon: Icon, children }) {
  return (
    <section className="request-step">
      <header className="request-step-heading">
        <span className="request-step-number">{number}</span>
        <h2>{title}</h2>
        {meta && <span className="request-step-meta">{meta}</span>}
        {Icon && <Icon aria-hidden="true" size={14} />}
      </header>
      {children}
    </section>
  );
}

function FieldLabel({ htmlFor, children }) {
  return <label className="request-field-label" htmlFor={htmlFor}>{children}</label>;
}

function CustomerCustomRequestPage() {
  const [form, setForm] = useState({
    name: "",
    description: "",
    length: "",
    width: "",
    height: "",
    quantity: 2,
    usage: "",
    deliveryAddress: "",
  });
  const [dimensionMode, setDimensionMode] = useState("manual");
  const [material, setMaterial] = useState("PA12");
  const [attachments, setAttachments] = useState([]);
  const [productImage, setProductImage] = useState(null);
  const [formMessage, setFormMessage] = useState(
    "واجهة الخادم لا توفر حالياً مساراً لإنشاء طلب تصنيع مخصص؛ هذه البيانات لن تُرسل أو تُحفظ.",
  );

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFormMessage("");
  };

  const updateQuantity = (change) => {
    setForm((current) => ({
      ...current,
      quantity: Math.max(1, Math.min(99, current.quantity + change)),
    }));
  };

  const handleProductImageChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFormMessage("ارفع صورة بصيغة JPG أو PNG أو WEBP.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setFormMessage("يجب ألا يتجاوز حجم صورة القطعة 10 ميغابايت.");
      return;
    }

    try {
      const dataUrl = await createImagePreview(file);
      setProductImage({ dataUrl, name: file.name });
      setFormMessage("");
    } catch {
      setProductImage(null);
      setFormMessage("تعذر تجهيز الصورة. جرّب ملفاً آخر بصيغة JPG أو PNG أو WEBP.");
    }
  };

  const appendAttachments = (files) => {
    const selectedFiles = Array.from(files ?? []);
    const remainingSlots = Math.max(0, 6 - attachments.length);
    setAttachments((current) => [...current, ...selectedFiles.slice(0, remainingSlots)]);
    setFormMessage(selectedFiles.length > remainingSlots ? "الحد الأقصى للمرفقات 6 ملفات." : "");
  };

  const addAttachments = (event) => {
    appendAttachments(event.target.files);
    event.target.value = "";
  };

  const dropAttachments = (event) => {
    event.preventDefault();
    appendAttachments(event.dataTransfer.files);
  };

  const removeAttachment = (indexToRemove) => {
    setAttachments((current) => current.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormMessage(
      "لم يتم إرسال الطلب: Backend لا يوفّر حالياً API لإنشاء طلب تصنيع أو رفع ملفاته.",
    );
  };

  const summaryRows = [
    ["القطعة", form.name || "لم يتم تحديد القطعة"],
    ["نوع الطلب", "تصنيع مخصص"],
    ["المادة", material || "لم يتم اختيار المادة"],
    ["الكمية", `${form.quantity} قطعة`],
    ["الأبعاد", [form.length, form.width, form.height].some(Boolean)
      ? `${form.length || "—"} × ${form.width || "—"} × ${form.height || "—"} مم`
      : "— × — × — مم"],
  ];

  return (
    <div className="customer-dashboard request-page" dir="rtl">
      <CustomerNavigation activePage="request" />
      <main className="request-main">
        <header className="request-page-heading">
          <div>
            <span className="request-page-eyebrow"><i /> طلب تصنيع مخصص</span>
            <h1>إنشاء طلب تصنيع مخصص</h1>
            <p>يمكنك تجهيز التفاصيل محلياً، لكن الخادم الحالي لا يدعم إرسال طلبات التصنيع.</p>
          </div>
          <a className="request-back-link" href="/customer/orders">العودة إلى طلباتي</a>
        </header>

        <form className="request-layout" onSubmit={handleSubmit}>
          <div className="request-form-column">
            <FormStep number="01" title="بيانات القطعة والملفات المرفقة" meta="CAD · STEP · STL" icon={FileText}>
              <FieldLabel htmlFor="part-name">اسم القطعة أو الجزء</FieldLabel>
              <input
                id="part-name"
                name="name"
                value={form.name}
                onChange={updateField}
                placeholder="مثال: ترس ناقل حركة غسالة"
                maxLength={100}
                required
              />

              <FieldLabel htmlFor="part-image">صورة القطعة (مطلوبة لملخص الطلب)</FieldLabel>
              <label className="request-product-image-area" htmlFor="part-image">
                {productImage
                  ? <img src={productImage.dataUrl} alt="" />
                  : <span className="request-product-image-icon"><ImagePlus size={18} /></span>}
                <span className="request-product-image-copy">
                  <strong>{productImage ? productImage.name : "أرفق صورة واضحة للقطعة"}</strong>
                  <small>{productImage ? "تم تجهيز الصورة للمعاينة والملخص" : "JPG أو PNG أو WEBP · حتى 10MB"}</small>
                </span>
                <input
                  id="part-image"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleProductImageChange}
                />
              </label>

              <FieldLabel htmlFor="part-description">وصف القطعة</FieldLabel>
              <textarea
                id="part-description"
                name="description"
                value={form.description}
                onChange={updateField}
                placeholder="اكتب وصفاً مختصراً للقطعة أو للمشكلة التي تحتاج إلى حل..."
                rows={2}
                maxLength={1000}
              />

              <FieldLabel htmlFor="part-files">ملفات التصميم والصور (حد أقصى 6 ملفات)</FieldLabel>
              <label
                className="request-upload-area"
                htmlFor="part-files"
                onDragOver={(event) => event.preventDefault()}
                onDrop={dropAttachments}
              >
                <span className="request-upload-icon"><FileUp size={17} /></span>
                <strong>اسحب الملفات هنا أو اضغط للاختيار</strong>
                <small>يمكنك إرفاق صور أو ملفات CAD مثل STL و STEP و OBJ (حتى 30MB لكل ملف)</small>
                <input
                  id="part-files"
                  type="file"
                  multiple
                  accept=".stl,.step,.stp,.obj,.3mf,.jpg,.jpeg,.png,.webp,.pdf"
                  onChange={addAttachments}
                />
              </label>
              <div className="request-files" aria-live="polite">
                {attachments.map((file, index) => (
                  <div className="request-file" key={`${file.name}-${index}`}>
                    <span><FileText size={13} /> {file.name}</span>
                    <button type="button" aria-label={`إزالة ${file.name}`} onClick={() => removeAttachment(index)}>
                      <X size={13} />
                    </button>
                  </div>
                ))}
                {attachments.length === 0 && <span className="request-file-count">لم يتم إرفاق ملفات بعد</span>}
              </div>
            </FormStep>

            <FormStep number="02" title="الأبعاد ونوع المادة" meta="±0.1 mm" icon={Ruler}>
              <div className="request-segmented" role="group" aria-label="طريقة تحديد الأبعاد">
                <button
                  type="button"
                  className={dimensionMode === "manual" ? "is-selected" : ""}
                  onClick={() => setDimensionMode("manual")}
                >
                  إدخال الأبعاد يدوياً
                </button>
                <button
                  type="button"
                  className={dimensionMode === "cad" ? "is-selected" : ""}
                  onClick={() => setDimensionMode("cad")}
                >
                  استخرج الأبعاد من ملف CAD
                </button>
              </div>

              <div className="request-dimensions">
                {[
                  ["length", "الطول / القطر (مم)"],
                  ["width", "العرض (مم)"],
                  ["height", "الارتفاع / السماكة (مم)"],
                ].map(([name, label]) => (
                  <div className="request-field" key={name}>
                    <FieldLabel htmlFor={`dimension-${name}`}>{label}</FieldLabel>
                    <input
                      id={`dimension-${name}`}
                      type="number"
                      name={name}
                      min="0"
                      step="0.1"
                      value={form[name]}
                      onChange={updateField}
                      placeholder="0"
                      disabled={dimensionMode === "cad"}
                    />
                  </div>
                ))}
              </div>

              <FieldLabel>المادة المقترحة</FieldLabel>
              <div className="request-materials" role="group" aria-label="اختر مادة التصنيع">
                {materials.map((option) => (
                  <button
                    type="button"
                    key={option.id}
                    className={material === option.id ? "is-selected" : ""}
                    onClick={() => setMaterial(option.id)}
                    aria-pressed={material === option.id}
                  >
                    <strong>{option.id}</strong>
                    <span>{option.title}</span>
                    <small>{option.detail}</small>
                  </button>
                ))}
              </div>
            </FormStep>

            <FormStep number="03" title="ملاحظات الاستخدام وعنوان التوصيل" meta="DELIVERY" icon={Truck}>
              <FieldLabel htmlFor="part-usage">تفاصيل الاستخدام أو ملاحظات إضافية</FieldLabel>
              <textarea
                id="part-usage"
                name="usage"
                value={form.usage}
                onChange={updateField}
                placeholder="أخبرنا عن ظروف الاستخدام أو أي تفاصيل تساعدنا في تنفيذ القطعة..."
                rows={3}
                maxLength={1000}
              />
              <div className="request-delivery-grid">
                <div className="request-field">
                  <FieldLabel htmlFor="delivery-address">عنوان التسليم</FieldLabel>
                  <input
                    id="delivery-address"
                    name="deliveryAddress"
                    value={form.deliveryAddress}
                    onChange={updateField}
                    placeholder="أدخل عنوان التسليم"
                    maxLength={250}
                  />
                </div>
                <div className="request-field">
                  <span className="request-field-label">الكمية المطلوبة</span>
                  <div className="request-quantity" aria-label="الكمية المطلوبة">
                    <button
                      type="button"
                      aria-label="زيادة الكمية"
                      onClick={() => updateQuantity(1)}
                    >
                      <Plus size={12} />
                    </button>
                    <output aria-live="polite">{form.quantity} قطعة</output>
                    <button
                      type="button"
                      aria-label="تقليل الكمية"
                      onClick={() => updateQuantity(-1)}
                    >
                      <Minus size={12} />
                    </button>
                  </div>
                </div>
              </div>
            </FormStep>
            {formMessage && <p className="request-form-message" role="alert">{formMessage}</p>}
          </div>

          <aside className="request-summary">
            <div className="request-summary-heading">
              <h2>ملخص الطلب</h2>
              <span>{form.name ? "مسودة" : "جديد"}</span>
            </div>
            <div className="request-summary-product">
              <div className={`request-summary-placeholder${productImage ? " has-product-image" : ""}`}>
                <img src={productImage?.dataUrl || cadPreview} alt={productImage ? `صورة ${form.name || "القطعة"}` : ""} aria-hidden={!productImage} />
                {!productImage && (
                  <>
                    <span aria-hidden="true">CAD · STEP · STL</span>
                    <small aria-hidden="true">±0.1 mm</small>
                  </>
                )}
              </div>
              <div>
                <strong>{form.name || "اسم القطعة يظهر هنا"}</strong>
                <small>{form.description || "أضف وصفاً للقطعة لمساعدة فريقنا"}</small>
              </div>
            </div>
            <dl className="request-summary-rows">
              {summaryRows.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
              <div><dt>المرفقات</dt><dd>{attachments.length + Number(Boolean(productImage))} ملفات</dd></div>
            </dl>
            <h3>ماذا يحدث بعد الإرسال؟</h3>
            <ol className="request-next-steps">
              {trackingSteps.map((step, index) => (
                <li key={step}><span>{index + 1}</span><p>{step}</p></li>
              ))}
            </ol>
            <button className="request-submit" type="submit"><Plus size={14} /> التحقق من إرسال الطلب</button>
            <a className="request-cancel" href="/customer/orders">إلغاء والعودة</a>
          </aside>
        </form>
      </main>
    </div>
  );
}

export default CustomerCustomRequestPage;
