import React, { useState, useCallback, useMemo } from 'react';
import { translations } from '../translations';
import { LanguageContext, Language } from './LanguageContextCore';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('lark-language') as Language) || 'en';
  });

  const setLanguage = useCallback((lang: Language) => {
    localStorage.setItem('lark-language', lang);
    setLanguageState(lang);
  }, []);
  
  const t = useCallback((key: string): string => {
    return translations[key]?.[language] || key;
  }, [language]);
  
  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};
