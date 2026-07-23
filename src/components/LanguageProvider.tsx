"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Lang = "en" | "id";

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggle: () => void;
}

const LanguageContext = createContext<LangCtx>({
  lang: "id",
  setLang: () => {},
  toggle: () => {},
});

const STORAGE_KEY = "bv_lang";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("id");

  useEffect(() => {
    // Initialise locale from storage once on mount (SSR-safe; default "id").
    let next: Lang = "id";
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "id") {
        next = saved;
      } else {
        const nav = (typeof navigator !== "undefined" ? navigator.language : "").toLowerCase();
        next = nav.startsWith("en") ? "en" : "id";
      }
    } catch {
      /* keep default */
    }
    // One intentional mount-time setState — the rule's concern (cascading
    // renders) does not apply to a one-shot init from localStorage.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLangState(next);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const toggle = useCallback(() => setLang(lang === "id" ? "en" : "id"), [lang, setLang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggle }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang(): LangCtx {
  return useContext(LanguageContext);
}
