import { useState } from "react";
import {
  ChevronLeft,
  CircleHelp,
  Grid2X2,
  Plus,
} from "lucide-react";
import CustomerNavigation from "../../components/customer/CustomerNavigation";
import { addCustomerCartItem } from "../../utils/customerCart";
import useProducts from "../../hooks/useProducts";
import precisionCadArtwork from "../../assets/images/Precision CAD Viewport (5 cols).svg";
import "./CustomerDashboardPage.css";

function ActionLink({ children, primary = false, href = "/account-type" }) {
  return (
    <a className={`customer-action${primary ? " customer-action--primary" : ""}`} href={href}>
      {children}
    </a>
  );
}

function OrderCard({ order }) {
  const orderHref = `/customer/orders?order=${encodeURIComponent(order.number)}`;

  return (
    <article className="customer-order-card">
      <div className="customer-order-meta">
        <span>{order.number}</span>
        <span>{order.material} <i /> طلب تصنيع مخصص</span>
        <span className={`customer-order-status${order.status === "مراجعة الجودة" ? " is-review" : ""}`}>
          <i /> {order.status}
        </span>
      </div>
      <div className="customer-order-title-row">
        {order.image && <img src={order.image} alt="" />}
        <h3>{order.title}</h3>
      </div>
      <div className="customer-order-details">
        <span>المرحلة الحالية</span>
        <strong>{order.stage}</strong>
        <span>{order.stages}</span>
      </div>
      <div
        className="customer-order-progress"
        role="progressbar"
        aria-label={`تقدم الطلب ${order.number}`}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={order.progress}
      >
        <span style={{ width: `${order.progress}%` }} />
      </div>
      <div className="customer-order-footer">
        <span>التسليم المتوقع: <strong>{order.eta}</strong></span>
        <div>
          <a href={orderHref}>عرض التفاصيل</a>
          <a href={orderHref}>تتبع الطلب</a>
        </div>
      </div>
    </article>
  );
}

