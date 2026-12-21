import { useEffect, useState } from 'react';
import { Sparkles, ShieldCheck, MessageCircle, ListFilter, ChevronLeft } from 'lucide-react';
import { fetchCategories, fetchListings } from '@/lib/api';
import type { Category, Listing } from '@/lib/types';
import { SITE_NAME } from '@/lib/constants';
import { href, navigate } from '@/lib/router';
import { SearchBar } from '@/components/Layout';
import { ListingCard, CategoryIcon, EmptyState } from '@/components/ListingCard';

export function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [latest, setLatest] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [cats, res] = await Promise.all([
          fetchCategories(),
          fetchListings({ limit: 8 }),
        ]);
        setCategories(cats);
        setLatest(res.items);
      } catch {
        setError('تعذر تحميل البيانات. حاول تحديث الصفحة.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const features = [
    { icon: Sparkles, title: 'بلا حساب', text: 'انشر إعلانك في دقيقة، بلا تسجيل ولا تعقيد.' },
    { icon: ShieldCheck, title: 'إعلانات مراجَعة', text: 'كل إعلان يمرّ على الإدارة قبل النشر لضمان الجودة.' },
    { icon: MessageCircle, title: 'تواصل مباشر', text: 'اطلب المنتج أو تواصل مع البائع عبر واتساب فوراً.' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-10">
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-l from-emerald-800 via-emerald-700 to-teal-600 text-white">
        <div className="absolute inset-0 opacity-10" aria-hidden>
          <div className="w-72 h-72 rounded-full bg-white blur-3xl absolute -top-20 -left-20" />
          <div className="w-64 h-64 rounded-full bg-emerald-300 blur-3xl absolute bottom-0 right-10" />
        </div>
        <div className="relative px-6 py-12 md:px-12 md:py-16 text-center space-y-6">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 text-sm font-medium backdrop-blur">
            <Sparkles className="w-4 h-4" />
            سوق جزائري للبيع والشراء بلا تسجيل
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
            {SITE_NAME}
            <span className="block text-xl md:text-2xl font-medium text-emerald-100 mt-2">
              بيع واشري في الجزائر — بلا حساب ولا تعقيد
            </span>
          </h1>
          <div className="max-w-xl mx-auto">
            <SearchBar />
          </div>
          <p className="text-sm text-emerald-50/90">قلّب على واش تحتاج، وانشر إعلانك مجاناً في دقائق.</p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              onClick={() => navigate('/post')}
              className="px-6 py-3 rounded-xl bg-white text-emerald-800 font-bold text-sm hover:bg-emerald-50 transition-colors shadow"
            >
              انشر إعلانك مجاناً
            </button>
            <a
              href={href('/listings')}
              className="px-6 py-3 rounded-xl bg-white/10 border border-white/30 text-white font-bold text-sm hover:bg-white/20 transition-colors"
            >
              تصفّح الإعلانات
            </a>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="flex items-start gap-3 bg-white rounded-2xl border border-stone-200 p-5">
            <span className="w-11 h-11 shrink-0 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <f.icon className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-bold text-stone-900 text-sm">{f.title}</h3>
              <p className="text-xs text-stone-500 mt-1 leading-relaxed">{f.text}</p>
            </div>
          </div>
        ))}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold text-stone-900">التصنيفات</h2>
          <a href={href('/listings')} className="text-sm font-medium text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1">
            عرض الكل
            <ChevronLeft className="w-4 h-4" />
          </a>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-stone-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {categories.map((c) => (
              <a
                key={c.id}
                href={href('/listings', { category: c.slug })}
                className="flex flex-col items-center gap-2 bg-white rounded-2xl border border-stone-200 p-4 text-center hover:border-emerald-500 hover:shadow-md transition-all group"
              >
                <span className="w-11 h-11 rounded-xl bg-stone-100 text-stone-600 flex items-center justify-center group-hover:bg-emerald-50 group-hover:text-emerald-700 transition-colors">
                  <CategoryIcon icon={c.icon} className="w-5 h-5" />
                </span>
                <span className="text-xs font-semibold text-stone-700 leading-snug">{c.name}</span>
              </a>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold text-stone-900 flex items-center gap-2">
            <ListFilter className="w-5 h-5 text-emerald-700" />
            أحدث الإعلانات
          </h2>
          <a href={href('/listings')} className="text-sm font-medium text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1">
            المزيد
            <ChevronLeft className="w-4 h-4" />
          </a>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="aspect-[4/3] rounded-2xl bg-stone-200 animate-pulse" />
                <div className="h-4 w-3/4 rounded bg-stone-200 animate-pulse" />
                <div className="h-3 w-1/2 rounded bg-stone-200 animate-pulse" />
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="text-center text-sm text-red-600 py-8">{error}</p>
        ) : latest.length === 0 ? (
          <EmptyState
            title="لا توجد إعلانات منشورة بعد"
            subtitle="كن أول من ينشر — أضف إعلانك الآن وسيظهر هنا بعد المراجعة."
          />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {latest.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        )}
      </section>
    </div>
  );
}
