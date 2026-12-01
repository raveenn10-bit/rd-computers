'use client';

import Script from 'next/script';
import { Languages } from 'lucide-react';
import { useEffect, useState } from 'react';

type TranslateElementConstructor = new (
  options: { pageLanguage: string; includedLanguages: string; autoDisplay: boolean },
  elementId: string
) => void;

declare global {
  interface Window {
    google?: { translate?: { TranslateElement?: TranslateElementConstructor } };
    googleTranslateElementInit?: () => void;
  }
}

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const [language, setLanguage] = useState<'en' | 'si'>('en');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('rd-language');
    if (saved === 'si') setLanguage('si');
  }, []);

  const initialise = () => {
    if (!window.google?.translate?.TranslateElement) return;
    const host = document.getElementById('rd-google-translate');
    if (host && !host.hasChildNodes()) {
      new window.google.translate.TranslateElement(
        { pageLanguage: 'en', includedLanguages: 'en,si', autoDisplay: false },
        'rd-google-translate'
      );
    }
    setReady(true);
    const saved = localStorage.getItem('rd-language');
    if (saved === 'si') setTimeout(() => choose('si'), 450);
  };

  const choose = (next: 'en' | 'si') => {
    setLanguage(next);
    localStorage.setItem('rd-language', next);
    document.documentElement.lang = next === 'si' ? 'si-LK' : 'en-LK';

    const select = document.querySelector<HTMLSelectElement>('.goog-te-combo');
    if (select) {
      select.value = next;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }

    if (next === 'en') {
      document.cookie = 'googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
      document.cookie = 'googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.rdcomputers.lk';
    }
  };

  useEffect(() => {
    window.googleTranslateElementInit = initialise;
    if (window.google?.translate?.TranslateElement) initialise();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Script
        id="rd-google-translate-script"
        src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
        strategy="afterInteractive"
        onLoad={initialise}
      />
      <div id="rd-google-translate" className="sr-only" aria-hidden="true" />
      <div className={`notranslate inline-flex items-center rounded-xl border border-gray-200 bg-white p-1 shadow-sm ${compact ? 'w-full justify-between' : ''}`} translate="no">
        {!compact && <Languages className="mx-1.5 h-4 w-4 text-[#D71920]" aria-hidden />}
        <button type="button" onClick={() => choose('en')} aria-pressed={language === 'en'}
          className={`min-h-8 rounded-lg px-2.5 text-xs font-bold transition ${language === 'en' ? 'bg-[#101114] text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
          EN
        </button>
        <button type="button" onClick={() => choose('si')} aria-pressed={language === 'si'}
          className={`min-h-8 rounded-lg px-2.5 text-xs font-bold transition ${language === 'si' ? 'bg-[#D71920] text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
          සිං
        </button>
        {!ready && <span className="sr-only">Translator loading</span>}
      </div>
    </>
  );
}
