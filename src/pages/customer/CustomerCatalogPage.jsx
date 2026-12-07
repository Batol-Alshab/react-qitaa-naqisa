import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  Check,
  Minus,
  Plus,
  Search,
  ShoppingCart,
} from "lucide-react";
import CustomerNavigation from "../../components/customer/CustomerNavigation";
import useProducts from "../../hooks/useProducts";
import {
  addCustomerCartItem,
  customerCartChangeEvent,
  getCustomerCart,
  updateCustomerCartQuantity,
} from "../../utils/customerCart";
import "./CustomerCatalogPage.css";

const isAvailableToOrder = (product) => product.status === "available";

function ProductCard({
  product,
  cartQuantity,
  notifyUnavailable,
  onAdd,
  onQuantityChange,
  onNotify,
}) {
  const isOutOfStock = product.status === "unavailable";
  const badgeText = cartQuantity > 0
    ? `مضاف للسلة (${cartQuantity})`
    : product.badge;
  const actionText = "أضف للسلة";
  const atStockLimit = product.stockLimit && cartQuantity >= product.stockLimit;

  return (
    <article
      className={`catalog-product-card${cartQuantity ? " is-in-cart" : ""}${isOutOfStock ? " is-unavailable" : ""}`}
    >
      <div className="catalog-product-art">
        <img src={product.image} alt="" aria-hidden="true" loading="lazy" />
        <div className="catalog-art-label-mask" aria-hidden="true" />
        <span className="catalog-product-code">{product.code}</span>
        <span className={`catalog-stock-badge catalog-stock-badge--${product.status}`}>
          {cartQuantity > 0 && <Check size={11} />}
          {badgeText}
        </span>
      </div>

      <div className="catalog-product-details">
        <small className="catalog-product-category">{product.category}</small>
        <h2>{product.name}</h2>
        <div className="catalog-product-purchase">
          {isOutOfStock ? (
            <button
              type="button"
              className="catalog-notify-button"
              onClick={() => onNotify(product.id)}
            >
              <Bell size={13} />
              أعلمني عند التوفر
            </button>
          ) : cartQuantity > 0 ? (
            <div className="catalog-quantity" aria-label={`كمية ${product.name} في السلة`}>
              <button
                type="button"
                aria-label={`زيادة كمية ${product.name}`}
                disabled={atStockLimit}
                onClick={() => onQuantityChange(product, cartQuantity + 1)}
              >
                <Plus size={12} />
              </button>
              <span>{cartQuantity}</span>
              <button
                type="button"
                aria-label={`تقليل كمية ${product.name}`}
                onClick={() => onQuantityChange(product, cartQuantity - 1)}
              >
                <Minus size={12} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="catalog-add-button"
              onClick={() => onAdd(product)}
            >
              <ShoppingCart size={13} />
              {actionText}
            </button>
          )}

          <div className="catalog-product-price">
            <strong>{product.price.toLocaleString("en-US")} <small>ل.س</small></strong>
            {product.compareAt && (
              <del>{product.compareAt.toLocaleString("en-US")}</del>
            )}
            <span>{product.delivery}</span>
          </div>
        </div>
        {notifyUnavailable && (
          <p className="catalog-notify-message" role="status">
            خدمة تنبيه المخزون غير مفعّلة حالياً؛ لم يتم تسجيل طلب.
          </p>
        )}
      </div>
    </article>
  );
}

