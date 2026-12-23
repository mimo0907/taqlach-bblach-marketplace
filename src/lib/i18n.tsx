import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Language = 'ar' | 'fr' | 'en';

const messages = {
  ar: {
    home: 'الرئيسية', listings: 'كل الإعلانات', post: 'نشر إعلان',
    admin: 'لوحة الإدارة', sell: 'بيع منتجك', sellShort: 'بيع',
    menu: 'القائمة', searchPlaceholder: 'ابحث عن منتج… (هاتف، سيارة، أثاث…)',
    search: 'بحث', facebook: 'فيسبوك', instagram: 'إنستغرام',
    tiktok: 'تيك توك', whatsapp: 'واتساب', quickLinks: 'روابط سريعة',
    newAd: 'نشر إعلان جديد', note: 'ملاحظة',
    footerNote: 'كل الإعلانات تُراجع من طرف فريق الإدارة قبل النشر. التواصل والاتفاق يتم مباشرة بين البائع والمشتري عبر واتساب.',
    rights: 'جميع الحقوق محفوظة', language: 'اللغة', filter: 'تصفية:', all: 'الكل', wilaya: 'الولاية:', allWilayas: 'كل الولايات', searchResults: 'نتائج البحث عن:', inCategory: 'في:', adCount: 'إعلان', noMatches: 'ما لقيناش إعلانات بهاد المواصفات', tryOther: 'جرّب كلمة بحث أخرى أو غيّر التصنيف / الولاية.', loadListingsError: 'تعذر تحميل الإعلانات. حاول مجدداً.',
  },
  fr: {
    home: 'Accueil', listings: 'Toutes les annonces', post: 'Publier une annonce',
    admin: 'Administration', sell: 'Vendre votre produit', sellShort: 'Vendre',
    menu: 'Menu', searchPlaceholder: 'Rechercher un produit… (téléphone, voiture, meubles…)',
    search: 'Rechercher', facebook: 'Facebook', instagram: 'Instagram',
    tiktok: 'TikTok', whatsapp: 'WhatsApp', quickLinks: 'Liens rapides',
    newAd: 'Publier une nouvelle annonce', note: 'Remarque',
    footerNote: 'Toutes les annonces sont vérifiées par l’équipe avant publication. Le vendeur et l’acheteur communiquent directement via WhatsApp.',
    rights: 'Tous droits réservés', language: 'Langue', filter: 'Filtrer :', all: 'Tout', wilaya: 'Wilaya :', allWilayas: 'Toutes les wilayas', searchResults: 'Résultats pour :', inCategory: 'Dans :', adCount: 'annonces', noMatches: 'Aucune annonce ne correspond à ces critères', tryOther: 'Essayez un autre mot-clé ou modifiez la catégorie / wilaya.', loadListingsError: 'Impossible de charger les annonces. Réessayez.',
  },
  en: {
    home: 'Home', listings: 'All listings', post: 'Post an ad',
    admin: 'Admin panel', sell: 'Sell your product', sellShort: 'Sell',
    menu: 'Menu', searchPlaceholder: 'Search for a product… (phone, car, furniture…)',
    search: 'Search', facebook: 'Facebook', instagram: 'Instagram',
    tiktok: 'TikTok', whatsapp: 'WhatsApp', quickLinks: 'Quick links',
    newAd: 'Post a new ad', note: 'Note',
    footerNote: 'All listings are reviewed by the admin team before publication. Buyers and sellers communicate directly through WhatsApp.',
    rights: 'All rights reserved', language: 'Language', filter: 'Filter:', all: 'All', wilaya: 'Wilaya:', allWilayas: 'All wilayas', searchResults: 'Search results for:', inCategory: 'In:', adCount: 'listings', noMatches: 'No listings match these criteria', tryOther: 'Try another search term or change the category / wilaya.', loadListingsError: 'Could not load listings. Please try again.',
  },
} as const;

type MessageKey = keyof typeof messages.ar;
type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: MessageKey) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('taqlach_lang');
      return saved === 'fr' || saved === 'en' || saved === 'ar' ? saved : 'ar';
    } catch {
      return 'ar';
    }
  });

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('taqlach_lang', language);
    } catch {
      // Keep the selected language for this session if storage is unavailable.
    }
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => ({
    language,
    setLanguage: setLanguageState,
    t: (key) => messages[language][key],
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
