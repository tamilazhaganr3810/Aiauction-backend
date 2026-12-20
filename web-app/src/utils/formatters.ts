import { BACKEND_ROOT_URL } from '../services/apiClient';

export function resolveAuctionImageUrl(raw?: string | null): string {
  if (!raw) return '';
  let img = raw.trim();
  if (!img) return '';
  if (/^https?:\/\//i.test(img)) return img;
  while (img.startsWith('/')) img = img.slice(1);
  if (!img.startsWith('images/')) {
    img = `images/${img}`;
  }
  return `${BACKEND_ROOT_URL}/${img}`;
}

export function resolveProfileImageUrl(raw?: string | null): string {
  if (!raw) return '';
  let img = raw.trim();
  if (!img) return '';
  if (/^https?:\/\//i.test(img)) return img;
  while (img.startsWith('/')) img = img.slice(1);
  return `${BACKEND_ROOT_URL}/${img}`;
}

export function formatPrice(price?: string | null): string {
  if (!price) return '';
  const trimmed = price.trim();
  if (!trimmed || trimmed.toLowerCase() === 'null') return '';
  return trimmed.startsWith('₹') ? trimmed : `₹ ${trimmed}`;
}