function CustomerCatalogPage() {
  const [cart, setCart] = useState(() => getCustomerCart());
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [availability, setAvailability] = useState("all");
  const [notifyMessages, setNotifyMessages] = useState([]);
  const { products, isLoading, error, reload } = useProducts();
  const categoryFilters = useMemo(() => [
    { id: "all", label: "الكل" },
    ...Array.from(new Map(
      products
        .filter((product) => product.categoryId)
        .map((product) => [product.categoryId, product.category]),
    ), ([id, label]) => ({ id, label })),
  ], [products]);

  useEffect(() => {
    const syncCart = () => setCart(getCustomerCart());
    window.addEventListener(customerCartChangeEvent, syncCart);
    return () => window.removeEventListener(customerCartChangeEvent, syncCart);
  }, []);

  const availableCount = products.filter(isAvailableToOrder).length;
  const unavailableCount = products.length - availableCount;

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("ar");
    return products.filter((product) => {
      const matchesCategory = category === "all" || product.categoryId === category;
      const matchesAvailability = availability === "all"
        || (availability === "available" && isAvailableToOrder(product))
        || (availability === "unavailable" && !isAvailableToOrder(product));
      const searchableText = `${product.name} ${product.category} ${product.code}`.toLocaleLowerCase("ar");
      return matchesCategory && matchesAvailability && searchableText.includes(normalizedQuery);
    });
  }, [availability, category, products, query]);

  const getQuantity = (product) =>
    cart.find((item) => item.productId === product.productId || item.code === product.id)?.quantity || 0;

  const addToCart = (product) => {
    if (product.stockLimit && getQuantity(product) >= product.stockLimit) return;
    addCustomerCartItem({
      code: product.id,
      productId: product.productId,
      materialCode: product.code,
      name: product.name,
      category: product.category,
      price: product.price,
    });
  };

  const changeQuantity = (product, quantity) => {
    if (quantity > (product.stockLimit || Number.POSITIVE_INFINITY)) return;
    updateCustomerCartQuantity(product.id, quantity);
  };

  const toggleAvailability = (filter) => {
    setAvailability((current) => current === filter ? "all" : filter);
  };

  return (
    <div className="customer-catalog-page" dir="rtl">
      <CustomerNavigation activePage="catalog" />

      <main className="catalog-main">
        <header className="catalog-heading">
          <div className="catalog-heading-copy">
            <span className="catalog-eyebrow"><i /> كتالوج القطع القياسية</span>
            <h1>المنتجات الجاهزة</h1>
            <p>قطع غيار ومكونات ميكانيكية مصنعة مسبقاً وجاهزة للطلب المباشر.</p>
          </div>
          <div className="catalog-availability" role="group" aria-label="حالة توفر المنتجات">
            <span><i /> {availableCount} متوفرة</span>
            <span>{unavailableCount} غير متوفرة</span>
          </div>
        </header>

        <section className="catalog-controls" aria-label="البحث والتصفية">
          <div className="catalog-toolbar">
            <label className="catalog-search">
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ابحث عن قطعة أو مادة..."
                aria-label="ابحث عن قطعة أو مادة"
              />
            </label>
            <div className="catalog-status-filters" role="group" aria-label="تصفية التوفر">
              <button
                type="button"
                className={availability === "available" ? "is-active" : ""}
                aria-pressed={availability === "available"}
                onClick={() => toggleAvailability("available")}
              >
                <i /> متوفر · {availableCount}
              </button>
              <button
                type="button"
                className={availability === "unavailable" ? "is-active" : ""}
                aria-pressed={availability === "unavailable"}
                onClick={() => toggleAvailability("unavailable")}
              >
                <i /> غير متوفر · {unavailableCount}
              </button>
            </div>
          </div>

          <div className="catalog-category-filters" role="group" aria-label="تصفية حسب الفئة">
            {categoryFilters.map((filter) => {
              const count = filter.id === "all"
                ? products.length
                : products.filter((product) => product.categoryId === filter.id).length;
              return (
                <button
                  type="button"
                  key={filter.id}
                  className={category === filter.id ? "is-active" : ""}
                  aria-pressed={category === filter.id}
                  onClick={() => setCategory(filter.id)}
                >
                  {filter.label} <span>{count}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="catalog-products" aria-label="المنتجات">
          <div className="catalog-results-heading">
            <span>القطع المتاحة</span>
            <span>عرض {visibleProducts.length} من {products.length} منتجات</span>
          </div>

          {isLoading ? (
            <div className="catalog-empty" role="status">جارٍ تحميل المنتجات...</div>
          ) : error ? (
            <div className="catalog-empty" role="alert">
              <strong>{error}</strong>
              <button type="button" onClick={reload}>إعادة المحاولة</button>
            </div>
          ) : visibleProducts.length > 0 ? (
            <div className="catalog-product-grid">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  cartQuantity={getQuantity(product)}
                  notifyUnavailable={notifyMessages.includes(product.id)}
                  onAdd={addToCart}
                  onQuantityChange={changeQuantity}
                  onNotify={(productId) => setNotifyMessages((current) =>
                    current.includes(productId)
                      ? current
                      : [...current, productId],
                  )}
                />
              ))}
            </div>
          ) : (
            <div className="catalog-empty">
              <Search size={21} />
              <strong>ما لقينا منتجات مطابقة</strong>
              <span>جرّب البحث باسم أو مادة مختلفة.</span>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                  setAvailability("all");
                }}
              >
                عرض كل المنتجات
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default CustomerCatalogPage;
