export type ListingStatus = 'pending' | 'approved' | 'rejected';
export type OrderStatus = 'new' | 'contacted' | 'completed' | 'cancelled';
export type CommentStatus = 'approved' | 'hidden';

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  sort_order: number;
  created_at: string;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number | null;
  wilaya: string | null;
  category_id: string | null;
  seller_name: string;
  seller_phone: string;
  images: string[];
  status: ListingStatus;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
  category?: Pick<Category, 'id' | 'name' | 'slug' | 'icon'> | null;
}

export interface Order {
  id: string;
  listing_id: string;
  buyer_name: string;
  buyer_phone: string;
  quantity: number;
  note: string;
  status: OrderStatus;
  created_at: string;
  listing?: Pick<Listing, 'id' | 'title' | 'price' | 'seller_name' | 'seller_phone' | 'images'> | null;
}

export interface Comment {
  id: string;
  listing_id: string;
  author_name: string;
  body: string;
  status: CommentStatus;
  created_at: string;
}

export interface OrderInput {
  listing_id: string;
  buyer_name: string;
  buyer_phone: string;
  quantity: number;
  note?: string;
}

export interface CommentInput {
  listing_id: string;
  author_name: string;
  body: string;
}

export interface PromotionRequestInput {
  name: string;
  phone: string;
  platform: 'facebook' | 'instagram' | 'tiktok' | 'whatsapp';
  listing_id?: string | null;
  note?: string;
}

export interface PromotionRequest {
  id: string;
  name: string;
  phone: string;
  platform: 'facebook' | 'instagram' | 'tiktok' | 'whatsapp';
  listing_id: string | null;
  note: string;
  status: 'new' | 'contacted' | 'completed' | 'cancelled';
  created_at: string;
}
