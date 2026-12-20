import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  Users,
  Layers,
  Gavel,
  Bell,
  MessageSquare,
  Plus,
  HeartHandshake,
} from 'lucide-react';
import { auctionService, feedbackService, statsService } from '../../services';
import type { AdminStats, AuctionItem, FeedbackItem } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { Button, Card, Skeleton, StatusBadge, Table, type TableColumn } from '../../components/ui';

export function AdminDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentAuctions, setRecentAuctions] = useState<AuctionItem[]>([]);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.user_id || user.role !== 'admin') return;
    let cancelled = false;
    setLoading(true);

    Promise.allSettled([
      statsService.getAdminStats(user.user_id),
      auctionService.getAdminAuctions(user.user_id, ''),
      feedbackService.getAdminFeedback(user.user_id),
    ])
      .then(([statsRes, auctionsRes, fbRes]) => {
        if (cancelled) return;
        if (statsRes.status === 'fulfilled' && statsRes.value.status === 'success') {
          setStats({
            total_auctions: statsRes.value.total_auctions ?? 0,
            active_users: statsRes.value.active_users ?? 0,
            categories: statsRes.value.categories ?? 0,
          });
        }
        if (auctionsRes.status === 'fulfilled' && auctionsRes.value.status === 'success') {
          setRecentAuctions(auctionsRes.value.items.slice(0, 5));
        }
        if (fbRes.status === 'fulfilled' && fbRes.value.status === 'success') {
          setFeedback(fbRes.value.feedback ?? []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          showToast(err instanceof Error ? err.message : 'Failed to load dashboard', 'error');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.user_id, user?.role, showToast]);

  const sentiment = useMemo(() => {
    let pos = 0;
    let neg = 0;
    let neu = 0;
    for (const f of feedback) {
      if (f.rating >= 4) pos++;
      else if (f.rating <= 2) neg++;
      else neu++;
    }
    const total = pos + neg + neu || 1;
    return {
      pos,
      neg,
      neu,
      posPct: Math.round((pos / total) * 100),
      neuPct: Math.round((neu / total) * 100),
      negPct: Math.round((neg / total) * 100),
    };
  }, [feedback]);

  const columns: TableColumn<AuctionItem>[] = [
    {
      key: 'title',
      header: 'Auction',
      render: (row) => <span className="font-medium text-white">{row.title}</span>,
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => (
        <span className="rounded-full bg-[#f5d7a1]/15 px-2.5 py-0.5 text-xs font-medium text-[#f5d7a1]">
          {row.category || 'N/A'}
        </span>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (row) => <span className="text-neutral-400">{row.location || '-'}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge ok={row.status !== 'Closed'} label={row.status || 'Active'} />,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Live overview of auctions, users, and feedback sentiment
          </p>
        </div>
        <Button onClick={() => navigate('/admin/auctions/new')}>
          <Plus className="h-4 w-4" /> Add Auction
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="flex items-center justify-between">
          <div>
            <div className="font-display text-3xl font-bold">
              {loading ? <Skeleton className="h-8 w-14" /> : stats?.total_auctions ?? 0}
            </div>
            <div className="mt-1 text-xs uppercase tracking-wider text-neutral-400">
              Total Auctions
            </div>
          </div>
          <div className="grid h-12 w-12 place-items-center rounded-full bg-red-500/15 text-red-400">
            <Package className="h-5 w-5" />
          </div>
        </Card>

        <Card className="flex items-center justify-between">
          <div>
            <div className="font-display text-3xl font-bold">
              {loading ? <Skeleton className="h-8 w-14" /> : stats?.active_users ?? 0}
            </div>
            <div className="mt-1 text-xs uppercase tracking-wider text-neutral-400">
              Active Users
            </div>
          </div>
          <div className="grid h-12 w-12 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
            <Users className="h-5 w-5" />
          </div>
        </Card>

        <Card className="flex items-center justify-between">
          <div>
            <div className="font-display text-3xl font-bold">
              {loading ? <Skeleton className="h-8 w-14" /> : stats?.categories ?? 0}
            </div>
            <div className="mt-1 text-xs uppercase tracking-wider text-neutral-400">
              Categories
            </div>
          </div>
          <div className="grid h-12 w-12 place-items-center rounded-full bg-amber-500/15 text-amber-400">
            <Layers className="h-5 w-5" />
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card
          hoverable
          onClick={() => navigate('/admin/auctions')}
          className="flex cursor-pointer flex-col items-center gap-2.5 text-center"
        >
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-red-500/15 text-red-400">
            <Gavel className="h-5 w-5" />
          </span>
          <span className="text-sm font-semibold">Manage Auctions</span>
        </Card>

        <Card
          hoverable
          onClick={() => navigate('/admin/users')}
          className="flex cursor-pointer flex-col items-center gap-2.5 text-center"
        >
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <Users className="h-5 w-5" />
          </span>
          <span className="text-sm font-semibold">Manage Users</span>
        </Card>

        <Card
          hoverable
          onClick={() => navigate('/admin/notifications')}
          className="flex cursor-pointer flex-col items-center gap-2.5 text-center"
        >
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-500/15 text-blue-400">
            <Bell className="h-5 w-5" />
          </span>
          <span className="text-sm font-semibold">Notifications</span>
        </Card>

        <Card
          hoverable
          onClick={() => navigate('/admin/feedback')}
          className="flex cursor-pointer flex-col items-center gap-2.5 text-center"
        >
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-pink-500/15 text-pink-400">
            <MessageSquare className="h-5 w-5" />
          </span>
          <span className="text-sm font-semibold">Feedback</span>
        </Card>

        <Card
          hoverable
          onClick={() => navigate('/admin/user-interests')}
          className="flex cursor-pointer flex-col items-center gap-2.5 text-center"
        >
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#f5d7a1]/15 text-[#f5d7a1]">
            <HeartHandshake className="h-5 w-5" />
          </span>
          <span className="text-sm font-semibold">User Interests</span>
        </Card>
      </div>

      {/* Sentiment Distribution Bar */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">Feedback Sentiment Overview</h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/admin/feedback')}>
            View Reviews
          </Button>
        </div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/10">
          <div style={{ width: `${sentiment.posPct}%` }} className="bg-emerald-500" />
          <div style={{ width: `${sentiment.neuPct}%` }} className="bg-neutral-400" />
          <div style={{ width: `${sentiment.negPct}%` }} className="bg-red-500" />
        </div>
        <div className="mt-3 flex flex-wrap gap-5 text-xs text-neutral-400">
          <span className="text-emerald-400">Positive: {sentiment.pos}</span>
          <span>Neutral: {sentiment.neu}</span>
          <span className="text-red-400">Negative: {sentiment.neg}</span>
        </div>
      </Card>

      {/* Recent Auctions Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">Recent Auctions</h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/admin/auctions')}>
            Manage All
          </Button>
        </div>
        {loading ? (
          <Card>
            <Skeleton className="h-36 w-full" />
          </Card>
        ) : (
          <Table
            columns={columns}
            data={recentAuctions}
            keyExtractor={(r) => r.auction_id}
            emptyMessage="No auctions found."
          />
        )}
      </div>
    </div>
  );
}
