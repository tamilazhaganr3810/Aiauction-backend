import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Bell } from 'lucide-react';
import { auctionService, notificationService } from '../../services';
import type { AuctionItem, NotificationItem } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { AuctionCard } from '../../components/AuctionCard';
import { Button, Card, CardSkeleton } from '../../components/ui';

const CATEGORIES = ['For You', 'Car', 'Bike', 'Electronics', 'Furniture'];

export function UserDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState('For You');
  const [topCategory, setTopCategory] = useState('');
  const [isPersonalized, setIsPersonalized] = useState(false);
  const [auctions, setAuctions] = useState<AuctionItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loadingAuctions, setLoadingAuctions] = useState(true);
  const [error, setError] = useState('');

  const loadAuctions = useCallback(
    async (category: string) => {
      setLoadingAuctions(true);
      setError('');
      try {
        if (category === 'For You') {
          const res = await auctionService.getRecommendedAuctions(user?.user_id ?? 0, 50);
          setAuctions(res.items);
          setIsPersonalized(Boolean(res.personalized));
          setTopCategory(res.top_category || '');
        } else {
          const res = await auctionService.getAuctions({ category, limit: 500, offset: 0 });
          setAuctions(res.items);
          setIsPersonalized(false);
          setTopCategory('');
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to load auctions';
        setError(msg);
        showToast(msg, 'error');
      } finally {
        setLoadingAuctions(false);
      }
    },
    [showToast, user?.user_id]
  );

  useEffect(() => {
    void loadAuctions(selectedCategory);
  }, [selectedCategory, loadAuctions]);

  useEffect(() => {
    let cancelled = false;
    notificationService
      .getUserNotifications()
      .then((notifRes) => {
        if (!cancelled && notifRes.notifications) {
          setNotifications(notifRes.notifications.slice(0, 3));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Welcome back, {user?.name || 'User'}
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            {selectedCategory === 'For You'
              ? isPersonalized && topCategory
                ? `Your Interest: ${topCategory} Auctions`
                : 'Explore a category to personalize your auction feed'
              : `Showing ${selectedCategory} auctions`}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void loadAuctions(selectedCategory)}
            disabled={loadingAuctions}
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Auction categories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              selectedCategory === cat
                ? 'bg-[#f5d7a1] text-neutral-950 font-semibold'
                : 'border border-white/10 bg-[#141418] text-neutral-300 hover:border-[#f5d7a1]/40 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Auctions Grid */}
      {loadingAuctions ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <CardSkeleton key={idx} />
          ))}
        </div>
      ) : error ? (
        <Card className="py-10 text-center">
          <p className="mb-4 text-sm text-red-400">{error}</p>
          <Button onClick={() => void loadAuctions(selectedCategory)}>Try Again</Button>
        </Card>
      ) : auctions.length === 0 ? (
        <Card className="py-12 text-center text-sm text-neutral-400">
          {selectedCategory === 'For You'
            ? 'Explore a category to personalize your auction feed.'
            : `No ${selectedCategory} auctions available.`}
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {auctions.map((item) => (
            <AuctionCard key={item.auction_id} item={item} />
          ))}
        </div>
      )}

      {/* Recent Alerts Preview */}
      {notifications.length > 0 && (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold text-white">
              <Bell className="h-4 w-4 text-[#f5d7a1]" />
              <span>Recent Alerts</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/notifications')}>
              View All
            </Button>
          </div>
          <div className="space-y-2.5">
            {notifications.map((n) => (
              <div
                key={n.notification_id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#1e1e24] px-4 py-3 text-sm"
              >
                <div>
                  <div className="font-medium text-[#f5d7a1]">{n.title}</div>
                  <div className="text-xs text-neutral-400 line-clamp-1">{n.message}</div>
                </div>
                <span className="text-xs text-neutral-500">{n.created_at}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
