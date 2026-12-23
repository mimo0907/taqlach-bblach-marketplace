import {
  Tv, Smartphone, Car, Building2, Armchair, Shirt, UtensilsCrossed,
  Dumbbell, Baby, BookOpen, Wrench, Package, Tag, MapPin, Clock, Eye,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Listing } from '@/lib/types';
import { formatPrice, formatDate, wilayaCode } from '@/lib/constants';
import { href } from '@/lib/router';
import { useLanguage, translateWilaya } from '@/lib/i18n';

const iconMap: Record<string, LucideIcon> = {
  tv: Tv, phone: Smartphone, car: Car, building: Building2, armchair: Armchair,
  shirt: Shirt, utensils: UtensilsCrossed, dumbbell: Dumbbell, baby: Baby,
  book: BookOpen, wrench: Wrench, package: Package, tag: Tag,
};

export const CategoryIcon = ({ icon, className }: { icon: string; className?: string }) => {
  const Icon = iconMap[icon] ?? Tag;
  return <Icon className={className} />;
};

const createPlaceholderImage = (label: string) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="#e7e5e4"/><text x="50%" y="50%" font-family="sans-serif" font-size="20" fill="#a8a29e" text-anchor="middle" dominant-baseline="middle">${label}</text></svg>`,
  );

export function ListingCard({ listing }: { listing: Listing }) {
  const { t, language } = useLanguage();
  const placeholderImage = createPlaceholderImage(t('noImage'));
  const image = listing.images?.[0] ?? placeholderImage;

  return (
    <a
      href={href(`/listing/${listing.id}`)}
      className="group flex flex-col bg-white rounded-2xl border border-stone-200 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
        <img
          src={image}
          alt={listing.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            (e.target as HTMLImageElement).src = placeholderImage;
          }}
        />
        {listing.price !== null && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-emerald-600/95 text-white text-xs font-bold shadow">
            {formatPrice(listing.price, language)}
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="font-bold text-stone-900 text-sm leading-snug line-clamp-1 group-hover:text-emerald-700 transition-colors">
          {listing.title}
        </h3>
        <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed flex-1">{listing.description}</p>
        <div className="flex items-center gap-3 text-[11px] text-stone-500 pt-1 border-t border-stone-100">
          {listing.wilaya && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {wilayaCode(listing.wilaya)} {translateWilaya(listing.wilaya, language)}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatDate(listing.created_at, language)}
          </span>
          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium mr-auto">
            <Eye className="w-3 h-3" />
            {t('details')}
          </span>
        </div>
      </div>
    </a>
  );
}

export function EmptyState({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="text-center py-16 px-4 bg-white rounded-2xl border border-dashed border-stone-300">
      <Package className="w-10 h-10 mx-auto text-stone-300 mb-3" />
      <p className="font-semibold text-stone-700">{title}</p>
      {subtitle && <p className="text-sm text-stone-500 mt-1">{subtitle}</p>}
    </div>
  );
}
