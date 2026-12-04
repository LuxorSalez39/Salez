import { Link, NavLink } from "react-router-dom";

import {
  Search,
  Sun,
  Moon,
  Languages,
} from "lucide-react";

import "./Header.css";

const Header = ({
  language,
  theme,
  onToggleLanguage,
  onToggleTheme,
}) => {
  const isArabic = language === "ar";

  const navigation = [
    {
      label: isArabic ? "الرئيسية" : "Home",
      path: "/",
    },
    {
      label: isArabic ? "اكتشف العروض" : "Explore",
      path: "/explore",
    },
    {
      label: isArabic ? "المتاجر" : "Stores",
      path: "/stores",
    },
    {
      label: isArabic ? "الخريطة" : "Map",
      path: "/map",
    },
  ];

  return (
    <header className="app-header">
      <div className="app-header__container container">

        {/* Brand */}
        <Link to="/" className="app-header__brand">
          {/* Replace with your supplied logo */}
          <span className="app-header__wordmark">
            SALEZ
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          className="app-header__navigation"
          aria-label={isArabic ? "القائمة الرئيسية" : "Main navigation"}
        >
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `app-header__link ${
                  isActive ? "app-header__link--active" : ""
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Header actions */}
        <div className="app-header__actions">

          <Link
            to="/explore"
            className="app-header__icon-button app-header__search"
            aria-label={isArabic ? "ابحث عن العروض" : "Search deals"}
            title={isArabic ? "ابحث" : "Search"}
          >
            <Search size={19} />
          </Link>

          <button
            type="button"
            className="app-header__icon-button"
            onClick={onToggleLanguage}
            aria-label={
              isArabic ? "Switch to English" : "التبديل إلى العربية"
            }
            title={isArabic ? "English" : "العربية"}
          >
            <Languages size={19} />

            <span className="app-header__language-label">
              {isArabic ? "EN" : "ع"}
            </span>
          </button>

          <button
            type="button"
            className="app-header__icon-button"
            onClick={onToggleTheme}
            aria-label={
              theme === "light"
                ? "Enable dark mode"
                : "Enable light mode"
            }
            title={theme === "light" ? "Dark mode" : "Light mode"}
          >
            {theme === "light" ? (
              <Moon size={19} />
            ) : (
              <Sun size={19} />
            )}
          </button>

        </div>
      </div>
    </header>
  );
};

export default Header;