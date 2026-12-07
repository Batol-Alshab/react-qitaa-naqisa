import { useEffect, useState } from "react";
import { ChevronLeft, Grid2X2, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import WorkshopNavigation from "../../components/workshop/WorkshopNavigation";
import useProducts from "../../hooks/useProducts";
import {
  addWorkshopCartItem,
  getWorkshopCartItems,
  workshopWorkspaceChangeEvent,
} from "../../utils/workshopWorkspace";
import "./WorkshopReadyProductsPage.css";

export default function WorkshopReadyProductsPage() {
  const [cart, setCart] = useState(() => getWorkshopCartItems());
  const [addedProducts, setAddedProducts] = useState([]);
  const { products, isLoading, error, reload } = useProducts();
  const cartCount = cart.reduce((total, item) => total + Number(item.quantity || 0), 0);

  useEffect(() => {
    const syncWorkspace = () => setCart(getWorkshopCartItems());
    window.addEventListener(workshopWorkspaceChangeEvent, syncWorkspace);
    return () => window.removeEventListener(workshopWorkspaceChangeEvent, syncWorkspace);
  }, []);

  const addProduct = (product) => {
    if (product.status !== "available") return;
    addWorkshopCartItem({
      ...product,
      code: product.id,
      productId: product.productId,
      materialCode: product.code,
    });
    setAddedProducts((current) => [...new Set([...current, product.id])]);
  };

  return (
    <div className="customer-dashboard workshop-products-page" dir="rtl">
      <WorkshopNavigation activePage="products" />
      <main className="customer-main">
        <div className="customer-breadcrumb"><span /> حساب الورشة <span aria-hidden="true">/</span> المنتجات الجاهزة</div>
        <section className="customer-products workshop-products-section">
          <div className="customer-section-heading">
            <h2><Grid2X2 size={15} /> المنتجات الجاهزة</h2>
            <Link to="/workshop/cart"><ShoppingCart size={13} /> سلة الورشة ({cartCount}) <ChevronLeft size={13} /></Link>
          </div>
          <p className="workshop-products-intro">تصفح المنتجات التي أعادها الخادم وأضف المنتجات المتاحة إلى سلة الورشة.</p>
          {isLoading ? (
            <p role="status">جارٍ تحميل المنتجات...</p>
          ) : error ? (
            <p role="alert">{error} <button type="button" onClick={reload}>إعادة المحاولة</button></p>
          ) : products.length ? (
            <div className="customer-product-grid">
              {products.map((product) => (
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
                        disabled={product.status !== "available"}
                        onClick={() => addProduct(product)}
                      >
                        {product.status !== "available"
                          ? "غير متوفر"
                          : addedProducts.includes(product.id)
                            ? "أضيفت للسلة"
                            : "أضف للسلة"}
                      </button>
                      <span>{Number(product.price).toLocaleString("ar-SA")} <small>ل.س</small></span>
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
