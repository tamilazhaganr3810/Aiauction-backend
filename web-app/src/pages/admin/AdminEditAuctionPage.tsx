import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload } from 'lucide-react';
import { auctionService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import type { AuctionItem } from '../../types';
import { resolveAuctionImageUrl } from '../../utils/formatters';
import { Button, Card, Input, Select, Skeleton, Textarea } from '../../components/ui';

const CATEGORIES = ['Car', 'Bike', 'Electronics', 'Furniture'];
const STATUSES = ['Active', 'Pending', 'Closed'];

export function AdminEditAuctionPage() {
  const { id } = useParams<{ id: string }>();
  const routeLoc = useLocation();
  const stateAuction = (routeLoc.state as { auction?: AuctionItem } | null)?.auction;

  const [title, setTitle] = useState(stateAuction?.title ?? '');
  const [category, setCategory] = useState(stateAuction?.category ?? '');
  const [description, setDescription] = useState(stateAuction?.description ?? '');
  const [date, setDate] = useState(
    stateAuction?.start_date ? stateAuction.start_date.split(' ')[0] : ''
  );
  const [time, setTime] = useState(stateAuction?.time ? stateAuction.time.slice(0, 5) : '');
  const [location, setLocation] = useState(stateAuction?.location ?? '');
  const [contactInfo, setContactInfo] = useState(stateAuction?.contact_info ?? '');
  const [price, setPrice] = useState(stateAuction?.price ?? '');
  const [status, setStatus] = useState(stateAuction?.status || 'Active');
  const [existingImage, setExistingImage] = useState(stateAuction?.image_url ?? '');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(!stateAuction);
  const [saving, setSaving] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const auctionId = Number(id);
    if (!auctionId || stateAuction) return;
    let cancelled = false;
    auctionService
      .getAuctions({ auction_id: auctionId })
      .then((res) => {
        if (!cancelled && res.items.length > 0) {
          const item = res.items[0];
          setTitle(item.title);
          setCategory(item.category);
          setDescription(item.description);
          setDate(item.start_date ? item.start_date.split(' ')[0] : '');
          setTime(item.time ? item.time.slice(0, 5) : '');
          setLocation(item.location);
          setContactInfo(item.contact_info);
          setPrice(item.price ?? '');
          setStatus(item.status || 'Active');
          setExistingImage(item.image_url);
        }
      })
      .catch((err) => {
        if (!cancelled) showToast(err instanceof Error ? err.message : 'Failed to load auction', 'error');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, stateAuction, showToast]);

  const onFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const auctionId = Number(id);
    if (!user?.user_id || !auctionId) return;
    if (!title.trim()) {
      showToast('Title is required', 'error');
      return;
    }

    setSaving(true);
    try {
      let finalImageUrl = existingImage;
      if (imageFile) {
        const uploadRes = await auctionService.uploadImage(imageFile);
        if (uploadRes.status === 'success' && uploadRes.image_url) {
          finalImageUrl = uploadRes.image_url;
        } else {
          showToast(uploadRes.message || 'Image upload failed', 'error');
          return;
        }
      }

      const startDateCombined = date
        ? time
          ? `${date} ${time.length === 5 ? `${time}:00` : time}`
          : date
        : undefined;

      const res = await auctionService.editAuction({
        admin_user_id: user.user_id,
        auction_id: auctionId,
        title: title.trim(),
        description: description.trim(),
        category: category || undefined,
        start_date: startDateCombined,
        location: location.trim(),
        contact_info: contactInfo.trim(),
        price: price.trim(),
        status,
        image_url: finalImageUrl || undefined,
      });

      if (res.status === 'success') {
        showToast('Auction updated', 'success');
        navigate('/admin/auctions', { replace: true });
      } else {
        showToast(res.message || 'Update failed', 'error');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Network error', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const displayedImage = previewUrl || resolveAuctionImageUrl(existingImage);

  return (
    <div className="mx-auto max-w-2xl space-y-5 animate-fade-in">
      <Button variant="secondary" size="sm" onClick={() => navigate('/admin/auctions')}>
        <ArrowLeft className="h-4 w-4" /> Back to Auctions
      </Button>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Edit Auction</h1>
        <p className="mt-1 text-sm text-neutral-400">Update auction details and schedule</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="edit-title"
            label="Auction Title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              id="edit-category"
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>

            <Select
              id="edit-status"
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>

          <Textarea
            id="edit-desc"
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="edit-date"
              label="Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <Input
              id="edit-time"
              label="Time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>

          <Input
            id="edit-location"
            label="Location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="edit-contact"
              label="Contact Info"
              type="text"
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
            />
            <Input
              id="edit-price"
              label="Price"
              type="text"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Auction Image
            </span>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={onFileSelect}
              className="hidden"
            />
            <div
              onClick={() => fileRef.current?.click()}
              className="cursor-pointer rounded-2xl border-2 border-dashed border-[#f5d7a1]/35 bg-[#f5d7a1]/[0.03] p-5 text-center hover:border-[#f5d7a1]/60"
            >
              {displayedImage ? (
                <img
                  src={displayedImage}
                  alt={title}
                  className="mx-auto max-h-48 rounded-xl object-cover"
                />
              ) : (
                <>
                  <Upload className="mx-auto mb-2 h-7 w-7 text-[#f5d7a1]" />
                  <p className="text-xs text-neutral-400">Click to replace image</p>
                </>
              )}
            </div>
          </div>

          <Button type="submit" fullWidth loading={saving}>
            Save Changes
          </Button>
        </form>
      </Card>
    </div>
  );
}
