import { createElement, useState } from "react";
import {
  AlertTriangle,
  Building2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  FileText,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  UserRound,
  Wifi,
  Wrench,
  X,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import authService from "../services/auth.service";
import { getDemoAccount } from "../services/demoAuth.service";
import { setActiveCustomer } from "../utils/customerWorkspace";
import "./AccountTypeSelectionPage.css";
import { setActiveWorkshop } from "../utils/workshopWorkspace";
import logo from "../assets/images/Group (1).svg";
import precisionOverlay from "../assets/images/Overlay+Border.svg";
import precisionRegisterOverlay from "../assets/images/Overlay+Border (1).svg";
import customerMobileArtwork from "../assets/images/Overlay+Border افراد.svg";
import workshopMobileArtwork from "../assets/images/Overlay+Border ورشة.svg";
import precisionAsideBlueprint from "../assets/images/خلفية جانبية.svg";

const accountTypes = [
  {
    type: "customer",
    title: "حساب أفراد",
    description: "طلب واحد لصناعة قطعة مفقودة أو تالفة",
    mobileDescription: "طلب واحد = قطعة واحدة",
    Icon: UserRound,
    iconClass: "text-[#5BB4BD]",
  },
  {
    type: "business",
    title: "حساب ورشة",
    description: "إدارة وتجميع عدة قطع ضمن طلب تصنيع موحد",
    mobileDescription: "طلب واحد = عدة قطع",
    Icon: Wrench,
    iconClass: "text-[#F2B632]",
  },
];

function Brand() {
  return (
    <Link
      to="/"
      dir="rtl"
      className="auth-brand inline-flex items-center gap-3 text-[20px] font-bold text-[#F2F5F6]"
    >
      <img
        src={logo}
        alt=""
        className="h-[42px] w-[42px] object-contain"
      />
      <span className="grid leading-tight">
        <strong>قطعة ناقصة</strong>
        <small className="mt-0.5 text-[15px] font-medium text-[#5BB4BD]">
          للطباعة ثلاثية الأبعاد
        </small>
      </span>
    </Link>
  );
}

function HomeLink({ showChevron = true }) {
  return (
    <Link
      to="/"
      dir="rtl"
      className={`auth-home-link inline-flex h-[44px] items-center gap-2 border border-[#2E3439] text-[16px] text-[#A5A8AA] transition-colors hover:border-[#5BB4BD] hover:text-[#F2F5F6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F2B632] ${
        showChevron ? "px-2.5" : "px-4"
      } md:h-[44px] md:px-3`}
    >
      <span>الرئيسية</span>
      {showChevron && <ChevronRight aria-hidden="true" size={15} />}
    </Link>
  );
}

function AccountTypeCard({
  type,
  title,
  description,
  mobileDescription,
  Icon,
  iconClass,
  selected,
  onSelect,
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(type)}
      className={`account-type-card group flex h-[76px] w-full items-center gap-3 border px-4 text-right transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2B632] md:h-[82px] md:px-4 ${
        type === "customer" ? "is-customer" : "is-business"
      } ${
        selected
          ? "is-selected"
          : "hover:border-[#5BB4BD]"
      }`}
    >
      <span className="account-type-icon grid h-[42px] w-[42px] shrink-0 place-items-center border border-[#2E3439] bg-[#0E1113] md:h-[44px] md:w-[44px]">
        {createElement(Icon, {
          "aria-hidden": true,
          className: `h-6 w-6 ${iconClass}`,
          strokeWidth: 1.7,
        })}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-semibold leading-6 text-[#F2F5F6] md:text-[18px]">
          {title}
        </span>
        <span className="mt-0.5 block truncate text-[13px] leading-4 text-[#A5A8AA] md:hidden">
          {mobileDescription}
        </span>
        <span className="mt-1 hidden truncate text-[13px] leading-4 text-[#A5A8AA] md:block">
          {description}
        </span>
      </span>
      <span className="account-type-arrow grid h-[30px] w-[30px] shrink-0 place-items-center border border-[#2E3439] bg-[#0E1113] text-[#A5A8AA] transition-colors group-hover:text-[#5BB4BD]">
        <ChevronLeft aria-hidden="true" size={18} />
      </span>
    </button>
  );
}

function ServiceStats({ className = "", showMarkers = true }) {
  return (
    <div
      dir="ltr"
      className={`flex items-center justify-between gap-3 text-[12px] text-[#A5A8AA] md:text-[13px] ${className}`}
    >
      <p dir="rtl" className="inline-flex items-center gap-1.5">
        {showMarkers &&         <span className="h-1.5 w-1.5 bg-[#5BB4BD]" />}
        دقة تصنيع <span dir="ltr">±0.1 mm</span>
      </p>
      <p dir="rtl" className="inline-flex items-center gap-1.5">
        {showMarkers && <span className="h-1.5 w-1.5 bg-[#F2B632]" />}
        تسعير خلال 24 ساعة
      </p>
    </div>
  );
}

function MobileIllustration() {
  return (
    <section className="mobile-auth-illustration relative mx-[14px] mb-4 aspect-[40/43] overflow-hidden border border-[#2E3439] bg-[#0E1113] md:hidden">
      <img
        src={precisionOverlay}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-contain"
      />
      <div className="absolute inset-x-0 bottom-[11%] text-center">
        <p className="text-[16px] font-semibold text-[#F2F5F6]">ما تخلي قطعة توقف الشغل</p>
        <p className="mt-1 text-[13px] text-[#A5A8AA]">اختر مسارك للمتابعة</p>
      </div>
    </section>
  );
}

function LoginAccountTypeSwitch({ accountType, onChange, onBack }) {
  return (
    <div dir="rtl" className="auth-switch-panel flex h-[44px] w-full items-center gap-2">
      <button
        type="button"
        aria-label="العودة لاختيار نوع الحساب"
        onClick={onBack}
        className="grid h-[44px] w-[44px] shrink-0 place-items-center border border-[#2E3439] bg-[#1D2124] text-[#7F8285] transition-colors hover:border-[#5BB4BD] hover:text-[#F2F5F6]"
      >
        <RotateCcw aria-hidden="true" size={14} />
      </button>
      <div dir="ltr" className="flex h-[44px] min-w-0 flex-1 border border-[#2E3439] bg-[#0E1113] p-[3px]">
        <button
          type="button"
          aria-pressed={accountType === "business"}
          onClick={() => onChange("business")}
          className={`min-w-0 flex-1 px-1 text-[15px] transition-colors ${
            accountType === "business"
              ? "bg-[#028B99] text-[#0E1113]"
              : "text-[#A5A8AA] hover:text-[#F2F5F6]"
          }`}
        >
          حساب ورشة
        </button>
        <button
          type="button"
          aria-pressed={accountType === "customer"}
          onClick={() => onChange("customer")}
          className={`min-w-0 flex-1 px-1 text-[15px] transition-colors ${
            accountType === "customer"
              ? "bg-[#028B99] text-[#0E1113]"
              : "text-[#A5A8AA] hover:text-[#F2F5F6]"
          }`}
        >
          حساب أفراد
        </button>
      </div>
    </div>
  );
}

function getLoginArtwork(isBusiness) {
  return isBusiness ? workshopMobileArtwork : customerMobileArtwork;
}

function MobileLoginIllustration({ isBusiness }) {
  const artwork = getLoginArtwork(isBusiness);

  return (
    <section
      className={`mobile-auth-illustration relative overflow-hidden border border-[#2E3439] bg-[#0E1113] md:hidden ${
        isBusiness
          ? "mx-4 mb-5 h-[285px]"
          : "mx-[14px] mb-4 aspect-[40/43]"
      }`}
    >
      <img
        src={artwork}
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full object-contain ${
          isBusiness ? "p-3" : ""
        }`}
      />
      <div
        className={`absolute inset-x-0 text-center ${
          isBusiness ? "bottom-4" : "bottom-[11%]"
        }`}
      >
        <p className="text-[16px] font-semibold text-[#F2F5F6]">
          {isBusiness ? "تجميع عدة قطع" : "قطعة مفردة بدقة هندسية"}
        </p>
        <p className="mt-1 text-[12px] text-[#A5A8AA]">
          {isBusiness ? "طلب واحد = عدة قطع" : "طلب واحد = قطعة واحدة"}
        </p>
      </div>
    </section>
  );
}

function ReturnToLoginButton({ onClick, mobile = false, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      dir="rtl"
      className="inline-flex h-[44px] items-center gap-2 border border-[#2E3439] px-3 text-[16px] text-[#A5A8AA] transition-colors hover:border-[#5BB4BD] hover:text-[#F2F5F6]"
    >
      <span>{label || (mobile ? "دخول" : "تسجيل الدخول")}</span>
      <ChevronRight aria-hidden="true" size={18} />
    </button>
  );
}

function MobileRecoveryIllustration() {
  return (
    <section className="mobile-auth-illustration relative mx-[14px] mb-4 h-[220px] overflow-hidden border border-[#2E3439] bg-[#0E1113] md:hidden">
      <img
        src={precisionRegisterOverlay}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-contain p-2"
      />
      <div className="absolute inset-x-0 bottom-3 text-center">
        <p className="text-[16px] font-semibold text-[#F2F5F6]">
          تعيين كلمة مرور جديدة
        </p>
        <p className="mt-1 text-[13px] text-[#A5A8AA]">أنشئ كلمة مرور آمنة</p>
      </div>
    </section>
  );
}

function MobileVerificationIllustration() {
  return (
    <section className="mobile-auth-illustration relative mx-[14px] mb-4 h-[220px] overflow-hidden border border-[#2E3439] bg-[#0E1113] md:hidden">
      <img
        src={precisionRegisterOverlay}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-contain p-2"
      />
      <div className="absolute inset-x-0 bottom-3 text-center">
        <p className="text-[16px] font-semibold text-[#F2F5F6]">
          تأكيد الهوية
        </p>
        <p className="mt-1 text-[13px] text-[#A5A8AA]">رمز من 6 أرقام</p>
      </div>
    </section>
  );
}

function IdentityVerificationScreen({ onBack }) {
  return (
    <div
      dir="rtl"
      className="auth-flow-page flex min-h-svh flex-col bg-[#1D2124] font-arabic text-[#F2F5F6] md:h-svh md:min-h-[600px]"
    >
      <header
        dir="ltr"
        className="flex h-[48px] shrink-0 items-center justify-between border-b border-[#2E3439] bg-[#14181B] px-3 md:hidden"
      >
        <ReturnToLoginButton onClick={onBack} label="العودة" />
        <Brand />
      </header>

      <MobileVerificationIllustration />

      <main
        dir="ltr"
        className="grid flex-none grid-cols-1 md:flex-1 md:min-h-0 md:grid-cols-2"
      >
        <aside className="auth-left-backdrop relative hidden min-h-0 items-center justify-center overflow-hidden border-r border-[#3F4448] md:flex">
          <div className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 flex-col items-center text-center" dir="rtl">
            <img
              src={precisionRegisterOverlay}
              alt=""
              aria-hidden="true"
              className="w-[min(86%,524px)] max-h-[58vh] object-contain"
            />
            <h2 className="mt-4 text-[20px] font-semibold text-[#F2F5F6]">
              تأكيد الهوية بخطوة واحدة
            </h2>
            <p className="mt-2 text-[15px] text-[#A5A8AA]">
              نضمن أمان طلباتك وملفاتك الهندسية قبل الدخول إلى مساحة العمل.
            </p>
          </div>
        </aside>

        <section
          aria-labelledby="verification-heading"
          className="auth-right-backdrop relative flex min-h-0 flex-col"
          dir="rtl"
        >
          <header
            dir="ltr"
            className="hidden h-[74px] shrink-0 items-center justify-between px-10 md:flex lg:px-12"
          >
            <ReturnToLoginButton onClick={onBack} label="العودة" />
            <Brand />
          </header>

          <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col px-4 pb-5 pt-4 md:max-w-[400px] md:justify-center md:px-0 md:pb-0 md:pt-0">
            <div className="mb-3 inline-flex h-[26px] w-fit items-center gap-2 border border-[#2E3439] bg-[#1D2124] px-3 text-[13px] font-medium tracking-[0.08em] text-[#5BB4BD]">
              <span className="h-1 w-1 bg-[#028B99]" />
              استعادة كلمة المرور
            </div>
            <h1
              id="verification-heading"
              className="text-[30px] font-bold text-[#F2F5F6] md:text-[36px]"
            >
              استعادة كلمة المرور غير متاحة
            </h1>
            <p className="mt-2 text-[16px] leading-[1.7] text-[#A5A8AA]">
              لم يتم إرسال رمز. لا يوجد حالياً مسار تحقق أو استعادة كلمة مرور في Backend.
            </p>

            <button
              type="button"
              onClick={onBack}
              className="mt-5 flex h-[48px] w-full items-center justify-center gap-2 bg-[#028B99] text-[17px] font-semibold text-[#0E1113] transition-colors hover:bg-[#16A2AE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2B632]"
            >
              <ChevronLeft aria-hidden="true" size={14} />
              العودة لتسجيل الدخول
            </button>
          </div>

          <footer className="mt-auto px-6 pb-4 md:hidden">
            <ServiceStats
              showMarkers={false}
              className="border-t border-[#2E3439] pt-4"
            />
          </footer>
          <footer
            dir="ltr"
            className="hidden h-[48px] shrink-0 items-center justify-between px-10 text-[14px] text-[#A5A8AA] md:flex lg:px-12"
          >
            <span>نكمل النقص</span>
            <span dir="rtl">منصة قطعة ناقصة للطباعة الهندسية</span>
          </footer>
        </section>
      </main>
    </div>
  );
}

function PasswordRecoveryScreen({ onBack }) {
  return (
    <div
      dir="rtl"
      className="flex min-h-svh flex-col bg-[#1D2124] font-arabic text-[#F2F5F6] md:h-svh md:min-h-[600px]"
    >
      <header
        dir="ltr"
        className="flex h-[48px] shrink-0 items-center justify-between border-b border-[#2E3439] bg-[#14181B] px-3 md:hidden"
      >
        <ReturnToLoginButton onClick={onBack} label="العودة" />
        <Brand />
      </header>

      <MobileRecoveryIllustration />

      <main
        dir="ltr"
        className="grid flex-1 grid-cols-1 md:min-h-0 md:grid-cols-2"
      >
        <aside className="auth-left-backdrop relative hidden min-h-0 items-center justify-center overflow-hidden border-r border-[#3F4448] md:flex">
          <div
            className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 flex-col items-center text-center"
            dir="rtl"
          >
            <img
              src={precisionRegisterOverlay}
              alt=""
              aria-hidden="true"
              className="w-[min(86%,524px)] max-h-[58vh] object-contain"
            />
            <h2 className="text-[20px] font-semibold text-[#F2F5F6]">
              حماية كاملة لحسابك وطلباتك
            </h2>
            <p className="mt-2 text-[15px] text-[#A5A8AA]">
              حدّث كلمة المرور للعودة فوراً إلى متابعة التصنيع وعروض الأسعار.
            </p>
          </div>
        </aside>

        <section
          aria-labelledby="recovery-heading"
          className="auth-right-backdrop relative flex min-h-0 flex-col"
          dir="rtl"
        >
          <header
            dir="ltr"
            className="hidden h-[74px] shrink-0 items-center justify-between px-10 md:flex lg:px-12"
          >
            <ReturnToLoginButton onClick={onBack} label="العودة" />
            <Brand />
          </header>

          <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col px-4 pb-5 pt-5 md:max-w-[400px] md:justify-center md:px-0 md:pb-0 md:pt-0">
            <div className="mb-4 hidden h-[28px] w-fit items-center gap-2 border border-[#2E3439] bg-[#1D2124] px-3 text-[14px] font-medium text-[#F2B632] md:inline-flex">
              <span className="h-1 w-1 bg-[#F2B632]" />
              كلمة مرور جديدة
            </div>
            <h1
              id="recovery-heading"
              className="text-[30px] font-bold text-[#F2F5F6] md:text-[36px]"
            >
              استعادة كلمة المرور غير متاحة
            </h1>
            <p className="mt-2 text-[16px] leading-[1.7] text-[#A5A8AA]">
              لا يوفّر Backend مساراً لإرسال رمز التحقق أو تغيير كلمة المرور. لم يتم تعديل أي بيانات.
            </p>

            <button
              type="button"
              onClick={onBack}
              className="mt-5 flex h-[48px] w-full items-center justify-center gap-2 bg-[#028B99] text-[17px] font-semibold text-[#0E1113] transition-colors hover:bg-[#16A2AE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2B632]"
            >
              <ChevronLeft aria-hidden="true" size={14} />
              العودة لتسجيل الدخول
            </button>
          </div>

          <footer
            dir="ltr"
            className="hidden h-[48px] shrink-0 items-center justify-between px-10 text-[14px] text-[#A5A8AA] md:flex lg:px-12"
          >
            <span>نكمل النقص</span>
            <span dir="rtl">منصة قطعة ناقصة للطباعة الهندسية</span>
          </footer>
        </section>
      </main>
    </div>
  );
}

function getAuthErrorPresentation(error) {
  const status = Number(error?.status ?? error?.response?.status);
  const code = String(
    typeof error === "string"
      ? error
      : (error?.code ?? error?.response?.data?.code ?? ""),
  ).toUpperCase();

  if (code === "OTP_INVALID") {
    return {
      badge: "OTP",
      title: "رمز التحقق غير صحيح",
      message: "تأكد من الرمز المدخل وحاول مرة أخرى.",
      variant: "danger",
    };
  }
  if (code === "OTP_EXPIRED") {
    return {
      badge: "OTP",
      title: "انتهت صلاحية رمز التحقق",
      message: "اطلب رمزاً جديداً ثم حاول التحقق مرة أخرى.",
      variant: "warning",
    };
  }
  if (code === "PASSWORD_MISMATCH") {
    return {
      badge: "422",
      title: "كلمتا المرور غير متطابقتين",
      message: "أعد إدخال كلمة المرور وتأكيدها بشكل متطابق.",
      variant: "warning",
    };
  }
  if (code === "PASSWORD_RECOVERY_UNAVAILABLE") {
    return {
      badge: "API",
      title: "استعادة كلمة المرور غير متاحة",
      message: "الخادم الحالي لا يوفّر مسار تحقق أو استعادة كلمة المرور. لم يتم إرسال رمز أو تغيير كلمة المرور.",
      variant: "warning",
    };
  }
  if (code === "PHONE_REQUIRED" || code === "PHONE_INVALID") {
    return {
      badge: "PHONE",
      title: "تحقق من رقم الهاتف",
      message:
        code === "PHONE_REQUIRED"
          ? "أدخل رقم الهاتف المرتبط بحسابك."
          : "يجب أن يتراوح طول رقم الهاتف بين 8 و20 محرفاً.",
      variant: "warning",
    };
  }
  if (code === "PASSWORD_REQUIRED") {
    return {
      badge: "PASSWORD",
      title: "أدخل كلمة المرور",
      message: "أدخل كلمة المرور المرتبطة بحسابك.",
      variant: "warning",
    };
  }
  if (code === "API_URL_NOT_CONFIGURED") {
    return {
      badge: "API",
      title: "الخدمة غير مهيأة",
      message: "لم يتم إعداد عنوان API. تحقق من قيمة VITE_API_URL.",
      variant: "danger",
    };
  }
  if (error?.kind === "network" || error?.kind === "timeout") {
    return {
      badge: "API",
      title: "تعذر الاتصال بالخادم",
      message:
        error.message ||
        "تحقق من تشغيل Backend ورابط API وإعداد CORS ثم حاول مجدداً.",
      variant: "danger",
    };
  }
  if (status === 404) {
    return {
      badge: "404",
      title: "المسار غير موجود",
      message: "لم يعثر الخادم على المسار المطلوب. تحقق من إعدادات Backend.",
      variant: "danger",
    };
  }
  if (status >= 500) {
    return {
      badge: String(status),
      title: "خطأ في الخادم",
      message: "حدث خطأ في الخادم. حاول مرة أخرى لاحقاً.",
      variant: "danger",
    };
  }
  if (code === "AUTH_RESPONSE_INVALID" || code === "AUTH_UNAVAILABLE") {
    return {
      badge: "AUTH",
      title: "تعذر إكمال العملية",
      message: "لم يتمكن التطبيق من التحقق من استجابة الخادم. لم يتم اعتماد الحساب.",
      variant: "danger",
    };
  }
  if (code === "ACCOUNT_TYPE_MISMATCH") {
    return {
      badge: "403",
      title: "نوع الحساب غير مطابق",
      message: "اختر نوع الحساب المرتبط برقم الهاتف ثم أعد المحاولة.",
      variant: "warning",
    };
  }
  if (code === "UNSUPPORTED_ROLE") {
    return {
      badge: "403",
      title: "نوع الحساب غير متاح",
      message: "هذا الحساب لا يملك مساحة عمل متاحة في الواجهة الحالية.",
      variant: "warning",
    };
  }
  if (
    code.startsWith("WORKSHOP_") ||
    code === "WORKSHOP_INACTIVE" ||
    code === "GATE"
  ) {
    const workshopMessages = {
      WORKSHOP_PENDING: "حساب الورشة قيد المراجعة حالياً.",
      WORKSHOP_INCOMPLETE: "أكمل معلومات الورشة لتفعيل الحساب.",
      WORKSHOP_REJECTED: "تعذر قبول بيانات الورشة. تواصل مع الدعم.",
      WORKSHOP_SUSPENDED: "تم إيقاف حساب الورشة. تواصل مع الدعم.",
    };
    return {
      badge: "GATE",
      title: "حساب الورشة غير فعال",
      message:
        workshopMessages[code] ??
        "لا يمكن الدخول قبل استكمال حالة حساب الورشة.",
      variant: "danger",
    };
  }
  if (code === "EMAIL_UNVERIFIED" || status === 403) {
    return {
      badge: "403",
      title: "تعذر السماح بالدخول",
      message: "لا يملك الحساب صلاحية الدخول حالياً. تواصل مع الدعم إذا استمرت المشكلة.",
      variant: "warning",
    };
  }
  if (status === 401 || code === "INVALID_CREDENTIALS") {
    return {
      badge: "401",
      title: "بيانات خاطئة",
      message: "رقم الهاتف أو كلمة المرور غير صحيحة. تحقق من البيانات وحاول مجدداً.",
      variant: "danger",
    };
  }
  if (status === 429 || code === "RATE_LIMITED") {
    return {
      badge: "429",
      title: "توقف مؤقت بعد محاولات كثيرة",
      message: "تم إيقاف المحاولات مؤقتاً لحماية حسابك. حاول لاحقاً أو أعد تعيين كلمة المرور.",
      variant: "danger",
      action: "recovery",
    };
  }
  if (status === 409 || code === "EMAIL_EXISTS") {
    return {
      badge: "409",
      title: "بيانات الحساب مستخدمة مسبقاً",
      message: "رقم الهاتف أو البريد الإلكتروني مسجل مسبقاً. تحقق من البيانات أو سجّل الدخول.",
      variant: "warning",
    };
  }
  if (status === 400 || status === 422 || code === "VALIDATION_ERROR") {
    return {
      badge: String(status || "422"),
      title: "تحقق من البيانات المدخلة",
      message: "تأكد من تعبئة الحقول بصيغة صحيحة ثم أعد المحاولة.",
      variant: "warning",
    };
  }
  if (
    status === 0 ||
    status >= 500 ||
    code === "OFFLINE" ||
    code === "ERR_NETWORK"
  ) {
    return {
      badge: status >= 500 ? String(status) : "500 / OFFLINE",
      title: "مشكلة اتصال أو خادم",
      message: "تعذر الاتصال بالخدمة حالياً. تحقق من اتصالك وحاول مجدداً.",
      variant: "info",
    };
  }
  return null;
}

function AuthErrorNotice({ error, onDismiss, onRecovery }) {
  const presentation = getAuthErrorPresentation(error);
  if (!presentation) return null;

  const variantClasses = {
    danger: "border-[#A94136] bg-[#17191A] text-[#E28B7E]",
    warning: "border-[#A9822B] bg-[#17191A] text-[#D8B65D]",
    info: "border-[#028B99] bg-[#17191A] text-[#5BB4BD]",
  };
  const Icon = presentation.variant === "info" ? Wifi : AlertTriangle;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`mb-3 border p-2.5 ${variantClasses[presentation.variant]}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {createElement(Icon, {
            "aria-hidden": true,
            className: "h-3 w-3 shrink-0",
          })}
          <strong className="truncate text-[11px] font-semibold">
            {presentation.title}
          </strong>
        </div>
        <span className="shrink-0 border border-current px-1 py-0.5 text-[10px]">
          {presentation.badge}
        </span>
        <button
          type="button"
          aria-label="إغلاق رسالة الخطأ"
          onClick={onDismiss}
          className="text-current opacity-70 transition-opacity hover:opacity-100"
        >
          <X aria-hidden="true" size={12} />
        </button>
      </div>
      <p className="mt-2 text-[10px] leading-4 text-[#A5A8AA]">
        {presentation.message}
      </p>
      {presentation.action === "recovery" && (
        <button
          type="button"
          onClick={onRecovery}
          className="mt-2 text-[10px] font-medium text-[#5BB4BD] underline underline-offset-2"
        >
          إعادة تعيين كلمة المرور
        </button>
      )}
    </div>
  );
}

function LoginScreen({
  accountType,
  onBack,
  initialError = null,
}) {
  const [activeTab, setActiveTab] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [currentType, setCurrentType] = useState(accountType);
  const [authView, setAuthView] = useState("login");
  const [authError, setAuthError] = useState(initialError);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, loginDemo } = useAuth();
  const navigate = useNavigate();
  const isBusiness = currentType === "business";
  const demoAccount = import.meta.env.DEV ? getDemoAccount(currentType) : null;
  const authArtwork = getLoginArtwork(isBusiness);

  const handleDemoLogin = () => {
    if (!demoAccount) return;
    const user = demoAccount.user;
    if (isBusiness) {
      setActiveWorkshop(String(user.id));
    } else {
      setActiveCustomer(user.email);
    }
    loginDemo(user);
    navigate(isBusiness ? "/workshop/dashboard" : "/customer/dashboard", {
      replace: true,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (activeTab !== "login") {
      const formData = new FormData(event.currentTarget);
      const emailAddress = String(formData.get("email") || "").trim().toLowerCase();
      const phoneNumber = String(formData.get("phone") || "").trim();
      const fullName = String(
        formData.get(isBusiness ? "owner-full-name" : "customer-name") || "",
      ).trim();
      const registrationPassword = String(formData.get("password") || "");
      const payload = isBusiness
        ? {
            fullName,
            phone: phoneNumber,
            email: emailAddress,
            password: registrationPassword,
            businessName: String(formData.get("workshop-name") || "").trim(),
            address: String(formData.get("workshop-location") || "").trim(),
          }
        : {
            fullName,
            phone: phoneNumber,
            email: emailAddress,
            password: registrationPassword,
          };

      setIsSubmitting(true);
      setAuthError(null);
      try {
        const result = isBusiness
          ? await authService.registerBusinessOwner(payload)
          : await authService.registerCustomer(payload);
        const user = result?.user;
        const expectedRole = isBusiness ? "BUSINESS_OWNER" : "CUSTOMER";

        if (
          !user ||
          user.id === undefined ||
          user.id === null ||
          user.role !== expectedRole
        ) {
          authService.logout();
          setAuthError({ code: "AUTH_RESPONSE_INVALID" });
          return;
        }

        const accountId = String(user.id);
        if (isBusiness) {
          setActiveWorkshop(accountId);
        } else {
          setActiveCustomer(accountId);
        }
        login({
          id: user.id,
          fullName: user.fullName,
          name: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          accountType: isBusiness ? "business" : "customer",
        });
        navigate(
          isBusiness ? "/workshop/dashboard" : "/customer/dashboard",
          { replace: true },
        );
      } catch (error) {
        setAuthError(
          getAuthErrorPresentation(error) ? error : { code: "AUTH_UNAVAILABLE" },
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const normalizedPhone = phone.trim();
    if (!normalizedPhone) {
      setAuthError({ status: 400, code: "PHONE_REQUIRED" });
      return;
    }
    if (normalizedPhone.length < 8 || normalizedPhone.length > 20) {
      setAuthError({ status: 400, code: "PHONE_INVALID" });
      return;
    }
    if (!password) {
      setAuthError({ status: 400, code: "PASSWORD_REQUIRED" });
      return;
    }

    setIsSubmitting(true);
    setAuthError(null);
    try {
      const result = await authService.login({
        phone: normalizedPhone,
        password,
      });
      const user = result?.user;
      if (
        !user ||
        typeof user.role !== "string" ||
        user.id === undefined ||
        user.id === null
      ) {
        authService.logout();
        setAuthError({ code: "AUTH_RESPONSE_INVALID" });
        return;
      }
      const expectedRole = isBusiness ? "BUSINESS_OWNER" : "CUSTOMER";

      if (user.role === "ADMIN") {
        login({
          id: user.id,
          fullName: user.fullName,
          name: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          accountType: "admin",
        });
        navigate("/admin/dashboard", { replace: true });
        return;
      }
      if (user.role !== expectedRole) {
        authService.logout();
        setAuthError({ status: 403, code: "ACCOUNT_TYPE_MISMATCH" });
        return;
      }

      const accountType = user.role === "BUSINESS_OWNER" ? "business" : "customer";
      const accountId = String(user.id);
      if (accountType === "business") {
        setActiveWorkshop(accountId);
      } else {
        setActiveCustomer(accountId);
      }
      login({
        id: user.id,
        fullName: user.fullName,
        name: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        accountType,
      });
      navigate(
        accountType === "business" ? "/workshop/dashboard" : "/customer/dashboard",
        { replace: true },
      );
    } catch (error) {
      setAuthError(
        getAuthErrorPresentation(error) ? error : { code: "AUTH_UNAVAILABLE" },
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const emailField = (
    <label className="block text-[15px] text-[#A5A8AA]">
      البريد الإلكتروني
      <span className="relative mt-1 block">
        <input
          type="email"
          name="email"
          placeholder="name@example.com"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          dir="ltr"
          className="h-[44px] w-full border border-[#2E3439] bg-[#0E1113] px-10 text-left text-[16px] text-[#F2F5F6] outline-none placeholder:text-[#666A6E] focus:border-[#028B99]"
        />
        <Mail
          aria-hidden="true"
          size={12}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7F8285]"
        />
      </span>
    </label>
  );

  const phoneField = (
    <label className="block text-[15px] text-[#A5A8AA]">
      رقم الهاتف
      <span className="relative mt-1 block">
        <input
          type="tel"
          name="phone"
          placeholder="أدخل رقم الهاتف"
          autoComplete="tel"
          inputMode="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          required
          minLength={activeTab === "register" ? 8 : undefined}
          maxLength={20}
          dir="ltr"
          className="h-[44px] w-full border border-[#2E3439] bg-[#0E1113] px-10 text-left text-[16px] text-[#F2F5F6] outline-none placeholder:text-[#666A6E] focus:border-[#028B99]"
        />
        <Phone
          aria-hidden="true"
          size={12}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7F8285]"
        />
      </span>
    </label>
  );

  if (authView === "verification") {
    return (
      <IdentityVerificationScreen
        onBack={() => setAuthView("login")}
      />
    );
  }

  if (authView === "reset") {
    return <PasswordRecoveryScreen onBack={() => setAuthView("verification")} />;
  }

  return (
    <div
      dir="rtl"
      className="flex min-h-svh flex-col bg-[#1D2124] font-arabic text-[#F2F5F6] md:h-svh md:min-h-[600px]"
    >
      <header
        dir="ltr"
        className="flex h-[48px] shrink-0 items-center justify-between border-b border-[#2E3439] bg-[#14181B] px-3 md:hidden"
      >
        <HomeLink />
        <Brand />
      </header>

      <main
        dir="ltr"
        className="grid flex-1 grid-cols-1 md:min-h-0 md:grid-cols-2"
      >
        <aside className="auth-left-backdrop relative hidden min-h-0 items-center justify-center overflow-hidden border-r border-[#3F4448] md:flex">
          <div
            className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 flex-col items-center text-center"
            dir="rtl"
          >
            <img
              src={authArtwork}
              alt=""
              aria-hidden="true"
              className="w-[min(86%,524px)] max-h-[58vh] object-contain"
            />
            <h2 className="mt-4 text-[20px] font-semibold text-[#F2F5F6]">
              {isBusiness ? "تجميع عدة قطع للورش" : "قطعة مفردة بدقة هندسية"}
            </h2>
            <p className="mt-2 text-[15px] text-[#A5A8AA]">
              {isBusiness
                ? "إدارة دفعات التصنيع وتكامل عدة قطع ضمن طلب موحد."
                : "طلب واحد لصناعة قطعة مفقودة أو تالفة بجودة عالية"}
            </p>
          </div>
        </aside>

        <section
          aria-labelledby="auth-heading"
          className="account-type-panel auth-right-backdrop relative flex min-h-0 flex-col"
          dir="rtl"
        >
          <header
            dir="ltr"
            className="hidden h-[74px] shrink-0 items-center justify-between px-10 md:flex lg:px-12"
          >
            <HomeLink />
            <Brand />
          </header>

          <div
            className={`auth-form-content mx-auto flex w-full max-w-[420px] flex-1 flex-col px-4 ${
              activeTab === "register" ? "pb-[10px] pt-6" : "pb-5 pt-6"
            } md:min-h-0 md:overflow-y-auto md:px-0 md:py-0 ${
              isBusiness ? "md:max-w-[430px]" : "md:max-w-[400px]"
            }`}
          >
            <LoginAccountTypeSwitch
              accountType={currentType}
              onChange={(type) => {
                setCurrentType(type);
                setAuthError(null);
              }}
              onBack={onBack}
            />

            <div className="mt-2">
              <h1
                id="auth-heading"
                className="text-[30px] font-bold text-[#F2F5F6] md:text-[36px]"
              >
                {activeTab === "register" ? "إنشاء حساب جديد" : "تسجيل الدخول"}
              </h1>
              <p
                className={`text-[16px] text-[#A5A8AA] ${
                  activeTab === "register" ? "mt-1" : "mt-0 md:mt-1"
                }`}
              >
                {activeTab === "register"
                  ? isBusiness
                    ? "أنشئ حساب ورشة جديد لطلب قطعك."
                    : "أنشئ حساب أفراد جديد لطلب قطعك."
                  : isBusiness
                    ? "أدخل بياناتك للوصول إلى حساب الورشة."
                    : "أدخل بياناتك للوصول إلى حساب الأفراد."}
              </p>
            </div>

            <div
              dir="ltr"
              role="tablist"
              aria-label="خيارات الحساب"
              className={`auth-mode-tabs flex h-[44px] items-stretch border-b border-[#2E3439] ${
                activeTab === "register" ? "mt-0" : "-mt-1"
              } md:mt-0`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "register"}
                onClick={() => {
                  setActiveTab("register");
                  setAuthError(null);
                }}
                className={`relative flex-1 text-[15px] transition-colors ${
                  activeTab === "register"
                    ? "text-[#F2F5F6]"
                    : "text-[#7F8285] hover:text-[#F2F5F6]"
                }`}
              >
                إنشاء حساب
                {activeTab === "register" && (
                  <span className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-[#028B99]" />
                )}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "login"}
                onClick={() => {
                  setActiveTab("login");
                  setAuthError(null);
                }}
                className={`relative flex-1 text-[15px] transition-colors ${
                  activeTab === "login"
                    ? "text-[#F2F5F6]"
                    : "text-[#7F8285] hover:text-[#F2F5F6]"
                }`}
              >
                تسجيل الدخول
                {activeTab === "login" && (
                  <span className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-[#028B99]" />
                )}
              </button>
            </div>

            <AuthErrorNotice
              error={authError}
              onDismiss={() => setAuthError(null)}
              onRecovery={() => setAuthView("verification")}
            />

            <form
              data-mode={activeTab}
              noValidate={activeTab === "login"}
              onSubmit={handleSubmit}
              className={`auth-form grid md:mt-2 md:gap-2 ${
                activeTab === "register" ? "mt-2 gap-2.5" : "mt-4 gap-3"
              }`}
            >
              {activeTab === "register" &&
                (isBusiness ? (
                  <>
                    <label className="block text-[15px] text-[#A5A8AA]">
                      الاسم الكامل لصاحب الورشة
                      <span className="relative mt-1 block">
                        <input
                          type="text"
                          name="owner-full-name"
                          placeholder="الاسم الكامل"
                          autoComplete="name"
                          minLength={3}
                          required
                          className="h-[44px] w-full border border-[#2E3439] bg-[#0E1113] px-10 text-right text-[16px] text-[#F2F5F6] outline-none placeholder:text-[#666A6E] focus:border-[#028B99]"
                        />
                        <UserRound
                          aria-hidden="true"
                          size={13}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7F8285]"
                        />
                      </span>
                    </label>
                    <label className="block text-[15px] text-[#A5A8AA]">
                      اسم الورشة أو الشركة
                      <span className="relative mt-1 block">
                        <input
                          type="text"
                          name="workshop-name"
                          placeholder="الاسم الكامل"
                          autoComplete="organization"
                          minLength={2}
                          required
                          className="h-[44px] w-full border border-[#2E3439] bg-[#0E1113] px-10 text-right text-[16px] text-[#F2F5F6] outline-none placeholder:text-[#666A6E] focus:border-[#028B99]"
                        />
                        <Building2
                          aria-hidden="true"
                          size={13}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7F8285]"
                        />
                      </span>
                    </label>
                    {emailField}
                    <label className="block text-[15px] text-[#A5A8AA]">
                      رقم السجل التجاري
                      <span className="relative mt-1 block">
                        <input
                          type="text"
                          name="commercial-register"
                          placeholder="أدخل الرقم"
                          autoComplete="off"
                          className="h-[44px] w-full border border-[#2E3439] bg-[#0E1113] px-10 text-right text-[16px] text-[#F2F5F6] outline-none placeholder:text-[#666A6E] focus:border-[#028B99]"
                        />
                        <FileText
                          aria-hidden="true"
                          size={13}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7F8285]"
                        />
                      </span>
                      <small className="mt-1 block text-[11px] leading-5 text-[#D8B65D]">
                        هذا الحقل غير مدعوم بعقد Backend الحالي ولن يتم حفظه.
                      </small>
                    </label>
                    <label className="block text-[15px] text-[#A5A8AA]">
                      موقع الورشة أو الشركة
                      <span className="relative mt-1 block">
                        <input
                          type="text"
                          name="workshop-location"
                          placeholder="أدخل الموقع"
                          autoComplete="address-level2"
                          minLength={3}
                          required
                          className="h-[44px] w-full border border-[#2E3439] bg-[#0E1113] px-10 text-right text-[16px] text-[#F2F5F6] outline-none placeholder:text-[#666A6E] focus:border-[#028B99]"
                        />
                        <MapPin
                          aria-hidden="true"
                          size={13}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7F8285]"
                        />
                      </span>
                    </label>
                  </>
                ) : (
                  <label className="block text-[15px] text-[#A5A8AA]">
                    الاسم الكامل
                    <span className="relative mt-1 block">
                      <input
                        type="text"
                        name="customer-name"
                        placeholder="الاسم الكامل"
                        autoComplete="name"
                        required
                        className="h-[44px] w-full border border-[#2E3439] bg-[#0E1113] px-10 text-right text-[16px] text-[#F2F5F6] outline-none placeholder:text-[#666A6E] focus:border-[#028B99]"
                      />
                      <UserRound
                        aria-hidden="true"
                        size={13}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7F8285]"
                      />
                    </span>
                  </label>
                ))}

              {phoneField}
              {activeTab === "register" && !isBusiness && emailField}

              <div>
                <label
                  htmlFor="account-password"
                  className="block text-[15px] text-[#A5A8AA]"
                >
                  كلمة المرور
                </label>
                <span className="relative mt-1 block">
                  <input
                    id="account-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete={
                      activeTab === "register" ? "new-password" : "current-password"
                    }
                    required
                    minLength={activeTab === "register" ? 8 : undefined}
                    dir="ltr"
                    className="h-[44px] w-full border border-[#2E3439] bg-[#0E1113] px-10 text-left text-[16px] tracking-wider text-[#F2F5F6] outline-none placeholder:text-[#666A6E] focus:border-[#028B99]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 text-[#7F8285] hover:text-[#F2F5F6]"
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" size={13} />
                    ) : (
                      <Eye aria-hidden="true" size={13} />
                    )}
                  </button>
                  <LockKeyhole
                    aria-hidden="true"
                    size={12}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7F8285]"
                  />
                </span>
                {activeTab === "login" && (
                  <div dir="ltr" className="mt-1 flex">
                    <button
                      type="button"
                      onClick={() => setAuthView("verification")}
                      className="auth-forgot-link text-[15px] text-[#289CA8] transition-colors hover:text-[#5BB4BD]"
                    >
                      نسيت كلمة المرور؟
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                dir="ltr"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="mt-0.5 flex h-[48px] items-center justify-center gap-2 bg-[#028B99] text-[17px] font-semibold text-[#0E1113] transition-colors hover:bg-[#16A2AE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2B632]"
              >
                {isSubmitting ? (
                  <>
                    <RotateCcw aria-hidden="true" size={14} className="animate-spin" />
                    جارٍ تسجيل الدخول...
                  </>
                ) : (
                  <>
                    <ChevronLeft aria-hidden="true" size={14} />
                    {activeTab === "register" ? "إنشاء حساب" : "تسجيل الدخول"}
                  </>
                )}
              </button>
            </form>

            {import.meta.env.DEV && activeTab === "login" && demoAccount && (
              <section className="auth-demo-login-panel" dir="rtl" aria-label="الدخول التجريبي">
                <strong>دخول تجريبي محلي</strong>
                <p>للعرض فقط؛ لا يتصل بالخادم ولا ينشئ أو يعدّل بيانات فعلية.</p>
                <button type="button" onClick={handleDemoLogin}>
                  دخول تجريبي كـ{isBusiness ? "ورشة" : "عميل"}
                </button>
              </section>
            )}

          </div>

          <footer
            dir="ltr"
            className="hidden h-[48px] shrink-0 items-center justify-between px-10 text-[14px] text-[#A5A8AA] md:flex lg:px-12"
          >
            <span>نكمل النقص</span>
            <span dir="rtl">منصة قطعة ناقصة للطباعة الهندسية</span>
          </footer>
        </section>
      </main>
      <MobileLoginIllustration isBusiness={isBusiness} />
    </div>
  );
}

