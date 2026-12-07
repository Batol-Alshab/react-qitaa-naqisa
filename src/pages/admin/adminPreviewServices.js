const copy = (value) => JSON.parse(JSON.stringify(value));

const records = {
  users: [
    { id: 1, fullName: "مدير تجريبي", phone: "0999000000", email: "admin@example.test", role: "ADMIN", isActive: true, createdAt: "2026-11-18T10:00:00.000Z" },
    { id: 2, fullName: "سارة الخطيب", phone: "0999000001", email: "sara@example.test", role: "CUSTOMER", isActive: true, createdAt: "2026-11-20T10:00:00.000Z" },
    { id: 3, fullName: "مازن الحسن", phone: "0999000002", email: "mazen@example.test", role: "BUSINESS_OWNER", isActive: true, createdAt: "2026-11-22T10:00:00.000Z" },
    { id: 4, fullName: "ليلى منصور", phone: "0999000003", email: "layla@example.test", role: "CUSTOMER", isActive: false, createdAt: "2026-11-25T10:00:00.000Z" },
  ],
  businesses: [
    { id: 11, businessName: "ورشة الأفق للطباعة", owner: { fullName: "مازن الحسن", phone: "0999000002" }, address: "دمشق - المزة", description: "طباعة ثلاثية الأبعاد للنماذج الهندسية.", status: "PENDING", createdAt: "2026-12-01T10:00:00.000Z" },
    { id: 12, businessName: "مصنع النماذج الدقيقة", owner: { fullName: "رامي درويش", phone: "0999000004" }, address: "حلب - الفرقان", description: "تصنيع قطع حسب الطلب.", status: "APPROVED", createdAt: "2026-11-12T10:00:00.000Z" },
    { id: 13, businessName: "ورشة المجسمات", owner: { fullName: "نور العلي", phone: "0999000005" }, address: "حمص - الوعر", description: "نماذج ومجسمات مخصصة.", status: "REJECTED", rejectionReason: "يرجى استكمال بيانات الموقع.", createdAt: "2026-11-08T10:00:00.000Z" },
  ],
  categories: [
    { id: 21, name: "قطع ميكانيكية", description: "قطع وأجزاء ميكانيكية متنوعة.", isActive: true, createdAt: "2026-10-10T10:00:00.000Z" },
    { id: 22, name: "نماذج هندسية", description: "نماذج أولية للتصميم والهندسة.", isActive: true, createdAt: "2026-10-12T10:00:00.000Z" },
    { id: 23, name: "إكسسوارات", description: "إضافات وقطع مخصصة.", isActive: false, createdAt: "2026-10-14T10:00:00.000Z" },
  ],
  products: [
    { id: 31, name: "قاعدة تثبيت دقيقة", description: "قاعدة تثبيت خفيفة ومتينة.", basePrice: 12500, material: "PLA", category: { id: 21, name: "قطع ميكانيكية" }, isAvailable: true, isActive: true },
    { id: 32, name: "مجسم هندسي مصغر", description: "مجسم للعرض والتعليم.", basePrice: 18000, material: "ABS", category: { id: 22, name: "نماذج هندسية" }, isAvailable: true, isActive: true },
    { id: 33, name: "غطاء حماية", description: "غطاء حسب القياس.", basePrice: 9500, material: "PETG", category: { id: 21, name: "قطع ميكانيكية" }, isAvailable: false, isActive: true },
  ],
  requests: [
    {
      id: 41,
      title: "حامل حساس مخصص",
      description: "تصنيع حامل صغير لحساس قياس مع فتحات تثبيت جانبية.",
      customer: { fullName: "سارة الخطيب", phone: "0999000001" },
      status: "PENDING",
      createdAt: "2026-12-03T10:00:00.000Z",
      measurements: [
        { id: 411, name: "الطول", value: "68", unit: "mm" },
        { id: 412, name: "العرض", value: "32", unit: "mm" },
      ],
      attachments: [{ id: 413, description: "رسم توضيحي تجريبي" }],
    },
    {
      id: 42,
      title: "ترس بديل لجهاز قديم",
      description: "ترس بديل مع الحفاظ على عدد الأسنان والقطر الداخلي.",
      customer: { fullName: "ليلى منصور", phone: "0999000003" },
      status: "UNDER_REVIEW",
      createdAt: "2026-12-02T10:00:00.000Z",
      measurements: [{ id: 421, name: "القطر", value: "24", unit: "mm" }],
      attachments: [],
    },
    {
      id: 43,
      title: "غطاء لوحة إلكترونية",
      description: "غطاء واقٍ مع فتحات توصيل جانبية.",
      customer: { fullName: "سارة الخطيب", phone: "0999000001" },
      status: "QUOTATION_SENT",
      createdAt: "2026-11-29T10:00:00.000Z",
      measurements: [],
      attachments: [],
    },
  ],
  quotations: [
    { id: 51, requestId: 43, request: { id: 43, title: "غطاء لوحة إلكترونية", customer: { fullName: "سارة الخطيب" } }, version: 1, price: 22000, material: "PETG", estimatedDuration: 4, durationUnit: "DAYS", status: "PENDING", validUntil: "2026-12-20T10:00:00.000Z", description: "يشمل الطباعة والتجهيز." },
    { id: 52, requestId: 42, request: { id: 42, title: "ترس بديل لجهاز قديم", customer: { fullName: "ليلى منصور" } }, version: 1, price: 15500, material: "ABS", estimatedDuration: 2, durationUnit: "DAYS", status: "ACCEPTED", validUntil: "2026-12-15T10:00:00.000Z", respondedAt: "2026-12-01T10:00:00.000Z" },
  ],
  orders: [
    { id: 61, orderNumber: "MP-2026-0061", customer: { fullName: "سارة الخطيب" }, orderType: "CUSTOM", totalAmount: 22000, currency: "ل.س", status: "PENDING", createdAt: "2026-12-03T11:00:00.000Z", deliveryAddress: "دمشق - المزة", notes: "الاتصال قبل التسليم.", items: [{ id: 611, itemName: "غطاء لوحة إلكترونية", quantity: 1, totalPrice: 22000 }], payments: [] },
    { id: 62, orderNumber: "MP-2026-0062", customer: { fullName: "رامي درويش" }, orderType: "READY_PRODUCT", totalAmount: 36000, currency: "ل.س", status: "IN_PROGRESS", createdAt: "2026-12-02T11:00:00.000Z", deliveryAddress: "حلب - الفرقان", notes: "", items: [{ id: 621, itemName: "مجسم هندسي مصغر", quantity: 2, totalPrice: 36000 }], payments: [{ id: 622, status: "PAID", amount: 36000, currency: "ل.س" }] },
    { id: 63, orderNumber: "MP-2026-0063", customer: { fullName: "ليلى منصور" }, orderType: "CUSTOM", totalAmount: 15500, currency: "ل.س", status: "DELIVERED", createdAt: "2026-11-27T11:00:00.000Z", deliveryAddress: "حمص - الوعر", notes: "", items: [{ id: 631, itemName: "ترس بديل", quantity: 1, totalPrice: 15500 }], payments: [{ id: 632, status: "PAID", amount: 15500, currency: "ل.س" }] },
  ],
};

