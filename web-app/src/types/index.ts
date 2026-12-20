export type UserRole = 'user' | 'admin';

export interface User {
  user_id: number;
  name: string;
  email: string;
  role: UserRole;
  profile_image?: string | null;
  is_active?: number;
  created_at?: string;
}

export interface AuctionItem {
  auction_id: number;
  id?: number;
  title: string;
  name?: string;
  description: string;
  category: string;
  location: string;
  price?: string;
  contact_info: string;
  contact?: string;
  start_date: string;
  date?: string;
  time: string;
  status: string;
  image: string;
  image_url: string;
  created_by?: number;
  created_by_name?: string;
  created_by_email?: string;
  created_at?: string;
}

export interface NotificationItem {
  notification_id: number;
  title: string;
  message: string;
  audience?: string;
  event_date?: string;
  event_time?: string;
  remind_enabled?: number;
  created_at?: string;
}

export interface FeedbackItem {
  feedback_id: number;
  user_id: number;
  auction_id: number | null;
  category: string | null;
  rating: number;
  comment: string;
  sentiment: 'positive' | 'negative' | 'neutral' | string;
  is_reviewed: number;
  created_at: string;
  user_name?: string;
  item_title?: string;
}

export interface AdminStats {
  total_auctions: number;
  active_users: number;
  categories: number;
}

export interface SearchedAuctionItem {
  auction_id: number;
  auction_title: string;
  category: string;
  view_count: number;
  last_viewed_at?: string;
}

export interface UserInterest {
  user_id: number;
  name: string;
  email: string;
  top_category: string;
  primary_interest_percent: number;
  top_searches: SearchedAuctionItem[];
}

export interface ApiResponse<T = unknown> {
  status: string;
  success?: boolean;
  message?: string;
  data?: T;
}
