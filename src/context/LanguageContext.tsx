import React, { createContext, useContext } from 'react';
import { en } from '../translations/en';

interface LanguageContextType {
  lang: 'en';
  t: typeof en;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'en',
  t: en
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <LanguageContext.Provider value={{ lang: 'en', t: en }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  return useContext(LanguageContext);
};
