export type ListingStatus = 'pending' | 'approved' | 'rejected';
export type OrderStatus = 'new' | 'contacted' | 'confirmed' | 'delivering' | 'delivered' | 'completed' | 'cancelled';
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
  listing_id: string | null;
  buyer_name: string;
  buyer_phone: string;
  buyer_wilaya: string | null;
  buyer_municipality: string | null;
  buyer_address: string | null;
  delivery_method: 'seller' | 'courier' | null;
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
  buyer_wilaya: string;
  buyer_municipality: string;
  buyer_address: string;
  delivery_method: 'seller' | 'courier';
  quantity: number;
  note?: string;
}

export interface CommentInput {
  listing_id: string;
  author_name: string;
  body: string;
}