function CustomerDashboardPage() {
  const [addedProducts, setAddedProducts] = useState([]);
  const { products, isLoading: isLoadingProducts, error: productsError } = useProducts();
  const orders = [];
  const points = null;

  const addProductToCart = (product) => {
    addCustomerCartItem({
      ...product,
      code: product.id,
      productId: product.productId,
      materialCode: product.code,
      price: Number(product.price),
    });
    setAddedProducts((current) => [...new Set([...current, product.id])]);
  };
  const visibleOrders = orders.length > 3 ? orders.slice(1, 4) : orders.slice(0, 3);

  return (
    <div className="customer-dashboard" dir="rtl">
      <CustomerNavigation activePage="dashboard" />

      <main className="customer-main" id="dashboard">
        <div className="customer-breadcrumb"><span /> الصفحة الرئيسية</div>

        <section className="customer-overview" aria-label="نظرة عامة">
          <article className="customer-design-card" id="custom-request">
            <div className="customer-card-heading">
              <span className="customer-eyebrow"><span /> {orders.length ? "طلبك الأخير" : "ابدأ طلبك الأول"}</span>
              <a href="#popular-products">كيف نعمل؟ <CircleHelp size={13} /></a>
            </div>
            <div className="customer-design-content">
              {orders.length ? (
                <>
                  <div
                    className="customer-cad-preview"
                    role="img"
                    aria-label={orders[0].image ? `صورة ${orders[0].title}` : "معاينة مساحة التصميم الهندسي"}
                  >
                    <img
                      className={`customer-cad-illustration${orders[0].image ? " is-product-image" : ""}`}
                      src={orders[0].image || precisionCadArtwork}
                      alt={orders[0].image ? `صورة ${orders[0].title}` : ""}
                      aria-hidden={!orders[0].image}
                    />
                  </div>
                  <div className="customer-design-copy">
                    <p><i /> {orders[0].status} <span>{orders[0].number}</span></p>
                    <h1>{orders[0].title}</h1>
                    <span>{orders[0].description || "تابع تحديثات طلبك من صفحة طلباتي."}</span>
                    <div className="customer-process">
                      <span><b>{orders[0].material}</b> المادة</span>
                      <span><b>{orders[0].quantity}</b> الكمية</span>
                      <span><b>{orders[0].price === "—" ? "قيد المراجعة" : `${orders[0].price} ل.س`}</b> السعر</span>
                      <span><b>{orders[0].delivery}</b> للتسليم</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="customer-design-empty">
                  <span className="customer-empty-mark"><Plus size={19} /></span>
                  <div>
                    <h1>لا توجد طلبات حتى الآن</h1>
                    <p>عندما ترسل طلب تصنيع أو تشتري منتجاً، ستظهر تحديثاته هنا.</p>
                  </div>
                </div>
              )}
            </div>
            <div className="customer-design-actions">
              {orders.length > 0 && (
                <ActionLink href={`/customer/orders?order=${encodeURIComponent(orders[0].number)}`} primary>
                  عرض الطلب
                </ActionLink>
              )}
              <ActionLink href="/customer/requests/new" primary><Plus size={14} /> طلب جديد</ActionLink>
            </div>
          </article>

          <div className="customer-shortcuts">
            <article className="customer-points-card" id="points">
              <div className="customer-card-heading">
                <span className="customer-eyebrow"><span /> نقاطي</span>
                <span className="customer-expiry">رصيد النقاط المتاح <i /></span>
              </div>
              <div className="customer-points-balance"><strong>{points ?? "—"}</strong><span>نقطة</span></div>
              <div className="customer-points-meter"><span style={{ width: "0%" }} /></div>
              <div className="customer-points-progress">
                <span>خدمة النقاط غير متاحة من الخادم حالياً</span>
                <strong>غير متاح</strong>
              </div>
            </article>

            <div className="customer-shortcut-grid">
              <a href="/customer/catalog" className="customer-shortcut">
                <span className="customer-shortcut-icon"><Grid2X2 size={16} /></span>
                <strong>المنتجات الجاهزة</strong>
                <small>قطع مطبوعة وجاهزة للاستخدام</small>
              </a>
              <a href="/customer/requests/new" className="customer-shortcut customer-shortcut--accent">
                <span className="customer-shortcut-icon"><Plus size={17} /></span>
                <strong>طلب تصنيع مخصص</strong>
                <small>صمم قطعتك أو اطلبها من ملفك</small>
              </a>
            </div>
          </div>
        </section>

        <section className="customer-orders" id="active-orders">
          <div className="customer-section-heading">
            <h2>متابعة الطلبات النشطة <span>{orders.length}</span></h2>
            <a href="/customer/orders">عرض كل الطلبات <ChevronLeft size={13} /></a>
          </div>
          {orders.length ? (
            <div className="customer-order-grid">
              {visibleOrders.map((order) => (
                <OrderCard
                  key={order.number}
                  order={{
                    ...order,
                    stage: order.stage || "تم استلام الطلب",
                    stages: order.stages || "1 من 6 مراحل",
                    eta: order.eta || order.delivery || "قيد التحديد",
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="customer-orders-empty">
              <span>لا توجد واجهة في الخادم لعرض طلبات العميل حالياً؛ لن نعرض بيانات محلية على أنها طلبات فعلية.</span>
              <a href="/customer/requests/new"><Plus size={13} /> ابدأ طلب تصنيع</a>
            </div>
          )}
        </section>

        <section className="customer-products" id="popular-products">
          <div className="customer-section-heading">
            <h2>المنتجات الجاهزة الأكثر طلباً</h2>
            <a href="/customer/catalog">عرض كل المنتجات <ChevronLeft size={13} /></a>
          </div>
          {isLoadingProducts ? (
            <p role="status">جارٍ تحميل المنتجات...</p>
          ) : productsError ? (
            <p role="alert">{productsError} تصفح الكتالوج لإعادة المحاولة.</p>
          ) : products.length ? (
            <div className="customer-product-grid">
            {products.slice(0, 3).map((product) => (
              <article className="customer-product-card" key={product.id}>
                <div className="customer-product-art">
                  {product.image && <img src={product.image} alt={product.name} />}
                  <span>{product.code}</span>
                </div>
                <div className="customer-product-details">
                  <small>{product.category}</small>
                  <strong>{product.name}</strong>
                  <div>
                    <button
                      type="button"
                      className="customer-action"
                      onClick={() => addProductToCart(product)}
                    >
                      {addedProducts.includes(product.id) ? "أضيفت للسلة" : "أضف للسلة"}
                    </button>
                    <span>{product.price} <small>ل.س</small></span>
                  </div>
                </div>
              </article>
            ))}
            </div>
          ) : (
            <p>لا توجد منتجات متاحة حالياً.</p>
          )}
        </section>
      </main>

    </div>
  );
}

export default CustomerDashboardPage;
