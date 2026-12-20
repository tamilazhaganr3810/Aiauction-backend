import { apiClient } from './apiClient';
import type { AuctionItem } from '../types';

function normalizeAuction(raw: Record<string, unknown>): AuctionItem {
  const startDate = String(raw.start_date ?? raw.date ?? '');
  let time = String(raw.time ?? raw.event_time ?? '');
  if (!time && startDate.includes(' ')) {
    time = startDate.split(' ', 2)[1] ?? '';
  }

  return {
    auction_id: Number(raw.auction_id ?? raw.id ?? 0),
    id: Number(raw.id ?? raw.auction_id ?? 0),
    title: String(raw.title ?? raw.name ?? ''),
    name: String(raw.name ?? raw.title ?? ''),
    description: String(raw.description ?? ''),
    category: String(raw.category ?? ''),
    location: String(raw.location ?? ''),
    price: raw.price != null ? String(raw.price) : '',
    contact_info: String(raw.contact_info ?? raw.contact ?? raw['contact number'] ?? ''),
    start_date: startDate,
    date: String(raw.date ?? startDate),
    time,
    status: String(raw.status ?? 'Active'),
    image: String(raw.image ?? raw.image_url ?? ''),
    image_url: String(raw.image_url ?? raw.image ?? ''),
    created_by: raw.created_by != null ? Number(raw.created_by) : undefined,
    created_by_name: raw.created_by_name ? String(raw.created_by_name) : undefined,
    created_by_email: raw.created_by_email ? String(raw.created_by_email) : undefined,
    created_at: raw.created_at ? String(raw.created_at) : undefined,
  };
}

export const auctionService = {
  async getAuctions(opts?: {
    category?: string;
    search?: string;
    auction_id?: number;
    limit?: number;
    offset?: number;
  }) {
    const { data } = await apiClient.get<{
      success?: boolean;
      status?: string;
      message?: string;
      results?: Record<string, unknown>[];
      auctions?: Record<string, unknown>[];
    }>('/get_auctions.php', {
      params: {
        category: opts?.category && opts.category !== 'All' ? opts.category : undefined,
        search: opts?.search || undefined,
        auction_id: opts?.auction_id || undefined,
        limit: opts?.limit ?? 500,
        offset: opts?.offset ?? 0,
      },
    });
    const items = (data.results ?? data.auctions ?? []).map(normalizeAuction);
    return { ...data, items };
  },

  async textSearch(query: string) {
    const { data } = await apiClient.post<{
      success?: boolean;
      status?: string;
      category?: string;
      count?: number;
      message?: string;
      results?: Record<string, unknown>[];
      auctions?: Record<string, unknown>[];
    }>('/text_search.php', { query });
    const items = (data.results ?? data.auctions ?? []).map(normalizeAuction);
    return { ...data, items };
  },

  async visualSearch(file: File) {
    const fd = new FormData();
    fd.append('image', file, file.name);
    const { data } = await apiClient.post<{
      success?: boolean;
      status?: string;
      category?: string;
      confidence?: number;
      count?: number;
      message?: string;
      results?: Record<string, unknown>[];
      auctions?: Record<string, unknown>[];
    }>('/visual_search.php', fd);
    const items = (data.results ?? data.auctions ?? []).map(normalizeAuction);
    return { ...data, items };
  },

  async uploadImage(file: File) {
    const fd = new FormData();
    fd.append('image', file, file.name);
    const { data } = await apiClient.post<{
      status: string;
      image_url?: string;
      message?: string;
    }>('/upload_image.php', fd);
    return data;
  },

  async getAdminAuctions(adminUserId: number, search = '', status?: string) {
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
      auctions?: Record<string, unknown>[];
    }>('/admin_get_auctions.php', {
      user_id: adminUserId,
      admin_user_id: adminUserId,
      search,
      status,
      limit: 200,
      offset: 0,
    });
    const items = (data.auctions ?? []).map(normalizeAuction);
    return { ...data, items };
  },

  async createAuction(payload: {
    admin_user_id: number;
    title: string;
    description: string;
    category: string;
    start_date: string;
    time: string;
    location: string;
    contact_info: string;
    price?: string;
    image_url: string;
  }) {
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
      auction_id?: number;
      auction?: Record<string, unknown>;
    }>('/admin_create_auction.php', payload);
    return data;
  },

  async editAuction(payload: {
    admin_user_id: number;
    auction_id: number;
    title?: string;
    description?: string;
    category?: string;
    start_date?: string;
    location?: string;
    price?: string;
    contact_info?: string;
    image_url?: string;
    status?: string;
  }) {
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
    }>('/admin_edit_auction.php', payload);
    return data;
  },

  async deleteAuction(adminUserId: number, auctionId: number) {
    const { data } = await apiClient.post<{
      status: string;
      message?: string;
      affected_rows?: number;
    }>('/admin_delete_auction.php', {
      admin_user_id: adminUserId,
      auction_id: auctionId,
    });
    return data;
  },

  async trackAuctionView(
    userId: number,
    auctionId: number,
    category?: string,
    auctionTitle?: string
  ) {
    const { data } = await apiClient.post<{
      status: string;
      tracked?: boolean;
      message?: string;
    }>('/track_auction_view.php', {
      user_id: userId,
      auction_id: auctionId,
      category,
      auction_title: auctionTitle,
      activity_type: 'view',
    });
    return data;
  },

  async trackSearchActivity(userId: number, category: string, queryText?: string) {
    const { data } = await apiClient.post<{
      status: string;
      tracked?: boolean;
      message?: string;
    }>('/track_auction_view.php', {
      user_id: userId,
      category,
      auction_title: queryText ? `Search: ${queryText}` : `Search: ${category}`,
      activity_type: 'search',
    });
    return data;
  },

  async getRecommendedAuctions(userId: number, limit = 50) {
    const { data } = await apiClient.get<{
      success?: boolean;
      status?: string;
      personalized?: boolean;
      top_category?: string;
      count?: number;
      results?: Record<string, unknown>[];
      auctions?: Record<string, unknown>[];
    }>('/get_recommended_auctions.php', {
      params: { user_id: userId, limit },
    });
    const items = (data.results ?? data.auctions ?? []).map(normalizeAuction);
    return { ...data, items };
  },
};
