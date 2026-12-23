import type { Listing, Order } from './types';
import type { Language } from './i18n';

export const SITE_NAME = 'التقلاش ببلاش';
export const SITE_TAGLINE = 'سوق إلكتروني جزائري مجاني — بيع واشري بلا تسجيل ولا حساب';

export const WILAYAS = [
  'أدرار', 'الشلف', 'الأغواط', 'أم البواقي', 'باتنة', 'بجاية', 'بسكرة', 'بشار', 'البليدة',
  'البويرة', 'تمنراست', 'تبسة', 'تلمسان', 'تيارت', 'تيزي وزو', 'الجزائر', 'الجلفة', 'جيجل',
  'سطيف', 'سعيدة', 'سكيكدة', 'سيدي بلعباس', 'عنابة', 'قالمة', 'قسنطينة', 'المدية', 'مستغانم',
  'المسيلة', 'معسكر', 'ورقلة', 'وهران', 'البيض', 'إليزي', 'برج بوعريريج', 'بومرداس', 'الطارف',
  'تندوف', 'تيسمسيلت', 'الوادي', 'خنشلة', 'سوق أهراس', 'تيبازة', 'ميلة', 'عين الدفلى', 'النعامة',
  'عين تموشنت', 'غرداية', 'غليزان',
];

export const formatPrice = (price: number | null | undefined, language: Language = 'ar'): string => {
  if (price === null || price === undefined) return language === 'ar' ? 'السعر غير محدد' : language === 'fr' ? 'Prix non précisé' : 'Price not specified';
  const locale = language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-DZ' : 'en-DZ';
  const unit = language === 'ar' ? 'دج' : language === 'fr' ? 'DA' : 'DZD';
  return `${new Intl.NumberFormat(locale).format(price)} ${unit}`;
};

export const formatDate = (iso: string, language: Language = 'ar'): string => {
  try {
    const locale = language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-DZ' : 'en-DZ';
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
};

export const wilayaCode = (wilaya: string | null | undefined): string => {
  if (!wilaya) return '';
  const idx = WILAYAS.indexOf(wilaya);
  return idx >= 0 ? String(idx + 1).padStart(2, '0') : '';
};

export const whatsappLink = (phone: string, listing: Pick<Listing, 'title' | 'price'>, order?: Order): string => {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.startsWith('213')
    ? digits
    : `213${digits.replace(/^0+/, '')}`;
  const lines = order
    ? [
        `السلام عليكم، أنا ${order.buyer_name}`,
        `بغيت نطلب هذا المنتج: ${listing.title}`,
        `الكمية: ${order.quantity}`,
        order.buyer_wilaya ? `الولاية: ${order.buyer_wilaya}` : '',
        order.buyer_municipality ? `البلدية: ${order.buyer_municipality}` : '',
        order.buyer_address ? `العنوان: ${order.buyer_address}` : '',
        order.delivery_method ? `طريقة التوصيل: ${order.delivery_method === 'seller' ? 'البائع' : 'شركة توصيل يختارها البائع'}` : '',
        order.note ? `ملاحظة: ${order.note}` : '',
      ]
    : [`السلام عليكم، بغيت نستفسر على: ${listing.title}`];
  return `https://wa.me/${normalized}?text=${encodeURIComponent(lines.filter(Boolean).join('\n'))}`;
};
