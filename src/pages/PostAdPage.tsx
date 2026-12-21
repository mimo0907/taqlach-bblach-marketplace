import { useEffect, useState } from 'react';
import { ImagePlus, X, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { fetchCategories, createListing, uploadListingImages } from '@/lib/api';
import type { Category } from '@/lib/types';
import { WILAYAS } from '@/lib/constants';
import { href } from '@/lib/router';

const MAX_IMAGES = 5;
const MAX_SIZE_MB = 5;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);

export function PostAdPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    wilaya: '',
    category_id: '',
    seller_name: '',
    seller_phone: '',
  });
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [categoriesError, setCategoriesError] = useState('');

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => setCategoriesError('تعذر تحميل التصنيفات. حدّث الصفحة أو حاول لاحقاً.'));
  }, []);

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const valid: File[] = [];
    for (const f of Array.from(list)) {
      if (!ALLOWED_IMAGE_TYPES.has(f.type.toLowerCase())) {
        setError(`نوع الصورة «${f.name}» غير مدعوم. استعمل JPG أو PNG أو WebP أو GIF أو AVIF.`);
        continue;
      }
      if (f.size > MAX_SIZE_MB * 1024 * 1024) {
        setError(`الصورة «${f.name}» أكبر من ${MAX_SIZE_MB} ميغا. اختر صورة أصغر.`);
        continue;
      }
      valid.push(f);
    }
    setFiles((prev) => [...prev, ...valid].slice(0, MAX_IMAGES));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      let images: string[] = [];
      if (files.length > 0) {
        images = await uploadListingImages(files);
      }
      await createListing({
        title: form.title.trim(),
        description: form.description.trim(),
        price: form.price === '' ? null : Number(form.price),
        wilaya: form.wilaya,
        category_id: form.category_id || null,
        seller_name: form.seller_name.trim(),
        seller_phone: form.seller_phone.trim(),
        images,
      });
      setDone(true);
    } catch {
      setError('تعذر نشر الإعلان. تحقق من الاتصال وحاول مجدداً.');
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-3xl border border-stone-200 p-10 space-y-4 shadow-sm">
          <CheckCircle2 className="w-14 h-14 mx-auto text-emerald-600" />
          <h1 className="text-xl font-extrabold text-stone-900">تم إرسال إعلانك!</h1>
          <p className="text-sm text-stone-500 leading-relaxed">
            إعلانك الآن في انتظار مراجعة الإدارة. بعد الموافقة سيظهر في السوق مباشرة.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <a
              href={href('/')}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 transition-colors"
            >
              العودة للرئيسية
            </a>
            <button
              onClick={() => {
                setDone(false);
                setForm({ title: '', description: '', price: '', wilaya: '', category_id: '', seller_name: '', seller_phone: '' });
                setFiles([]);
              }}
              className="px-6 py-2.5 rounded-xl bg-stone-100 text-stone-700 font-bold text-sm hover:bg-stone-200 transition-colors"
            >
              نشر إعلان آخر
            </button>
          </div>
        </div>
      </div>
    );
  }

  const inputCls =
    'mt-1 w-full h-11 px-3 rounded-xl border border-stone-300 bg-white text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500';

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-stone-900">نشر إعلان جديد</h1>
        <p className="text-sm text-stone-500 mt-1">
          املأ المعلومات وأضف صوراً واضحة — بلا حساب، بلا رسوم.
        </p>
      </div>

      <form onSubmit={submit} className="bg-white rounded-2xl border border-stone-200 p-6 space-y-5">
        {categoriesError && <p role="alert" className="text-sm text-red-600">{categoriesError}</p>}
        <label className="block">
          <span className="text-sm font-semibold text-stone-700">عنوان الإعلان *</span>
          <input
            required
            maxLength={120}
            placeholder="مثال: هاتف Samsung A54 بحالة ممتازة"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className={inputCls}
          />
        </label>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-sm font-semibold text-stone-700">التصنيف *</span>
            <select
              required
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              className={inputCls}
            >
              <option value="">اختر التصنيف…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-stone-700">الولاية *</span>
            <select
              required
              value={form.wilaya}
              onChange={(e) => setForm({ ...form, wilaya: e.target.value })}
              className={inputCls}
            >
              <option value="">اختر الولاية…</option>
              {WILAYAS.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="block">
          <span className="text-sm font-semibold text-stone-700">السعر (بالدينار) — اتركه فارغاً إن كان قابل للتفاوض</span>
          <input
            type="number"
            min={0}
            step={100}
            placeholder="مثال: 45000"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className={inputCls}
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-stone-700">وصف المنتج *</span>
          <textarea
            required
            rows={5}
            maxLength={2000}
            placeholder="اذكر حالة المنتج، مدة الاستعمال، سبب البيع…"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="mt-1 w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </label>

        <div>
          <span className="text-sm font-semibold text-stone-700">صور المنتج (حتى {MAX_IMAGES} صور)</span>
          <div className="mt-2 grid grid-cols-3 sm:grid-cols-5 gap-3">
            {previews.map((src, i) => (
              <div key={src} className="relative group aspect-square rounded-xl overflow-hidden border border-stone-200">
                <img src={src} alt={`صورة ${i + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                  className="absolute top-1 left-1 w-6 h-6 rounded-lg bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="حذف الصورة"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            {files.length < MAX_IMAGES && (
              <label className="aspect-square rounded-xl border-2 border-dashed border-stone-300 flex flex-col items-center justify-center gap-1 cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/50 transition-colors">
                <ImagePlus className="w-6 h-6 text-stone-400" />
                <span className="text-[11px] text-stone-500">أضف صورة</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    addFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
            )}
          </div>
          <p className="text-[11px] text-stone-400 mt-1.5">JPG أو PNG أو WebP أو GIF أو AVIF — أقصى {MAX_SIZE_MB} ميغابايت للصورة.</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-stone-100">
          <label className="block">
            <span className="text-sm font-semibold text-stone-700">اسمك (البائع) *</span>
            <input
              required
              maxLength={80}
              placeholder="اسمك أو اسم متجرك"
              value={form.seller_name}
              onChange={(e) => setForm({ ...form, seller_name: e.target.value })}
              className={inputCls}
            />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-stone-700">رقم واتساب / الهاتف *</span>
            <input
              required
              dir="ltr"
              inputMode="tel"
              minLength={6}
              maxLength={20}
              placeholder="0555 12 34 56"
              value={form.seller_phone}
              onChange={(e) => setForm({ ...form, seller_phone: e.target.value })}
              className={`${inputCls} text-right`}
            />
          </label>
        </div>

        {error && (
          <p className="flex items-center gap-1.5 text-sm text-red-600">
            <AlertTriangle className="w-4 h-4" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || categories.length === 0 || Boolean(categoriesError)}
          className="w-full h-12 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {submitting ? 'جارٍ نشر الإعلان…' : 'إرسال الإعلان للمراجعة'}
        </button>
        <p className="text-[11px] text-stone-400 text-center">
          بالإرسال، أنت توافق على أن الإعلان يخضع لمراجعة الإدارة قبل النشر.
        </p>
      </form>
    </div>
  );
}
