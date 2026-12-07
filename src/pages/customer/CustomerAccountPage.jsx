import { createElement, useEffect, useState } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  MapPin,
  Plus,
  Shield,
  UserRound,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import CustomerNavigation from "../../components/customer/CustomerNavigation";
import useAuth from "../../hooks/useAuth";
import {
  customerNotificationsChangeEvent,
  getCustomerUnreadNotificationCount,
} from "../../utils/customerNotifications";
import {
  clearActiveCustomer,
  getCustomerWorkspace,
  updateCustomerWorkspace,
} from "../../utils/customerWorkspace";
import {
  changePassword as changePasswordRequest,
  updateCurrentUser,
} from "../../services/users.service";
import "./CustomerAccountPage.css";

function readAccount(user) {
  const workspace = getCustomerWorkspace();
  return {
    ...workspace.profile,
    name: user?.fullName ?? "",
    phone: user?.phone ?? "",
    email: user?.email ?? "",
    orderCount: null,
    points: null,
    orderUpdates: workspace.settings.orderUpdates,
    productUpdates: workspace.settings.productUpdates,
    addresses: workspace.addresses,
  };
}

function getAccountErrorMessage(error, fallback) {
  const status = error?.response?.status;
  if (status === 401) return "انتهت صلاحية الجلسة. سجّل الدخول مجدداً.";
  if (status === 403) return "لا تملك صلاحية تنفيذ هذا الإجراء.";
  if (status === 404) return "الخدمة المطلوبة غير متاحة حالياً.";
  if (status === 409) return "رقم الهاتف أو البريد الإلكتروني مستخدم مسبقاً.";
  if (status === 400) return "تحقق من البيانات المدخلة وحاول مجدداً.";
  if (status >= 500) return "حدث خطأ في الخادم. حاول لاحقاً.";
  if (!error?.response) return "تعذر الاتصال بالخادم. تحقق من الاتصال وحاول مجدداً.";
  return fallback;
}

function AccountSection({ title, icon: Icon, children, className = "" }) {
  return (
    <section className={`account-section ${className}`}>
      <div className="account-section-heading">
        <h2>{title}</h2>
        {createElement(Icon, { size: 15, "aria-hidden": true })}
      </div>
      {children}
    </section>
  );
}

