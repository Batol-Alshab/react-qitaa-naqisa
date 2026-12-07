const ACTIVE_WORKSHOP_KEY = "qitaa-workshop-active-account";
const WORKSHOP_STORAGE_PREFIX = "qitaa-workshop-workspace:";
const DEMO_WORKSHOP_ID = "demo-workshop";

export const workshopWorkspaceChangeEvent = "qitaa-workshop-workspace-change";

function getWorkspaceKey(accountId) {
  return `${WORKSHOP_STORAGE_PREFIX}${encodeURIComponent(accountId.toLowerCase())}`;
}

function createEmptyWorkshopWorkspace(accountId = DEMO_WORKSHOP_ID) {
  const isDemo = accountId === DEMO_WORKSHOP_ID;
  return {
    profile: {
      name: isDemo ? "ورشة الأمل الصناعية" : "",
      contactName: isDemo ? "خالد المنصور" : "",
      email: isDemo ? "" : accountId,
      phone: isDemo ? "+963 900 333 012" : "",
      location: isDemo ? "دمشق" : "",
    },
    workshopCode: isDemo ? "WS-2026-034" : "",
    workshopStats: null,
    passwordHash: "",
    registeredAt: null,
    submittedAt: null,
    approvalStatus: "pending",
    rejectionReasons: [],
    permissions: {
      readyProducts: false,
      bulkOrders: false,
      subscriptions: false,
    },
    orders: [],
    cartItems: [],
    savedQuotes: [],
    monthlySubscription: null,
    subscriptionRequest: null,
    currentOrderDraft: null,
    addresses: [],
    notifications: {
      orderUpdates: true,
      accountUpdates: true,
    },
  };
}

export function getActiveWorkshopId() {
  return window.localStorage.getItem(ACTIVE_WORKSHOP_KEY);
}

export function setActiveWorkshop(accountId) {
  window.localStorage.setItem(ACTIVE_WORKSHOP_KEY, accountId.toLowerCase());
  window.dispatchEvent(new Event(workshopWorkspaceChangeEvent));
}

export function clearActiveWorkshop() {
  window.localStorage.removeItem(ACTIVE_WORKSHOP_KEY);
  window.dispatchEvent(new Event(workshopWorkspaceChangeEvent));
}

export function getWorkshopWorkspace(accountId) {
  const isExplicitAccount = typeof accountId === "string";
  const resolvedAccountId = accountId || getActiveWorkshopId() || DEMO_WORKSHOP_ID;
  const savedWorkspace = window.localStorage.getItem(getWorkspaceKey(resolvedAccountId));
  if (!savedWorkspace) {
    return isExplicitAccount && resolvedAccountId !== DEMO_WORKSHOP_ID
      ? null
      : createEmptyWorkshopWorkspace(resolvedAccountId);
  }
  return {
    ...createEmptyWorkshopWorkspace(resolvedAccountId),
    ...JSON.parse(savedWorkspace),
  };
}

export function findWorkshopWorkspaceByPhone(phone) {
  const normalizedPhone = phone.trim();
  const matches = [];

  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index);
    if (!key || !key.startsWith(WORKSHOP_STORAGE_PREFIX)) continue;

    const accountId = decodeURIComponent(key.slice(WORKSHOP_STORAGE_PREFIX.length));
    const workspace = getWorkshopWorkspace(accountId);
    if (workspace.profile.phone?.trim() === normalizedPhone) {
      matches.push({ accountId, workspace });
    }
  }

  return matches.length === 1 ? matches[0] : null;
}

export function saveWorkshopWorkspace(workspace, accountId = workspace.profile.email || DEMO_WORKSHOP_ID) {
  window.localStorage.setItem(getWorkspaceKey(accountId), JSON.stringify(workspace));
  window.dispatchEvent(new Event(workshopWorkspaceChangeEvent));
}

export function updateWorkshopWorkspace(updates) {
  const workspace = getWorkshopWorkspace();
  saveWorkshopWorkspace({ ...workspace, ...updates });
}

export function getWorkshopCartItems() {
  return getWorkshopWorkspace().cartItems || [];
}

export function addWorkshopCartItem(product) {
  const workspace = getWorkshopWorkspace();
  const cartItems = workspace.cartItems || [];
  const existingItem = cartItems.find((item) => item.code === product.code);
  const nextItem = existingItem
    ? { ...existingItem, quantity: existingItem.quantity + 1 }
    : { ...product, price: Number(product.price), quantity: 1 };
  saveWorkshopWorkspace({
    ...workspace,
    cartItems: existingItem
      ? cartItems.map((item) => item.code === product.code ? nextItem : item)
      : [...cartItems, nextItem],
  });
  return nextItem;
}

export function updateWorkshopCartItem(code, quantity) {
  const workspace = getWorkshopWorkspace();
  const cartItems = quantity > 0
    ? (workspace.cartItems || []).map((item) => item.code === code ? { ...item, quantity } : item)
    : (workspace.cartItems || []).filter((item) => item.code !== code);
  saveWorkshopWorkspace({ ...workspace, cartItems });
}

