# Database Inventory — `aiuction_db`

1. **`users`**: `user_id` (PK), `name`, `email` (UNIQUE), `password`, `role` (`'admin' | 'user'`), `is_active`, `created_at`, `profile_image`.
2. **`auctions`**: `auction_id` (PK), `title`, `description`, `category`, `start_date` (`datetime`), `location`, `image_url`, `` `contact number` ``, `created_by` (FK → `users.user_id` `ON DELETE SET NULL`), `status`, `is_active`, `created_at`, `price`.
3. **`user_auction_views`**: `view_id` (PK), `user_id` (FK → `users.user_id` `ON DELETE CASCADE`), `auction_id` (nullable FK → `auctions.auction_id` `ON DELETE CASCADE`), `category`, `auction_title`, `activity_type` (`'view' | 'search'`), `viewed_at` (`datetime`).
4. **`notifications`**: `notification_id` (PK), `title`, `message`, `audience`, `created_at`, `is_active`, `remind_enabled`, `event_date`, `event_time`.
5. **`notification_reminders`**: `id` (PK), `user_id`, `notification_id`, `reminder_enabled`, `created_at` (UNIQUE `(user_id, notification_id)`).
6. **`feedback`**: `feedback_id` (PK), `user_id` (FK → `users.user_id`), `auction_id` (nullable FK → `auctions.auction_id` `ON DELETE SET NULL`), `rating`, `comment`, `sentiment`, `category`, `created_at`, `is_reviewed`.
