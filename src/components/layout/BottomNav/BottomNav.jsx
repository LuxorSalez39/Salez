import { NavLink } from "react-router-dom";

import {
  House,
  Compass,
  Store,
  MapPin,
} from "lucide-react";

import "./BottomNav.css";

const BottomNav = ({ language }) => {
  const isArabic = language === "ar";

  const navigation = [
    {
      label: isArabic ? "الرئيسية" : "Home",
      path: "/",
      Icon: House,
    },
    {
      label: isArabic ? "اكتشف" : "Explore",
      path: "/explore",
      Icon: Compass,
    },
    {
      label: isArabic ? "المتاجر" : "Stores",
      path: "/stores",
      Icon: Store,
    },
    {
      label: isArabic ? "الخريطة" : "Map",
      path: "/map",
      Icon: MapPin,
    },
  ];

  return (
    <nav
      className="bottom-nav"
      aria-label={isArabic ? "التنقل الرئيسي" : "Main navigation"}
    >
      <div className="bottom-nav__container">

        {navigation.map(({ label, path, Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `bottom-nav__item ${
                isActive ? "bottom-nav__item--active" : ""
              }`
            }
          >
            <Icon size={21} strokeWidth={1.8} />

            <span className="bottom-nav__label">
              {label}
            </span>
          </NavLink>
        ))}

      </div>
    </nav>
  );
};

export default BottomNav;