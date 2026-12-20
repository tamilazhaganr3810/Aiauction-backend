import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { notificationService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import type { NotificationItem } from '../../types';
import { Button, Card, Dialog, Input, Select, Skeleton, Textarea } from '../../components/ui';

export function AdminManageNotificationsPage() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState('All Users');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [recent, setRecent] = useState<NotificationItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<NotificationItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { user } = useAuth();
  const { showToast } = useToast();

  const loadRecent = useCallback(async () => {
    try {
      const res = await notificationService.getUserNotifications();
      if (res.status === 'success' || res.success) {
        setRecent(res.notifications ?? []);
      }
    } catch {
      // keep existing
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    void loadRecent();
  }, [loadRecent]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!user?.user_id) return;
    if (!title.trim() || !message.trim()) {
      showToast('Title and message are required', 'error');
      return;
    }
    if (!eventDate || !eventTime) {
      showToast('Event date and time are required', 'error');
      return;
    }

    const formattedTime = eventTime.length === 5 ? `${eventTime}:00` : eventTime;
    setSubmitting(true);
    try {
      const res = await notificationService.addNotification({
        admin_user_id: user.user_id,
        title: title.trim(),
        message: message.trim(),
        audience,
        event_date: eventDate,
        event_time: formattedTime,
      });

      if (res.status === 'success') {
        showToast('Notification added', 'success');
        setTitle('');
        setMessage('');
        setEventDate('');
        setEventTime('');
        await loadRecent();
      } else {
        showToast(res.message || 'Failed to add notification', 'error');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Network error', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || !user?.user_id) return;
    setDeleting(true);
    try {
      const res = await notificationService.deleteNotification(
        user.user_id,
        deleteTarget.notification_id
      );
      if (res.status === 'success') {
        showToast('Notification deleted', 'success');
        setDeleteTarget(null);
        await loadRecent();
      } else {
        showToast(res.message || 'Failed to delete', 'error');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Network error', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Manage Notifications</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Broadcast scheduled alerts and manage sent announcements
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-base font-semibold text-white">Send Notification</h2>
          <form onSubmit={handleSend} className="space-y-4">
            <Input
              id="notif-title"
              label="Title"
              type="text"
              placeholder="Notification title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <Select
              id="notif-audience"
              label="Audience"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            >
              <option value="All Users">All Users</option>
            </Select>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="notif-date"
                label="Event Date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
              />
              <Input
                id="notif-time"
                label="Event Time"
                type="time"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
              />
            </div>

            <Textarea
              id="notif-msg"
              label="Message"
              placeholder="Write announcement message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />

            <Button type="submit" fullWidth loading={submitting}>
              <Send className="h-4 w-4" /> Send Notification
            </Button>
          </form>
        </Card>

        <Card>
          <h2 className="mb-4 text-base font-semibold text-white">Recent Notifications</h2>
          {loadingList ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <p className="text-sm text-neutral-400">No recent notifications.</p>
          ) : (
            <div className="space-y-3">
              {recent.map((n) => (
                <div
                  key={n.notification_id}
                  className="flex items-start justify-between gap-3 rounded-xl bg-[#1e1e24] p-3.5"
                >
                  <div>
                    <div className="font-semibold text-[#f5d7a1]">{n.title}</div>
                    <p className="mt-1 whitespace-pre-line text-xs text-neutral-200">{n.message}</p>
                    <div className="mt-1.5 text-[11px] text-neutral-500">{n.created_at}</div>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    aria-label="Delete notification"
                    onClick={() => setDeleteTarget(n)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Dialog
        open={Boolean(deleteTarget)}
        title="Delete Notification"
        description={`Are you sure you want to delete "${deleteTarget?.title ?? ''}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
