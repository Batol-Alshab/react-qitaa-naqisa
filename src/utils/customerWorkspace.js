import { demoCustomerCredentials } from "./demoCustomerAuth";

const ACTIVE_CUSTOMER_KEY = "qitaa-customer-active-account";
export const customerWorkspaceChangeEvent = "qitaa-customer-workspace-change";

const DEMO_CUSTOMER_ORDERS = [
  {
    number: "REQ-1048",
    type: "custom",
    kind: "طلب تصنيع مخصص",
    title: "ترس نقل حركة غسالة",
    status: "عرض السعر مرسل",
    statusType: "attention",
    summary: "بانتظار موافقتك",
    progress: 37.5,
    submitted: "منذ ساعتين",
    material: "PA12",
    quantity: "قطعتان",
    dimensions: "±0.1 مم",
    price: "1,850",
    delivery: "3 أيام عمل",
    description: "تم تجهيز عرض السعر، يرجى تأكيد العرض.",
    step: 3,
    stage: "إرسال عرض السعر",
    stages: "3 من 8 مراحل",
    eta: "صالح لمدة 48 ساعة من تاريخ الإرسال",
    isQuote: true,
  },
  {
    number: "REQ-1052",
    type: "custom",
    kind: "طلب تصنيع مخصص",
    title: "قاعدة تثبيت حساس حرارة",
    status: "قيد المراجعة",
    statusType: "progress",
    summary: "طلب مخصص",
    progress: 12.5,
    submitted: "منذ 30 دقيقة",
    material: "PA12",
    quantity: "قطعة واحدة",
    dimensions: "32 × 18 × 8 مم",
    price: "—",
    delivery: "بعد مراجعة التصميم",
    description: "وصل طلبك، ويجري التحقق من الملف والأبعاد.",
    step: 1,
    stage: "استلام الطلب",
    stages: "1 من 8 مراحل",
  },
  {
    number: "REQ-1045",
    type: "custom",
    kind: "طلب تصنيع مخصص",
    title: "غطاء محرك كهربائي",
    status: "الدفع قيد التحقق",
    statusType: "payment",
    summary: "تم تثبيت العرض",
    progress: 50,
    submitted: "أمس",
    material: "ABS",
    quantity: "قطعة واحدة",
    dimensions: "84 × 56 × 18 مم",
    price: "2,400",
    delivery: "4 أيام عمل",
    description: "تم اعتماد عرض السعر، ويجري التحقق من الدفع.",
    step: 4,
    stage: "تأكيد الدفع",
    stages: "4 من 8 مراحل",
  },
  {
    number: "REQ-1041",
    type: "custom",
    kind: "طلب تصنيع مخصص",
    title: "مشبك أنابيب صناعي",
    status: "قيد التصنيع",
    statusType: "progress",
    summary: "طباعة SLA",
    progress: 62.5,
    submitted: "منذ 3 أيام",
    material: "Resin",
    quantity: "4 قطع",
    dimensions: "مقاسات متعددة",
    price: "3,200",
    delivery: "غداً",
    description: "بدأ تصنيع المشابك وفق المقاسات المعتمدة.",
    step: 5,
    stage: "التصنيع",
    stages: "5 من 8 مراحل",
  },
  {
    number: "REQ-1029",
    type: "custom",
    kind: "طلب تصنيع مخصص",
    title: "حامل كابلات مزدوج",
    status: "مرفوض",
    statusType: "late",
    summary: "ملغي",
    progress: 0,
    submitted: "منذ أسبوع",
    material: "—",
    quantity: "—",
    dimensions: "غير مكتملة",
    price: "—",
    delivery: "—",
    description: "يتطلب تعديل الملف وإعادة رفع الأبعاد.",
    step: 0,
    stage: "يتطلب تعديل",
    stages: "لم يبدأ التصنيع",
  },
  {
    number: "REQ-1037",
    type: "ready",
    kind: "طلب منتج جاهز",
    title: "قاعدة تثبيت حساس حرارة",
    status: "جاهز للتوصيل",
    statusType: "progress",
    summary: "اجتاز فحص الجودة",
    progress: 87.5,
    submitted: "أمس",
    material: "PETG",
    quantity: "قطعتان",
    dimensions: "جاهز",
    price: "950",
    delivery: "جاهز للتسليم",
    description: "تم تغليف المنتج وفحص الجودة النهائي.",
    step: 7,
    stage: "التجهيز للتوصيل",
    stages: "7 من 8 مراحل",
  },
  {
    number: "REQ-1032",
    type: "ready",
    kind: "طلب منتج جاهز",
    title: "مشبك تثبيت كابلات",
    status: "تم التسليم",
    statusType: "progress",
    summary: "طلب من الكتالوج",
    progress: 100,
    submitted: "منذ أسبوع",
    material: "PETG",
    quantity: "5 قطع",
    dimensions: "جاهز",
    price: "600",
    delivery: "تم التسليم",
    description: "تم تسليم الطلب بنجاح.",
    step: 8,
    stage: "تم التسليم",
    stages: "8 من 8 مراحل",
  },
];

