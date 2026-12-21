import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { fetchCategories, fetchListings } from '@/lib/api';
import type { Category, Listing } from '@/lib/types';
import { WILAYAS } from '@/lib/constants';
import { useRoute, navigate } from '@/lib/router';
import { SearchBar } from '@/components/Layout';
import { ListingCard, EmptyState } from '@/components/ListingCard';

export function ListingsPage() {
  const { params } = useRoute();
  const search = params.get('q') ?? '';
  const categorySlug = params.get('category') ?? '';
  const wilayaParam = params.get('wilaya') ?? '';

  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<Listing[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(0);
  const [wilaya, setWilaya] = useState(wilayaParam);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categoriesError, setCategoriesError] = useState('');

  const perPage = 24;

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => setCategoriesError('تعذر تحميل التصنيفات. يمكنك متابعة تصفح الإعلانات أو المحاولة لاحقاً.'));
  }, []);

  useEffect(() => {
    setWilaya(wilayaParam);
    setPage(0);
  }, [search, categorySlug, wilayaParam]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    fetchListings({
      search: search || undefined,
      categorySlug: categorySlug || undefined,
      wilaya: wilaya || undefined,
      limit: perPage,
      offset: page * perPage,
    })
      .then((res) => {
        if (cancelled) return;
        setItems(res.items);
        setCount(res.count);
      })
      .catch(() => {
        if (!cancelled) setError('تعذر تحميل الإعلانات. حاول مجدداً.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [search, categorySlug, wilaya, page]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === categorySlug),
    [categories, categorySlug],
  );

  const pages = Math.max(1, Math.ceil(count / perPage));

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    navigate('/listings', Object.fromEntries(next.entries()));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-4">
        <SearchBar initial={search} />
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-700">
            <SlidersHorizontal className="w-4 h-4 text-emerald-700" />
            تصفية:
          </span>
          <button
            onClick={() => setParam('category', '')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              !categorySlug ? 'bg-emerald-600 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            الكل
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setParam('category', c.slug)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                categorySlug === c.slug ? 'bg-emerald-600 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
        {categoriesError && <p role="alert" className="text-sm text-red-600">{categoriesError}</p>}
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold text-stone-700">الولاية:</label>
          <select
            value={wilaya}
            onChange={(e) => setParam('wilaya', e.target.value)}
            className="h-10 px-3 rounded-xl border border-stone-300 bg-white text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">كل الولايات</option>
            {WILAYAS.map((w) => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
          {(search || activeCategory || wilaya) && (
            <span className="text-xs text-stone-500">
              {search && <>نتائج البحث عن: «{search}» </>}
              {activeCategory && <>في: {activeCategory.name} </>}
              {wilaya && <>— {wilaya}</>}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-lg font-extrabold text-stone-900">
          {activeCategory ? activeCategory.name : 'كل الإعلانات'}
        </h1>
        {!loading && !error && (
          <span className="text-sm text-stone-500">{count} إعلان</span>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="aspect-[4/3] rounded-2xl bg-stone-200 animate-pulse" />
              <div className="h-4 w-3/4 rounded bg-stone-200 animate-pulse" />
            </div>
          ))}
        </div>
      ) : error ? (
        <p className="text-center text-sm text-red-600 py-10">{error}</p>
      ) : items.length === 0 ? (
        <EmptyState
          title="ما لقيناش إعلانات بهاد المواصفات"
          subtitle="جرّب كلمة بحث أخرى أو غيّر التصنيف / الولاية."
        />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((l) => <ListingCard key={l.id} listing={l} />)}
        </div>
      )}

      {pages > 1 && (
        <div className="flex justify-center gap-2 pt-2">
          {Array.from({ length: pages }).map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setPage(i);
                window.scrollTo({ top: 0 });
              }}
              className={`w-9 h-9 rounded-lg text-sm font-semibold transition-colors ${
                page === i ? 'bg-emerald-600 text-white' : 'bg-white border border-stone-300 text-stone-600 hover:bg-stone-100'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