function collection(name) {
  return copy(records[name]);
}

function record(name, id) {
  const found = records[name].find((item) => String(item.id) === String(id));
  if (!found) throw new Error("العنصر التجريبي غير موجود.");
  return copy(found);
}

function create(name, values) {
  const id = Math.max(0, ...records[name].map((item) => Number(item.id) || 0)) + 1;
  const created = { id, ...values };
  records[name].unshift(created);
  return copy(created);
}

function update(name, id, values) {
  const index = records[name].findIndex((item) => String(item.id) === String(id));
  if (index < 0) throw new Error("العنصر التجريبي غير موجود.");
  records[name][index] = { ...records[name][index], ...values };
  return copy(records[name][index]);
}

function remove(name, id) {
  const index = records[name].findIndex((item) => String(item.id) === String(id));
  if (index < 0) throw new Error("العنصر التجريبي غير موجود.");
  records[name].splice(index, 1);
}

const adminPreviewServices = {
  users: {
    getUsers: async () => collection("users"),
    getUserById: async (id) => record("users", id),
    createUser: async (values) => {
      const safeValues = { ...values };
      delete safeValues.password;
      return create("users", {
        ...safeValues,
        isActive: true,
        createdAt: new Date().toISOString(),
      });
    },
    updateUser: async (id, values) => update("users", id, values),
    updateUserStatus: async (id, isActive) => update("users", id, { isActive }),
  },
  businesses: {
    getBusinesses: async () => collection("businesses"),
    getBusinessById: async (id) => record("businesses", id),
    approveBusiness: async (id) => update("businesses", id, { status: "APPROVED" }),
    rejectBusiness: async (id, reason) => update("businesses", id, { status: "REJECTED", rejectionReason: reason }),
  },
  categories: {
    getCategories: async () => collection("categories"),
    getCategoryById: async (id) => record("categories", id),
    createCategory: async (values) => create("categories", { ...values, createdAt: new Date().toISOString() }),
    updateCategory: async (id, values) => update("categories", id, values),
    deleteCategory: async (id) => remove("categories", id),
  },
  products: {
    getProducts: async () => collection("products"),
    getProductById: async (id) => record("products", id),
    createProduct: async (values) => {
      const category = records.categories.find((item) => Number(item.id) === Number(values.categoryId));
      return create("products", {
        ...values,
        category: category ? { id: category.id, name: category.name } : null,
      });
    },
    updateProduct: async (id, values) => {
      const category = records.categories.find((item) => Number(item.id) === Number(values.categoryId));
      return update("products", id, {
        ...values,
        category: category ? { id: category.id, name: category.name } : null,
      });
    },
    deleteProduct: async (id) => remove("products", id),
  },
  customRequests: {
    getAdminRequests: async () => collection("requests"),
    getRequestById: async (id) => record("requests", id),
    updateRequestStatus: async (id, values) => update("requests", id, values),
  },
  attachments: {
    getRequestAttachmentFile: async (requestId, attachmentId) =>
      new Blob([`ملف تجريبي للطلب ${requestId}، المرفق ${attachmentId}.`], {
        type: "text/plain;charset=utf-8",
      }),
  },
  quotations: {
    getQuotations: async () => collection("quotations"),
    getQuotationById: async (id) => record("quotations", id),
    createQuotation: async (values) => {
      const request = records.requests.find((item) => Number(item.id) === Number(values.requestId));
      if (!request) throw new Error("طلب التصنيع التجريبي غير موجود.");
      const quote = create("quotations", {
        ...values,
        version: 1,
        status: "PENDING",
        request: { id: request.id, title: request.title, customer: copy(request.customer) },
      });
      update("requests", request.id, { status: "QUOTATION_SENT" });
      return quote;
    },
  },
  orders: {
    getOrders: async () => collection("orders"),
    getOrderById: async (id) => record("orders", id),
    updateOrder: async (id, values) => update("orders", id, values),
    deleteOrder: async (id) => remove("orders", id),
  },
};

export default adminPreviewServices;