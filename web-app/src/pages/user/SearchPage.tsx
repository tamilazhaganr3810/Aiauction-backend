import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Search as SearchIcon, RotateCcw, Sparkles, RefreshCw, History } from 'lucide-react';
import { auctionService } from '../../services';
import type { AuctionItem } from '../../types';
import { AuctionCard } from '../../components/AuctionCard';
import { Button, Card, CardSkeleton, Input } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';

const EXAMPLE_QUERIES = ['car', 'bike under 50000', 'electronics in Chennai'];
const HISTORY_KEY = 'aiuction_search_history';

function capitalize(value?: string | null) {
  if (!value) return '';
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function readHistory(): string[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function SearchPage() {
  const [viewMode, setViewMode] = useState<'input' | 'results'>('input');
  const [textQuery, setTextQuery] = useState('');
  const [lastFile, setLastFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [results, setResults] = useState<AuctionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [history, setHistory] = useState<string[]>(readHistory);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const saveHistory = (q: string) => {
    const next = [q, ...history.filter((h) => h !== q)].slice(0, 5);
    setHistory(next);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  };

  const resetSearch = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    setLastFile(null);
    setTextQuery('');
    setStatusMessage('');
    setErrorMsg('');
    setResults([]);
    setViewMode('input');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleImageFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Invalid image. Please select a valid image file.', 'error');
      return;
    }

    const objUrl = URL.createObjectURL(file);
    setLastFile(file);
    setPreviewUrl(objUrl);
    setViewMode('results');
    setLoading(true);
    setErrorMsg('');
    setResults([]);
    setStatusMessage('Analyzing image with MobileNetV2 AI...');

    try {
      const res = await auctionService.visualSearch(file);
      const detected = res.category || '';
      const isInvalid =
        res.success === false ||
        res.status?.toLowerCase() === 'invalid' ||
        detected.toLowerCase() === 'invalid';

      if (isInvalid) {
        const msg =
          res.message ||
          'Invalid image. Please upload a Car, Bike, Electronics, or Furniture image.';
        setErrorMsg(msg);
        setStatusMessage(msg);
        setResults([]);
        showToast(msg, 'error');
        return;
      }

      if (res.items.length === 0) {
        setStatusMessage(
          detected
            ? `Detected Category: ${capitalize(detected)} — No auctions available in this category.`
            : res.message || 'No matching auctions found.'
        );
        setResults([]);
        return;
      }

      if (detected && user?.user_id) {
        void auctionService.trackSearchActivity(user.user_id, detected).catch(() => {});
      }
      setStatusMessage(
        `Detected Category: ${capitalize(detected)}${
          res.confidence ? ` (${Math.round(res.confidence * 100)}% confidence)` : ''
        }`
      );
      setResults(res.items);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Visual search failed';
      setErrorMsg(msg);
      setStatusMessage(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void handleImageFile(file);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleImageFile(file);
  };

  const runTextSearch = async (query: string) => {
    const q = query.trim();
    if (!q) {
      showToast('Enter search text', 'error');
      return;
    }

    saveHistory(q);
    setTextQuery(q);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
    }
    setLastFile(null);
    setViewMode('results');
    setLoading(true);
    setErrorMsg('');
    setResults([]);
    setStatusMessage(`Searching for "${q}"...`);

    try {
      const res = await auctionService.textSearch(q);
      if (res.success === false || res.status === 'error') {
        const msg = res.message || 'Search failed';
        setErrorMsg(msg);
        setStatusMessage(msg);
        showToast(msg, 'error');
        return;
      }

      if (res.items.length === 0) {
        setStatusMessage(res.message || `No auctions matching "${q}".`);
        setResults([]);
        return;
      }

      if (res.category && user?.user_id) {
        void auctionService.trackSearchActivity(user.user_id, res.category, q).catch(() => {});
      }
      setStatusMessage(
        res.category
          ? `Category: ${capitalize(res.category)} (${res.items.length} results)`
          : `Found ${res.items.length} auction${res.items.length === 1 ? '' : 's'} for "${q}"`
      );
      setResults(res.items);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Text search network error';
      setErrorMsg(msg);
      setStatusMessage(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTextSearch = (e: FormEvent) => {
    e.preventDefault();
    void runTextSearch(textQuery);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">AI &amp; Text Search</h1>
          <p className="mt-1 text-sm text-neutral-400">
            MobileNetV2 visual classification or natural-language auction search
          </p>
        </div>
        <div className="flex items-center gap-2">
          {viewMode === 'results' && (
            <Button variant="secondary" size="sm" onClick={resetSearch}>
              <RotateCcw className="h-4 w-4" /> Search Another
            </Button>
          )}
          <button
            type="button"
            onClick={() => navigate('/premium')}
            className="px-3.5 py-1.5 rounded-full bg-[#1F1C14] border border-[#D4AF37] text-[#D4AF37] text-xs font-bold hover:bg-[#2A251A] transition-colors"
          >
            Premium
          </button>
        </div>
      </div>

      {viewMode === 'input' ? (
        <Card className="mx-auto max-w-2xl space-y-6">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={onFileChange}
            className="hidden"
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${
              dragging
                ? 'border-[#f5d7a1] bg-[#f5d7a1]/10'
                : 'border-[#f5d7a1]/35 bg-[#f5d7a1]/[0.03] hover:border-[#f5d7a1]/60'
            }`}
          >
            <Upload className="mx-auto mb-3 h-10 w-10 text-[#f5d7a1]" />
            <h3 className="text-base font-semibold text-white">
              Upload Image for AI Visual Search
            </h3>
            <p className="mt-1 text-xs text-neutral-400">
              Click or drag &amp; drop an image (Car, Bike, Electronics, or Furniture)
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-neutral-500">
            <span className="h-px flex-1 bg-white/10" />
            <span>OR</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <form onSubmit={handleTextSearch} className="flex flex-col gap-3 sm:flex-row">
            <div className="flex-1">
              <Input
                type="text"
                placeholder='Search by text (e.g. "bike under 50000 in Chennai")...'
                value={textQuery}
                onChange={(e) => setTextQuery(e.target.value)}
                leftIcon={<SearchIcon className="h-4 w-4" />}
              />
            </div>
            <Button type="submit">Search</Button>
          </form>

          <div className="space-y-2">
            <div className="text-xs font-medium text-neutral-400">Try natural-language queries:</div>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_QUERIES.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void runTextSearch(q)}
                  className="rounded-full border border-white/10 bg-[#1e1e24] px-3 py-1 text-xs text-neutral-300 hover:border-[#f5d7a1]/40 hover:text-white cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {history.length > 0 && (
            <div className="space-y-2 border-t border-white/10 pt-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-400">
                <History className="h-3.5 w-3.5" /> Recent Searches
              </div>
              <div className="flex flex-wrap gap-2">
                {history.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => void runTextSearch(h)}
                    className="rounded-full bg-white/5 px-3 py-1 text-xs text-neutral-300 hover:bg-white/10 cursor-pointer"
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Card>
      ) : (
        <div className="space-y-6">
          <Card className="flex flex-wrap items-center gap-4">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Uploaded query"
                className="h-20 w-20 rounded-xl border border-[#f5d7a1]/35 object-cover"
              />
            )}
            <div className="flex-1">
              <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#f5d7a1]">
                <Sparkles className="h-3.5 w-3.5" />
                {previewUrl ? 'AI Visual Search' : 'Smart Text Search'}
              </div>
              <p className="text-sm font-medium text-white">{statusMessage}</p>
            </div>
            <div className="flex gap-2">
              {errorMsg && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    if (lastFile) void handleImageFile(lastFile);
                    else if (textQuery) void runTextSearch(textQuery);
                  }}
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Retry
                </Button>
              )}
              <Button size="sm" onClick={resetSearch}>
                Search Another
              </Button>
            </div>
          </Card>

          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((item) => (
                <AuctionCard key={item.auction_id} item={item} />
              ))}
            </div>
          ) : (
            <Card className="py-10 text-center text-sm text-neutral-400">
              {statusMessage || 'No auctions found.'}
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
