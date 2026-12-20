import { useEffect, useMemo, useState } from 'react';
import { Smile, Frown, Meh, Star, Trash2, CheckCircle2 } from 'lucide-react';
import { feedbackService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import type { FeedbackItem } from '../../types';
import { Button, Card, Dialog, Select, Skeleton, StatusBadge } from '../../components/ui';

const FILTER_CATEGORIES = ['All', 'Car', 'Bike', 'Electronics', 'Furniture'];

function matchesCategory(itemCat: string | null, selected: string): boolean {
  if (selected === 'All') return true;
  const a = (itemCat ?? '').trim().toLowerCase();
  const b = selected.trim().toLowerCase();
  if (a === b) return true;
  if (b === 'bike' && (a === 'bike' || a === 'bikes')) return true;
  if (b === 'furniture' && (a === 'furniture' || a === 'furnitures')) return true;
  if (b === 'car' && (a === 'car' || a === 'cars')) return true;
  if (b === 'electronics' && (a === 'electronics' || a === 'electronic')) return true;
  return false;
}

export function AdminViewFeedbackPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [allFeedback, setAllFeedback] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<FeedbackItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { user } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    if (!user?.user_id || user.role !== 'admin') return;
    let cancelled = false;
    feedbackService
      .getAdminFeedback(user.user_id)
      .then((res) => {
        if (!cancelled) {
          if (res.status === 'success') setAllFeedback(res.feedback ?? []);
          else showToast(res.message || 'Failed to load feedback', 'error');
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
  }, [user?.user_id, user?.role, showToast]);

  const { filtered, counts } = useMemo(() => {
    const list = allFeedback.filter((f) => matchesCategory(f.category, selectedCategory));
    let positive = 0;
    let negative = 0;
    let neutral = 0;
    for (const f of list) {
      if (f.rating >= 4) positive++;
      else if (f.rating <= 2) negative++;
      else neutral++;
    }
    return { filtered: list, counts: { positive, negative, neutral } };
  }, [allFeedback, selectedCategory]);

  const handleMarkReviewed = async (item: FeedbackItem) => {
    if (!user?.user_id) return;
    try {
      const res = await feedbackService.markFeedbackReviewed(user.user_id, item.feedback_id);
      if (res.status === 'success') {
        setAllFeedback((prev) =>
          prev.map((f) => (f.feedback_id === item.feedback_id ? { ...f, is_reviewed: 1 } : f))
        );
        showToast('Marked as reviewed', 'success');
      } else {
        showToast(res.message || 'Failed to mark reviewed', 'error');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Network error', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || !user?.user_id) return;
    setDeleting(true);
    try {
      const res = await feedbackService.deleteFeedback(user.user_id, deleteTarget.feedback_id);
      if (res.status === 'success') {
        setAllFeedback((prev) =>
          prev.filter((f) => f.feedback_id !== deleteTarget.feedback_id)
        );
        showToast('Feedback deleted successfully', 'success');
        setDeleteTarget(null);
      } else {
        showToast(res.message || 'Failed to delete feedback', 'error');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Network error', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Manage Feedback</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Analyze sentiment across categories and review user feedback
          </p>
        </div>
        <div className="w-44">
          <Select
            aria-label="Filter feedback by category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {FILTER_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="flex items-center justify-between">
          <div>
            <div className="font-display text-2xl font-bold">{counts.positive}</div>
            <div className="mt-1 text-xs uppercase tracking-wider text-neutral-400">Positive</div>
          </div>
          <div className="grid h-11 w-11 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
            <Smile className="h-5 w-5" />
          </div>
        </Card>

        <Card className="flex items-center justify-between">
          <div>
            <div className="font-display text-2xl font-bold">{counts.negative}</div>
            <div className="mt-1 text-xs uppercase tracking-wider text-neutral-400">Negative</div>
          </div>
          <div className="grid h-11 w-11 place-items-center rounded-full bg-red-500/15 text-red-400">
            <Frown className="h-5 w-5" />
          </div>
        </Card>

        <Card className="flex items-center justify-between">
          <div>
            <div className="font-display text-2xl font-bold">{counts.neutral}</div>
            <div className="mt-1 text-xs uppercase tracking-wider text-neutral-400">Neutral</div>
          </div>
          <div className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-neutral-300">
            <Meh className="h-5 w-5" />
          </div>
        </Card>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="py-12 text-center text-sm text-neutral-400">
          No feedback found for this category.
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <Card key={item.feedback_id} className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-[240px] flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="text-white">{item.user_name || 'Anonymous'}</strong>
                  <span className="rounded-full bg-[#f5d7a1]/15 px-2.5 py-0.5 text-xs font-medium text-[#f5d7a1]">
                    {item.item_title || item.category || 'N/A'}
                  </span>
                  {Number(item.is_reviewed) === 1 && <StatusBadge ok label="Reviewed" />}
                </div>

                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className="h-4 w-4"
                      fill={s <= Math.round(item.rating) ? '#f5d7a1' : 'transparent'}
                      color={s <= Math.round(item.rating) ? '#f5d7a1' : '#71717a'}
                    />
                  ))}
                </div>

                {item.comment && <p className="text-sm text-neutral-300">{item.comment}</p>}
              </div>

              <div className="flex gap-2">
                {Number(item.is_reviewed) !== 1 && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void handleMarkReviewed(item)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Mark Reviewed
                  </Button>
                )}
                <Button variant="danger" size="sm" onClick={() => setDeleteTarget(item)}>
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        title="Delete Feedback"
        description="Are you sure you want to delete this feedback? This action cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
