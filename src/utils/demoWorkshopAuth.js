export const demoWorkshopCredentials = [
  {
    email: "workshop.demo@example.com",
    phone: "+963900000001",
    password: "WorkshopDemo2026!",
    approvalStatus: "approved",
  },
  {
    email: "workshop.pending@example.com",
    phone: "+963900000002",
    password: "WorkshopPending2026!",
    approvalStatus: "pending",
  },
];

export const demoWorkshopOrder = {
  id: "REQ-2041",
  title: "مجموعة تروس ومشابك خط التغليف",
  kind: "متعدد القطع",
  parts: 20,
  items: [
  {
    id: "PART-01",
    title: "ترس نقل حركة محوري",
    process: "تصميم + طباعة 3D",
    material: "PA12",
    dimensions: "64 × 64 × 22",
    quantity: 4,
  },
  {
    id: "PART-02",
    title: "مشبك تثبيت محوري",
    process: "طباعة ثلاثية الأبعاد",
    material: "ABS",
    dimensions: "48 × 32 × 18",
    quantity: 10,
  },
  {
    id: "PART-03",
    title: "مصفاة غطاء محرك",
    process: "قص + تصنيع",
    material: "PETG",
    dimensions: "85 × 40 × 14",
    quantity: 6,
  },
  ],
  status: "قيد المراجعة الفنية والتسعير",
  paymentStatus: "بانتظار التسعير",
  amount: "يحدد بعد المراجعة",
  createdAt: "2026-12-02T09:30:00.000Z",
  timeline: [
    { title: "استلام الطلب", status: "completed", date: "02 ديسمبر 2026" },
    { title: "المراجعة الفنية", status: "completed", date: "02 ديسمبر 2026" },
    { title: "التسعير وموافقة الورشة", status: "current", date: "بانتظار التسعير" },
    { title: "بدء التصنيع", status: "upcoming", date: "بعد الموافقة" },
    { title: "التجهيز للتوصيل", status: "upcoming", date: "لاحقاً" },
  ],
};

export const demoWorkshopOrders = [
  demoWorkshopOrder,
  {
    id: "REQ-2039",
    title: "حامل حساس حرارة للخط الصناعي",
    kind: "قطعة واحدة",
    parts: 1,
    items: [{ id: "PART-01", title: "حامل حساس حرارة", process: "طباعة ثلاثية الأبعاد", material: "ABS", dimensions: "52 × 40 × 18", quantity: 2 }],
    status: "قيد التصنيع",
    paymentStatus: "تم تأكيد السعر",
    amount: "1,250 ر.س",
    createdAt: "2026-11-29T10:15:00.000Z",
    timeline: [
      { title: "استلام الطلب", status: "completed", date: "29 نوفمبر 2026" },
      { title: "المراجعة الفنية", status: "completed", date: "29 نوفمبر 2026" },
      { title: "التسعير وموافقة الورشة", status: "completed", date: "30 نوفمبر 2026" },
      { title: "بدء التصنيع", status: "current", date: "قيد التصنيع" },
      { title: "التجهيز للتوصيل", status: "upcoming", date: "لاحقاً" },
    ],
  },
  {
    id: "REQ-2038",
    title: "مفتاح تحكم حراري",
    kind: "قطعة واحدة",
    parts: 1,
    items: [{ id: "PART-01", title: "مفتاح تحكم حراري", process: "تصنيع حسب الطلب", material: "PETG", dimensions: "38 × 24 × 12", quantity: 1 }],
    status: "بانتظار موافقة الورشة",
    paymentStatus: "بانتظار تأكيد السعر",
    amount: "يحدد بعد المراجعة",
    createdAt: "2026-11-27T09:00:00.000Z",
  },
  {
    id: "REQ-2031",
    title: "غطاء مضخة وحدة التبريد",
    kind: "قطعة واحدة",
    parts: 1,
    items: [{ id: "PART-01", title: "غطاء مضخة وحدة التبريد", process: "قص + تصنيع", material: "PA12", dimensions: "110 × 80 × 35", quantity: 1 }],
    status: "قيد المراجعة الفنية والتسعير",
    paymentStatus: "بانتظار التسعير",
    amount: "يحدد بعد المراجعة",
    createdAt: "2026-11-22T11:30:00.000Z",
  },
  {
    id: "REQ-2025",
    title: "ذراع تثبيت ميكانيكي",
    kind: "متعدد القطع",
    parts: 3,
    items: [{ id: "PART-01", title: "ذراع تثبيت ميكانيكي", process: "تصميم + طباعة 3D", material: "ABS", dimensions: "90 × 40 × 24", quantity: 3 }],
    status: "مكتمل",
    paymentStatus: "تم التسليم",
    amount: "2,400 ر.س",
    createdAt: "2026-11-18T08:45:00.000Z",
    timeline: [
      { title: "استلام الطلب", status: "completed", date: "18 نوفمبر 2026" },
      { title: "المراجعة الفنية", status: "completed", date: "18 نوفمبر 2026" },
      { title: "التسعير وموافقة الورشة", status: "completed", date: "19 نوفمبر 2026" },
      { title: "بدء التصنيع", status: "completed", date: "20 نوفمبر 2026" },
      { title: "التجهيز للتوصيل", status: "completed", date: "21 نوفمبر 2026" },
    ],
  },
];

export function createDemoWorkshopWorkspace(email, passwordRecord, approvalStatus) {
  const isApproved = approvalStatus === "approved";
  const now = new Date().toISOString();
  return {
    profile: {
      name: "ورشة الأمل الصناعية",
      contactName: "خالد المنصور",
      email,
      phone: "+963 900 000 000",
      location: "دمشق، المنطقة الصناعية",
    },
    ...passwordRecord,
    registeredAt: now,
    submittedAt: now,
    approvalStatus,
    rejectionReasons: [],
    workshopCode: "WS-2026-034",
    permissions: {
      readyProducts: isApproved,
      bulkOrders: isApproved,
      subscriptions: isApproved,
    },
    orders: isApproved ? demoWorkshopOrders : [],
    cartItems: [],
    savedQuotes: [],
    monthlySubscription: isApproved
      ? { name: "خطة الإنتاج الصناعي", code: "PLAN-PRO-M", status: "active", planId: "industrial" }
      : null,
    subscriptionRequest: null,
    currentOrderDraft: null,
    workshopStats: isApproved ? { orders: 24, units: 1240 } : { orders: 0, units: 0 },
    addresses: isApproved
      ? [
          { id: "ADDR-01", label: "الموقع الرئيسي", address: "دمشق، المنطقة الصناعية، شارع 18", isDefault: true },
          { id: "ADDR-02", label: "مستودع القطع", address: "ريف دمشق، عدرا الصناعية", isDefault: false },
        ]
      : [],
    notifications: {
      orderUpdates: true,
      accountUpdates: true,
    },
  };
}
