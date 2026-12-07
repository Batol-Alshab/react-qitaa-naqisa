import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Boxes,
  Building2,
  Check,
  ClipboardList,
  Eye,
  FileText,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShoppingCart,
  Store,
  Tags,
  Users,
  X,
} from "lucide-react";
import logo from "../../assets/images/Group (1).svg";
import usersService from "../../services/users.service";
import businessesService from "../../services/businesses.service";
import categoriesService from "../../services/categories.service";
import productsService from "../../services/products.service";
import customRequestsService from "../../services/customRequests.service";
import attachmentsService from "../../services/attachments.service";
import quotationsService from "../../services/quotations.service";
import ordersService from "../../services/orders.service";
import useAuth from "../../hooks/useAuth";
import "./AdminDashboardPage.css";

const navigationItems = [
  { id: "dashboard", label: "نظرة عامة", icon: LayoutDashboard },
  { id: "users", label: "المستخدمون", icon: Users },
  { id: "businesses", label: "الورش", icon: Store },
  { id: "categories", label: "التصنيفات", icon: Tags },
  { id: "products", label: "المنتجات", icon: Package },
  { id: "requests", label: "طلبات التصنيع", icon: ClipboardList },
  { id: "quotations", label: "عروض الأسعار", icon: FileText },
  { id: "orders", label: "الطلبات", icon: ShoppingCart },
];

