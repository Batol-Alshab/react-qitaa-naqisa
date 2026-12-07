import { useCallback, useEffect, useState } from "react";
import { getProducts } from "../services/products.service";

class InvalidProductResponseError extends Error {}

function getErrorMessage(error) {
  if (error?.kind === "demo") return error.message;
  const status = error?.response?.status;
  if (status === 401) return "انتهت صلاحية الجلسة. سجّل الدخول مجدداً.";
  if (status === 403) return "لا تملك صلاحية عرض المنتجات.";
  if (status === 404) return "واجهة المنتجات غير مفعّلة في الخادم حالياً.";
  if (status >= 500) return "حدث خطأ في الخادم أثناء تحميل المنتجات.";
  if (!error?.response) return "تعذر الاتصال بالخادم. قد يكون الخادم متوقفاً أو إعداد CORS غير مكتمل.";
  return "تعذر تحميل المنتجات.";
}

function mapProducts(response) {
  if (!Array.isArray(response)) {
    throw new InvalidProductResponseError("استجابة المنتجات من الخادم غير صالحة.");
  }

  return response.map((item) => {
    const id = Number(item.id);
    const price = Number(item.basePrice);
    if (!Number.isInteger(id) || id < 1 || !Number.isFinite(price) || price < 0) {
      throw new InvalidProductResponseError("تحتوي استجابة المنتجات على بيانات غير صالحة.");
    }

    return {
      id: String(id),
      productId: id,
      code: item.material || String(id),
      categoryId: item.category?.id == null ? "" : String(item.category.id),
      category: item.category?.name || "غير مصنف",
      name: item.name,
      description: item.description || "",
      price,
      image: "",
      status: item.isAvailable ? "available" : "unavailable",
      badge: item.isAvailable ? "متوفر" : "غير متوفر",
      delivery: "حسب تجهيز الطلب",
    };
  });
}

export default function useProducts() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      setProducts(mapProducts(await getProducts()));
    } catch (requestError) {
      setProducts([]);
      setError(requestError instanceof InvalidProductResponseError
        ? requestError.message
        : getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { products, isLoading, error, reload };
}
