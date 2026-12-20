import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Tag, ArrowRight, Car, Bike, Monitor, Armchair, Package } from 'lucide-react';
import type { AuctionItem } from '../types';
import { formatPrice, resolveAuctionImageUrl } from '../utils/formatters';
import { Button } from './ui';

function CategoryIcon({ category }: { category: string }) {
  const c = category.toLowerCase();
  if (c.includes('car')) return <Car className="h-10 w-10 text-[#f5d7a1]/80" strokeWidth={1.5} />;
  if (c.includes('bike')) return <Bike className="h-10 w-10 text-[#f5d7a1]/80" strokeWidth={1.5} />;
  if (c.includes('electronic')) return <Monitor className="h-10 w-10 text-[#f5d7a1]/80" strokeWidth={1.5} />;
  if (c.includes('furniture')) return <Armchair className="h-10 w-10 text-[#f5d7a1]/80" strokeWidth={1.5} />;
  return <Package className="h-10 w-10 text-[#f5d7a1]/80" strokeWidth={1.5} />;
}

export function AuctionCard({ item }: { item: AuctionItem }) {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);
  const imgUrl = resolveAuctionImageUrl(item.image_url || item.image);
  const priceText = formatPrice(item.price);

  const openDetails = () => {
    navigate(`/auctions/${item.auction_id}`, { state: { auction: item } });
  };

  return (
    <article
      onClick={openDetails}
      className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#131317] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#f5d7a1]/35 hover:shadow-xl hover:shadow-black/40"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0c0c10]">
        {imgUrl && !imgError ? (
          <img
            src={imgUrl}
            alt={item.title}
            onError={() => setImgError(true)}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5">
            <CategoryIcon category={item.category} />
            <span className="text-xs text-neutral-500">{item.category || 'Auction'}</span>
          </div>
        )}
        {item.category && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-[#f5d7a1]/30 bg-black/75 px-2.5 py-1 text-[11px] font-medium text-[#f5d7a1] backdrop-blur-sm">
            <Tag className="h-3 w-3" />
            {item.category}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-white transition-colors group-hover:text-[#f5d7a1]">
          {item.title || 'Untitled Auction'}
        </h3>

        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-400">
          {item.location && (
            <span className="inline-flex min-w-0 items-center gap-1 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-neutral-500" />
              <span className="truncate">{item.location}</span>
            </span>
          )}
          {priceText && (
            <span className="tabular-nums font-semibold text-[#f5d7a1]">{priceText}</span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
          <span className="tabular-nums truncate text-xs text-neutral-500">
            {item.date || item.start_date || 'Schedule TBA'}
          </span>
          <Button
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              openDetails();
            }}
          >
            View <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </article>
  );
}