export function clearWorkshopCart() {
  const workspace = getWorkshopWorkspace();
  saveWorkshopWorkspace({ ...workspace, cartItems: [] });
}

export function addWorkshopOrder(order) {
  const workspace = getWorkshopWorkspace();
  const nextOrder = {
    ...order,
    id: order.id || `WRK-${Date.now().toString().slice(-6)}`,
    createdAt: order.createdAt || new Date().toISOString(),
  };
  saveWorkshopWorkspace({
    ...workspace,
    orders: [nextOrder, ...workspace.orders],
  });
  return nextOrder;
}

export function addWorkshopQuote(quote) {
  const workspace = getWorkshopWorkspace();
  const nextQuote = {
    ...quote,
    id: quote.id || `Q-${Date.now().toString().slice(-6)}`,
    createdAt: quote.createdAt || new Date().toISOString(),
  };
  saveWorkshopWorkspace({
    ...workspace,
    savedQuotes: [nextQuote, ...workspace.savedQuotes],
  });
  return nextQuote;
}

export function saveWorkshopOrderDraft(draft, saveAsQuote = false) {
  const workspace = getWorkshopWorkspace();
  const quoteId = saveAsQuote ? draft.quoteId || `Q-${Date.now().toString().slice(-6)}` : draft.quoteId;
  const nextDraft = {
    ...draft,
    id: draft.id || `DRAFT-${Date.now().toString().slice(-6)}`,
    quoteId: saveAsQuote ? quoteId : draft.quoteId,
    updatedAt: new Date().toISOString(),
  };
  let savedQuotes = workspace.savedQuotes;

  if (saveAsQuote) {
    const title = draft.items.map((item) => item.title.trim()).filter(Boolean).join("، ");
    savedQuotes = [
      {
        id: quoteId,
        title: title || "طلب متعدد القطع",
        status: "مسودة محفوظة",
        amount: "بانتظار عرض السعر",
        createdAt: new Date().toISOString(),
      },
      ...savedQuotes.filter((quote) => quote.id !== quoteId),
    ];
  }

  saveWorkshopWorkspace({
    ...workspace,
    currentOrderDraft: nextDraft,
    savedQuotes,
  });
  return nextDraft;
}

export function submitWorkshopOrderDraft(draft) {
  const workspace = getWorkshopWorkspace();
  const items = draft.items.filter((item) => item.title.trim());
  const order = {
    id: `WRK-${Date.now().toString().slice(-6)}`,
    title: items.map((item) => item.title.trim()).join("، "),
    kind: "متعدد القطع",
    parts: items.reduce((total, item) => total + Number(item.quantity || 0), 0),
    items,
    status: "بانتظار المراجعة الفنية والتسعير",
    submittedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };
  saveWorkshopWorkspace({
    ...workspace,
    orders: [order, ...workspace.orders],
    currentOrderDraft: null,
    savedQuotes: workspace.savedQuotes.filter((quote) => quote.id !== draft.quoteId),
  });
  return order;
}

export function requestWorkshopSubscription(plan) {
  const workspace = getWorkshopWorkspace();
  const subscriptionRequest = {
    ...plan,
    status: "pending",
    requestedAt: new Date().toISOString(),
  };
  saveWorkshopWorkspace({ ...workspace, subscriptionRequest });
  return subscriptionRequest;
}

export function cancelWorkshopSubscriptionRequest() {
  const workspace = getWorkshopWorkspace();
  saveWorkshopWorkspace({ ...workspace, subscriptionRequest: null });
}

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(value) {
  return Uint8Array.from(value.match(/.{2}/g) ?? [], (byte) => Number.parseInt(byte, 16));
}

async function deriveWorkshopPasswordHash(password, salt) {
  if (!window.crypto?.subtle) {
    throw new Error("تسجيل الورشة يحتاج متصفحاً يدعم التشفير الآمن.");
  }
  const key = await window.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const hash = await window.crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt,
    iterations: 120000,
    hash: "SHA-256",
  }, key, 256);
  return bytesToHex(new Uint8Array(hash));
}

export async function createWorkshopPasswordRecord(password) {
  if (!window.crypto?.getRandomValues) {
    throw new Error("تسجيل الورشة يحتاج متصفحاً يدعم التشفير الآمن.");
  }
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  return {
    passwordSalt: bytesToHex(salt),
    passwordHash: await deriveWorkshopPasswordHash(password, salt),
  };
}

export async function verifyWorkshopPassword(password, record) {
  if (!record?.passwordSalt || !record?.passwordHash) return false;
  const salt = hexToBytes(record.passwordSalt);
  const hash = await deriveWorkshopPasswordHash(password, salt);
  return hash === record.passwordHash;
}
