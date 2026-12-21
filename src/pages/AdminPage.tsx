import { useCallback, useEffect, useState } from 'react';
import {
  Lock, LayoutDashboard, Check, X, Trash2, MessageSquare, ClipboardList, PackageCheck,
  Clock, LogOut, RefreshCw, Tags, ShieldAlert, Eye, EyeOff, Loader2, AlertTriangle, KeyRound, Phone, User, Megaphone,
} from 'lucide-react';
import {
  adminVerifyCode, adminFetchAll, adminAction,
} from '@/lib/api';
import type { AdminCounts } from '@/lib/api';
import type { Category, Comment, Listing, Order, PromotionRequest } from '@/lib/types';
import { formatPrice, formatDate, whatsappLink } from '@/lib/constants';
import { CategoryIcon } from '@/components/ListingCard';
import { EmptyState } from '@/components/ListingCard';

type Tab = 'listings' | 'orders' | 'comments' | 'promotions' | 'categories';

const STORAGE_KEY = 'ta9la9_admin_code';

export function AdminPage() {
  const [code, setCode] = useState('');
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState<Tab>('listings');
  const [listings, setListings] = useState<Listing[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [promotions, setPromotions] = useState<PromotionRequest[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [counts, setCounts] = useState<AdminCounts | null>(null);
  const [loading, setLoading] = useState(false);
  const [dataError, setDataError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [newCode, setNewCode] = useState('');
  const [codeMsg, setCodeMsg] = useState('');
  const [newCat, setNewCat] = useState({ name: '', slug: '', icon: 'tag', sort_order: '99' });

  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      setCode(saved);
      setAuthed(true);
    }
  }, []);

  const load = useCallback(async (adminCode: string) => {
    setLoading(true);
    setDataError('');
    try {
      const data = await adminFetchAll(adminCode);
      setListings(data.listings);
      setOrders(data.orders);
      setComments(data.comments);
      setPromotions(data.promotions ?? []);
      setCounts(data.counts);
    } catch {
      setDataError('تعذر تحميل البيانات. قد تكون الجلسة منتهية — أعد تسجيل الدخول.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed && code) {
      load(code);
      // categories come through the same edge function via a dedicated fetch
      (async () => {
        try {
          const base = import.meta.env.VITE_SUPABASE_URL as string;
          const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
          const res = await fetch(`${base}/functions/v1/admin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
            body: JSON.stringify({ code, action: 'list_categories' }),
          });
          if (!res.ok) throw new Error('تعذر تحميل التصنيفات.');
          const body = await res.json();
          if (!Array.isArray(body.categories)) throw new Error('استجابة التصنيفات غير صالحة.');
          setCategories(body.categories);
        } catch (error) {
          setDataError(error instanceof Error ? error.message : 'تعذر تحميل التصنيفات.');
        }
      })();
    }
  }, [authed, code, load]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setChecking(true);
    try {
      const ok = await adminVerifyCode(code);
      if (ok) {
        sessionStorage.setItem(STORAGE_KEY, code);
        setAuthed(true);
      } else {
        setLoginError('الرمز غير صحيح، أو تم تجاوز عدد المحاولات المسموح. حاول بعد قليل.');
      }
    } catch {
      setLoginError('تعذر التحقق من الرمز. حاول مجدداً.');
    } finally {
      setChecking(false);
    }
  };

  const runAction = async (payload: Record<string, unknown>, busyKey: string) => {
    setBusyId(busyKey);
    setDataError('');
    try {
      await adminAction(code, payload.action as string, payload);
      await load(code);
      if (payload.action === 'create_category' || payload.action === 'delete_category' || payload.action === 'update_category') {
        const base = import.meta.env.VITE_SUPABASE_URL as string;
        const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
        const res = await fetch(`${base}/functions/v1/admin`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
          body: JSON.stringify({ code, action: 'list_categories' }),
        });
        if (!res.ok) throw new Error('تعذر تحديث التصنيفات.');
        const body = await res.json();
        if (!Array.isArray(body.categories)) throw new Error('استجابة التصنيفات غير صالحة.');
        setCategories(body.categories);
      }
    } catch (error) {
      setDataError(error instanceof Error ? error.message : 'فشل تنفيذ العملية. حاول مجدداً.');
    } finally {
      setBusyId('');
    }
  };

  const changeCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setCodeMsg('');
    if (newCode.length < 16) {
      setCodeMsg('الرمز الجديد يجب أن يكون 16 حرفاً على الأقل.');
      return;
    }
    try {
      await adminAction(code, 'set_admin_code', { new_code: newCode });
      sessionStorage.setItem(STORAGE_KEY, newCode);
      setCode(newCode);
      setNewCode('');
      setCodeMsg('تم تغيير الرمز بنجاح.');
    } catch {
      setCodeMsg('تعذر تغيير الرمز. حاول مجدداً.');
    }
  };

  const logout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setAuthed(false);
    setCode('');
  };

  if (!authed) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <form onSubmit={login} className="bg-white rounded-3xl border border-stone-200 p-8 space-y-5 shadow-sm">
          <div className="text-center space-y-2">
            <span className="w-14 h-14 mx-auto rounded-2xl bg-stone-900 text-white flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </span>
            <h1 className="text-xl font-extrabold text-stone-900">لوحة الإدارة</h1>
            <p className="text-sm text-stone-500">أدخل رمز الإدارة للمتابعة</p>
            <p className="text-xs leading-relaxed text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
              لأول دخول أو إذا تم تعطيل الرمز الافتراضي، يجب على صاحب المشروع تعيين رمز قوي من Supabase قبل تسجيل الدخول.
            </p>
          </div>
          <input
            required
            type="password"
            dir="ltr"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="••••••••"
            className="w-full h-12 px-4 rounded-xl border border-stone-300 text-center tracking-widest text-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          {loginError && (
            <p className="flex items-center gap-1.5 text-xs text-red-600 justify-center">
              <ShieldAlert className="w-3.5 h-3.5" />
              {loginError}
            </p>
          )}
          <button
            type="submit"
            disabled={checking}
            className="w-full h-12 rounded-xl bg-stone-900 text-white font-bold text-sm hover:bg-stone-800 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
          >
            {checking && <Loader2 className="w-4 h-4 animate-spin" />}
            {checking ? 'جارٍ التحقق…' : 'دخول'}
          </button>
        </form>
      </div>
    );
  }

  const pendingListings = listings.filter((l) => l.status === 'pending');
  const tabs: { key: Tab; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { key: 'listings', label: 'الإعلانات', icon: PackageCheck, badge: pendingListings.length },
    { key: 'orders', label: 'الطلبات', icon: ClipboardList, badge: counts?.newOrders },
    { key: 'comments', label: 'التعليقات', icon: MessageSquare, badge: counts?.comments },
    { key: 'promotions', label: 'الترويج', icon: Megaphone, badge: counts?.promotions },
    { key: 'categories', label: 'التصنيفات', icon: Tags },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-stone-900 flex items-center gap-2">
          <LayoutDashboard className="w-6 h-6 text-emerald-700" />
          لوحة الإدارة
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => load(code)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-stone-300 text-sm font-medium text-stone-700 hover:bg-stone-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            تحديث
          </button>
          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-stone-300 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            خروج
          </button>
        </div>
      </div>

      {dataError && (
        <p className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <AlertTriangle className="w-4 h-4" />
          {dataError}
        </p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'في الانتظار', value: counts?.pending, tone: 'text-amber-600' },
          { label: 'منشورة', value: counts?.approved, tone: 'text-emerald-600' },
          { label: 'مرفوضة', value: counts?.rejected, tone: 'text-red-600' },
          { label: 'الطلبات', value: counts?.orders, tone: 'text-stone-900' },
          { label: 'طلبات جديدة', value: counts?.newOrders, tone: 'text-blue-600' },
          { label: 'التعليقات', value: counts?.comments, tone: 'text-stone-900' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-stone-200 p-4 text-center">
            <p className={`text-2xl font-extrabold ${s.tone}`}>{s.value ?? '—'}</p>
            <p className="text-xs text-stone-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-1 bg-white rounded-2xl border border-stone-200 p-1.5 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
              tab === t.key ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
            {!!t.badge && (
              <span className={`min-w-[1.25rem] h-5 px-1 rounded-full text-[11px] font-bold flex items-center justify-center ${
                tab === t.key ? 'bg-emerald-500 text-white' : 'bg-emerald-100 text-emerald-700'
              }`}>
                {t.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading && listings.length === 0 ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-stone-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {tab === 'listings' && (
            <ListingsAdmin listings={listings} busyId={busyId} onAction={runAction} />
          )}
          {tab === 'orders' && (
            <OrdersAdmin orders={orders} busyId={busyId} onAction={runAction} />
          )}
          {tab === 'comments' && (
            <CommentsAdmin comments={comments} busyId={busyId} onAction={runAction} />
          )}
          {tab === 'promotions' && (
            <PromotionsAdmin promotions={promotions} busyId={busyId} onAction={runAction} />
          )}
          {tab === 'categories' && (
            <CategoriesAdmin
              categories={categories}
              newCat={newCat}
              setNewCat={setNewCat}
              busyId={busyId}
              onAction={runAction}
            />
          )}
        </>
      )}

      <form onSubmit={changeCode} className="bg-white rounded-2xl border border-stone-200 p-6 max-w-md space-y-3">
        <h3 className="font-bold text-stone-900 flex items-center gap-2 text-sm">
          <KeyRound className="w-4 h-4 text-emerald-700" />
          تغيير رمز الإدارة
        </h3>
        <input
          type="password"
          dir="ltr"
          maxLength={128}
          value={newCode}
          onChange={(e) => setNewCode(e.target.value)}
          placeholder="رمز جديد (16 حرفاً على الأقل)"
          className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        {codeMsg && <p className="text-xs text-stone-600">{codeMsg}</p>}
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-stone-900 text-white font-bold text-sm hover:bg-stone-800">
          حفظ الرمز الجديد
        </button>
      </form>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    pending: { label: 'في الانتظار', cls: 'bg-amber-100 text-amber-700' },
    approved: { label: 'منشور', cls: 'bg-emerald-100 text-emerald-700' },
    rejected: { label: 'مرفوض', cls: 'bg-red-100 text-red-700' },
    new: { label: 'جديد', cls: 'bg-blue-100 text-blue-700' },
    contacted: { label: 'تم التواصل', cls: 'bg-stone-100 text-stone-600' },
    completed: { label: 'مكتمل', cls: 'bg-emerald-100 text-emerald-700' },
    cancelled: { label: 'ملغى', cls: 'bg-red-100 text-red-700' },
    hidden: { label: 'مخفي', cls: 'bg-red-100 text-red-700' },
  };
  const s = map[status] ?? { label: status, cls: 'bg-stone-100 text-stone-600' };
  return <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${s.cls}`}>{s.label}</span>;
}

function ListingsAdmin({
  listings, busyId, onAction,
}: {
  listings: Listing[];
  busyId: string;
  onAction: (payload: Record<string, unknown>, busyKey: string) => Promise<void>;
}) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [rejectId, setRejectId] = useState('');
  const [reason, setReason] = useState('');

  const filtered = filter === 'all' ? listings : listings.filter((l) => l.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        {(['pending', 'all', 'approved', 'rejected'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
              filter === f ? 'bg-emerald-600 text-white' : 'bg-white border border-stone-300 text-stone-600 hover:bg-stone-50'
            }`}
          >
            {f === 'pending' ? 'في الانتظار' : f === 'all' ? 'الكل' : f === 'approved' ? 'المنشورة' : 'المرفوضة'}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="لا توجد إعلانات في هذه القائمة" />
      ) : (
        filtered.map((l) => (
          <div key={l.id} className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
            <div className="flex flex-wrap items-start gap-4">
              {l.images?.[0] ? (
                <img src={l.images[0]} alt={l.title} className="w-20 h-20 rounded-xl object-cover border border-stone-200" />
              ) : (
                <div className="w-20 h-20 rounded-xl bg-stone-100 flex items-center justify-center text-stone-400">
                  <PackageCheck className="w-6 h-6" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-stone-900">{l.title}</h3>
                  <StatusPill status={l.status} />
                </div>
                <p className="text-xs text-stone-500 mt-1 line-clamp-2">{l.description}</p>
                <div className="flex flex-wrap gap-3 mt-2 text-[11px] text-stone-500">
                  <span className="font-bold text-emerald-700">{formatPrice(l.price)}</span>
                  {l.wilaya && <span>{l.wilaya}</span>}
                  {l.category && <span>{l.category.name}</span>}
                  <span className="inline-flex items-center gap-1"><User className="w-3 h-3" />{l.seller_name}</span>
                  <span dir="ltr" className="inline-flex items-center gap-1"><Phone className="w-3 h-3" />{l.seller_phone}</span>
                  <span>{formatDate(l.created_at)}</span>
                </div>
                {l.status === 'rejected' && l.rejection_reason && (
                  <p className="text-[11px] text-red-600 mt-1">سبب الرفض: {l.rejection_reason}</p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {l.status !== 'approved' && (
                  <button
                    onClick={() => onAction({ action: 'set_listing_status', listing_id: l.id, status: 'approved' }, `a-${l.id}`)}
                    disabled={busyId === `a-${l.id}`}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <Check className="w-3.5 h-3.5" />
                    موافقة
                  </button>
                )}
                {l.status !== 'rejected' && (
                  <button
                    onClick={() => { setRejectId(rejectId === l.id ? '' : l.id); setReason(''); }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-red-50 text-red-700 text-xs font-bold border border-red-200 hover:bg-red-100"
                  >
                    <X className="w-3.5 h-3.5" />
                    رفض
                  </button>
                )}
                <button
                  onClick={() => onAction({ action: 'delete_listing', listing_id: l.id }, `d-${l.id}`)}
                  disabled={busyId === `d-${l.id}`}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-stone-100 text-stone-600 text-xs font-bold hover:bg-stone-200 disabled:opacity-60"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  حذف
                </button>
              </div>
            </div>
            {rejectId === l.id && (
              <div className="flex flex-wrap gap-2 items-center bg-red-50 border border-red-200 rounded-xl p-3">
                <input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="سبب الرفض (اختياري — يظهر داخلياً)"
                  className="flex-1 min-w-48 h-10 px-3 rounded-lg border border-red-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-red-400"
                />
                <button
                  onClick={() => {
                    onAction({ action: 'set_listing_status', listing_id: l.id, status: 'rejected', rejection_reason: reason }, `a-${l.id}`);
                    setRejectId('');
                  }}
                  className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700"
                >
                  تأكيد الرفض
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

function OrdersAdmin({
  orders, busyId, onAction,
}: {
  orders: Order[];
  busyId: string;
  onAction: (payload: Record<string, unknown>, busyKey: string) => Promise<void>;
}) {
  if (orders.length === 0) {
    return <EmptyState title="لا توجد طلبات بعد" subtitle="ستظهر هنا طلبات المشترين على المنتجات." />;
  }
  return (
    <div className="space-y-3">
      {orders.map((o) => (
        <div key={o.id} className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap items-start gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-stone-900">{o.buyer_name}</span>
              <StatusPill status={o.status} />
              <span className="text-[11px] text-stone-400">{formatDate(o.created_at)}</span>
            </div>
            <p className="text-xs text-stone-600 mt-1">
              طلب <b>{o.quantity}</b> × «{o.listing?.title ?? 'منتج محذوف'}»
              {o.listing?.price !== null && o.listing?.price !== undefined && (
                <> — {formatPrice(o.listing.price * o.quantity)}</>
              )}
            </p>
            {o.note && <p className="text-xs text-stone-500 mt-1 bg-stone-50 rounded-lg px-2.5 py-1.5">«{o.note}»</p>}
            <div className="flex gap-3 mt-1.5 text-[11px] text-stone-500">
              <span dir="ltr" className="inline-flex items-center gap-1"><Phone className="w-3 h-3" />{o.buyer_phone}</span>
              {o.listing?.seller_name && <span>البائع: {o.listing.seller_name}</span>}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {o.listing && (
              <a
                href={whatsappLink(o.listing.seller_phone, { title: o.listing.title, price: o.listing.price }, o)}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 rounded-lg bg-[#25D366]/10 text-[#128C7E] text-xs font-bold border border-[#25D366]/30 hover:bg-[#25D366]/20"
              >
                واتساب
              </a>
            )}
            {o.status !== 'contacted' && (
              <button
                onClick={() => onAction({ action: 'set_order_status', order_id: o.id, status: 'contacted' }, `o-${o.id}`)}
                disabled={busyId === `o-${o.id}`}
                className="px-3 py-2 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200 hover:bg-blue-100 disabled:opacity-60"
              >
                تم التواصل
              </button>
            )}
            {o.status !== 'completed' && (
              <button
                onClick={() => onAction({ action: 'set_order_status', order_id: o.id, status: 'completed' }, `o-${o.id}`)}
                disabled={busyId === `o-${o.id}`}
                className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-60"
              >
                <Check className="w-3.5 h-3.5 inline" /> مكتمل
              </button>
            )}
            {o.status !== 'cancelled' && (
              <button
                onClick={() => onAction({ action: 'set_order_status', order_id: o.id, status: 'cancelled' }, `o-${o.id}`)}
                disabled={busyId === `o-${o.id}`}
                className="px-3 py-2 rounded-lg bg-stone-100 text-stone-600 text-xs font-bold hover:bg-stone-200 disabled:opacity-60"
              >
                إلغاء
              </button>
            )}
            <button
              onClick={() => onAction({ action: 'delete_order', order_id: o.id }, `od-${o.id}`)}
              disabled={busyId === `od-${o.id}`}
              className="px-3 py-2 rounded-lg bg-stone-100 text-red-600 text-xs font-bold hover:bg-stone-200 disabled:opacity-60"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function CommentsAdmin({
  comments, busyId, onAction,
}: {
  comments: Comment[];
  busyId: string;
  onAction: (payload: Record<string, unknown>, busyKey: string) => Promise<void>;
}) {
  if (comments.length === 0) {
    return <EmptyState title="لا توجد تعليقات بعد" />;
  }
  return (
    <div className="space-y-3">
      {comments.map((c) => (
        <div key={c.id} className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap items-start gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-sm text-stone-900">{c.author_name}</span>
              <StatusPill status={c.status} />
              <span className="text-[11px] text-stone-400">{formatDate(c.created_at)}</span>
            </div>
            <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">{c.body}</p>
          </div>
          <div className="flex gap-2">
            {c.status === 'hidden' ? (
              <button
                onClick={() => onAction({ action: 'set_comment_status', comment_id: c.id, status: 'approved' }, `c-${c.id}`)}
                disabled={busyId === `c-${c.id}`}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-60"
              >
                <Eye className="w-3.5 h-3.5" />
                إظهار
              </button>
            ) : (
              <button
                onClick={() => onAction({ action: 'set_comment_status', comment_id: c.id, status: 'hidden' }, `c-${c.id}`)}
                disabled={busyId === `c-${c.id}`}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200 hover:bg-amber-100 disabled:opacity-60"
              >
                <EyeOff className="w-3.5 h-3.5" />
                إخفاء
              </button>
            )}
            <button
              onClick={() => onAction({ action: 'delete_comment', comment_id: c.id }, `cd-${c.id}`)}
              disabled={busyId === `cd-${c.id}`}
              className="px-3 py-2 rounded-lg bg-stone-100 text-red-600 text-xs font-bold hover:bg-stone-200 disabled:opacity-60"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function PromotionsAdmin({
  promotions,
  busyId,
  onAction,
}: {
  promotions: PromotionRequest[];
  busyId: string;
  onAction: (payload: Record<string, unknown>, busyKey: string) => Promise<void>;
}) {
  if (promotions.length === 0) {
    return <EmptyState title="لا توجد طلبات ترويج بعد" />;
  }
  return (
    <div className="space-y-3">
      {promotions.map((request) => (
        <div key={request.id} className="bg-white rounded-2xl border border-stone-200 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-sm text-stone-900">{request.name}</span>
            <StatusPill status={request.status} />
            <span className="text-[11px] text-stone-400">{formatDate(request.created_at)}</span>
          </div>
          <p className="text-xs text-stone-600 mt-2">
            المنصة: <b>{request.platform}</b>
            {request.listing_id && <> — الإعلان/الموقع: {request.listing_id}</>}
          </p>
          {request.note && <p className="text-sm text-stone-600 mt-2 bg-stone-50 rounded-lg p-3">{request.note}</p>}
          <a
            href={whatsappLink(request.phone, { title: 'طلب ترويج', price: null })}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 mt-3 px-3 py-2 rounded-lg bg-[#25D366]/10 text-[#128C7E] text-xs font-bold border border-[#25D366]/30"
          >
            <Phone className="w-3.5 h-3.5" /> التواصل
          </a>
          <div className="inline-flex gap-2 mt-3 mr-2">
            {request.status !== 'contacted' && (
              <button onClick={() => onAction({ action: 'set_promotion_status', promotion_id: request.id, status: 'contacted' }, `p-${request.id}`)} disabled={busyId === `p-${request.id}`} className="px-3 py-2 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">تم التواصل</button>
            )}
            {request.status !== 'completed' && (
              <button onClick={() => onAction({ action: 'set_promotion_status', promotion_id: request.id, status: 'completed' }, `pc-${request.id}`)} disabled={busyId === `pc-${request.id}`} className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold">مكتمل</button>
            )}
            <button onClick={() => onAction({ action: 'delete_promotion', promotion_id: request.id }, `pd-${request.id}`)} disabled={busyId === `pd-${request.id}`} className="px-3 py-2 rounded-lg bg-stone-100 text-red-600 text-xs font-bold"><Trash2 className="w-3.5 h-3.5 inline" /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

function CategoriesAdmin({
  categories, newCat, setNewCat, busyId, onAction,
}: {
  categories: Category[];
  newCat: { name: string; slug: string; icon: string; sort_order: string };
  setNewCat: (c: { name: string; slug: string; icon: string; sort_order: string }) => void;
  busyId: string;
  onAction: (payload: Record<string, unknown>, busyKey: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState('');
  const [editForm, setEditForm] = useState({ name: '', slug: '' });

  return (
    <div className="space-y-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onAction({ action: 'create_category', ...newCat, sort_order: Number(newCat.sort_order) }, 'cat-new');
          setNewCat({ name: '', slug: '', icon: 'tag', sort_order: '99' });
        }}
        className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap gap-3 items-end"
      >
        <label className="block flex-1 min-w-36">
          <span className="text-xs font-semibold text-stone-600">اسم التصنيف *</span>
          <input
            required
            value={newCat.name}
            onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
            className="mt-1 w-full h-10 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </label>
        <label className="block flex-1 min-w-36">
          <span className="text-xs font-semibold text-stone-600">المعرّف (بالإنجليزية) *</span>
          <input
            required
            dir="ltr"
            pattern="[a-z0-9-]+"
            value={newCat.slug}
            onChange={(e) => setNewCat({ ...newCat, slug: e.target.value })}
            className="mt-1 w-full h-10 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </label>
        <label className="block w-32">
          <span className="text-xs font-semibold text-stone-600">الترتيب</span>
          <input
            type="number"
            value={newCat.sort_order}
            onChange={(e) => setNewCat({ ...newCat, sort_order: e.target.value })}
            className="mt-1 w-full h-10 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </label>
        <button
          type="submit"
          disabled={busyId === 'cat-new'}
          className="h-10 px-5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-60"
        >
          إضافة
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-stone-200 divide-y divide-stone-100">
        {categories.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center gap-3 p-4">
            <span className="w-9 h-9 rounded-xl bg-stone-100 text-stone-600 flex items-center justify-center">
              <CategoryIcon icon={c.icon} className="w-4 h-4" />
            </span>
            {editing === c.id ? (
              <>
                <input
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="h-9 px-2 rounded-lg border border-stone-300 text-sm w-40"
                />
                <input
                  dir="ltr"
                  value={editForm.slug}
                  onChange={(e) => setEditForm({ ...editForm, slug: e.target.value })}
                  className="h-9 px-2 rounded-lg border border-stone-300 text-sm w-40 text-left"
                />
                <button
                  onClick={() => {
                    onAction({ action: 'update_category', category_id: c.id, name: editForm.name, slug: editForm.slug }, `cat-${c.id}`);
                    setEditing('');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                >
                  حفظ
                </button>
                <button
                  onClick={() => setEditing('')}
                  className="px-3 py-1.5 rounded-lg bg-stone-100 text-stone-600 text-xs font-bold"
                >
                  إلغاء
                </button>
              </>
            ) : (
              <>
                <span className="font-bold text-sm text-stone-900">{c.name}</span>
                <span dir="ltr" className="text-[11px] text-stone-400">{c.slug}</span>
                <span className="text-[11px] text-stone-400">ترتيب: {c.sort_order}</span>
                <div className="mr-auto flex gap-2">
                  <button
                    onClick={() => { setEditing(c.id); setEditForm({ name: c.name, slug: c.slug }); }}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 text-stone-600 text-xs font-bold hover:bg-stone-200"
                  >
                    تعديل
                  </button>
                  <button
                    onClick={() => onAction({ action: 'delete_category', category_id: c.id }, `cat-${c.id}`)}
                    disabled={busyId === `cat-${c.id}`}
                    className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-bold border border-red-200 hover:bg-red-100 disabled:opacity-60"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
        {categories.length === 0 && (
          <p className="p-6 text-center text-sm text-stone-500">
            <Clock className="w-4 h-4 inline ml-1" />
            جارٍ تحميل التصنيفات…
          </p>
        )}
      </div>
    </div>
  );
}
