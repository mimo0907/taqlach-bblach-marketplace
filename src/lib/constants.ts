import type { Listing, Order } from './types';

export const SITE_NAME = 'التقلاق ببلاش';
export const SITE_TAGLINE = 'سوق إلكتروني جزائري مجاني — بيع واشري بلا تسجيل ولا حساب';

export const WILAYAS = [
  'أدرار', 'الشلف', 'الأغواط', 'أم البواقي', 'باتنة', 'بجاية', 'بسكرة', 'بشار', 'البليدة',
  'البويرة', 'تمنراست', 'تبسة', 'تلمسان', 'تيارت', 'تيزي وزو', 'الجزائر', 'الجلفة', 'جيجل',
  'سطيف', 'سعيدة', 'سكيكدة', 'سيدي بلعباس', 'عنابة', 'قالمة', 'قسنطينة', 'المدية', 'مستغانم',
  'المسيلة', 'معسكر', 'ورقلة', 'وهران', 'البيض', 'إليزي', 'برج بوعريريج', 'بومرداس', 'الطارف',
  'تندوف', 'تيسمسيلت', 'الوادي', 'خنشلة', 'سوق أهراس', 'تيبازة', 'ميلة', 'عين الدفلى', 'النعامة',
  'عين تموشنت', 'غرداية', 'غليزان',
  'تيميمون', 'برج باجي مختار', 'أولاد جلال', 'بني عباس', 'إن صالح', 'إن قزام', 'تقرت', 'جانت',
  'المغير', 'المنيعة',
  'آفلو', 'بريكة', 'القنطرة', 'بوسعادة', 'بئر العاتر', 'العريشة', 'قصر الشلالة', 'عين وسارة',
  'مسعد', 'قصر البخاري', 'الأبيض سيدي الشيخ',
];

export const formatPrice = (price: number | null | undefined): string => {
  if (price === null || price === undefined) return 'السعر غير محدد';
  return `${new Intl.NumberFormat('ar-DZ').format(price)} دج`;
};

export const formatDate = (iso: string): string => {
  try {
    return new Intl.DateTimeFormat('ar-DZ', { dateStyle: 'medium' }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
};

export const SOCIAL_LINKS = {
  facebook: (import.meta.env.VITE_FACEBOOK_URL as string | undefined)?.trim() || 'https://www.facebook.com/share/1EmSDA5iTG/',
  instagram: (import.meta.env.VITE_INSTAGRAM_URL as string | undefined)?.trim() || 'https://www.instagram.com/ran698ia',
  tiktok: (import.meta.env.VITE_TIKTOK_URL as string | undefined)?.trim() || 'https://vt.tiktok.com/ZSGWMA9QP/',
  whatsapp: (import.meta.env.VITE_WHATSAPP_URL as string | undefined)?.trim() || 'https://wa.me/213793599508',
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
        order.note ? `ملاحظة: ${order.note}` : '',
      ]
    : [`السلام عليكم، بغيت نستفسر على: ${listing.title}`];
  return `https://wa.me/${normalized}?text=${encodeURIComponent(lines.filter(Boolean).join('\n'))}`;
};
