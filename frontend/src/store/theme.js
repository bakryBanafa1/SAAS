import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'light',
      language: 'en',
      direction: 'ltr',

      setTheme: (theme) => {
        document.documentElement.classList.remove('light', 'dark');
        document.documentElement.classList.add(theme);
        set({ theme });
      },

      toggleTheme: () => {
        const newTheme = get().theme === 'light' ? 'dark' : 'light';
        get().setTheme(newTheme);
      },

      setLanguage: (language) => {
        const direction = language === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.dir = direction;
        document.documentElement.lang = language;
        set({ language, direction });
      },

      toggleLanguage: () => {
        const newLang = get().language === 'en' ? 'ar' : 'en';
        get().setLanguage(newLang);
      },
    }),
    {
      name: 'theme-storage',
    }
  )
);
