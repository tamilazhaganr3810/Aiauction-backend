import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Camera, Edit3, Save, User as UserIcon } from 'lucide-react';
import { userService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { resolveProfileImageUrl } from '../../utils/formatters';
import { Button, Card, Input } from '../../components/ui';

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [profileImage, setProfileImage] = useState(user?.profile_image ?? '');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user?.user_id) return;
    let cancelled = false;
    userService
      .getUserProfile(user.user_id)
      .then((res) => {
        if (!cancelled && res.status === 'success' && res.user) {
          setName(res.user.name);
          setEmail(res.user.email);
          setProfileImage(res.user.profile_image ?? '');
          setUser(res.user);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          showToast(err instanceof Error ? err.message : 'Failed to load profile', 'error');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [user?.user_id]);

  const handleEditSave = async () => {
    if (!isEditing) {
      setIsEditing(true);
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail) {
      showToast('Name and email cannot be empty', 'error');
      return;
    }
    if (!user?.user_id) return;

    setSaving(true);
    try {
      const res = await userService.updateUserProfile(user.user_id, trimmedName, trimmedEmail);
      if (res.status === 'success') {
        setUser(res.user ?? { ...user, name: trimmedName, email: trimmedEmail });
        setIsEditing(false);
        showToast('Profile updated', 'success');
      } else {
        showToast(res.message || 'Failed to update profile', 'error');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Network error', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.user_id) return;

    setUploading(true);
    try {
      const res = await userService.updateUserProfileImage(user.user_id, file);
      if (res.status === 'success' && res.image_url) {
        setProfileImage(res.image_url);
        setUser({ ...user, profile_image: res.image_url });
        showToast('Profile image updated', 'success');
      } else {
        showToast(res.message || 'Failed to upload image', 'error');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Network error', 'error');
    } finally {
      setUploading(false);
    }
  };

  const avatarUrl = resolveProfileImageUrl(profileImage);

  return (
    <div className="mx-auto max-w-lg space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">My Profile</h1>
        <p className="mt-1 text-sm text-neutral-400">Manage your account details and photo</p>
      </div>

      <Card className="space-y-5">
        <div className="flex flex-col items-center gap-3">
          <div className="grid h-28 w-28 place-items-center overflow-hidden rounded-full border-2 border-[#f5d7a1] bg-[#1e1e24]">
            {avatarUrl ? (
              <img src={avatarUrl} alt={name} className="h-full w-full object-cover" />
            ) : (
              <UserIcon className="h-11 w-11 text-neutral-400" />
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="hidden"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => fileRef.current?.click()}
            loading={uploading}
          >
            <Camera className="h-4 w-4" /> Change Photo
          </Button>
        </div>

        <Input
          id="prof-name"
          label="Name"
          type="text"
          value={name}
          disabled={!isEditing}
          onChange={(e) => setName(e.target.value)}
        />

        <Input
          id="prof-email"
          label="Email"
          type="email"
          value={email}
          disabled={!isEditing}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Button fullWidth onClick={() => void handleEditSave()} loading={saving}>
          {isEditing ? <Save className="h-4 w-4" /> : <Edit3 className="h-4 w-4" />}
          {isEditing ? 'Save Profile' : 'Edit Profile'}
        </Button>
      </Card>
    </div>
  );
}
