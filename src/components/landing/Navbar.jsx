import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "../../assets/images/Group (1).svg";

const links = [
  { name: "الرئيسية", href: "#home" },
  { name: "الخدمات", href: "#services" },
  { name: "من نحن", href: "#about" },
  { name: "لمن نقدم", href: "#clients" },
  { name: "كيف نعمل", href: "#how-it-works" },
  { name: "القطع الجاهزة", href: "#products" },
  { name: "دليل القياس", href: "#measurement" },
];

export default function Navbar() {
  const [activeHref, setActiveHref] = useState("#home");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const header = document.querySelector(".landing-header");
    if (!header) return undefined;

    const sections = links
      .map(({ href }) => document.querySelector(href))
      .filter(Boolean);

    const updateScrollMargin = () => {
      const headerHeight = header.getBoundingClientRect().height;
      sections.forEach((section) => {
        section.style.scrollMarginTop = `${headerHeight}px`;
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const currentSection = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (first, second) =>
              first.boundingClientRect.top - second.boundingClientRect.top,
          )[0];

        if (currentSection) setActiveHref(`#${currentSection.target.id}`);
      },
      { rootMargin: "-30% 0px -65% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));

    const resizeObserver = new ResizeObserver(updateScrollMargin);
    resizeObserver.observe(header);
    updateScrollMargin();

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      sections.forEach((section) =>
        section.style.removeProperty("scroll-margin-top"),
      );
    };
  }, []);

  const selectLink = (href) => {
    setActiveHref(href);
    setMenuOpen(false);
  };

  const renderLinks = (mobile = false) => links.map((link) => {
    const isActive = activeHref === link.href;
    return (
      <a
        key={link.href}
        href={link.href}
        onClick={() => selectLink(link.href)}
        aria-current={isActive ? "page" : undefined}
        className={`landing-nav-link${isActive ? " is-active" : ""}${mobile ? " is-mobile-link" : ""}`}
      >
        {link.name}
      </a>
    );
  });

  return (
    <header className="landing-header">
      <nav className="landing-nav" dir="rtl" aria-label="التنقل الرئيسي">
        <a
          href="#home"
          onClick={() => selectLink("#home")}
          className="landing-brand"
          aria-label="قطعة ناقصة للطباعة ثلاثية الأبعاد - الرئيسية"
        >
          <img src={logo} alt="" />
          <span>
            <strong>قطعة ناقصة</strong>
            <small>للطباعة ثلاثية الأبعاد</small>
          </span>
        </a>

        <div className="landing-desktop-nav" aria-label="روابط الصفحة">
          {renderLinks()}
        </div>

        <div className="landing-nav-actions">
          <Link className="landing-login-link" to="/account-type">
            تسجيل الدخول
          </Link>
          <button
            type="button"
            className="landing-menu-button"
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-navigation"
        className={`landing-mobile-nav${menuOpen ? " is-open" : ""}`}
        dir="rtl"
      >
        {renderLinks(true)}
      </div>
    </header>
  );
}
