import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, MapPin, Phone, Tag, IndianRupee } from 'lucide-react';
import { auctionService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import type { AuctionItem } from '../../types';
import { formatPrice, resolveAuctionImageUrl } from '../../utils/formatters';
import { Button, Card, Skeleton, StatusBadge } from '../../components/ui';

export function AuctionDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const stateAuction = (location.state as { auction?: AuctionItem } | null)?.auction;

  const [auction, setAuction] = useState<AuctionItem | null>(stateAuction ?? null);
  const [loading, setLoading] = useState(!stateAuction);
  const [imgError, setImgError] = useState(false);
  const trackedRef = useRef<number | null>(null);

  useEffect(() => {
    const auctionId = Number(id);
    if (!auctionId || !user?.user_id || trackedRef.current === auctionId) return;
    trackedRef.current = auctionId;
    void auctionService
      .trackAuctionView(
        user.user_id,
        auctionId,
        stateAuction?.category,
        stateAuction?.title
      )
      .catch(() => {});
  }, [id, user?.user_id, stateAuction?.category, stateAuction?.title]);

  useEffect(() => {
    const auctionId = Number(id);
    if (!auctionId) return;

    const needsFetch =
      !stateAuction ||
      !stateAuction.description ||
      !stateAuction.contact_info ||
      !stateAuction.start_date;

    if (!needsFetch) return;

    let cancelled = false;
    auctionService
      .getAuctions({ auction_id: auctionId })
      .then((res) => {
        if (!cancelled && res.items.length > 0) {
          setAuction(res.items[0]);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, stateAuction]);

  if (loading && !auction) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-8">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Card className="py-12 text-center">
          <p className="mb-4 text-sm text-neutral-400">Auction not found.</p>
          <Button onClick={() => navigate(-1)}>Go Back</Button>
        </Card>
      </div>
    );
  }

  const imgUrl = resolveAuctionImageUrl(auction.image_url || auction.image);
  const priceText = formatPrice(auction.price);

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6 animate-fade-in">
      <Button variant="secondary" size="sm" onClick={() => navigate(-1)}>
        <ArrowLeft className="h-4 w-4" /> Back
      </Button>

      <Card padded={false} className="overflow-hidden">
        <div className="flex max-h-[420px] w-full items-center justify-center bg-[#0e0e12]">
          {imgUrl && !imgError ? (
            <img
              src={imgUrl}
              alt={auction.title}
              onError={() => setImgError(true)}
              className="max-h-[420px] w-full object-cover"
            />
          ) : (
            <div className="py-20 text-sm text-neutral-500">
              No preview image available ({auction.category || 'Auction'})
            </div>
          )}
        </div>

        <div className="space-y-5 p-6">
          <div className="flex flex-wrap items-center gap-2">
            {auction.category && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#f5d7a1]/35 bg-[#f5d7a1]/15 px-3 py-1 text-xs font-semibold text-[#f5d7a1]">
                <Tag className="h-3 w-3" /> {auction.category}
              </span>
            )}
            <StatusBadge ok={auction.status !== 'Closed'} label={auction.status || 'Active'} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white">{auction.title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-neutral-300">
              {auction.description || 'No description available'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-xl bg-[#1e1e24] p-4 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-[#f5d7a1]" />
              <div>
                <div className="text-[11px] uppercase tracking-wider text-neutral-400">Date</div>
                <div className="text-sm text-white">{auction.date || auction.start_date || '-'}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Clock className="h-4 w-4 text-[#f5d7a1]" />
              <div>
                <div className="text-[11px] uppercase tracking-wider text-neutral-400">Time</div>
                <div className="text-sm text-white">{auction.time || '-'}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-[#f5d7a1]" />
              <div>
                <div className="text-[11px] uppercase tracking-wider text-neutral-400">Location</div>
                <div className="text-sm text-white">{auction.location || '-'}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-[#f5d7a1]" />
              <div>
                <div className="text-[11px] uppercase tracking-wider text-neutral-400">Contact Info</div>
                {auction.contact_info ? (
                  <a href={`tel:${auction.contact_info}`} className="text-sm text-[#f5d7a1] hover:underline">
                    {auction.contact_info}
                  </a>
                ) : (
                  <span className="text-sm text-white">-</span>
                )}
              </div>
            </div>

            {priceText && (
              <div className="flex items-center gap-3">
                <IndianRupee className="h-4 w-4 text-[#f5d7a1]" />
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-neutral-400">Price</div>
                  <div className="text-sm font-semibold text-[#f5d7a1]">{priceText}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
