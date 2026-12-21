import { supabase } from './supabase';
import type {
  Category,
  Comment,
  CommentInput,
  Listing,
  ListingStatus,
  Order,
  OrderInput,
  OrderStatus,
  PromotionRequest,
  PromotionRequestInput,
} from './types';

export interface ListingFilters {
  search?: string;
  categorySlug?: string;
  wilaya?: string;
  limit?: number;
  offset?: number;
}

const listingImageTypes: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

const isAllowedListingImage = (file: File): boolean => {
  const expectedExtension = listingImageTypes[file.type.toLowerCase()];
  const actualExtension = file.name.split('.').pop()?.toLowerCase();
  return Boolean(expectedExtension && actualExtension && (
    actualExtension === expectedExtension || (expectedExtension === 'jpg' && actualExtension === 'jpeg')
  ));
};

const listingSelection = `
  id, title, description, price, wilaya, category_id, seller_name, seller_phone,
  images, status, rejection_reason, created_at, updated_at,
  category:categories(id, name, slug, icon)
`;

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order');
  if (error) throw error;
  return data ?? [];
}

export async function fetchListings(filters: ListingFilters = {}): Promise<{ items: Listing[]; count: number }> {
  let query = supabase
    .from('listings')
    .select(
      filters.categorySlug
        ? listingSelection.replace('category:categories(', 'category:categories!inner(')
        : listingSelection,
      { count: 'exact' },
    )
    .eq('status', 'approved')
    .order('created_at', { ascending: false });

  if (filters.categorySlug) query = query.eq('category.slug', filters.categorySlug);
  if (filters.wilaya) query = query.eq('wilaya', filters.wilaya);
  if (filters.search) {
    const search = filters.search.replace(/[%_,()"\\]/g, '').trim();
    if (search) {
      const term = `%${search}%`;
      query = query.or(`title.ilike.${term},description.ilike.${term}`);
    }
  }

  const from = filters.offset ?? 0;
  const to = from + (filters.limit ?? 24) - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;
  return { items: (data ?? []) as unknown as Listing[], count: count ?? 0 };
}

export async function fetchListing(id: string): Promise<Listing | null> {
  const { data, error } = await supabase
    .from('listings')
    .select(listingSelection)
    .eq('id', id)
    .eq('status', 'approved')
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as Listing) ?? null;
}

export async function fetchSimilarListings(categoryId: string | null, excludeId: string): Promise<Listing[]> {
  if (!categoryId) return [];
  const { data, error } = await supabase
    .from('listings')
    .select(listingSelection)
    .eq('status', 'approved')
    .eq('category_id', categoryId)
    .neq('id', excludeId)
    .order('created_at', { ascending: false })
    .limit(4);
  if (error) throw error;
  return (data ?? []) as unknown as Listing[];
}

export async function fetchListingComments(listingId: string): Promise<Comment[]> {
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .eq('listing_id', listingId)
    .eq('status', 'approved')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createListing(input: {
  title: string;
  description: string;
  price: number | null;
  wilaya: string;
  category_id: string | null;
  seller_name: string;
  seller_phone: string;
  images: string[];
}): Promise<{ id: string | null }> {
  const { data, error } = await supabase
    .from('listings')
    .insert(input)
    .select('id')
    .single();
  if (error) throw error;
  return { id: data?.id ?? null };
}

export async function createOrder(input: OrderInput): Promise<void> {
  const { error } = await supabase.from('orders').insert(input);
  if (error) throw error;
}

export async function createComment(input: CommentInput): Promise<void> {
  const { error } = await supabase.from('comments').insert(input);
  if (error) throw error;
}

export async function createPromotionRequest(input: PromotionRequestInput): Promise<void> {
  const { error } = await supabase.from('promotion_requests').insert({
    name: input.name,
    phone: input.phone,
    platform: input.platform,
    listing_id: input.listing_id || null,
    note: input.note || '',
  });
  if (error) throw error;
}

export async function uploadListingImages(files: File[]): Promise<string[]> {
  const urls: string[] = [];
  for (const file of files) {
    if (!isAllowedListingImage(file)) {
      throw new Error('Unsupported listing image type.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Listing image exceeds the 5 MiB limit.');
    }
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage
      .from('listing-images')
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    const { data } = supabase.storage.from('listing-images').getPublicUrl(path);
    urls.push(data.publicUrl);
  }
  return urls;
}

// ---- Admin operations (run through the service-role backend is not exposed;
// these rely on RLS for public safety and execute as anon against admin-guarded
// endpoints) ----
// The admin mutations call a small edge function so the passcode never unlocks
// direct client writes. Here we keep only read helpers the admin UI needs.

export interface AdminCounts {
  pending: number;
  approved: number;
  rejected: number;
  orders: number;
  newOrders: number;
  comments: number;
  promotions: number;
}

export async function adminVerifyCode(code: string): Promise<boolean> {
  const base = import.meta.env.VITE_SUPABASE_URL as string;
  const res = await fetch(`${base}/functions/v1/admin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  if (!res.ok) return false;
  const body = await res.json().catch(() => null);
  return body?.ok === true;
}

export async function adminFetchAll(code: string): Promise<{
  listings: Listing[];
  orders: Order[];
  comments: Comment[];
  promotions: PromotionRequest[];
  counts: AdminCounts;
}> {
  const base = import.meta.env.VITE_SUPABASE_URL as string;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
  const res = await fetch(`${base}/functions/v1/admin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ code, action: 'data' }),
  });
  if (!res.ok) throw new Error('admin_data_failed');
  const body = await res.json();
  if (!body || !Array.isArray(body.listings)) throw new Error('admin_data_invalid');
  return body;
}

export async function adminAction(
  code: string,
  action: string,
  payload: Record<string, unknown>,
): Promise<void> {
  const base = import.meta.env.VITE_SUPABASE_URL as string;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
  const res = await fetch(`${base}/functions/v1/admin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ code, action, ...payload }),
  });
  if (!res.ok) throw new Error('admin_action_failed');
}

export type { ListingStatus, OrderStatus };
