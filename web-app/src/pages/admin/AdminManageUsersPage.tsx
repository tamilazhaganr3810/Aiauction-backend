import { useEffect, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import { userService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import type { User } from '../../types';
import { Button, Card, Dialog, Input, Skeleton, StatusBadge } from '../../components/ui';

export function AdminManageUsersPage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { user: admin } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!admin?.user_id || admin.role !== 'admin') return;
    let cancelled = false;
    setLoading(true);
    userService
      .getAdminUsers(admin.user_id, debouncedSearch)
      .then((res) => {
        if (!cancelled) {
          if (res.status === 'success') setUsers(res.users ?? []);
          else showToast(res.message || 'Failed to load users', 'error');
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
  }, [admin?.user_id, admin?.role, debouncedSearch, showToast]);

  const confirmDelete = async () => {
    if (!deleteTarget || !admin?.user_id) return;
    setDeleting(true);
    try {
      const res = await userService.deleteUser(admin.user_id, deleteTarget.user_id);
      if (res.status === 'success') {
        setUsers((prev) => prev.filter((u) => u.user_id !== deleteTarget.user_id));
        showToast('User deleted', 'success');
        setDeleteTarget(null);
      } else {
        showToast(res.message || 'Failed to delete user', 'error');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Network error', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Manage Users</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Search registered user accounts and manage access
        </p>
      </div>

      <Input
        type="text"
        placeholder="Search users by name or email..."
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
      ) : users.length === 0 ? (
        <Card className="py-12 text-center text-sm text-neutral-400">No users found</Card>
      ) : (
        <div className="space-y-3">
          {users.map((u) => {
            const isActive = Number(u.is_active) === 1;
            return (
              <Card key={u.user_id} className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-white">{u.name}</div>
                  <div className="mt-0.5 text-xs text-neutral-400">{u.email}</div>
                  <div className="mt-2 flex items-center gap-2">
                    <StatusBadge ok={isActive} label={isActive ? 'Active' : 'Inactive'} />
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-neutral-300">
                      Role: {u.role}
                    </span>
                  </div>
                </div>
                <Button variant="danger" size="sm" onClick={() => setDeleteTarget(u)}>
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        title="Delete User"
        description={`Are you sure you want to delete "${deleteTarget?.name ?? ''}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