const DEMO_CUSTOMER_NOTIFICATIONS = [
  {
    id: "demo-quote-req-1048",
    category: "waiting",
    status: "عرض سعر",
    title: "عرض سعر جديد جاهز للموافقة",
    body: "الطلب REQ-1048 • التكلفة التقديرية",
    emphasis: "1,850 ل.س",
    suffix: "• بانتظار موافقتك",
    time: "منذ 15 دقيقة",
    action: "مراجعة العرض",
    href: "/customer/orders?order=REQ-1048#order-details",
    icon: "tag",
    unread: true,
  },
  {
    id: "demo-delivery-req-1037",
    category: "execution",
    status: "جاهز للتوصيل",
    title: "طلبك جاهز للتوصيل الآن",
    body: "الطلب REQ-1037 • تم تغليف القطعة وفحص الجودة النهائي",
    time: "منذ ساعتين",
    action: "تتبع الطلب",
    href: "/customer/orders?order=REQ-1037#order-details",
    icon: "box",
    unread: true,
  },
  {
    id: "demo-approved-req-1041",
    category: "execution",
    status: "تأكيد طلب",
    title: "تم اعتماد طلب التصنيع المخصص",
    body: "الطلب REQ-1041 • انتقل الطلب إلى مرحلة الطباعة ثلاثية الأبعاد",
    time: "أمس • 14:30",
    action: "عرض",
    href: "/customer/orders?order=REQ-1041#order-details",
    icon: "check",
    unread: false,
  },
  {
    id: "demo-loyalty-req-1032",
    category: "execution",
    status: "نقاط ولاء",
    title: "تم تسليم الطلب وإضافة نقاط الولاء",
    body: "الطلب REQ-1032 • تمت إضافة 30 نقطة إلى رصيدك بعد التسليم",
    time: "28-11-2026",
    action: "التفاصيل",
    href: "/customer/orders?order=REQ-1032#order-details",
    icon: "star",
    unread: false,
  },
];

const LEGACY_DEMO_ORDER_SIGNATURE = [
  ["ORD-2041", "ترس نقل حركة غسالة", "عرض السعر جاهز", "attention", "185,000", 72, 3],
  ["ORD-2039", "غطاء علبة فيوزات سيارة", "قيد التصنيع", "progress", "125,000", 58, 5],
  ["ORD-2035", "حامل مجرى خطوط NEMA 17", "قيد التصنيع", "progress", "98,000", 42, 4],
  ["ORD-2028", "مجموعة مشابك كابلات (10 قطع)", "مراجعة الجودة", "progress", "75,000", 88, 7],
];

function isLegacyDemoWorkspace(orders) {
  if (orders.length !== LEGACY_DEMO_ORDER_SIGNATURE.length) return false;
  return orders.every((order, index) => {
    const signature = LEGACY_DEMO_ORDER_SIGNATURE[index];
    return [
      order.number,
      order.title,
      order.status,
      order.statusType,
      order.price,
      order.progress,
      order.step,
    ].every((value, valueIndex) => value === signature[valueIndex]);
  });
}

function getCustomerId() {
  return window.localStorage.getItem(ACTIVE_CUSTOMER_KEY) || demoCustomerCredentials.email;
}

function getWorkspaceKey(customerId = getCustomerId()) {
  return `qitaa-customer-workspace:${encodeURIComponent(customerId.toLowerCase())}`;
}

