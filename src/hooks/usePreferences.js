import { useEffect, useState } from "react";

export const usePreferences = () => {
  const [language, setLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem("salez-language");

    return savedLanguage === "en" ? "en" : "ar";
  });

  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("salez-theme");

    return savedTheme === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

    localStorage.setItem("salez-language", language);
  }, [language]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    localStorage.setItem("salez-theme", theme);
  }, [theme]);

  const toggleLanguage = () => {
    setLanguage((current) => (current === "ar" ? "en" : "ar"));
  };

  const toggleTheme = () => {
    setTheme((current) => (current === "light" ? "dark" : "light"));
  };

  return {
    language,
    theme,
    toggleLanguage,
    toggleTheme,
  };
};