const orderStatuses = [
  "PENDING",
  "CONFIRMED",
  "IN_PROGRESS",
  "READY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

const labels = {
  ADMIN: "مدير",
  CUSTOMER: "عميل",
  BUSINESS_OWNER: "صاحب ورشة",
  PENDING: "قيد الانتظار",
  UNDER_REVIEW: "قيد المراجعة",
  APPROVED: "معتمد",
  REJECTED: "مرفوض",
  QUOTATION_SENT: "تم إرسال عرض السعر",
  CONFIRMED: "مؤكد",
  BEING_EXECUTED: "قيد التنفيذ",
  READY: "جاهز",
  DELIVERED: "تم التسليم",
  CANCELLED: "ملغي",
  ACCEPTED: "مقبول",
  EXPIRED: "منتهي",
  IN_PROGRESS: "قيد التنفيذ",
  OUT_FOR_DELIVERY: "خرج للتوصيل",
};

const sectionTitles = {
  dashboard: "نظرة عامة",
  users: "إدارة المستخدمين",
  businesses: "إدارة الورش",
  categories: "إدارة التصنيفات",
  products: "إدارة المنتجات",
  requests: "طلبات التصنيع",
  quotations: "عروض الأسعار",
  orders: "إدارة الطلبات",
};

const sectionDescriptions = {
  dashboard: "ملخص مباشر للبيانات التي يتيحها النظام.",
  users: "عرض حسابات المستخدمين وتعديل بياناتها وحالتها.",
  businesses: "مراجعة طلبات اعتماد الورش وإدارة قراراتها.",
  categories: "إنشاء التصنيفات وتحديثها وإدارتها.",
  products: "إدارة المنتجات المتاحة في الكتالوج.",
  requests: "مراجعة طلبات التصنيع والقياسات والمرفقات.",
  quotations: "متابعة عروض الأسعار وإنشاء عروض للطلبات المؤهلة.",
  orders: "متابعة الطلبات وتحديث حالتها.",
};

function collection(response, key) {
  if (Array.isArray(response)) return response;
  return Array.isArray(response?.[key]) ? response[key] : [];
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("ar", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}

function displayStatus(value) {
  return labels[value] || value || "—";
}

function StatusBadge({ value }) {
  const statusClass = String(value || "")
    .toLowerCase()
    .replaceAll("_", "-");
  return (
    <span className={`admin-status is-${statusClass}`}>
      <i aria-hidden="true" />
      {displayStatus(value)}
    </span>
  );
}

function AvailabilityBadge({ active, activeLabel = "نشط", inactiveLabel = "موقوف" }) {
  return (
    <span className={`admin-status ${active ? "is-approved" : "is-rejected"}`}>
      <i aria-hidden="true" />
      {active ? activeLabel : inactiveLabel}
    </span>
  );
}

function DataTable({ columns, rows, emptyMessage = "لا توجد بيانات لعرضها." }) {
  if (!rows.length) {
    return <div className="admin-empty">{emptyMessage}</div>;
  }

  return (
    <div className="admin-table-scroll">
      <table className="admin-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id ?? row.orderNumber ?? index}>
              {columns.map((column) => (
                <td key={column.key}>
                  {column.render ? column.render(row) : row[column.key] || "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TextField({ label, name, defaultValue = "", type = "text", required = false, ...props }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      <input
        defaultValue={defaultValue ?? ""}
        name={name}
        type={type}
        required={required}
        {...props}
      />
    </label>
  );
}

function SelectField({ label, name, defaultValue, options, required = false }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      <select defaultValue={defaultValue ?? ""} name={name} required={required}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function CheckField({ label, name, defaultChecked = false }) {
  return (
    <label className="admin-check-field">
      <input defaultChecked={defaultChecked} name={name} type="checkbox" />
      <span>{label}</span>
    </label>
  );
}

const realAdminServices = {
  users: usersService,
  businesses: businessesService,
  categories: categoriesService,
  products: productsService,
  customRequests: customRequestsService,
  attachments: attachmentsService,
  quotations: quotationsService,
  orders: ordersService,
};

function AdminDashboardPage({
  previewMode = false,
  services = realAdminServices,
  previewUser = null,
  onExitPreview,
}) {
  const enablePreview = import.meta.env.DEV && previewMode;
  if (enablePreview) {
    return (
      <AdminDashboardContent
        logout={onExitPreview}
        previewMode
        services={services}
        user={previewUser}
      />
    );
  }

  return <AuthenticatedAdminDashboard services={services} />;
}

function AuthenticatedAdminDashboard({ services }) {
  const { user, logout } = useAuth();
  return <AdminDashboardContent logout={logout} services={services} user={user} />;
}

function AdminDashboardContent({ user, logout, services, previewMode = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const routeSection = location.pathname.split("/")[2] || "dashboard";
  const section = navigationItems.some((item) => item.id === routeSection)
    ? routeSection
    : "dashboard";
  const adminBasePath = previewMode ? "/admin-preview" : "/admin";

  const [records, setRecords] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState(null);
  const [quoteRequests, setQuoteRequests] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);

  const loadSection = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotice("");
    setQuery("");

    try {
      if (section === "dashboard") {
        const loaders = [
          services.users.getUsers(),
          services.businesses.getBusinesses(),
          services.categories.getCategories(),
          services.products.getProducts(),
          services.customRequests.getAdminRequests(),
          services.quotations.getQuotations(),
          services.orders.getOrders(),
        ];
        const results = await Promise.allSettled(loaders);
        const values = results.map((result) =>
          result.status === "fulfilled" ? result.value : null,
        );
        const failures = results.filter((result) => result.status === "rejected");
        setOverview({
          users: collection(values[0], "users"),
          businesses: collection(values[1], "businesses"),
          categories: collection(values[2], "categories"),
          products: collection(values[3], "products"),
          requests: collection(values[4], "requests"),
          quotations: collection(values[5], "quotations"),
          orders: collection(values[6], "orders"),
        });
        if (failures.length) {
          setError(
            `تعذر تحميل ${failures.length} من مصادر الإحصاءات. الأرقام المتاحة فقط معروضة.`,
          );
        }
        return;
      }

      const loaders = {
        users: async () => collection(await services.users.getUsers(), "users"),
        businesses: async () =>
          collection(await services.businesses.getBusinesses(), "businesses"),
        categories: async () =>
          collection(await services.categories.getCategories(), "categories"),
        products: async () =>
          collection(await services.products.getProducts(), "products"),
        requests: async () =>
          collection(await services.customRequests.getAdminRequests(), "requests"),
        quotations: async () =>
          collection(await services.quotations.getQuotations(), "quotations"),
        orders: async () => collection(await services.orders.getOrders(), "orders"),
      };
      setRecords(await loaders[section]());
    } catch (requestError) {
      setRecords([]);
      setOverview(null);
      setError(
        requestError?.message ||
          "تعذر تحميل البيانات. تحقق من اتصال الخدمة ثم أعد المحاولة.",
      );
    } finally {
      setLoading(false);
    }
  }, [section, services]);

  useEffect(() => {
    loadSection();
  }, [loadSection, reloadKey]);

  const filteredRecords = useMemo(() => {
    if (!query.trim()) return records;
    const term = query.trim().toLocaleLowerCase();
    return records.filter((record) =>
      [
        record.id,
        record.fullName,
        record.name,
        record.businessName,
        record.title,
        record.phone,
        record.email,
        record.orderNumber,
        record.status,
        record.customer?.fullName,
        record.owner?.fullName,
        record.request?.title,
      ]
        .filter((value) => value !== null && value !== undefined)
        .join(" ")
        .toLocaleLowerCase()
        .includes(term),
    );
  }, [records, query]);

  const refresh = () => setReloadKey((value) => value + 1);

  const performAction = useCallback(async (action, successMessage) => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
      setDialog(null);
      await loadSection();
      setNotice(successMessage);
    } catch (actionError) {
      setError(
        actionError?.message ||
          "تعذر تنفيذ العملية. لم يتم تأكيد نجاحها من الخادم.",
      );
    } finally {
      setBusy(false);
    }
  }, [loadSection]);

  const openQuotationForm = useCallback(async () => {
    setError("");
    try {
      const result = await services.customRequests.getAdminRequests();
      setQuoteRequests(collection(result, "requests"));
      setDialog({ kind: "quotation-create" });
    } catch (requestError) {
      setError(requestError?.message || "تعذر تحميل طلبات التصنيع.");
    }
  }, [services.customRequests]);

  const openRequestDetails = useCallback(async (request) => {
    setError("");
    setDialog({ kind: "request-details", record: request, loading: true });
    try {
      const detail = await services.customRequests.getRequestById(request.id);
      setDialog({ kind: "request-details", record: detail, loading: false });
    } catch (requestError) {
      setDialog(null);
      setError(requestError?.message || "تعذر تحميل تفاصيل الطلب.");
    }
  }, [services.customRequests]);

  const openRecordDetails = useCallback(async (type, record) => {
    const loaders = {
      users: services.users.getUserById,
      businesses: services.businesses.getBusinessById,
      categories: services.categories.getCategoryById,
      products: services.products.getProductById,
      quotations: services.quotations.getQuotationById,
      orders: services.orders.getOrderById,
    };
    const titles = {
      users: "تفاصيل المستخدم",
      businesses: "تفاصيل الورشة",
      categories: "تفاصيل التصنيف",
      products: "تفاصيل المنتج",
      quotations: "تفاصيل عرض السعر",
      orders: "تفاصيل الطلب",
    };
    setError("");
    setDialog({ kind: "record-details", type, title: titles[type], loading: true });
    try {
      const detail = await loaders[type](record.id);
      setDialog({
        kind: "record-details",
        type,
        title: titles[type],
        record: detail,
        loading: false,
      });
    } catch (requestError) {
      setDialog(null);
      setError(requestError?.message || "تعذر تحميل التفاصيل.");
    }
  }, [services]);

  const downloadAttachment = useCallback(async (requestId, attachmentId) => {
    setBusy(true);
    setError("");
    try {
      const blob = await services.attachments.getRequestAttachmentFile(
        requestId,
        attachmentId,
      );
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `request-${requestId}-attachment-${attachmentId}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (requestError) {
      setError(requestError?.message || "تعذر تنزيل المرفق.");
    } finally {
      setBusy(false);
    }
  }, [services.attachments]);

  const openProductForm = useCallback(async (record = null) => {
    setError("");
    try {
      const result = await services.categories.getCategories();
      const activeCategories = collection(result, "categories").filter(
        (category) => category.isActive,
      );
      setDialog({
        kind: record ? "product-edit" : "product-create",
        record,
        categories: activeCategories,
      });
    } catch (requestError) {
      setError(requestError?.message || "تعذر تحميل التصنيفات.");
    }
  }, [services.categories]);

  const submitDialog = async (event) => {
    event.preventDefault();
    if (busy) return;
    const formData = new FormData(event.currentTarget);
    const values = Object.fromEntries(formData.entries());

    if (dialog.kind === "confirm") {
      await performAction(dialog.onConfirm, dialog.successMessage);
      return;
    }

    if (dialog.kind === "user-create") {
      const payload = {
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
        password: values.password,
        role: values.role,
      };
      if (values.email.trim()) payload.email = values.email.trim();
      await performAction(
        () => services.users.createUser(payload),
        "تم إنشاء المستخدم.",
      );
    } else if (dialog.kind === "user-edit") {
      const payload = {
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
      };
      if (values.email.trim()) payload.email = values.email.trim();
      await performAction(
        () => services.users.updateUser(dialog.record.id, payload),
        "تم تحديث بيانات المستخدم.",
      );
    } else if (dialog.kind === "business-reject") {
      await performAction(
        () => services.businesses.rejectBusiness(dialog.record.id, values.reason.trim()),
        "تم رفض طلب اعتماد الورشة.",
      );
    } else if (dialog.kind === "category-create") {
      await performAction(
        () =>
          services.categories.createCategory({
            name: values.name.trim(),
            description: values.description.trim() || null,
            isActive: formData.has("isActive"),
          }),
        "تم إنشاء التصنيف.",
      );
    } else if (dialog.kind === "category-edit") {
      await performAction(
        () =>
          services.categories.updateCategory(dialog.record.id, {
            name: values.name.trim(),
            description: values.description.trim() || null,
            isActive: formData.has("isActive"),
          }),
        "تم تحديث التصنيف.",
      );
    } else if (dialog.kind === "product-create") {
      const payload = {
        name: values.name.trim(),
        description: values.description.trim() || null,
        basePrice: Number(values.basePrice),
        categoryId: Number(values.categoryId),
        isAvailable: formData.has("isAvailable"),
        isActive: formData.has("isActive"),
      };
      if (values.material.trim()) payload.material = values.material.trim();
      await performAction(
        () => services.products.createProduct(payload),
        "تم إنشاء المنتج.",
      );
    } else if (dialog.kind === "product-edit") {
      const payload = {
        name: values.name.trim(),
        description: values.description.trim() || null,
        basePrice: Number(values.basePrice),
        categoryId: Number(values.categoryId),
        isAvailable: formData.has("isAvailable"),
        isActive: formData.has("isActive"),
      };
      if (values.material.trim()) payload.material = values.material.trim();
      await performAction(
        () => services.products.updateProduct(dialog.record.id, payload),
        "تم تحديث المنتج.",
      );
    } else if (dialog.kind === "quotation-create") {
      const payload = {
        requestId: Number(values.requestId),
        price: Number(values.price),
        material: values.material.trim(),
        estimatedDuration: Number(values.estimatedDuration),
        durationUnit: values.durationUnit,
      };
      if (values.description.trim()) payload.description = values.description.trim();
      if (values.validUntil) payload.validUntil = values.validUntil;
      await performAction(
        () => services.quotations.createQuotation(payload),
        "تم إنشاء عرض السعر.",
      );
    }
  };

  const columns = useMemo(() => {
    const actionButton = (label, onClick, icon = null, modifier = "") => (
      <button
        className={`admin-icon-button ${modifier}`}
        key={label}
        onClick={onClick}
        type="button"
        aria-label={label}
        title={label}
      >
        {icon}
      </button>
    );

    switch (section) {
      case "users":
        return [
          { key: "id", label: "المعرف" },
          { key: "fullName", label: "الاسم" },
          { key: "phone", label: "الهاتف" },
          { key: "email", label: "البريد" },
          { key: "role", label: "نوع الحساب", render: (row) => displayStatus(row.role) },
          { key: "isActive", label: "الحالة", render: (row) => <AvailabilityBadge active={row.isActive} activeLabel="نشط" inactiveLabel="موقوف" /> },
          {
            key: "actions",
            label: "الإجراءات",
            render: (row) => (
              <div className="admin-actions">
                {actionButton("عرض التفاصيل", () => openRecordDetails("users", row), <Eye size={15} />)}
                {actionButton("تعديل البيانات", () => setDialog({ kind: "user-edit", record: row }), <Users size={15} />)}
                <button
                  className="admin-text-button"
                  onClick={() =>
                    performAction(
                      () => services.users.updateUserStatus(row.id, !row.isActive),
                      row.isActive ? "تم إيقاف الحساب." : "تم تفعيل الحساب.",
                    )
                  }
                  type="button"
                >
                  {row.isActive ? "إيقاف" : "تفعيل"}
                </button>
              </div>
            ),
          },
        ];
      case "businesses":
        return [
          { key: "id", label: "المعرف" },
          { key: "businessName", label: "اسم الورشة" },
          { key: "owner", label: "المالك", render: (row) => row.owner?.fullName || "—" },
          { key: "address", label: "العنوان" },
          { key: "status", label: "الحالة", render: (row) => <StatusBadge value={row.status} /> },
          { key: "createdAt", label: "تاريخ التسجيل", render: (row) => formatDate(row.createdAt) },
          {
            key: "actions",
            label: "الإجراءات",
            render: (row) => (
              <div className="admin-actions">
                {actionButton("عرض التفاصيل", () => openRecordDetails("businesses", row), <Eye size={15} />)}
                {row.status === "PENDING" && (
                  <>
                  {actionButton(
                    "اعتماد الورشة",
                    () => performAction(() => services.businesses.approveBusiness(row.id), "تم اعتماد الورشة."),
                    <Check size={15} />,
                    "is-positive",
                  )}
                  {actionButton(
                    "رفض الورشة",
                    () => setDialog({ kind: "business-reject", record: row }),
                    <X size={15} />,
                    "is-danger",
                  )}
                  </>
                )}
              </div>
            ),
          },
        ];
      case "categories":
        return [
          { key: "id", label: "المعرف" },
          { key: "name", label: "اسم التصنيف" },
          { key: "description", label: "الوصف" },
          { key: "isActive", label: "الحالة", render: (row) => <AvailabilityBadge active={row.isActive} activeLabel="نشط" inactiveLabel="موقوف" /> },
          {
            key: "actions",
            label: "الإجراءات",
            render: (row) => (
              <div className="admin-actions">
                {actionButton("عرض التفاصيل", () => openRecordDetails("categories", row), <Eye size={15} />)}
                {actionButton("تعديل التصنيف", () => setDialog({ kind: "category-edit", record: row }), <Tags size={15} />)}
                {actionButton(
                  "حذف التصنيف",
                  () =>
                    setDialog({
                      kind: "confirm",
                      title: "حذف التصنيف",
                      message: "قد يرفض الخادم الحذف إذا كان هناك منتجات مرتبطة بهذا التصنيف.",
                      successMessage: "تم حذف التصنيف.",
                      onConfirm: () => services.categories.deleteCategory(row.id),
                    }),
                  <X size={15} />,
                  "is-danger",
                )}
              </div>
            ),
          },
        ];
      case "products":
        return [
          { key: "id", label: "المعرف" },
          { key: "name", label: "المنتج" },
          { key: "category", label: "التصنيف", render: (row) => row.category?.name || "—" },
          { key: "basePrice", label: "السعر", render: (row) => `${row.basePrice} ل.س` },
          { key: "isAvailable", label: "التوفر", render: (row) => <AvailabilityBadge active={row.isAvailable} activeLabel="متاح" inactiveLabel="غير متاح" /> },
          {
            key: "actions",
            label: "الإجراءات",
            render: (row) => (
              <div className="admin-actions">
                {actionButton("عرض التفاصيل", () => openRecordDetails("products", row), <Eye size={15} />)}
                {actionButton("تعديل المنتج", () => openProductForm(row), <Package size={15} />)}
                {actionButton(
                  "حذف المنتج",
                  () =>
                    setDialog({
                      kind: "confirm",
                      title: "حذف المنتج",
                      message: "قد يرفض الخادم الحذف إذا كان المنتج مرتبطاً بطلب سابق.",
                      successMessage: "تم حذف المنتج.",
                      onConfirm: () => services.products.deleteProduct(row.id),
                    }),
                  <X size={15} />,
                  "is-danger",
                )}
              </div>
            ),
          },
        ];
      case "requests":
        return [
          { key: "id", label: "المعرف" },
          { key: "title", label: "الطلب" },
          { key: "customer", label: "العميل", render: (row) => row.customer?.fullName || "—" },
          { key: "status", label: "الحالة", render: (row) => <StatusBadge value={row.status} /> },
          { key: "createdAt", label: "تاريخ الطلب", render: (row) => formatDate(row.createdAt) },
          {
            key: "actions",
            label: "الإجراءات",
            render: (row) => (
              <div className="admin-actions">
                {actionButton("عرض التفاصيل", () => openRequestDetails(row), <FileText size={15} />)}
                {["PENDING", "UNDER_REVIEW", "QUOTATION_SENT"].includes(row.status) && (
                  <button className="admin-text-button" onClick={openQuotationForm} type="button">
                    إنشاء عرض
                  </button>
                )}
              </div>
            ),
          },
        ];
      case "quotations":
        return [
          { key: "id", label: "المعرف" },
          { key: "request", label: "الطلب", render: (row) => row.request?.title || "—" },
          { key: "customer", label: "العميل", render: (row) => row.request?.customer?.fullName || "—" },
          { key: "price", label: "السعر", render: (row) => `${row.price} ل.س` },
          { key: "version", label: "الإصدار" },
          { key: "status", label: "الحالة", render: (row) => <StatusBadge value={row.status} /> },
          { key: "validUntil", label: "صالح حتى", render: (row) => formatDate(row.validUntil) },
          {
            key: "actions",
            label: "الإجراءات",
            render: (row) => actionButton("عرض التفاصيل", () => openRecordDetails("quotations", row), <Eye size={15} />),
          },
        ];
      case "orders":
        return [
          { key: "orderNumber", label: "رقم الطلب" },
          { key: "customer", label: "العميل", render: (row) => row.customer?.fullName || "—" },
          { key: "orderType", label: "النوع", render: (row) => row.orderType === "CUSTOM" ? "تصنيع خاص" : "منتجات جاهزة" },
          { key: "totalAmount", label: "الإجمالي", render: (row) => `${row.totalAmount} ${row.currency || ""}` },
          {
            key: "status",
            label: "الحالة",
            render: (row) => (
              <select
                aria-label={`حالة الطلب ${row.orderNumber}`}
                className="admin-inline-select"
                disabled={busy}
                value={row.status}
                onChange={(event) => {
                  if (busy) return;
                  performAction(
                    () => services.orders.updateOrder(row.id, { status: event.target.value }),
                    "تم تحديث حالة الطلب.",
                  );
                }}
              >
                {orderStatuses.map((status) => (
                  <option key={status} value={status}>{displayStatus(status)}</option>
                ))}
              </select>
            ),
          },
          { key: "createdAt", label: "التاريخ", render: (row) => formatDate(row.createdAt) },
          {
            key: "actions",
            label: "الإجراءات",
            render: (row) => (
              <div className="admin-actions">
                <button
                  className="admin-icon-button"
                  onClick={() => openRecordDetails("orders", row)}
                  type="button"
                  aria-label="عرض تفاصيل الطلب"
                >
                  <Eye size={15} />
                </button>
                <button
                  className="admin-icon-button is-danger"
                  onClick={() =>
                    setDialog({
                      kind: "confirm",
                      title: "حذف الطلب",
                      message: "سيتم تنفيذ الحذف إذا سمحت علاقات الطلب بذلك.",
                      successMessage: "تم حذف الطلب.",
                      onConfirm: () => services.orders.deleteOrder(row.id),
                    })
                  }
                  type="button"
                  aria-label="حذف الطلب"
                >
                  <X size={15} />
                </button>
              </div>
            ),
          },
        ];
      default:
        return [];
    }
  }, [section, busy, performAction, openProductForm, openRequestDetails, openQuotationForm, openRecordDetails, services]);

  const renderColumns = columns;
  const renderRecords = filteredRecords;
  const openCategoryForm = (record = null) =>
    setDialog({ kind: record ? "category-edit" : "category-create", record });

  const openUserForm = (record = null) =>
    setDialog({ kind: record ? "user-edit" : "user-create", record });

  const openConfirm = (title, message, action, successMessage) =>
    setDialog({ kind: "confirm", title, message, onConfirm: action, successMessage });

  const metrics = overview
    ? [
        { label: "إجمالي المستخدمين", value: overview.users.length, icon: Users, path: "users" },
      { label: "العملاء", value: overview.users.filter((item) => item.role === "CUSTOMER").length, icon: Users, path: "users" },
      { label: "أصحاب الورش", value: overview.users.filter((item) => item.role === "BUSINESS_OWNER").length, icon: Store, path: "users" },
        { label: "الورش", value: overview.businesses.length, icon: Store, path: "businesses" },
        { label: "طلبات اعتماد معلقة", value: overview.businesses.filter((item) => item.status === "PENDING").length, icon: Building2, path: "businesses" },
      { label: "التصنيفات", value: overview.categories.length, icon: Tags, path: "categories" },
        { label: "المنتجات النشطة في الكتالوج", value: overview.products.length, icon: Package, path: "products" },
      { label: "طلبات التصنيع", value: overview.requests.length, icon: ClipboardList, path: "requests" },
        { label: "طلبات تصنيع معلقة", value: overview.requests.filter((item) => item.status === "PENDING").length, icon: ClipboardList, path: "requests" },
        { label: "عروض الأسعار", value: overview.quotations.length, icon: FileText, path: "quotations" },
        { label: "الطلبات", value: overview.orders.length, icon: ShoppingCart, path: "orders" },
      ]
    : [];

  const renderDialogContent = () => {
    if (!dialog) return null;
    if (dialog.kind === "record-details") {
      if (dialog.loading) return <p className="admin-modal-note">جارٍ تحميل التفاصيل...</p>;
      const record = dialog.record;
      const detailRows = {
        users: [
          ["المعرف", record.id],
          ["الاسم الكامل", record.fullName],
          ["رقم الهاتف", record.phone],
          ["البريد الإلكتروني", record.email],
          ["نوع الحساب", displayStatus(record.role)],
          ["حالة الحساب", record.isActive ? "نشط" : "موقوف"],
          ["تاريخ الإنشاء", formatDate(record.createdAt)],
        ],
        businesses: [
          ["المعرف", record.id],
          ["اسم الورشة", record.businessName],
          ["المالك", record.owner?.fullName],
          ["هاتف المالك", record.owner?.phone],
          ["العنوان", record.address],
          ["الحالة", record.status],
          ["سبب الرفض", record.rejectionReason],
          ["الوصف", record.description],
          ["تاريخ التسجيل", formatDate(record.createdAt)],
        ],
        categories: [
          ["المعرف", record.id],
          ["الاسم", record.name],
          ["الحالة", record.isActive ? "نشط" : "موقوف"],
          ["الوصف", record.description],
          ["تاريخ الإنشاء", formatDate(record.createdAt)],
        ],
        products: [
          ["المعرف", record.id],
          ["المنتج", record.name],
          ["التصنيف", record.category?.name],
          ["السعر", `${record.basePrice} ل.س`],
          ["المادة", record.material],
          ["التوفر", record.isAvailable ? "متاح" : "غير متاح"],
          ["النشاط", record.isActive ? "نشط" : "موقوف"],
          ["الوصف", record.description],
        ],
        quotations: [
          ["المعرف", record.id],
          ["الطلب", record.request?.title],
          ["العميل", record.request?.customer?.fullName],
          ["الإصدار", record.version],
          ["السعر", `${record.price} ل.س`],
          ["المادة", record.material],
          ["المدة", `${record.estimatedDuration} ${record.durationUnit === "HOURS" ? "ساعة" : "يوم"}`],
          ["الحالة", record.status],
          ["صالح حتى", formatDate(record.validUntil)],
          ["تاريخ الرد", formatDate(record.respondedAt)],
          ["الوصف", record.description],
        ],
        orders: [
          ["المعرف", record.id],
          ["رقم الطلب", record.orderNumber],
          ["العميل", record.customer?.fullName],
          ["نوع الطلب", record.orderType === "CUSTOM" ? "تصنيع خاص" : "منتجات جاهزة"],
          ["الحالة", record.status],
          ["الإجمالي", `${record.totalAmount} ${record.currency || ""}`],
          ["عنوان التسليم", record.deliveryAddress],
          ["ملاحظات", record.notes],
          ["تاريخ الإنشاء", formatDate(record.createdAt)],
        ],
      }[dialog.type] || [];

      return (
        <div className="admin-record-details">
          <dl className="admin-detail-grid">
            {detailRows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  {label === "الحالة" ? <StatusBadge value={value} /> : value || "—"}
                </dd>
              </div>
            ))}
          </dl>
          {dialog.type === "orders" && (
            <>
              <section>
                <h3>عناصر الطلب</h3>
                {record.items?.length ? (
                  <ul className="admin-detail-list">
                    {record.items.map((item) => (
                      <li key={item.id}>
                        <span>{item.itemName} × {item.quantity}</span>
                        <span>{item.totalPrice} {record.currency || ""}</span>
                      </li>
                    ))}
                  </ul>
                ) : <p className="admin-modal-note">لا توجد عناصر معروضة.</p>}
              </section>
              {record.payment && (
                <section>
                  <h3>سجل الدفع المرتبط</h3>
                  <ul className="admin-detail-list">
                    <li>
                      <span>{displayStatus(record.payment.status)}</span>
                      <span>{record.payment.amount} {record.payment.currency}</span>
                    </li>
                  </ul>
                </section>
              )}
            </>
          )}
        </div>
      );
    }

    if (dialog.kind === "request-details") {
      if (dialog.loading) return <p className="admin-modal-note">جارٍ تحميل التفاصيل...</p>;
      const request = dialog.record;
      return (
        <div className="admin-request-details">
          <div className="admin-detail-grid">
            <p><span>العميل</span>{request.customer?.fullName || "—"}</p>
            <p><span>الهاتف</span>{request.customer?.phone || "—"}</p>
            <p><span>الحالة</span><StatusBadge value={request.status} /></p>
            <p><span>تاريخ الإنشاء</span>{formatDate(request.createdAt)}</p>
          </div>
          <p className="admin-detail-description">{request.description || "لا يوجد وصف."}</p>
          <section>
            <h3>القياسات</h3>
            {request.measurements?.length ? (
              <ul className="admin-detail-list">
                {request.measurements.map((measurement) => (
                  <li key={measurement.id}>
                    {measurement.name}: {measurement.value} {measurement.unit}
                  </li>
                ))}
              </ul>
            ) : <p className="admin-modal-note">لا توجد قياسات مضافة.</p>}
          </section>
          <section>
            <h3>المرفقات</h3>
            {request.attachments?.length ? (
              <ul className="admin-detail-list">
                {request.attachments.map((attachment) => (
                  <li key={attachment.id}>
                    <span>{attachment.description || `مرفق ${attachment.id}`}</span>
                    <button
                      className="admin-text-button"
                      disabled={busy}
                      onClick={() => downloadAttachment(request.id, attachment.id)}
                      type="button"
                    >
                      تنزيل
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="admin-modal-note">لا توجد مرفقات.</p>}
          </section>
          {["PENDING", "UNDER_REVIEW"].includes(request.status) && (
            <div className="admin-modal-actions">
              {request.status === "PENDING" && (
                <button
                  className="btn-primary"
                  disabled={busy}
                  onClick={() =>
                    performAction(
                      () => services.customRequests.updateRequestStatus(request.id, { status: "UNDER_REVIEW" }),
                      "تم نقل الطلب إلى المراجعة.",
                    )
                  }
                  type="button"
                >
                  بدء المراجعة
                </button>
              )}
              <button
                className="btn-danger"
                disabled={busy}
                onClick={() =>
                  openConfirm(
                    "رفض طلب التصنيع",
                    "هل تريد رفض هذا الطلب؟ لا يمكن عكس الحالة من هذا الإجراء.",
                    () => services.customRequests.updateRequestStatus(request.id, { status: "REJECTED" }),
                    "تم رفض الطلب.",
                  )
                }
                type="button"
              >
                رفض الطلب
              </button>
            </div>
          )}
        </div>
      );
    }

    if (dialog.kind === "confirm") {
      return (
        <>
          <p className="admin-modal-note">{dialog.message}</p>
          <div className="admin-modal-actions">
            <button className="btn-danger" disabled={busy} type="submit">
              تأكيد
            </button>
            <button className="btn-secondary" onClick={() => setDialog(null)} type="button">
              إلغاء
            </button>
          </div>
        </>
      );
    }

    if (dialog.kind === "user-create" || dialog.kind === "user-edit") {
      const record = dialog.record;
      return (
        <>
          <TextField label="الاسم الكامل" name="fullName" defaultValue={record?.fullName} required />
          <TextField label="رقم الهاتف" name="phone" defaultValue={record?.phone} required />
          <TextField label="البريد الإلكتروني" name="email" type="email" defaultValue={record?.email} />
          {dialog.kind === "user-create" && (
            <>
              <TextField label="كلمة المرور" name="password" type="password" required minLength={8} />
              <SelectField
                label="نوع الحساب"
                name="role"
                defaultValue="CUSTOMER"
                options={[
                  { value: "CUSTOMER", label: "عميل" },
                  { value: "BUSINESS_OWNER", label: "صاحب ورشة" },
                  { value: "ADMIN", label: "مدير" },
                ]}
                required
              />
            </>
          )}
          {dialog.kind === "user-edit" && (
            <p className="admin-modal-note">لا يمكن تعديل نوع الحساب من هذا النموذج حسب عقد الخادم الحالي.</p>
          )}
          <div className="admin-modal-actions">
            <button className="btn-primary" disabled={busy} type="submit">حفظ</button>
            <button className="btn-secondary" onClick={() => setDialog(null)} type="button">إلغاء</button>
          </div>
        </>
      );
    }

    if (dialog.kind === "business-reject") {
      return (
        <>
          <p className="admin-modal-note">الورشة: {dialog.record.businessName}</p>
          <label className="admin-field">
            <span>سبب الرفض</span>
            <textarea name="reason" minLength={3} maxLength={500} required rows={4} />
          </label>
          <div className="admin-modal-actions">
            <button className="btn-danger" disabled={busy} type="submit">تأكيد الرفض</button>
            <button className="btn-secondary" onClick={() => setDialog(null)} type="button">إلغاء</button>
          </div>
        </>
      );
    }

    if (dialog.kind === "category-create" || dialog.kind === "category-edit") {
      const record = dialog.record;
      return (
        <>
          <TextField label="اسم التصنيف" name="name" defaultValue={record?.name} required maxLength={100} />
          <label className="admin-field">
            <span>الوصف</span>
            <textarea name="description" defaultValue={record?.description || ""} rows={3} />
          </label>
          <CheckField label="تصنيف نشط" name="isActive" defaultChecked={record ? record.isActive : true} />
          <div className="admin-modal-actions">
            <button className="btn-primary" disabled={busy} type="submit">حفظ</button>
            <button className="btn-secondary" onClick={() => setDialog(null)} type="button">إلغاء</button>
          </div>
        </>
      );
    }

    if (dialog.kind === "product-create" || dialog.kind === "product-edit") {
      const record = dialog.record;
      return (
        <>
          <TextField label="اسم المنتج" name="name" defaultValue={record?.name} required maxLength={150} />
          <label className="admin-field">
            <span>الوصف</span>
            <textarea name="description" defaultValue={record?.description || ""} rows={3} />
          </label>
          <div className="admin-form-row">
            <TextField label="السعر" name="basePrice" type="number" min="0.01" step="0.01" defaultValue={record?.basePrice} required />
            <TextField label="المادة" name="material" defaultValue={record?.material || ""} maxLength={100} />
          </div>
          <SelectField
            label="التصنيف"
            name="categoryId"
            defaultValue={record?.category?.id || ""}
            options={[
              { value: "", label: "اختر تصنيفاً" },
              ...(dialog.categories || []).map((category) => ({
                value: category.id,
                label: category.name,
              })),
            ]}
            required
          />
          <div className="admin-form-row">
            <CheckField label="متاح للطلب" name="isAvailable" defaultChecked={record ? record.isAvailable : true} />
            <CheckField label="منتج نشط" name="isActive" defaultChecked={record ? record.isActive : true} />
          </div>
          <p className="admin-modal-note">إدارة صور المنتجات غير مفعلة حتى يفرض الخادم صلاحيات Admin على مسارات الصور.</p>
          <div className="admin-modal-actions">
            <button className="btn-primary" disabled={busy} type="submit">حفظ</button>
            <button className="btn-secondary" onClick={() => setDialog(null)} type="button">إلغاء</button>
          </div>
        </>
      );
    }

    if (dialog.kind === "quotation-create") {
      const eligibleRequests = quoteRequests.filter((request) =>
        ["PENDING", "UNDER_REVIEW", "QUOTATION_SENT"].includes(request.status),
      );
      return (
        <>
          <SelectField
            label="طلب التصنيع"
            name="requestId"
            defaultValue=""
            options={[
              { value: "", label: "اختر الطلب" },
              ...eligibleRequests.map((request) => ({
                value: request.id,
                label: `#${request.id} — ${request.title}`,
              })),
            ]}
            required
          />
          <div className="admin-form-row">
            <TextField label="السعر" name="price" type="number" min="0.01" step="0.01" required />
            <TextField label="المادة" name="material" maxLength={100} required />
          </div>
          <div className="admin-form-row">
            <TextField label="المدة التقديرية" name="estimatedDuration" type="number" min="1" step="1" required />
            <SelectField
              label="وحدة المدة"
              name="durationUnit"
              defaultValue="DAYS"
              options={[
                { value: "DAYS", label: "أيام" },
                { value: "HOURS", label: "ساعات" },
              ]}
              required
            />
          </div>
          <label className="admin-field">
            <span>الوصف (اختياري)</span>
            <textarea name="description" rows={3} />
          </label>
          <TextField label="صالح حتى (اختياري)" name="validUntil" type="datetime-local" />
          <div className="admin-modal-actions">
            <button className="btn-primary" disabled={busy || !eligibleRequests.length} type="submit">إنشاء العرض</button>
            <button className="btn-secondary" onClick={() => setDialog(null)} type="button">إلغاء</button>
          </div>
          {!eligibleRequests.length && (
            <p className="admin-modal-note">لا توجد طلبات بحالة تسمح بإنشاء عرض سعر حالياً.</p>
          )}
        </>
      );
    }

    return null;
  };

  const sectionItem = navigationItems.find((item) => item.id === section);
  const SectionIcon = sectionItem?.icon || LayoutDashboard;

  return (
    <div className="admin-dashboard" dir="rtl">
      <aside className="admin-sidebar">
        <Link className="admin-brand" to={`${adminBasePath}/dashboard`}>
          <img src={logo} alt="" />
          <span>
            <strong>قطعة ناقصة</strong>
            <small>{previewMode ? "معاينة لوحة الإدارة" : "لوحة الإدارة"}</small>
          </span>
        </Link>
        <div className="admin-sidebar-caption">إدارة المنصة</div>
        <nav className="admin-nav" aria-label="التنقل الإداري">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                className={({ isActive }) => `admin-nav-link${isActive ? " is-active" : ""}`}
                key={item.id}
                to={`${adminBasePath}/${item.id}`}
                end
              >
                <Icon size={17} strokeWidth={1.8} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-profile">
            <span className="admin-avatar">{user?.name?.trim()?.[0] || "م"}</span>
            <span className="admin-profile-copy">
              <strong>{user?.name || user?.fullName || "مدير النظام"}</strong>
              <small>حساب مدير</small>
            </span>
          </div>
          <button className="admin-logout" onClick={logout} type="button">
            <LogOut size={16} />
            <span>{previewMode ? "إنهاء المعاينة" : "تسجيل الخروج"}</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-title">
            <SectionIcon size={18} />
            <span>لوحة الإدارة</span>
            <span className="admin-topbar-divider">/</span>
            <strong>{sectionTitles[section]}</strong>
          </div>
          <div className="admin-topbar-actions">
            <span className="admin-connection">
              <i /> {previewMode ? "بيانات تجريبية محلية" : "بيانات الخادم"}
            </span>
            <button
              className="admin-icon-button"
              onClick={refresh}
              type="button"
              aria-label="تحديث البيانات"
              title="تحديث البيانات"
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </header>

        <div className="admin-content">
          <section className="admin-page-heading">
            <div>
              <span className="admin-eyebrow">قطعة ناقصة <i /></span>
              <h1>{sectionTitles[section]}</h1>
              <p>{sectionDescriptions[section]}</p>
            </div>
            <div className="admin-heading-actions">
              {["users", "categories", "products", "quotations"].includes(section) && (
                <button
                  className="btn-primary admin-add-button"
                  onClick={() => {
                    if (section === "users") openUserForm();
                    if (section === "categories") openCategoryForm();
                    if (section === "products") openProductForm();
                    if (section === "quotations") openQuotationForm();
                  }}
                  type="button"
                >
                  <Plus size={16} />
                  {section === "users"
                    ? "إضافة مستخدم"
                    : section === "categories"
                      ? "إضافة تصنيف"
                      : section === "products"
                        ? "إضافة منتج"
                        : "إنشاء عرض سعر"}
                </button>
              )}
              {section !== "dashboard" && (
                <label className="admin-search">
                  <Search size={16} />
                  <input
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="بحث في النتائج..."
                    value={query}
                  />
                </label>
              )}
            </div>
          </section>

          {error && (
            <div className="admin-alert is-error" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
              <button onClick={refresh} type="button">إعادة المحاولة</button>
            </div>
          )}
          {notice && (
            <div className="admin-alert is-success" role="status">
              <Check size={17} />
              <span>{notice}</span>
            </div>
          )}

          {section === "dashboard" ? (
            <>
              <div className="admin-metric-grid">
                {metrics.map((metric) => {
                  const Icon = metric.icon;
                  return (
                    <button
                      className="admin-metric-card"
                      key={metric.label}
                      onClick={() => navigate(`${adminBasePath}/${metric.path}`)}
                      type="button"
                    >
                      <span className="admin-metric-icon"><Icon size={18} /></span>
                      <span className="admin-metric-label">{metric.label}</span>
                      <strong>{loading ? "—" : metric.value}</strong>
                      <span className="admin-metric-link">عرض التفاصيل</span>
                    </button>
                  );
                })}
              </div>
              <div className="admin-overview-grid">
                <section className="admin-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <h2>طلبات التصنيع الأخيرة</h2>
                      <p>أحدث الطلبات المسجلة في النظام</p>
                    </div>
                    <Link to={`${adminBasePath}/requests`}>عرض الكل</Link>
                  </div>
                  {loading && !overview ? (
                    <div className="admin-empty">جارٍ تحميل البيانات...</div>
                  ) : (
                    <DataTable
                      columns={[
                        { key: "id", label: "المعرف" },
                        { key: "title", label: "الطلب" },
                        { key: "customer", label: "العميل", render: (row) => row.customer?.fullName || "—" },
                        { key: "status", label: "الحالة", render: (row) => <StatusBadge value={row.status} /> },
                      ]}
                      rows={(overview?.requests || []).slice(0, 5)}
                      emptyMessage="لا توجد طلبات متاحة."
                    />
                  )}
                </section>
                <section className="admin-panel admin-note-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <h2>حالة التكامل</h2>
                      <p>تعتمد اللوحة على واجهات الخادم المتاحة</p>
                    </div>
                    <Boxes size={18} />
                  </div>
                  <div className="admin-integration-note">
                    <span className="admin-note-mark"><AlertCircle size={16} /></span>
                    <p>
                      الإحصاءات محسوبة من القوائم المتاحة. بيانات المنتجات لا تشمل المنتجات غير النشطة،
                      وميزات الدفع والاشتراكات والتنبيهات غير متاحة عبر واجهات الخادم الحالية.
                    </p>
                  </div>
                  <div className="admin-unavailable-list">
                    <span>غير متاح حالياً</span>
                    <span>المدفوعات</span>
                    <span>الاشتراكات</span>
                    <span>التنبيهات</span>
                  </div>
                </section>
              </div>
            </>
          ) : (
            <section className="admin-panel admin-list-panel">
              <div className="admin-panel-heading">
                <div>
                  <h2>{sectionTitles[section]}</h2>
                  <p>{loading ? "جارٍ تحميل البيانات..." : `${filteredRecords.length} نتيجة`}</p>
                </div>
                {busy && <span className="admin-busy-indicator">جارٍ تنفيذ العملية...</span>}
              </div>
              {loading ? (
                <div className="admin-empty">جارٍ تحميل البيانات...</div>
              ) : section === "orders" && error ? null : (
                <DataTable
                  columns={renderColumns}
                  rows={renderRecords}
                  emptyMessage={query ? "لا توجد نتائج مطابقة للبحث." : "لا توجد بيانات لعرضها."}
                />
              )}
            </section>
          )}
        </div>
      </main>

      {dialog && (
        <div
          className="admin-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) setDialog(null);
          }}
        >
          <section
            aria-labelledby="admin-modal-title"
            aria-modal="true"
            className="admin-modal"
            role="dialog"
          >
            <header className="admin-modal-header">
              <div>
                <span className="admin-eyebrow">إدارة المنصة <i /></span>
                <h2 id="admin-modal-title">
                  {dialog.title ||
                    (dialog.kind === "user-create" ? "إضافة مستخدم" :
                      dialog.kind === "user-edit" ? "تعديل بيانات المستخدم" :
                        dialog.kind === "business-reject" ? "رفض اعتماد الورشة" :
                          dialog.kind.startsWith("category-") ? "بيانات التصنيف" :
                            dialog.kind.startsWith("product-") ? "بيانات المنتج" :
                              dialog.kind === "quotation-create" ? "إنشاء عرض سعر" :
                                "تفاصيل طلب التصنيع")}
                </h2>
              </div>
              <button
                className="admin-icon-button"
                onClick={() => setDialog(null)}
                type="button"
                aria-label="إغلاق"
                disabled={busy}
              >
                <X size={17} />
              </button>
            </header>
            {["request-details", "record-details"].includes(dialog.kind) ? (
              <div className="admin-modal-body">{renderDialogContent()}</div>
            ) : (
              <form className="admin-modal-body" onSubmit={submitDialog}>
                {renderDialogContent()}
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminDashboardPage;
