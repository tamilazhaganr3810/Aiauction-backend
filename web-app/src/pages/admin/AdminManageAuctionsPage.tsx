import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Eye, Pencil, Trash2 } from 'lucide-react';
import { auctionService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import type { AuctionItem } from '../../types';
import { resolveAuctionImageUrl } from '../../utils/formatters';
import { Button, Card, Dialog, Input, Skeleton, StatusBadge } from '../../components/ui';

export function AdminManageAuctionsPage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [auctions, setAuctions] = useState<AuctionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<AuctionItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!user?.user_id || user.role !== 'admin') return;
    let cancelled = false;
    setLoading(true);
    auctionService
      .getAdminAuctions(user.user_id, debouncedSearch)
      .then((res) => {
        if (!cancelled) {
          if (res.status === 'success') setAuctions(res.items);
          else showToast(res.message || 'Failed to load auctions', 'error');
        }
      })
      .catch((err) => {
        if (!cancelled) showToast(err instanceof Error ? err.message : 'Network error', 'error');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.user_id, user?.role, debouncedSearch, showToast]);

  const confirmDelete = async () => {
    if (!deleteTarget || !user?.user_id) return;
    setDeleting(true);
    try {
      const res = await auctionService.deleteAuction(user.user_id, deleteTarget.auction_id);
      if (res.status === 'success') {
        setAuctions((prev) => prev.filter((a) => a.auction_id !== deleteTarget.auction_id));
        showToast('Auction deleted', 'success');
        setDeleteTarget(null);
      } else {
        showToast(res.message || 'Delete failed', 'error');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Network error', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Manage Auctions</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Create, inspect, edit, or delete auction listings
          </p>
        </div>
        <Button onClick={() => navigate('/admin/auctions/new')}>
          <Plus className="h-4 w-4" /> Add New Auction
        </Button>
      </div>

      <Input
        type="text"
        placeholder="Search auctions by title, description, or category..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        leftIcon={<Search className="h-4 w-4" />}
      />

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : auctions.length === 0 ? (
        <Card className="py-12 text-center text-sm text-neutral-400">No auctions found</Card>
      ) : (
        <div className="space-y-3">
          {auctions.map((item) => {
            const thumb = resolveAuctionImageUrl(item.image_url || item.image);
            return (
              <Card key={item.auction_id} className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={item.title}
                      className="h-14 w-14 shrink-0 rounded-xl bg-[#0e0e12] object-cover"
                    />
                  ) : (
                    <div className="h-14 w-14 shrink-0 rounded-xl bg-[#1e1e24]" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold text-white">{item.title}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                      <span className="rounded-full bg-[#f5d7a1]/15 px-2.5 py-0.5 font-medium text-[#f5d7a1]">
                        {item.category || 'Uncategorized'}
                      </span>
                      <StatusBadge ok={item.status !== 'Closed'} label={item.status || 'Active'} />
                      {item.start_date && <span className="tabular-nums">{item.start_date}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      navigate(`/auctions/${item.auction_id}`, { state: { auction: item } })
                    }
                  >
                    <Eye className="h-3.5 w-3.5" /> View
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      navigate(`/admin/auctions/${item.auction_id}/edit`, {
                        state: { auction: item },
                      })
                    }
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteTarget(item)}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        title="Delete Auction"
        description={`Are you sure you want to delete "${deleteTarget?.title ?? ''}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
