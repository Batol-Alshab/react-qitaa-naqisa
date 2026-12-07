import { demoCustomerCredentials } from "../utils/demoCustomerAuth";
import { demoWorkshopCredentials } from "../utils/demoWorkshopAuth";

const DEMO_SESSION_KEY = "qitaa-demo-session";

const demoAccounts = {
  customer: {
    credentials: demoCustomerCredentials,
    user: {
      id: "demo-customer",
      fullName: "أحمد الصالح",
      name: "أحمد الصالح",
      email: demoCustomerCredentials.email,
      phone: demoCustomerCredentials.phone,
      role: "CUSTOMER",
      accountType: "customer",
      isDemo: true,
    },
  },
  business: {
    credentials: demoWorkshopCredentials[0],
    user: {
      id: "demo-workshop",
      fullName: "خالد المنصور",
      name: "خالد المنصور",
      email: demoWorkshopCredentials[0].email,
      phone: demoWorkshopCredentials[0].phone,
      role: "BUSINESS_OWNER",
      accountType: "business",
      isDemo: true,
    },
  },
};

export function getDemoAccount(accountType) {
  if (!import.meta.env.DEV) return null;
  return demoAccounts[accountType] ?? null;
}

export function saveDemoSession(user) {
  if (!import.meta.env.DEV) {
    throw new Error("Demo login is only available in development.");
  }
  if (!user?.isDemo || !["CUSTOMER", "BUSINESS_OWNER"].includes(user.role)) {
    throw new TypeError("Invalid demo account.");
  }

  const session = { version: 1, user };
  window.sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
  return session;
}

export function getDemoSession() {
  if (!import.meta.env.DEV || typeof window === "undefined") return null;

  const serializedSession = window.sessionStorage.getItem(DEMO_SESSION_KEY);
  if (!serializedSession) return null;

  try {
    const session = JSON.parse(serializedSession);
    const user = session?.user;
    if (
      session?.version !== 1 ||
      user?.isDemo !== true ||
      !["CUSTOMER", "BUSINESS_OWNER"].includes(user.role) ||
      !user.id
    ) {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    window.sessionStorage.removeItem(DEMO_SESSION_KEY);
    return null;
  }
}

export function clearDemoSession() {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(DEMO_SESSION_KEY);
  }
}
