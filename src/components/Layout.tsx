import { Search, ShoppingCart, LayoutDashboard, Menu, X, Store } from 'lucide-react';
import { useState } from 'react';
import { SOCIAL_LINKS, SITE_NAME, SITE_TAGLINE } from '@/lib/constants';
import { href } from '@/lib/router';

export function Header() {
  const [open, setOpen] = useState(false);

  const links = [
    { to: '/', label: 'الرئيسية' },
    { to: '/listings', label: 'كل الإعلانات' },
    { to: '/post', label: 'نشر إعلان' },
    { to: '/promote', label: 'روّج لموقعك' },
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
              <span className="hidden sm:block text-[11px] text-stone-500">{SITE_TAGLINE}</span>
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
            <a
              href={href('/admin')}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-800 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              لوحة الإدارة
            </a>
            <a
              href={href('/post')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">بيع منتجك</span>
              <span className="sm:hidden">بيع</span>
            </a>
            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-stone-700 hover:bg-stone-100"
              aria-label="القائمة"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-1">
          {[...links, { to: '/admin', label: 'لوحة الإدارة' }].map((l) => (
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
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
        <input
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="ابحث عن منتج… (هاتف، سيارة، أثاث…)"
          className="w-full h-11 pr-10 pl-3 rounded-r-xl border border-stone-300 border-l-0 bg-white text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
        />
      </div>
      <button
        type="submit"
        className="h-11 px-5 rounded-l-xl bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 transition-colors"
      >
        بحث
      </button>
    </form>
  );
}

export function Footer() {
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
        </div>
        <div>
          <h3 className="font-semibold text-white mb-3">روابط سريعة</h3>
          <ul className="space-y-2 text-sm">
            <li><a className="hover:text-emerald-400 transition-colors" href={href('/')}>الرئيسية</a></li>
            <li><a className="hover:text-emerald-400 transition-colors" href={href('/listings')}>كل الإعلانات</a></li>
            <li><a className="hover:text-emerald-400 transition-colors" href={href('/post')}>نشر إعلان جديد</a></li>
            <li><a className="hover:text-emerald-400 transition-colors" href={href('/promote')}>روّج لموقعك</a></li>
            <li><a className="hover:text-emerald-400 transition-colors" href={href('/privacy')}>سياسة الخصوصية</a></li>
            <li><a className="hover:text-emerald-400 transition-colors" href={href('/admin')}>لوحة الإدارة</a></li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-white mb-3">ملاحظة</h3>
          <p className="text-sm leading-relaxed text-stone-400">
            كل الإعلانات تُراجع من طرف فريق الإدارة قبل النشر. التواصل والاتفاق يتم مباشرة بين البائع والمشتري عبر واتساب.
          </p>
          <div className="flex flex-wrap gap-2 mt-4">
            {SOCIAL_LINKS.facebook && <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noreferrer" className="text-xs px-3 py-1.5 rounded-lg bg-stone-800 hover:text-emerald-400">Facebook</a>}
            {SOCIAL_LINKS.instagram && <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noreferrer" className="text-xs px-3 py-1.5 rounded-lg bg-stone-800 hover:text-emerald-400">Instagram</a>}
            {SOCIAL_LINKS.tiktok && <a href={SOCIAL_LINKS.tiktok} target="_blank" rel="noreferrer" className="text-xs px-3 py-1.5 rounded-lg bg-stone-800 hover:text-emerald-400">TikTok</a>}
            {SOCIAL_LINKS.whatsapp && <a href={SOCIAL_LINKS.whatsapp} target="_blank" rel="noreferrer" className="text-xs px-3 py-1.5 rounded-lg bg-stone-800 hover:text-emerald-400">WhatsApp</a>}
          </div>
        </div>
      </div>
      <div className="border-t border-stone-800 py-4 text-center text-xs text-stone-500">
        {SITE_NAME} © {new Date().getFullYear()} — جميع الحقوق محفوظة
      </div>
    </footer>
  );
}
