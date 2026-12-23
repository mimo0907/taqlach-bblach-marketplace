import { useEffect, useState } from 'react';
import {
  MapPin, Clock, MessageCircle, ShoppingCart, User, ChevronRight, Send, CheckCircle2, AlertTriangle,
} from 'lucide-react';
import { fetchListing, fetchListingComments, fetchSimilarListings, createOrder, createComment } from '@/lib/api';
import type { Comment, Listing, Order } from '@/lib/types';
import { formatPrice, formatDate, wilayaCode, whatsappLink } from '@/lib/constants';
import { href } from '@/lib/router';
import { ListingCard, EmptyState } from '@/components/ListingCard';
import { useLanguage, translateWilaya, translateCategory } from '@/lib/i18n';

interface Props {
  listingId: string;
}

export function ListingDetailPage({ listingId }: Props) {
  const { t, language } = useLanguage();
  const [listing, setListing] = useState<Listing | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [similar, setSimilar] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imageIdx, setImageIdx] = useState(0);
  const [showOrder, setShowOrder] = useState(false);
  const [orderSent, setOrderSent] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<Order>({ id: '', listing_id: listingId, buyer_name: '', buyer_phone: '', buyer_wilaya: '', buyer_municipality: '', buyer_address: '', delivery_method: 'seller', quantity: 1, note: '', status: 'new', created_at: '' });
  const [commentForm, setCommentForm] = useState({ author_name: '', body: '' });
  const [commentSent, setCommentSent] = useState(false);
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setImageIdx(0);
    setShowOrder(false);
    setOrderSent(false);
    setCommentSent(false);
    (async () => {
      try {
        const item = await fetchListing(listingId);
        if (cancelled) return;
        if (!item) {
          setError(t('listingMissing'));
        } else {
          setListing(item);
          const [cmts, sim] = await Promise.all([
            fetchListingComments(listingId),
            fetchSimilarListings(item.category_id, item.id),
          ]);
          if (cancelled) return;
          setComments(cmts);
          setSimilar(sim);
        }
      } catch {
        if (!cancelled) setError(t('listingLoadError'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [listingId, t]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-6">
        <div className="h-8 w-48 rounded bg-stone-200 animate-pulse" />
        <div className="grid md:grid-cols-2 gap-6">
          <div className="aspect-[4/3] rounded-2xl bg-stone-200 animate-pulse" />
          <div className="space-y-3">
            <div className="h-7 w-3/4 rounded bg-stone-200 animate-pulse" />
            <div className="h-4 w-1/2 rounded bg-stone-200 animate-pulse" />
            <div className="h-24 rounded bg-stone-200 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <EmptyState title={error || t('listingUnavailable')} subtitle={t('backToListings')} />
        <div className="text-center mt-4">
          <a href={href('/listings')} className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">
            {t('viewListings')}
          </a>
        </div>
      </div>
    );
  }

  const images = listing.images?.length ? listing.images : [];

  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError('');
    setSubmitting(true);
    try {
      await createOrder({
        listing_id: listing.id,
        buyer_name: order.buyer_name.trim(),
        buyer_phone: order.buyer_phone.trim(),
        buyer_wilaya: order.buyer_wilaya?.trim() ?? '',
        buyer_municipality: order.buyer_municipality?.trim() ?? '',
        buyer_address: order.buyer_address?.trim() ?? '',
        delivery_method: order.delivery_method ?? 'seller',
        quantity: order.quantity,
        note: order.note.trim(),
      });
      setOrderSent(true);
    } catch {
      setOrderError(t('orderError'));
    } finally {
      setSubmitting(false);
    }
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError('');
    try {
      await createComment({
        listing_id: listing.id,
        author_name: commentForm.author_name.trim(),
        body: commentForm.body.trim(),
      });
      setCommentForm({ author_name: '', body: '' });
      setCommentSent(true);
    } catch {
      setCommentError(t('commentError'));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <nav className="flex items-center gap-1 text-xs text-stone-500 mb-4">
        <a href={href('/')} className="hover:text-emerald-700">{t('home')}</a>
        <ChevronRight className="w-3 h-3" />
        <a href={href('/listings')} className="hover:text-emerald-700">{t('adListings')}</a>
        {listing.category && (
          <>
            <ChevronRight className="w-3 h-3" />
            <a href={href('/listings', { category: listing.category.slug })} className="hover:text-emerald-700">
              {translateCategory(listing.category.slug, listing.category.name, language)}
            </a>
          </>
        )}
      </nav>

      <div className="grid md:grid-cols-2 gap-6 items-start">
        <div className="space-y-3">
          <div className="relative rounded-2xl overflow-hidden bg-stone-100 border border-stone-200 aspect-[4/3]">
            {images.length > 0 ? (
              <img src={images[imageIdx]} alt={listing.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-stone-400 text-sm">{t('noImage')}</div>
            )}
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {images.slice(0, 10).map((img, i) => (
                <button
                  key={i}
                  onClick={() => setImageIdx(i)}
                  className={`rounded-xl overflow-hidden aspect-square border-2 transition-colors ${
                    i === imageIdx ? 'border-emerald-600' : 'border-transparent hover:border-stone-300'
                  }`}
                >
                  <img src={img} alt={`${listing.title} ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-2xl font-extrabold text-stone-900 leading-snug">{listing.title}</h1>
            {listing.price !== null && (
              <span className="shrink-0 px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-lg shadow-sm">
                {formatPrice(listing.price, language)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-stone-500">
            {listing.wilaya && (
              <span className="inline-flex items-center gap-1 bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                {wilayaCode(listing.wilaya) && <b className="text-stone-700">{wilayaCode(listing.wilaya)}</b>}
                {translateWilaya(listing.wilaya, language)}
              </span>
            )}
            <span className="inline-flex items-center gap-1 bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-700" />
              {formatDate(listing.created_at, language)}
            </span>
            {listing.category && (
              <span className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg px-2.5 py-1.5 font-medium">
                {translateCategory(listing.category.slug, listing.category.name, language)}
              </span>
            )}
          </div>

          <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-wrap min-h-[3rem]">
            {listing.description || t('noDescription')}
          </p>

          <div className="rounded-xl bg-stone-50 border border-stone-200 p-4 space-y-2">
            <h3 className="text-xs font-bold text-stone-500">{t('sellerInfo')}</h3>
            <p className="flex items-center gap-2 text-sm text-stone-800">
              <User className="w-4 h-4 text-emerald-700" />
              {listing.seller_name || t('seller')}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            <button
              onClick={() => {
                setShowOrder(true);
                setOrderSent(false);
                setTimeout(() => document.getElementById('order-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 transition-colors shadow-sm"
            >
              <ShoppingCart className="w-4 h-4" />
              {t('orderProduct')}
            </button>
            <a
              href={whatsappLink(listing.seller_phone, listing)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] text-white font-bold text-sm hover:brightness-95 transition-all shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              {t('sellerWhatsapp')}
            </a>
          </div>
        </div>
      </div>

      {showOrder && (
        <div id="order-form" className="mt-6 bg-white rounded-2xl border border-stone-200 p-6 max-w-xl mx-auto">
          {orderSent ? (
            <div className="text-center py-6 space-y-3">
              <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-600" />
              <h3 className="font-extrabold text-stone-900">{t('orderSuccess')}</h3>
              <p className="text-sm text-stone-500">
                {t('sellerWillContact')}
              </p>
              <a
                href={whatsappLink(listing.seller_phone, listing, {
                  ...order,
                  listing_id: listing.id,
                  created_at: '',
                } as Order)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#25D366] text-white font-bold text-sm hover:brightness-95"
              >
                <MessageCircle className="w-4 h-4" />
                {t('continueWhatsapp')}
              </a>
            </div>
          ) : (
            <form onSubmit={submitOrder} className="space-y-4">
              <h3 className="font-extrabold text-stone-900">{t('orderDirect')}</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-stone-600">{t('fullName')}</span>
                  <input
                    required
                    value={order.buyer_name}
                    onChange={(e) => setOrder({ ...order, buyer_name: e.target.value })}
                    className="mt-1 w-full h-11 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-stone-600">{t('phoneRequired')}</span>
                  <input
                    required
                    dir="ltr"
                    inputMode="tel"
                    value={order.buyer_phone}
                    onChange={(e) => setOrder({ ...order, buyer_phone: e.target.value })}
                    placeholder="05 / 06 / 07…"
                    className="mt-1 w-full h-11 px-3 rounded-xl border border-stone-300 text-sm text-right focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-stone-600">{t('quantity')}</span>
                  <input
                    type="number"
                    min={1}
                    value={order.quantity}
                    onChange={(e) => setOrder({ ...order, quantity: Math.max(1, Number(e.target.value) || 1) })}
                    className="mt-1 w-full h-11 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </label>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-stone-600">{t('wilayaRequired')}</span>
                  <input required value={order.buyer_wilaya ?? ''} onChange={(e) => setOrder({ ...order, buyer_wilaya: e.target.value })} placeholder={t('wilayaExample')} className="mt-1 w-full h-11 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-stone-600">{t('municipality')}</span>
                  <input required value={order.buyer_municipality ?? ''} onChange={(e) => setOrder({ ...order, buyer_municipality: e.target.value })} className="mt-1 w-full h-11 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </label>
              </div>
              <label className="block">
                <span className="text-xs font-semibold text-stone-600">{t('detailedAddress')}</span>
                <textarea required rows={2} value={order.buyer_address ?? ''} onChange={(e) => setOrder({ ...order, buyer_address: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-stone-600">{t('deliveryMethod')}</span>
                <select required value={order.delivery_method ?? 'seller'} onChange={(e) => setOrder({ ...order, delivery_method: e.target.value as 'seller' | 'courier' })} className="mt-1 w-full h-11 px-3 rounded-xl border border-stone-300 text-sm bg-white">
                  <option value="seller">{t('sellerDelivery')}</option>
                  <option value="courier">{t('courierDelivery')}</option>
                </select>
                <span className="block text-[11px] text-stone-500 mt-1">{t('deliveryAgreement')}</span>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-stone-600">{t('optionalNote')}</span>
                <textarea
                  rows={3}
                  value={order.note}
                  onChange={(e) => setOrder({ ...order, note: e.target.value })}
                  placeholder={t('noteExample')}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </label>
              {orderError && (
                <p className="flex items-center gap-1.5 text-xs text-red-600">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {orderError}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors"
              >
                {submitting ? t('sending') : t('sendOrder')}
              </button>
            </form>
          )}
        </div>
      )}

      <section className="mt-10 grid md:grid-cols-2 gap-8 items-start">
        <div>
          <h2 className="text-lg font-extrabold text-stone-900 mb-4">{t('comments')} ({comments.length})</h2>
          <div className="space-y-3 mb-6">
            {comments.length === 0 ? (
              <p className="text-sm text-stone-500 bg-white border border-dashed border-stone-300 rounded-2xl p-6 text-center">
                {t('noComments')}
              </p>
            ) : (
              comments.map((c) => (
                <div key={c.id} className="bg-white rounded-2xl border border-stone-200 p-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-sm text-stone-800">{c.author_name}</span>
                    <span className="text-[11px] text-stone-400">{formatDate(c.created_at)}</span>
                  </div>
                  <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-wrap">{c.body}</p>
                </div>
              ))
            )}
          </div>
          <form onSubmit={submitComment} className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
            <h3 className="font-bold text-sm text-stone-900">{t('addComment')}</h3>
            <input
              required
              placeholder={t('yourName')}
              value={commentForm.author_name}
              onChange={(e) => setCommentForm({ ...commentForm, author_name: e.target.value })}
              className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <textarea
              required
              rows={3}
              placeholder={t('commentPlaceholder')}
              value={commentForm.body}
              onChange={(e) => setCommentForm({ ...commentForm, body: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {commentSent && <p className="text-xs text-emerald-700">{t('commentReceived')}</p>}
            {commentError && <p className="text-xs text-red-600">{commentError}</p>}
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-white font-bold text-sm hover:bg-stone-800 transition-colors"
            >
              <Send className="w-4 h-4" />
              {t('postComment')}
            </button>
          </form>
        </div>

        <div>
          {similar.length > 0 && (
            <>
              <h2 className="text-lg font-extrabold text-stone-900 mb-4">{t('similarListings')}</h2>
              <div className="grid grid-cols-2 gap-4">
                {similar.slice(0, 4).map((l) => <ListingCard key={l.id} listing={l} />)}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
