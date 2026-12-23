import { Search, ShoppingCart, LayoutDashboard, Menu, X, Store } from 'lucide-react';
import { useState } from 'react';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/constants';
import { href } from '@/lib/router';
import { useLanguage } from '@/lib/i18n';

export function Header() {
  const [open, setOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  const links = [
    { to: '/', label: t('home') },
    { to: '/listings', label: t('listings') },
    { to: '/post', label: t('post') },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">
          <a href={href('/')} className="flex items-center gap-2 shrink-0">
            <span className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Store className="w-5 h-5" />
            </span>
            <span className="leading-tight">
              <span className="block font-bold text-lg text-stone-900">{SITE_NAME}</span>
              <span className="hidden sm:block text-[11px] text-stone-500">{t('tagline')}</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <a
                key={l.to}
                href={href(l.to)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-100 hover:text-emerald-700 transition-colors"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="site-language">{t('language')}</label>
            <select id="site-language" value={language} onChange={(e) => setLanguage(e.target.value as 'ar' | 'fr' | 'en')} className="h-9 max-w-[92px] rounded-lg border border-stone-200 bg-white px-2 text-xs font-semibold text-stone-700 focus:outline-none focus:ring-2 focus:ring-emerald-500" aria-label={t('language')}>
              <option value="ar">العربية</option><option value="fr">Français</option><option value="en">English</option>
            </select>
            <a
              href={href('/admin')}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-800 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              {t('admin')}
            </a>
            <a
              href={href('/post')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">{t('sell')}</span>
              <span className="sm:hidden">{t('sellShort')}</span>
            </a>
            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-stone-700 hover:bg-stone-100"
              aria-label={t('menu')}
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-1">
          {[...links, { to: '/admin', label: t('admin') }].map((l) => (
            <a
              key={l.to}
              href={href(l.to)}
              onClick={() => setOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-100"
            >
              {l.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}

export function SearchBar({ initial = '' }: { initial?: string }) {
  const { t, language } = useLanguage();
  const isRtl = language === 'ar';
  const [term, setTerm] = useState(initial);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        window.location.hash = term.trim() ? `/listings?q=${encodeURIComponent(term.trim())}` : '/listings';
      }}
      className="flex w-full"
    >
      <div className="relative flex-1">
        <Search className={`absolute ${isRtl ? "right-3" : "left-3"} top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400`} />
        <input
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className={`w-full h-11 ${isRtl ? "pr-10 pl-3 rounded-r-xl border-l-0" : "pl-10 pr-3 rounded-l-xl border-r-0"} border border-stone-300 bg-white text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500`}
        />
      </div>
      <button
        type="submit"
        className={`h-11 px-5 ${isRtl ? "rounded-l-xl" : "rounded-r-xl"} bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 transition-colors`}
      >
        {t('search')}
      </button>
    </form>
  );
}

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="mt-16 bg-stone-900 text-stone-300">
      <div className="max-w-6xl mx-auto px-4 py-10 grid gap-8 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Store className="w-4 h-4" />
            </span>
            <span className="font-bold text-white text-lg">{SITE_NAME}</span>
          </div>
          <p className="text-sm leading-relaxed text-stone-400">{SITE_TAGLINE}</p>
          <div className="flex gap-4 mt-4 text-white text-sm underline">
            <a href="https://www.facebook.com/share/1NJvyVdHL7/" target="_blank" rel="noreferrer">{t('facebook')}</a>
            <a href="https://www.instagram.com/liona5833?jplx=MXI4bm02cTk4aHJqNQ==" target="_blank" rel="noreferrer">{t('instagram')}</a>
            <a href="https://vt.tiktok.com/ZSGWMA9QP/">{t('tiktok')}</a>
            <a href="https://wa.me/213793599508">{t('whatsapp')}</a>
          </div>
        </div>
        <div>
          <h3 className="font-semibold text-white mb-3">{t('quickLinks')}</h3>
          <ul className="space-y-2 text-sm">
            <li><a className="hover:text-emerald-400 transition-colors" href={href('/')}>{t('home')}</a></li>
            <li><a className="hover:text-emerald-400 transition-colors" href={href('/listings')}>{t('listings')}</a></li>
            <li><a className="hover:text-emerald-400 transition-colors" href={href('/post')}>{t('newAd')}</a></li>
            <li><a className="hover:text-emerald-400 transition-colors" href={href('/admin')}>{t('admin')}</a></li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-white mb-3">{t('note')}</h3>
          <p className="text-sm leading-relaxed text-stone-400">
            {t('footerNote')}
          </p>
        </div>
      </div>
      <div className="border-t border-stone-800 py-4 text-center text-xs text-stone-500">
        {SITE_NAME} © {new Date().getFullYear()} — {t('rights')}
      </div>
    </footer>
  );
}
