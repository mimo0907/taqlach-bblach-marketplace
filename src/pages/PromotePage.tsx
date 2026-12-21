import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Facebook, Instagram, Loader2, MessageCircle, Share2, Send } from 'lucide-react';
import { createPromotionRequest } from '@/lib/api';
import { SOCIAL_LINKS } from '@/lib/constants';
import { copyText, facebookShareUrl, whatsappShareUrl } from '@/lib/share';

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M16.7 5.2c-.8-.5-1.4-1.3-1.6-2.2h-2.8v13.1a3.1 3.1 0 1 1-2.7-3.1v-2.9a6 6 0 1 0 5.5 6V9.2c1.3.9 2.8 1.4 4.5 1.4V7.8c-.9 0-2-.2-2.9-.8v-1.8Z" />
  </svg>
);

export function PromotePage() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    platform: 'facebook' as 'facebook' | 'instagram' | 'tiktok' | 'whatsapp',
    listing_id: '',
    note: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [siteUrl, setSiteUrl] = useState('');

  useEffect(() => {
    setSiteUrl(`${window.location.origin}${window.location.pathname}`);
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await createPromotionRequest({
        name: form.name.trim(),
        phone: form.phone.trim(),
        platform: form.platform,
        listing_id: form.listing_id.trim() || null,
        note: form.note.trim(),
      });
      setSent(true);
    } catch {
      setError('تعذر إرسال طلب الترويج حالياً. حاول مجدداً أو تواصل عبر واتساب.');
    } finally {
      setSubmitting(false);
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'التقلاق ببلاش', text: 'اكتشف السوق الجزائري بلا تسجيل', url: siteUrl });
        return;
      } catch {
        return;
      }
    }
    setCopied(await copyText(siteUrl));
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-white rounded-3xl border border-stone-200 p-6 md:p-8">
        <h1 className="text-2xl font-extrabold text-stone-900">روّج لموقعك أو إعلانك</h1>
        <p className="text-sm text-stone-500 mt-2">شارك الموقع أو أرسل طلباً للترويج عبر حساباتنا.</p>
        <p className="mt-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs leading-relaxed text-amber-900">
          إرسال الطلب مجاني ولا يعني بدء حملة مدفوعة. سيتواصل معك فريق الإدارة لتأكيد السعر والمدة والتفاصيل قبل أي اتفاق أو دفع.
        </p>

        <div className="mt-5 grid sm:grid-cols-2 gap-3">
          <button type="button" onClick={share} className="inline-flex items-center justify-center gap-2 h-11 rounded-xl bg-stone-900 text-white font-bold text-sm">
            <Share2 className="w-4 h-4" /> مشاركة الموقع
          </button>
          <button type="button" onClick={async () => setCopied(await copyText(siteUrl))} className="inline-flex items-center justify-center gap-2 h-11 rounded-xl border border-stone-300 bg-white text-stone-700 font-bold text-sm">
            <Copy className="w-4 h-4" /> نسخ الرابط
          </button>
        </div>
        {copied && <p className="text-xs text-emerald-700 mt-2 text-center">تم نسخ الرابط.</p>}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
          {SOCIAL_LINKS.facebook && <a href={facebookShareUrl(siteUrl)} target="_blank" rel="noreferrer" className="h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center gap-1 text-xs font-bold"><Facebook className="w-4 h-4" /> Facebook</a>}
          {SOCIAL_LINKS.instagram && <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noreferrer" className="h-10 rounded-xl bg-pink-50 text-pink-700 flex items-center justify-center gap-1 text-xs font-bold"><Instagram className="w-4 h-4" /> Instagram</a>}
          {SOCIAL_LINKS.tiktok && <a href={SOCIAL_LINKS.tiktok} target="_blank" rel="noreferrer" className="h-10 rounded-xl bg-stone-100 text-stone-800 flex items-center justify-center gap-1 text-xs font-bold"><TikTokIcon className="w-4 h-4" /> TikTok</a>}
          {SOCIAL_LINKS.whatsapp && <a href={whatsappShareUrl('اكتشف التقلاق ببلاش', siteUrl)} target="_blank" rel="noreferrer" className="h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center gap-1 text-xs font-bold"><MessageCircle className="w-4 h-4" /> WhatsApp</a>}
        </div>
      </div>

      {sent ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-10 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-600" />
          <h2 className="text-xl font-extrabold text-stone-900">تم إرسال طلب الترويج</h2>
          <p className="text-sm text-stone-500">سيتواصل معك فريق الإدارة لتأكيد السعر والمدة والمنصة قبل بدء أي ترويج.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="bg-white rounded-3xl border border-stone-200 p-6 md:p-8 space-y-4">
          <h2 className="font-extrabold text-stone-900">طلب ترويج إعلان أو صفحة</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block"><span className="text-sm font-semibold text-stone-700">الاسم *</span><input required minLength={2} maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full h-11 px-3 rounded-xl border border-stone-300" /></label>
            <label className="block"><span className="text-sm font-semibold text-stone-700">رقم الهاتف *</span><input required inputMode="tel" minLength={6} maxLength={20} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full h-11 px-3 rounded-xl border border-stone-300" /></label>
          </div>
          <label className="block"><span className="text-sm font-semibold text-stone-700">المنصة المطلوبة *</span>
            <select required value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value as typeof form.platform })} className="mt-1 w-full h-11 px-3 rounded-xl border border-stone-300">
              <option value="facebook">Facebook</option><option value="instagram">Instagram</option><option value="tiktok">TikTok</option><option value="whatsapp">WhatsApp</option>
            </select>
          </label>
          <label className="block"><span className="text-sm font-semibold text-stone-700">رقم/رابط الإعلان (اختياري)</span><input maxLength={300} value={form.listing_id} onChange={(e) => setForm({ ...form, listing_id: e.target.value })} className="mt-1 w-full h-11 px-3 rounded-xl border border-stone-300" /></label>
          <label className="block"><span className="text-sm font-semibold text-stone-700">تفاصيل الطلب</span><textarea rows={4} maxLength={2000} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-stone-300" /></label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={submitting} className="w-full h-12 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center gap-2 disabled:opacity-60">
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} إرسال طلب الترويج
          </button>
        </form>
      )}
    </div>
  );
}
