import { useCallback, useEffect, useState } from 'react';
import { Bell, Calendar, Clock, RefreshCw } from 'lucide-react';
import { notificationService } from '../../services';
import type { NotificationItem } from '../../types';
import { useToast } from '../../hooks/useToast';
import { Button, Card, Skeleton } from '../../components/ui';

export function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { showToast } = useToast();

  const fetchNotifications = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      try {
        const res = await notificationService.getUserNotifications();
        const ok = res.success === true || res.status?.toLowerCase() === 'success';
        if (ok) {
          setItems(res.notifications ?? []);
        } else {
          showToast(res.message || 'Failed to load notifications', 'error');
        }
      } catch (err) {
        if (!isRefresh) {
          showToast(err instanceof Error ? err.message : 'Network error', 'error');
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    void fetchNotifications(false);
    const timer = window.setInterval(() => {
      void fetchNotifications(true);
    }, 10000);
    return () => window.clearInterval(timer);
  }, [fetchNotifications]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Alerts &amp; Notifications</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Live auction announcements and event schedules (auto-updates every 10s)
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void fetchNotifications(true)}
          loading={refreshing}
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="py-12 text-center">
          <Bell className="mx-auto mb-2 h-8 w-8 text-neutral-500" />
          <p className="text-sm text-neutral-400">No notifications yet.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <Card key={n.notification_id}>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-[#f5d7a1]">{n.title}</h3>
                {n.created_at && <span className="text-xs text-neutral-500">{n.created_at}</span>}
              </div>
              <p className="whitespace-pre-line text-sm text-neutral-200">{n.message}</p>
              {(n.event_date || n.event_time) && (
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-neutral-400">
                  {n.event_date && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#f5d7a1]" /> {n.event_date}
                    </span>
                  )}
                  {n.event_time && (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#f5d7a1]" /> {n.event_time}
                    </span>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