function createEmptyWorkspace(customerId = getCustomerId()) {
  return {
    profile: {
      name: "أحمد الصالح",
      email: customerId,
      phone: "+963 944 000 128",
    },
    orders: [],
    payments: [],
    points: 0,
    pointHistory: [],
    addresses: [],
    notifications: [],
    cart: [],
    checkoutDraft: null,
    settings: {
      orderUpdates: true,
      productUpdates: true,
    },
  };
}

export function setActiveCustomer(customerId) {
  window.localStorage.setItem(ACTIVE_CUSTOMER_KEY, customerId.toLowerCase());
  window.dispatchEvent(new Event(customerWorkspaceChangeEvent));
}

export function clearActiveCustomer() {
  window.localStorage.removeItem(ACTIVE_CUSTOMER_KEY);
  window.dispatchEvent(new Event(customerWorkspaceChangeEvent));
}

export function getCustomerWorkspace() {
  const customerId = getCustomerId();
  const savedWorkspace = window.localStorage.getItem(getWorkspaceKey(customerId));
  return savedWorkspace
    ? { ...createEmptyWorkspace(customerId), ...JSON.parse(savedWorkspace) }
    : createEmptyWorkspace(customerId);
}

export function saveCustomerWorkspace(workspace) {
  window.localStorage.setItem(getWorkspaceKey(), JSON.stringify(workspace));
  window.dispatchEvent(new Event(customerWorkspaceChangeEvent));
}

export function seedDemoCustomerWorkspace() {
  if (getCustomerId().toLowerCase() !== demoCustomerCredentials.email) return;

  const workspace = getCustomerWorkspace();
  const shouldSeedOrders = workspace.orders.length === 0 || isLegacyDemoWorkspace(workspace.orders);
  const shouldSeedNotifications = workspace.notifications.length === 0;
  if (!shouldSeedOrders && !shouldSeedNotifications) return;
  const readyDemoOrder = DEMO_CUSTOMER_ORDERS.find((order) => order.number === "REQ-1037");
  const orders = shouldSeedOrders
    ? DEMO_CUSTOMER_ORDERS.map((order) => ({ ...order }))
    : shouldSeedNotifications
      ? workspace.orders.map((order) =>
        order.number === "REQ-1037" && order.type === "ready" && order.status === "قيد التجهيز"
          ? { ...order, ...readyDemoOrder }
          : order,
      )
      : workspace.orders;

  saveCustomerWorkspace({
    ...workspace,
    points: workspace.points || 240,
    orders,
    notifications: shouldSeedNotifications
      ? DEMO_CUSTOMER_NOTIFICATIONS.map((notification) => ({ ...notification }))
      : workspace.notifications,
  });
}

export function updateCustomerWorkspace(updates) {
  saveCustomerWorkspace({ ...getCustomerWorkspace(), ...updates });
}

export function getCustomerOrders() {
  return getCustomerWorkspace().orders;
}

export function getCustomerPayments() {
  return getCustomerWorkspace().payments;
}

export function addCustomerPayment(payment) {
  const workspace = getCustomerWorkspace();
  const nextPayment = {
    ...payment,
    id: payment.id || `PAY-${Date.now().toString().slice(-8)}`,
    createdAt: payment.createdAt || new Date().toISOString(),
  };
  saveCustomerWorkspace({
    ...workspace,
    payments: [nextPayment, ...workspace.payments],
  });
  return nextPayment;
}

export function addCustomerOrder(order) {
  const workspace = getCustomerWorkspace();
  const nextOrder = {
    ...order,
    number: order.number || `REQ-${Date.now().toString().slice(-6)}`,
    createdAt: order.createdAt || new Date().toISOString(),
  };
  const notification = {
    id: `${nextOrder.number}-received`,
    category: "execution",
    status: "تم استلام الطلب",
    title: `تم استلام طلبك — ${nextOrder.title}`,
    body: `تم تسجيل الطلب #${nextOrder.number} بنجاح، وسنرسل لك التحديثات عند مراجعة التفاصيل.`,
    time: "الآن",
    action: "عرض التفاصيل",
    href: "/customer/orders",
    icon: "check",
    unread: true,
  };
  saveCustomerWorkspace({
    ...workspace,
    orders: [nextOrder, ...workspace.orders],
    notifications: [notification, ...workspace.notifications],
  });
  return nextOrder;
}
