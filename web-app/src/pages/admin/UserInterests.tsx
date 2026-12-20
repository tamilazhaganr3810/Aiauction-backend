import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { userService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import type { UserInterest } from '../../types';
import { Button, Card, Input, Skeleton } from '../../components/ui';

export function UserInterests() {
  const { user: admin } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [items, setItems] = useState<UserInterest[]>([]);
  const [globalTopCategory, setGlobalTopCategory] = useState('None');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim().toLowerCase()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadInterests = useCallback(async () => {
    if (!admin?.user_id || admin.role !== 'admin') return;
    setLoading(true);
    setError('');
    try {
      const usersRes = await userService.getAdminUsers(admin.user_id, '');
      if (usersRes.status !== 'success') {
        throw new Error(usersRes.message || 'Failed to load users');
      }
      const users = usersRes.users ?? [];
      const globalTotals: Record<string, number> = {};

      const settled = await Promise.allSettled(
        users.map(async (u) => {
          const res = await userService.getAdminUserInterestAnalytics(admin.user_id, u.user_id);
          const analytics = res.analytics;
          const topCat = analytics?.most_viewed_category || 'None';
          const catCounts = analytics?.category_counts ?? {};

          let totalActivity = 0;
          let topCatCount = 0;
          Object.entries(catCounts).forEach(([cat, val]) => {
            const num = Number(val) || 0;
            totalActivity += num;
            if (cat.toLowerCase() === topCat.toLowerCase()) {
              topCatCount = num;
            }
            globalTotals[cat] = (globalTotals[cat] || 0) + num;
          });

          const pct = totalActivity > 0 ? Math.round((topCatCount / totalActivity) * 100) : 0;
          const topSearches = (analytics?.top_auctions ?? []).slice(0, 3);

          return {
            user_id: u.user_id,
            name: u.name || 'User',
            email: u.email || '',
            top_category: topCat,
            primary_interest_percent: pct,
            top_searches: topSearches,
          } satisfies UserInterest;
        })
      );

      const results: UserInterest[] = [];
      for (const r of settled) {
        if (r.status === 'fulfilled') results.push(r.value);
      }

      let bestCat = 'None';
      let bestVal = 0;
      Object.entries(globalTotals).forEach(([cat, val]) => {
        if (val > bestVal) {
          bestVal = val;
          bestCat = cat;
        }
      });

      setItems(results);
      setGlobalTopCategory(bestCat);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load user interests';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [admin?.user_id, admin?.role, showToast]);

  useEffect(() => {
    void loadInterests();
  }, [loadInterests]);

  const filtered = useMemo(() => {
    if (!debouncedSearch) return items;
    return items.filter((m) => {
      if (
        m.name.toLowerCase().includes(debouncedSearch) ||
        m.email.toLowerCase().includes(debouncedSearch) ||
        m.top_category.toLowerCase().includes(debouncedSearch)
      ) {
        return true;
      }
      return m.top_searches.some(
        (s) =>
          s.auction_title.toLowerCase().includes(debouncedSearch) ||
          s.category.toLowerCase().includes(debouncedSearch)
      );
    });
  }, [items, debouncedSearch]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">User Interests</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Most searched auctions &amp; categories by user
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void loadInterests()}
          disabled={loading}
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      <Input
        type="text"
        placeholder="Search users or auction interest..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        leftIcon={<Search className="h-4 w-4" />}
      />

      <div className="flex flex-wrap gap-2.5">
        <span className="rounded-full border border-[#f5d7a1]/30 bg-[#141418] px-3.5 py-1.5 text-xs font-semibold text-[#f5d7a1]">
          {items.length} Active Users Tracked
        </span>
        <span className="rounded-full border border-white/10 bg-[#141418] px-3.5 py-1.5 text-xs font-semibold text-neutral-300">
          Top Searched: {globalTopCategory}
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-52 w-full rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <Card className="py-10 text-center">
          <p className="mb-4 text-sm text-red-400">{error}</p>
          <Button onClick={() => void loadInterests()}>Retry</Button>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="py-12 text-center text-sm text-neutral-400">
          No user interest data found yet
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((u) => {
            const initial = (u.name || 'U').trim().charAt(0).toUpperCase();
            return (
              <Card key={u.user_id} className="flex flex-col gap-4">
                {/* Header */}
                <div className="flex items-center gap-3">
                  <div className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f5d7a1] text-sm font-bold text-neutral-950">
                    {initial}
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#131317] bg-emerald-500" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-white">{u.name}</div>
                    <div className="truncate text-xs text-neutral-400">{u.email}</div>
                  </div>
                </div>

                {/* Top 3 Searches */}
                <div>
                  <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    MOST SEARCHED AUCTIONS
                  </div>
                  {u.top_searches.length === 0 ? (
                    <p className="text-xs text-neutral-500">No searches recorded yet</p>
                  ) : (
                    <div className="space-y-2">
                      {u.top_searches.map((s, idx) => (
                        <div
                          key={`${u.user_id}-${s.auction_id}-${idx}`}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <span className="truncate text-neutral-100">
                            • {s.auction_title || 'Untitled'}
                          </span>
                          {idx === 0 ? (
                            <span className="shrink-0 rounded-full bg-[#f5d7a1] px-2.5 py-0.5 text-[11px] font-semibold text-neutral-950">
                              {s.category || u.top_category}
                            </span>
                          ) : (
                            <span className="shrink-0 rounded-full bg-[#24242c] px-2.5 py-0.5 text-[11px] font-medium text-neutral-300">
                              {s.view_count} {s.view_count === 1 ? 'search' : 'searches'}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="mt-auto border-t border-white/[0.06] pt-3 text-xs text-neutral-400">
                  Primary Interest: <span className="text-neutral-200">{u.top_category}</span> (
                  {u.primary_interest_percent}% search frequency)
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
