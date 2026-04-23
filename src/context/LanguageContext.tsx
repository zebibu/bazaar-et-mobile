import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { translations, type Lang, type Translations } from '../constants/i18n';
import { preferenceStore } from '../utils/storage';

interface LanguageContextType {
  lang:    Lang;
  t:       Translations;
  setLang: (lang: Lang) => void;
  toggle:  () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');
  const t = translations[lang] as Translations;

  useEffect(() => {
    preferenceStore.getLanguage().then((saved) => {
      if (saved === 'en' || saved === 'am') {
        setLang(saved);
      }
    });
  }, []);

  const setLanguage = (nextLang: Lang) => {
    setLang(nextLang);
    void preferenceStore.saveLanguage(nextLang);
  };

  const toggle = () => {
    const nextLang = lang === 'en' ? 'am' : 'en';
    setLanguage(nextLang);
  };

  return (
    <LanguageContext.Provider value={{ lang, t, setLang: setLanguage, toggle }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used within LanguageProvider');
  return ctx;
}
