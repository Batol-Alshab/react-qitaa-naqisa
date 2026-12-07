import { createElement, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronLeft, MapPin, Minus, Plus, ShoppingCart, Trash2, Wallet } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CustomerNavigation from "../../components/customer/CustomerNavigation";
import { customerPaymentMethods } from "../../data/customerPaymentMethods";
import {
  customerCartChangeEvent,
  getCustomerCart,
  getCustomerCartCount,
  removeCustomerCartItem,
  updateCustomerCartQuantity,
} from "../../utils/customerCart";
import {
  updateCustomerWorkspace,
} from "../../utils/customerWorkspace";
import "./CustomerCartPage.css";

function CartItem({ item, onQuantityChange, onRemove }) {
  const lineTotal = item.price * item.quantity;

  return (
    <article className="cart-item">
      <div className="cart-item-art">
        {item.image && <img src={item.image} alt={item.name} />}
        <span>{item.materialCode || item.code}</span>
      </div>
      <div className="cart-item-info">
        <div className="cart-item-title-row">
          <div>
            <small>{item.category}</small>
            <h2>{item.name}</h2>
            <span className="cart-item-material">{item.materialCode || item.code} <i /> طباعة ثلاثية الأبعاد</span>
          </div>
          <button className="cart-remove" type="button" onClick={onRemove} aria-label={`إزالة ${item.name}`}>
            <Trash2 size={13} />
          </button>
        </div>
        <div className="cart-item-bottom">
          <strong>{lineTotal.toLocaleString("ar-SA")} <small>ل.س</small></strong>
          <div className="cart-quantity">
            <button type="button" aria-label="تقليل الكمية" onClick={() => onQuantityChange(item.quantity - 1)}>
              <Minus size={11} />
            </button>
            <span>{item.quantity}</span>
            <button type="button" aria-label="زيادة الكمية" onClick={() => onQuantityChange(item.quantity + 1)}>
              <Plus size={11} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function CartPaymentOption({ method, selected, onSelect }) {
  const Icon = method.icon;
  return (
    <button
      type="button"
      className={`cart-payment-option${selected ? " is-selected" : ""}`}
      onClick={onSelect}
      aria-pressed={selected}
    >
      <span className="cart-payment-radio" />
      <span className="cart-payment-copy">
        <strong>{method.title}</strong>
        <small>{method.detail}</small>
      </span>
      <span className="cart-payment-icon"><Icon size={15} /></span>
    </button>
  );
}

function CartSection({ number, title, icon, children }) {
  return (
    <section className="cart-section">
      <header className="cart-section-heading">
        <span>{number === "PAY" ? number : `STEP ${number}`}</span>
        <h2>{number === "PAY" ? title : `${number}. ${title}`}</h2>
        {createElement(icon, { size: 14 })}
      </header>
      {children}
    </section>
  );
}

function EmptyCart() {
  return (
    <div className="cart-empty-stage">
      <section className="cart-empty-card">
        <span className="cart-empty-icon"><ShoppingCart size={26} /></span>
        <h1>سلة الطلب فارغة حالياً</h1>
        <p>تضم سلتك المنتجات الجاهزة فقط. لمتابعة طلبات التصنيع المخصص، يمكنك الانتقال إلى قسم طلباتي.</p>
        <a className="cart-action cart-action--primary" href="/customer/catalog">
          تصفح المنتجات الجاهزة
        </a>
        <a className="cart-action" href="/customer/orders">الانتقال إلى طلباتي</a>
      </section>
    </div>
  );
}

function CustomerCartPage() {
  const navigate = useNavigate();
  const [cart, setCart] = useState(() => getCustomerCart());
  const [shipping, setShipping] = useState({
    recipient: "",
    address: "",
    city: "",
    phone: "",
    notes: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("SHAM_CASH");
  const [checkoutMessage, setCheckoutMessage] = useState("");
  const [isStartingCheckout, setIsStartingCheckout] = useState(false);

  useEffect(() => {
    const syncCart = () => setCart(getCustomerCart());
    window.addEventListener(customerCartChangeEvent, syncCart);
    return () => {
      window.removeEventListener(customerCartChangeEvent, syncCart);
    };
  }, []);

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingFee = 0;
    return {
      subtotal,
      shippingFee,
      total: subtotal + shippingFee,
    };
  }, [cart]);

  const updateShipping = (event) => {
    const { name, value } = event.target;
    setShipping((current) => ({ ...current, [name]: value }));
    setCheckoutMessage("");
  };

  const changeQuantity = (item, quantity) => {
    updateCustomerCartQuantity(item.code, quantity);
    setCart(getCustomerCart());
  };

  const removeItem = (item) => {
    removeCustomerCartItem(item.code);
    setCart(getCustomerCart());
  };

  const submitCheckout = (event) => {
    event.preventDefault();
    if (cart.length === 0) {
      setCheckoutMessage("أضف منتجاً واحداً على الأقل قبل متابعة الدفع.");
      return;
    }

    const addressDetails = `${shipping.city}، ${shipping.address}`;

    setIsStartingCheckout(true);
    try {
      updateCustomerWorkspace({
        checkoutDraft: {
          items: cart,
          shipping,
          address: addressDetails,
          method: paymentMethod,
          subtotal: totals.subtotal,
          shippingFee: totals.shippingFee,
          total: totals.total,
          createdAt: new Date().toISOString(),
        },
      });
      navigate("/customer/payment");
    } catch (error) {
      if (!(error instanceof DOMException)) throw error;
      setCheckoutMessage("تعذر حفظ بيانات متابعة الطلب على هذا الجهاز.");
      setIsStartingCheckout(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="customer-dashboard cart-page" dir="rtl">
        <CustomerNavigation activePage="cart" />
        <EmptyCart />
      </div>
    );
  }

  return (
    <div className="customer-dashboard cart-page" dir="rtl">
      <CustomerNavigation activePage="cart" />
      <main className="cart-main">
        <header className="cart-page-heading">
          <div>
            <h1>سلة الطلب</h1>
            <p>راجع المنتجات وعنوان التوصيل، ثم اختر طريقة الدفع المناسبة.</p>
          </div>
          <a href="/customer/catalog">متابعة التسوق <ChevronLeft size={13} /></a>
        </header>

        <form className="cart-layout" onSubmit={submitCheckout}>
          <div className="cart-main-column">
            <CartSection number="01" title="المنتجات الجاهزة" icon={ShoppingCart}>
              <div className="cart-items-heading">
                <strong>المنتجات الجاهزة في السلة <span>{getCustomerCartCount(cart)} قطعة</span></strong>
                <span>السعر يشمل المنتج فقط</span>
              </div>
              <div className="cart-items-list">
                {cart.map((item) => (
                  <CartItem
                    key={item.code}
                    item={item}
                    onQuantityChange={(quantity) => changeQuantity(item, quantity)}
                    onRemove={() => removeItem(item)}
                  />
                ))}
              </div>
            </CartSection>

            <CartSection number="02" title="عنوان التوصيل" icon={MapPin}>
              <div className="cart-address-grid">
                <label>اسم المستلم <b>*</b>
                  <input name="recipient" value={shipping.recipient} onChange={updateShipping} placeholder="أدخل اسم المستلم" required />
                </label>
                <label>المدينة <b>*</b>
                  <input name="city" value={shipping.city} onChange={updateShipping} placeholder="مثال: الرياض" required />
                </label>
                <label className="cart-address-wide">العنوان التفصيلي <b>*</b>
                  <input name="address" value={shipping.address} onChange={updateShipping} placeholder="الحي، الشارع، رقم المبنى" required />
                </label>
                <label>رقم الهاتف <b>*</b>
                  <input name="phone" type="tel" value={shipping.phone} onChange={updateShipping} placeholder="+966 5X XXX XXXX" required />
                </label>
                <label>ملاحظات التوصيل
                  <input name="notes" value={shipping.notes} onChange={updateShipping} placeholder="تعليمات إضافية للمندوب" />
                </label>
              </div>
            </CartSection>
          </div>

          <aside className="cart-side-column">
            <CartSection number="PAY" title="وسيلة الدفع" icon={Wallet}>
              <div className="cart-payment-options">
                {customerPaymentMethods.map((method) => (
                  <CartPaymentOption
                    key={method.id}
                    method={method}
                    selected={paymentMethod === method.id}
                    onSelect={() => {
                      setPaymentMethod(method.id);
                      setCheckoutMessage("");
                    }}
                  />
                ))}
              </div>
              {paymentMethod === "SHAM_CASH" && (
                <div className="cart-transfer-preview">
                  <strong>بيانات التحويل تُطلب في صفحة الدفع</strong>
                  <small>أدخل مرجع التحويل كما يظهر في تطبيق شام كاش.</small>
                </div>
              )}
            </CartSection>

            <section className="cart-summary">
              <header className="cart-summary-heading">
                <h2>ملخص الطلب</h2>
                <span>READY</span>
              </header>
              <dl>
                <div><dt>عدد القطع</dt><dd>{getCustomerCartCount(cart)}</dd></div>
                <div><dt>مجموع المنتجات</dt><dd>{totals.subtotal.toLocaleString("ar-SA")} ل.س</dd></div>
                <div><dt>رسوم التوصيل</dt><dd>{totals.shippingFee.toLocaleString("ar-SA")} ل.س</dd></div>
                <div className="cart-total"><dt>الإجمالي المستحق</dt><dd>{totals.total.toLocaleString("ar-SA")} <small>ل.س</small></dd></div>
              </dl>
              <p><span /> لن يُسجل الطلب حتى تختار طريقة الدفع وتؤكدها.</p>
              <button className="cart-checkout" type="submit" disabled={isStartingCheckout}>
                {isStartingCheckout ? "جارٍ المتابعة..." : "تابع الطلب الآن"} <ArrowLeft size={14} />
              </button>
              {checkoutMessage && <div className="cart-checkout-message" role="status">{checkoutMessage}</div>}
            </section>
          </aside>
        </form>
      </main>
    </div>
  );
}

export default CustomerCartPage;
