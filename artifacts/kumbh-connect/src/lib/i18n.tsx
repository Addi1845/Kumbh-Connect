import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { translateText } from "@workspace/api-client-react";

type Lang = "en" | "hi" | "mr";

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (text: string) => string;
}

const I18nContext = createContext<I18nCtx | null>(null);

const cache: Record<Lang, Record<string, string>> = { en: {}, hi: {}, mr: {} };
const inflight = new Map<string, Promise<void>>();

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(
    () => (localStorage.getItem("kc_lang") as Lang) || "en",
  );
  const [, force] = useState(0);

  const setLang = useCallback((l: Lang) => {
    localStorage.setItem("kc_lang", l);
    setLangState(l);
  }, []);

  const t = useCallback(
    (text: string) => {
      if (lang === "en" || !text) return text;
      const cached = cache[lang][text];
      if (cached) return cached;
      const key = `${lang}::${text}`;
      if (!inflight.has(key)) {
        const p = (async () => {
          try {
            const res = await translateText({ text, targetLang: lang });
            cache[lang][text] = (res as any).translated || text;
          } catch {
            cache[lang][text] = text;
          } finally {
            force((n) => n + 1);
            inflight.delete(key);
          }
        })();
        inflight.set(key, p);
      }
      return text;
    },
    [lang],
  );

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be inside I18nProvider");
  return ctx;
}