function CustomerAccountPage() {
  const { user, login, logout } = useAuth();
  const [account, setAccount] = useState(() => readAccount(user));
  const [unreadNotifications, setUnreadNotifications] = useState(
    () => getCustomerUnreadNotificationCount(),
  );
  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [passwordFormOpen, setPasswordFormOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeIsError, setNoticeIsError] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const updateUnreadCount = () => {
      setUnreadNotifications(getCustomerUnreadNotificationCount());
    };
    window.addEventListener(customerNotificationsChangeEvent, updateUnreadCount);
    return () => window.removeEventListener(customerNotificationsChangeEvent, updateUnreadCount);
  }, []);

  const saveAccount = (nextAccount) => {
    setAccount(nextAccount);
    updateCustomerWorkspace({
      profile: {
        name: nextAccount.name,
        phone: nextAccount.phone,
        email: nextAccount.email,
      },
      addresses: nextAccount.addresses,
      settings: {
        orderUpdates: nextAccount.orderUpdates,
        productUpdates: nextAccount.productUpdates,
      },
    });
  };

  const updateField = (field, value) => {
    setAccount((current) => ({ ...current, [field]: value }));
  };

  const saveProfile = (event) => {
    event.preventDefault();
    if (isSavingProfile) return;

    const payload = {
      fullName: account.name.trim(),
      phone: account.phone.trim(),
    };
    if (account.email.trim()) payload.email = account.email.trim();

    setIsSavingProfile(true);
    setNotice("");
    updateCurrentUser(payload)
      .then((updatedUser) => {
        const nextUser = {
          ...user,
          ...(updatedUser && typeof updatedUser === "object" ? updatedUser : {}),
          fullName: updatedUser?.fullName ?? payload.fullName,
          name: updatedUser?.fullName ?? payload.fullName,
          phone: updatedUser?.phone ?? payload.phone,
          email: updatedUser?.email ?? payload.email ?? user?.email,
        };
        login(nextUser);
        saveAccount({
          ...account,
          name: nextUser.fullName,
          phone: nextUser.phone,
          email: nextUser.email ?? "",
        });
        setNoticeIsError(false);
        setNotice("تم حفظ بياناتك الشخصية.");
      })
      .catch((error) => {
        setNoticeIsError(true);
        setNotice(getAccountErrorMessage(error, "تعذر حفظ البيانات الشخصية."));
      })
      .finally(() => setIsSavingProfile(false));
  };

  const changePassword = (event) => {
    event.preventDefault();
    if (isChangingPassword) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const currentPassword = formData.get("current-password").toString();
    const newPassword = formData.get("new-password").toString();
    setIsChangingPassword(true);
    setNotice("");
    changePasswordRequest(currentPassword, newPassword)
      .then(() => {
        form.reset();
        setPasswordFormOpen(false);
        setNoticeIsError(false);
        setNotice("تم تغيير كلمة المرور بنجاح.");
      })
      .catch((error) => {
        setNoticeIsError(true);
        setNotice(getAccountErrorMessage(error, "تعذر تغيير كلمة المرور."));
      })
      .finally(() => setIsChangingPassword(false));
  };

  const addAddress = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextAddress = {
      id: `${Date.now()}`,
      title: formData.get("address-title").toString().trim(),
      details: formData.get("address-details").toString().trim(),
    };
    saveAccount({ ...account, addresses: [...account.addresses, nextAddress] });
    setAddressFormOpen(false);
    setNotice("تمت إضافة عنوان التوصيل.");
  };

  const removeAddress = (addressId) => {
    saveAccount({
      ...account,
      addresses: account.addresses.filter((address) => address.id !== addressId),
    });
    setNotice("تم حذف العنوان.");
  };

  const handleLogout = () => {
    clearActiveCustomer();
    logout();
    navigate("/account-type");
  };

  return (
    <div className="customer-account-page" dir="rtl">
      <CustomerNavigation activePage="account" />

      <main className="account-main">
        <header className="account-page-heading">
          <h1>حسابي</h1>
          <p>إدارة بياناتك الشخصية، عناوين التوصيل، وإعدادات الأمان والإشعارات.</p>
        </header>

        {notice && (
          <div className={`account-notice${noticeIsError ? " account-notice-error" : ""}`} role={noticeIsError ? "alert" : "status"}>
            {noticeIsError
              ? <X size={14} aria-hidden="true" />
              : <Check size={14} aria-hidden="true" />}
            <span>{notice}</span>
            <button type="button" aria-label="إغلاق التنبيه" onClick={() => setNotice("")}>
              <X size={14} />
            </button>
          </div>
        )}

        <div className="account-layout">
          <div className="account-primary-column">
            <AccountSection title="البيانات الشخصية" icon={UserRound}>
              <form className="account-profile-form" onSubmit={saveProfile}>
                <label>
                  الاسم الكامل
                  <input
                    type="text"
                    value={account.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    required
                  />
                </label>
                <label>
                  رقم الهاتف
                  <input
                    type="tel"
                    dir="ltr"
                    value={account.phone}
                    onChange={(event) => updateField("phone", event.target.value)}
                    required
                  />
                </label>
                <label className="account-email-field">
                  البريد الإلكتروني
                  <input
                    type="email"
                    dir="ltr"
                    value={account.email}
                    onChange={(event) => updateField("email", event.target.value)}
                  />
                </label>
                <div className="account-form-footer">
                  <span className="account-tag">حساب فردي</span>
                  <button className="account-primary-button" type="submit" disabled={isSavingProfile}>
                    {isSavingProfile ? "جارٍ الحفظ..." : "حفظ التعديلات"}
                  </button>
                </div>
              </form>
            </AccountSection>

            <AccountSection title="عناوين التوصيل المحفوظة" icon={MapPin}>
              <p className="account-local-note">
                تُحفظ هذه العناوين على هذا الجهاز فقط؛ لا يدعم الخادم مزامنتها حالياً.
              </p>
              <div className="account-address-heading">
                <span>{account.addresses.length}</span>
                <button
                  type="button"
                  className="account-text-button"
                  onClick={() => setAddressFormOpen((open) => !open)}
                >
                  <Plus size={12} />
                  إضافة عنوان
                </button>
              </div>

              {account.addresses.length ? (
                <div className="account-address-list">
                  {account.addresses.map((address) => (
                    <article className="account-address-card" key={address.id}>
                      <span className="account-address-pin"><MapPin size={14} /></span>
                      <div>
                        <strong>{address.title}</strong>
                        <p>{address.details}</p>
                      </div>
                      <button
                        type="button"
                        aria-label={`حذف العنوان ${address.title}`}
                        onClick={() => removeAddress(address.id)}
                      >
                        حذف
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="account-empty-address">
                  <span><MapPin size={17} /></span>
                  <strong>لا يوجد عنوان توصيل محفوظ بعد</strong>
                  <p>أضف عنوانك لتسهيل التوصيل مع طلباتك القادمة.</p>
                  <button type="button" onClick={() => setAddressFormOpen(true)}>
                    <Plus size={12} /> إضافة عنوان جديد
                  </button>
                </div>
              )}

              {addressFormOpen && (
                <form className="account-address-form" onSubmit={addAddress}>
                  <label>
                    اسم العنوان
                    <input name="address-title" placeholder="مثال: المنزل" required />
                  </label>
                  <label>
                    تفاصيل العنوان
                    <input name="address-details" placeholder="المدينة، الحي، أقرب نقطة دالة" required />
                  </label>
                  <div>
                    <button className="account-primary-button" type="submit">حفظ العنوان</button>
                    <button type="button" className="account-muted-button" onClick={() => setAddressFormOpen(false)}>
                      إلغاء
                    </button>
                  </div>
                </form>
              )}
            </AccountSection>
          </div>

          <aside className="account-secondary-column">
            <section className="account-summary-card">
              <div className="account-user-heading">
                <span className="account-avatar" aria-hidden="true">
                  {(account.name || "").trim().charAt(0) || "؟"}
                </span>
                <strong>{account.name}</strong>
              </div>
              <div className="account-stat-grid">
                <div>
                  <strong>{account.orderCount ?? "—"}</strong>
                  <span>إجمالي الطلبات</span>
                </div>
                <div>
                  <strong>{account.points ?? "—"}</strong>
                  <span>رصيد النقاط</span>
                </div>
              </div>
            </section>

            <AccountSection title="التنبيهات والإشعارات" icon={Bell} className="account-settings-section">
              <button
                type="button"
                className="account-notification-center"
                onClick={() => navigate("/customer/notifications")}
              >
                <span className="account-unread-dot" />
                <strong>مركز التنبيهات</strong>
                <span className="account-unread-count">
                  {unreadNotifications ? `${unreadNotifications} غير مقروء` : "لا توجد تنبيهات"}
                </span>
                <ChevronDown size={13} aria-hidden="true" />
              </button>
              <label className="account-toggle-row">
                <span>تحديثات حالة الطلب وعروض الأسعار</span>
                <input
                  type="checkbox"
                  checked={account.orderUpdates}
                  onChange={(event) => saveAccount({ ...account, orderUpdates: event.target.checked })}
                />
              </label>
              <label className="account-toggle-row">
                <span>تنبيهات توفر المنتجات والعروض</span>
                <input
                  type="checkbox"
                  checked={account.productUpdates}
                  onChange={(event) => saveAccount({ ...account, productUpdates: event.target.checked })}
                />
              </label>
              <p className="account-local-note">
                تفضيلات الإشعارات والتنبيهات الظاهرة هنا محفوظة محلياً فقط.
              </p>
            </AccountSection>

            <AccountSection title="الأمان والجلسة" icon={Shield} className="account-security-section">
              <div className="account-password-row">
                <div>
                  <span>كلمة المرور</span>
                  <strong aria-label="كلمة المرور مخفية">••••••••</strong>
                </div>
                <button type="button" onClick={() => setPasswordFormOpen((open) => !open)}>
                  تغيير
                </button>
              </div>
              {passwordFormOpen && (
                <form className="account-address-form" onSubmit={changePassword}>
                  <label>
                    كلمة المرور الحالية
                    <input type="password" name="current-password" autoComplete="current-password" required />
                  </label>
                  <label>
                    كلمة المرور الجديدة
                    <input
                      type="password"
                      name="new-password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />
                  </label>
                  <div>
                    <button className="account-primary-button" type="submit" disabled={isChangingPassword}>
                      {isChangingPassword ? "جارٍ التغيير..." : "تأكيد التغيير"}
                    </button>
                    <button
                      type="button"
                      className="account-muted-button"
                      onClick={() => setPasswordFormOpen(false)}
                      disabled={isChangingPassword}
                    >
                      إلغاء
                    </button>
                  </div>
                </form>
              )}
              <button type="button" className="account-logout-button" onClick={handleLogout}>
                تسجيل الخروج
              </button>
            </AccountSection>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default CustomerAccountPage;
