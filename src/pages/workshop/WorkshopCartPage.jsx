import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronLeft, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import WorkshopNavigation from "../../components/workshop/WorkshopNavigation";
import {
  clearWorkshopCart,
  getWorkshopCartItems,
  updateWorkshopCartItem,
  workshopWorkspaceChangeEvent,
} from "../../utils/workshopWorkspace";
import { createOrder } from "../../services/orders.service";
import "../customer/CustomerCartPage.css";

function WorkshopCartPage() {
  const navigate = useNavigate();
  const [cart, setCart] = useState(() => getWorkshopCartItems());
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const syncCart = () => setCart(getWorkshopCartItems());
    window.addEventListener(workshopWorkspaceChangeEvent, syncCart);
    return () => window.removeEventListener(workshopWorkspaceChangeEvent, syncCart);
  }, []);

  const totals = useMemo(() => cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  ), [cart]);

  const updateQuantity = (item, quantity) => {
    updateWorkshopCartItem(item.code, quantity);
    setCart(getWorkshopCartItems());
  };

  const submitOrder = async () => {
    if (isSubmitting) return;
    if (!cart.length) {
      setNotice("أضف منتجاً واحداً على الأقل قبل إرسال الطلب.");
      return;
    }

    const items = cart.map((item) => ({
      productId: Number(item.productId),
      quantity: Number(item.quantity),
    }));
    if (items.some((item) =>
      !Number.isInteger(item.productId) || item.productId < 1 ||
      !Number.isInteger(item.quantity) || item.quantity < 1)) {
      setNotice("السلة تحتوي على منتج قديم أو غير صالح. أزل المنتجات وأضفها من كتالوج الخادم.");
      return;
    }

    setIsSubmitting(true);
    setNotice("");
    try {
      const result = await createOrder({ items });
      if (!result?.order?.id) {
        setNotice("لم يُرجع الخادم معرّف الطلب؛ لم نعرض نجاحاً غير مؤكد.");
        return;
      }
      clearWorkshopCart();
      navigate(`/workshop/orders/${encodeURIComponent(result.order.id)}`);
    } catch (error) {
      if (error?.name === "ApiError" && error.status === 403) {
        setNotice("لا يمكن إنشاء الطلب قبل اعتماد الورشة أو لا تملك الصلاحية.");
      } else if (error?.name === "ApiError" && error.status === 400) {
        setNotice("تعذر قبول الطلب؛ تحقق من المنتجات والكميات.");
      } else if (error?.name === "ApiError" && error.message) {
        setNotice(error.message);
      } else {
        setNotice("تعذر الاتصال بالخادم؛ لم يتم تأكيد إنشاء الطلب.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="cart-page workshop-cart-page" dir="rtl">
      <WorkshopNavigation activePage="cart" />
      {cart.length ? (
        <main className="cart-main">
          <header className="cart-page-heading">
            <div>
              <h1>سلة الورشة</h1>
              <p>راجع المنتجات والكميات قبل إرسال طلب الورشة.</p>
            </div>
            <Link to="/workshop/products">متابعة التسوق <ChevronLeft size={13} /></Link>
          </header>
          <div className="cart-layout workshop-cart-layout">
            <section className="cart-section">
              <header className="cart-section-heading">
                <span>01</span><h2>المنتجات الجاهزة</h2><ShoppingCart size={14} />
              </header>
              <div className="cart-items-heading">
                <strong>المنتجات <span>{cart.reduce((sum, item) => sum + item.quantity, 0)}</span></strong>
                <span>السعر التقديري للمنتجات</span>
              </div>
              <div className="cart-items-list">
                {cart.map((item) => (
                  <article className="cart-item" key={item.code}>
                    <div className="cart-item-art"><span>{item.code}</span></div>
                    <div className="cart-item-info">
                      <div className="cart-item-title-row">
                        <div>
                          <small>{item.category}</small>
                          <h2>{item.name}</h2>
                          <span className="cart-item-material">{item.code} <i /> منتج جاهز</span>
                        </div>
                        <button className="cart-remove" type="button" onClick={() => updateQuantity(item, 0)} aria-label={`إزالة ${item.name}`}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <div className="cart-item-bottom">
                        <strong>{(item.price * item.quantity).toLocaleString("ar-SY")} <small>ل.س</small></strong>
                        <div className="cart-quantity">
                          <button type="button" aria-label="تقليل الكمية" onClick={() => updateQuantity(item, item.quantity - 1)}><Minus size={11} /></button>
                          <span>{item.quantity}</span>
                          <button type="button" aria-label="زيادة الكمية" onClick={() => updateQuantity(item, item.quantity + 1)}><Plus size={11} /></button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
            <aside className="cart-summary workshop-cart-summary">
              <h2>ملخص الطلب</h2>
              <dl>
                <div><dt>عدد المنتجات</dt><dd>{cart.reduce((sum, item) => sum + item.quantity, 0)}</dd></div>
                <div className="cart-total"><dt>الإجمالي التقديري</dt><dd>{totals.toLocaleString("ar-SY")} <small>ل.س</small></dd></div>
              </dl>
              <p><span /> ستتم مراجعة طلب المنتجات قبل تأكيده. لا يتم تحصيل أي مبلغ الآن.</p>
              <button className="cart-checkout" type="button" onClick={submitOrder} disabled={isSubmitting}>
                {isSubmitting ? "جارٍ إرسال الطلب..." : "إرسال طلب الورشة"} <ArrowLeft size={14} />
              </button>
              {notice && <div className="cart-checkout-message" role="alert">{notice}</div>}
            </aside>
          </div>
        </main>
      ) : (
        <div className="cart-empty-stage">
          <section className="cart-empty-card">
            <span className="cart-empty-icon"><ShoppingCart size={26} /></span>
            <h1>سلة الورشة فارغة حالياً</h1>
            <p>أضف المنتجات الجاهزة التي تحتاجها، وستظهر هنا لمراجعتها قبل إرسال الطلب.</p>
            <Link className="cart-action cart-action--primary" to="/workshop/products">تصفح المنتجات الجاهزة</Link>
            <Link className="cart-action" to="/workshop/orders">الانتقال إلى طلبات الورشة</Link>
          </section>
        </div>
      )}
    </div>
  );
}

export default WorkshopCartPage;