export default function AccountTypeSelectionPage() {
  const [selectedType, setSelectedType] = useState(null);
  const location = useLocation();

  if (selectedType) {
    return (
      <LoginScreen
        accountType={selectedType}
        onBack={() => setSelectedType(null)}
        initialError={location.state?.authError}
      />
    );
  }

  return (
    <div
      dir="rtl"
      className="account-type-page min-h-svh bg-[#1D2124] font-arabic text-[#F2F5F6] md:h-svh md:min-h-[600px]"
    >
      <header
        dir="ltr"
        className="flex h-[48px] items-center justify-between border-b border-[#2E3439] bg-[#14181B] px-4 md:hidden"
      >
        <HomeLink showChevron={false} />
        <Brand />
      </header>

      <main
        dir="ltr"
        className="grid min-h-0 grid-cols-1 md:h-full md:min-h-0 md:grid-cols-2"
      >
        <aside className="relative hidden min-h-0 items-center justify-center overflow-hidden border-r border-[#3F4448] bg-[#0E1113] md:flex">
          <img
            src={precisionAsideBlueprint}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-contain"
          />
          <div className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 flex-col items-center text-center" dir="rtl">
            <img
              src={precisionOverlay}
              alt=""
              aria-hidden="true"
              className="w-[min(86%,440px)] max-h-[58vh] object-contain"
            />
            <h2 className="mt-4 text-[21px] font-semibold text-[#F2F5F6]">
              ما تخلي قطعة توقف الشغل
            </h2>
            <p className="mt-2 text-[15px] text-[#A5A8AA]">
              اختر مسارك ليبدأ العمل على طلباتك
            </p>
          </div>
        </aside>

        <section
          aria-labelledby="account-type-heading"
          className="account-type-panel relative flex min-h-0 flex-col md:h-full md:min-h-0"
          dir="rtl"
        >
          <header
            dir="ltr"
            className="hidden h-[74px] shrink-0 items-center justify-between px-10 md:flex lg:px-12"
          >
            <HomeLink />
            <Brand />
          </header>

          <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col px-4 pb-5 pt-8 md:max-w-[400px] md:justify-center md:px-0 md:pb-0 md:pt-0">
            <h1
              id="account-type-heading"
              className="text-[30px] font-bold leading-[1.3] text-[#F2F5F6] md:text-[36px]"
            >
              مرحباً بك في قطعة ناقصة
            </h1>
            <p className="mt-2 text-[16px] leading-[1.6] text-[#A5A8AA]">
              <span className="md:hidden">
                اختر نوع حسابك للوصول إلى مساحة العمل الخاصة بك.
              </span>
              <span className="hidden md:inline">
                اختر نوع حسابك للوصول إلى مساحة العمل ومتابعة طلبات التصنيع
              </span>
            </p>

            <div className="mt-7 grid gap-3">
              {accountTypes.map((account) => (
                <AccountTypeCard
                  key={account.type}
                  {...account}
                  selected={selectedType === account.type}
                  onSelect={setSelectedType}
                />
              ))}
            </div>

            <ServiceStats className="mt-6 hidden border-t border-[#2E3439] pt-4 md:flex" />
          </div>

          <footer className="mt-auto border-t border-[#2E3439] px-4 py-4 md:hidden">
            <ServiceStats />
          </footer>
          <footer
            dir="ltr"
            className="hidden h-[48px] shrink-0 items-center justify-between px-10 text-[14px] text-[#A5A8AA] md:flex lg:px-12"
          >
            <span>نكمل النقص</span>
            <span dir="rtl">منصة قطعة ناقصة للطباعة الهندسية</span>
          </footer>
        </section>
      </main>
      <MobileIllustration />
    </div>
  );
}
