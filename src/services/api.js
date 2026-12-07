import axios from "axios";
import { clearAccessToken, getAccessToken } from "./authToken";
import { getDemoSession } from "./demoAuth.service";

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const defaultDevelopmentApiUrl = import.meta.env.DEV
  ? "http://localhost:3000"
  : "";

let redirectingToLogin = false;

function isLoginRequest(config) {
  const requestUrl = config?.url?.split("?")[0] ?? "";
  return requestUrl.replace(/\/+$/, "").endsWith("/auth/login");
}

function isAuthRequest(config) {
  const requestUrl = config?.url?.split("?")[0]?.replace(/\/+$/, "") ?? "";
  return [
    "/auth/login",
    "/auth/register",
    "/auth/register-business-owner",
  ].some((path) => requestUrl.endsWith(path));
}

function redirectToLogin() {
  if (
    typeof window === "undefined" ||
    window.location.pathname === "/account-type" ||
    redirectingToLogin
  ) {
    return;
  }

  redirectingToLogin = true;
  window.location.replace("/account-type");
}

export class ApiError extends Error {
  constructor(message, { status = null, code = null, details = null, kind = "http" } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.kind = kind;
  }
}

const api = axios.create({
  baseURL: configuredApiUrl || defaultDevelopmentApiUrl,
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  if (!api.defaults.baseURL) {
    return Promise.reject(
      new ApiError("عنوان API غير مضبوط. أضف قيمة VITE_API_URL قبل إرسال الطلب.", {
        code: "API_URL_NOT_CONFIGURED",
        kind: "configuration",
      }),
    );
  }

  if (getDemoSession() && !isAuthRequest(config)) {
    return Promise.reject(
      new ApiError(
        "وضع العرض التجريبي لا يتصل بالخادم؛ سجّل الخروج لاستخدام بيانات Backend الحقيقية.",
        {
          code: "DEMO_SESSION_API_BLOCKED",
          kind: "demo",
        },
      ),
    );
  }

  const token = getAccessToken();
  if (token && !isLoginRequest(config)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error);
    }

    const responseData = error.response?.data ?? null;
    const serverMessage = responseData?.message;
    const status = error.response?.status ?? null;
    const loginRequest = isLoginRequest(error.config);
    const isTimeout =
      error.code === "ECONNABORTED" || error.code === "ETIMEDOUT";

    let message;
    let kind;
    let code = responseData?.error ?? error.code ?? null;

    if (status === 401) {
      message = loginRequest
        ? "رقم الهاتف أو كلمة المرور غير صحيحة."
        : "انتهت الجلسة أو بيانات المصادقة غير صالحة. سجّل الدخول مجدداً.";
      kind = "http";
      code = code ?? "UNAUTHORIZED";

      clearAccessToken();
      if (!loginRequest) {
        redirectToLogin();
      }
    } else if (status === 403) {
      message = "ليس لديك صلاحية لتنفيذ هذا الإجراء.";
      kind = "http";
    } else if (status === 404) {
      message = "المسار أو المورد المطلوب غير موجود.";
      kind = "http";
    } else if (status === 500) {
      message = "حدث خطأ داخلي في الخادم. حاول مرة أخرى لاحقاً.";
      kind = "http";
    } else if (status !== null && status >= 500) {
      message = "حدث خطأ في الخادم. حاول مرة أخرى لاحقاً.";
      kind = "http";
    } else if (isTimeout) {
      message = "انتهت مهلة الاتصال بالخادم. حاول مرة أخرى.";
      kind = "timeout";
    } else if (!error.response) {
      message =
        "تعذر الاتصال بالخادم. تحقق من تشغيل Backend ورابط API وإعداد CORS.";
      kind = "network";
      code = code ?? "NETWORK_ERROR";
    } else {
      message = Array.isArray(serverMessage)
        ? serverMessage.filter(Boolean).join("; ")
        : typeof serverMessage === "string"
          ? serverMessage
          : "تعذر تنفيذ طلب API.";
      kind = "http";
    }

    return Promise.reject(
      new ApiError(message, {
        status,
        code,
        details: responseData,
        kind,
      }),
    );
  },
);

export function responseData(request) {
  return request.then((response) => response.data);
}

export function pathId(id, label = "id") {
  if (id === null || id === undefined || String(id).trim() === "") {
    throw new TypeError(`${label} is required.`);
  }
  return encodeURIComponent(String(id));
}

export function assertAllowedPayloadKeys(payload, allowedKeys, label) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new TypeError(`${label} must be an object.`);
  }

  const unsupportedKeys = Object.keys(payload).filter(
    (key) => !allowedKeys.includes(key),
  );
  if (unsupportedKeys.length > 0) {
    throw new TypeError(
      `${label} contains unsupported field(s): ${unsupportedKeys.join(", ")}.`,
    );
  }
  return payload;
}

const imageMimeTypes = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export function createImageFilesFormData(files) {
  if (!files || typeof files[Symbol.iterator] !== "function") {
    throw new TypeError("Files must be an iterable collection.");
  }

  const selectedFiles = Array.from(files);
  if (selectedFiles.length === 0) {
    throw new TypeError("Select at least one image.");
  }
  if (selectedFiles.length > 5) {
    throw new RangeError("The backend accepts no more than 5 images per upload.");
  }

  const formData = new FormData();
  for (const file of selectedFiles) {
    if (!file || typeof file.name !== "string" || typeof file.size !== "number") {
      throw new TypeError("Each upload must be a browser File.");
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new RangeError("Each image must be no larger than 5 MiB.");
    }

    const extension = file.name.match(/\.[^.]+$/)?.[0].toLowerCase();
    if (!extension || imageMimeTypes[extension] !== file.type) {
      throw new TypeError("Only matching JPG, JPEG, PNG, and WEBP images are accepted.");
    }
    formData.append("files", file, file.name);
  }
  return formData;
}

export default api;