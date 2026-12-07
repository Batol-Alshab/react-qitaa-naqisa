import { useEffect, useState } from "react";
import { KeyRound, LogOut, ShieldCheck, Store, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import WorkshopNavigation from "../../components/workshop/WorkshopNavigation";
import useAuth from "../../hooks/useAuth";
import { changePassword, updateCurrentUser } from "../../services/users.service";
import { clearActiveWorkshop } from "../../utils/workshopWorkspace";
import "./WorkshopAccountPage.css";

function getErrorMessage(error) {
  if (error?.name === "ApiError" && error.message) return error.message;
  return "تعذر تنفيذ الطلب. حاول مرة أخرى.";
}

export default function WorkshopAccountPage() {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    fullName: user?.fullName || user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
  });
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmation: "",
  });
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    setProfile({
      fullName: user?.fullName || user?.name || "",
      phone: user?.phone || "",
      email: user?.email || "",
    });
  }, [user]);

  const updateProfileField = (event) => {
    setProfile((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    if (isSavingProfile) return;
    setProfileError("");
    setProfileMessage("");
    setIsSavingProfile(true);

    const payload = {
      fullName: profile.fullName.trim(),
      phone: profile.phone.trim(),
    };
    if (profile.email.trim()) payload.email = profile.email.trim();

    try {
      const updatedUser = await updateCurrentUser(payload);
      if (!updatedUser || updatedUser.id === undefined || !updatedUser.role) {
        throw new Error("استجابة تحديث الحساب غير مكتملة.");
      }
      login({
        ...user,
        ...updatedUser,
        name: updatedUser.fullName || user?.name,
        accountType: "business",
      });
      setProfileMessage("تم تحديث بيانات الحساب بنجاح.");
    } catch (error) {
      setProfileError(getErrorMessage(error));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const submitPassword = async (event) => {
    event.preventDefault();
    if (isChangingPassword) return;
    setPasswordError("");
    setPasswordMessage("");
    if (password.newPassword.length < 8) {
      setPasswordError("يجب أن تتكون كلمة المرور الجديدة من 8 أحرف على الأقل.");
      return;
    }
    if (password.newPassword !== password.confirmation) {
      setPasswordError("تأكيد كلمة المرور غير مطابق.");
      return;
    }

    setIsChangingPassword(true);
    try {
      await changePassword(password.currentPassword, password.newPassword);
      setPassword({ currentPassword: "", newPassword: "", confirmation: "" });
      setPasswordMessage("تم تحديث كلمة المرور بنجاح.");
    } catch (error) {
      setPasswordError(getErrorMessage(error));
    } finally {
      setIsChangingPassword(false);
    }
  };

  const signOut = () => {
    clearActiveWorkshop();
    logout();
    navigate("/account-type", { replace: true });
  };

  return (
    <div className="workshop-account-page" dir="rtl">
      <WorkshopNavigation activePage="account" />
      <main className="workshop-account-main">
        <header className="workshop-account-heading">
          <div>
            <h1>حساب الورشة</h1>
            <p>تحديث بيانات المستخدم وكلمة المرور من الخادم.</p>
          </div>
          <span><i /> حالة اعتماد الورشة غير متاحة</span>
        </header>

        <div className="workshop-account-grid">
          <div className="workshop-account-primary">
            <section className="workshop-account-panel">
              <header>
                <h2><UserRound size={14} /> بيانات المستخدم</h2>
                <span>الحساب الحالي</span>
              </header>
              <form className="workshop-account-profile-form" onSubmit={saveProfile}>
                <label>
                  الاسم الكامل
                  <input name="fullName" value={profile.fullName} onChange={updateProfileField} required maxLength={100} />
                </label>
                <label>
                  رقم الهاتف
                  <input name="phone" type="tel" value={profile.phone} onChange={updateProfileField} required maxLength={20} />
                </label>
                <label>
                  البريد الإلكتروني (اختياري)
                  <input name="email" type="email" value={profile.email} onChange={updateProfileField} maxLength={255} />
                </label>
                <div>
                  <button className="is-primary" type="submit" disabled={isSavingProfile}>
                    {isSavingProfile ? "جارٍ الحفظ..." : "حفظ البيانات"}
                  </button>
                </div>
                {profileMessage && <p className="workshop-account-notice" role="status">{profileMessage}</p>}
                {profileError && <p className="workshop-account-error" role="alert">{profileError}</p>}
              </form>
            </section>

            <section className="workshop-account-panel">
              <header>
                <h2><Store size={14} /> ملف الورشة</h2>
                <span>غير متاح عبر API</span>
              </header>
              <p className="workshop-account-unavailable">
                لا يوفر Backend الحالي واجهة لقراءة أو تعديل اسم الورشة وعنوانها وحالة اعتمادها. لم يتم حفظ هذه البيانات محلياً على أنها بيانات معتمدة.
              </p>
            </section>
          </div>

          <div className="workshop-account-secondary">
            <section className="workshop-account-panel">
              <header>
                <h2><KeyRound size={14} /> تغيير كلمة المرور</h2>
                <ShieldCheck size={14} aria-hidden="true" />
              </header>
              <form className="workshop-account-password-form" onSubmit={submitPassword}>
                <label>
                  كلمة المرور الحالية
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={password.currentPassword}
                    onChange={(event) => setPassword((current) => ({ ...current, currentPassword: event.target.value }))}
                    required
                  />
                </label>
                <label>
                  كلمة المرور الجديدة
                  <input
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    value={password.newPassword}
                    onChange={(event) => setPassword((current) => ({ ...current, newPassword: event.target.value }))}
                    required
                  />
                </label>
                <label>
                  تأكيد كلمة المرور الجديدة
                  <input
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    value={password.confirmation}
                    onChange={(event) => setPassword((current) => ({ ...current, confirmation: event.target.value }))}
                    required
                  />
                </label>
                {passwordMessage && <p className="workshop-account-notice" role="status">{passwordMessage}</p>}
                {passwordError && <p className="workshop-account-error" role="alert">{passwordError}</p>}
                <div>
                  <button className="is-primary" type="submit" disabled={isChangingPassword}>
                    {isChangingPassword ? "جارٍ التحديث..." : "تحديث كلمة المرور"}
                  </button>
                </div>
              </form>
            </section>

            <section className="workshop-account-panel workshop-account-logout">
              <header><h2><LogOut size={14} /> الجلسة</h2></header>
              <p>سيتم إنهاء الجلسة الحالية وإزالة محدد حساب الورشة من هذا الجهاز.</p>
              <button type="button" onClick={signOut}>تسجيل الخروج</button>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
