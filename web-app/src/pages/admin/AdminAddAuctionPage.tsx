import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload } from 'lucide-react';
import { auctionService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { Button, Card, Input, Select, Textarea } from '../../components/ui';

const CATEGORIES = ['Car', 'Bike', 'Electronics', 'Furniture'];

export function AdminAddAuctionPage() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [price, setPrice] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const onFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user?.user_id) return;

    if (
      !title.trim() ||
      !description.trim() ||
      !category ||
      !date ||
      !time ||
      !location.trim() ||
      !contactInfo.trim() ||
      !imageFile
    ) {
      showToast('Please fill all required fields and upload an image', 'error');
      return;
    }

    const formattedTime = time.length === 5 ? `${time}:00` : time;
    setSubmitting(true);
    try {
      const uploadRes = await auctionService.uploadImage(imageFile);
      if (uploadRes.status !== 'success' || !uploadRes.image_url) {
        showToast(uploadRes.message || 'Image upload failed', 'error');
        return;
      }

      const createRes = await auctionService.createAuction({
        admin_user_id: user.user_id,
        title: title.trim(),
        description: description.trim(),
        category,
        start_date: date,
        time: formattedTime,
        location: location.trim(),
        contact_info: contactInfo.trim(),
        price: price.trim() || undefined,
        image_url: uploadRes.image_url,
      });

      if (createRes.status === 'success') {
        showToast('Auction created successfully!', 'success');
        navigate('/admin/auctions', { replace: true });
      } else {
        showToast(createRes.message || 'Failed to create auction', 'error');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Network error', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 animate-fade-in">
      <Button variant="secondary" size="sm" onClick={() => navigate('/admin/auctions')}>
        <ArrowLeft className="h-4 w-4" /> Back to Auctions
      </Button>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Add Auction</h1>
        <p className="mt-1 text-sm text-neutral-400">Publish a new auction listing to the catalog</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="add-title"
            label="Auction Title"
            type="text"
            placeholder="Enter auction title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <Select
            id="add-category"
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

          <Textarea
            id="add-desc"
            label="Description"
            placeholder="Enter auction description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="add-date"
              label="Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <Input
              id="add-time"
              label="Time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>

          <Input
            id="add-location"
            label="Location"
            type="text"
            placeholder="Enter location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="add-contact"
              label="Contact Info"
              type="text"
              placeholder="Enter contact number"
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
            />
            <Input
              id="add-price"
              label="Price (Optional)"
              type="text"
              placeholder="e.g. 50000"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Upload Image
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
              className="cursor-pointer rounded-2xl border-2 border-dashed border-[#f5d7a1]/35 bg-[#f5d7a1]/[0.03] p-6 text-center hover:border-[#f5d7a1]/60"
            >
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Auction preview"
                  className="mx-auto max-h-48 rounded-xl object-cover"
                />
              ) : (
                <>
                  <Upload className="mx-auto mb-2 h-7 w-7 text-[#f5d7a1]" />
                  <p className="text-xs text-neutral-400">Click to upload auction image</p>
                </>
              )}
            </div>
          </div>

          <Button type="submit" fullWidth loading={submitting}>
            Save Auction
          </Button>
        </form>
      </Card>
    </div>
  );
}
