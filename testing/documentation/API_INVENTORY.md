# API Inventory — `Aiuction/api/`

| Endpoint | Method | Auth / Role | Request Params / Body | Response Shape |
|---|---|---|---|---|
| `ping.php` | `GET` | Public | — | `{ status, message }` |
| `test_db.php` | `GET` | Public | — | `{ status, message }` |
| `stats.php` | `GET` | Public | — | `{ status, total_auctions, active_users, categories }` |
| `user_login.php` | `POST` | Public | `email`, `password` | `{ status, user: { user_id, name, email, role } }` |
| `register_user.php` | `POST` | Public | `name`, `email`, `password` | `{ status, message, user }` |
| `forgot_password.php` | `POST` | Public | `email`, `new_password` | `{ status, message }` |
| `get_user_profile.php` | `GET`/`POST` | User | `user_id` | `{ status, user }` |
| `update_user_profile.php` | `POST` | User | `user_id`, `name`, `email` | `{ status, message, user }` |
| `update_user_profile_image.php` | `POST` | User | `multipart`: `user_id`, `profile_image` | `{ status, image_url, user }` |
| `get_auctions.php` | `GET`/`POST` | Public/User | `category`, `search`, `auction_id`, `limit`, `offset` | `{ success, status, count, results, auctions }` |
| `text_search.php` | `GET`/`POST` | Public/User | `query` | `{ success, status, category, count, results, auctions }` |
| `visual_search.php` | `POST` | Public/User | `multipart`: `image` | `{ success, status, category, confidence, results, auctions }` |
| `track_auction_view.php` | `POST` | User | `user_id`, `auction_id?`, `category`, `auction_title?`, `activity_type` | `{ status, tracked, view_id?, category }` |
| `get_recommended_auctions.php` | `GET`/`POST` | User | `user_id`, `limit` | `{ success, status, personalized, top_category, count, results }` |
| `user_get_notifications.php` | `GET` | User | — | `{ status, notifications }` |
| `user_add_feedback.php` | `POST` | User | `user_id`, `category`, `rating`, `comment` | `{ status, message, feedback, notification }` |
| `admin_stats.php` | `GET`/`POST` | Admin | `admin_user_id` / `user_id` | `{ status, total_auctions, active_users, categories }` |
| `admin_get_auctions.php` | `GET`/`POST` | Admin | `admin_user_id`, `search`, `status`, `limit`, `offset` | `{ status, auctions }` |
| `upload_image.php` | `POST` | Admin | `multipart`: `image` | `{ status, image_url }` |
| `admin_create_auction.php` | `POST` | Admin | `admin_user_id`, `title`, `description`, `category`, `start_date`, `time`, `location`, `contact_info`, `price?`, `image_url` | `{ status, message, auction_id, auction }` |
| `admin_edit_auction.php` | `POST` | Admin | `admin_user_id`, `auction_id`, editable fields | `{ status, message }` |
| `admin_delete_auction.php` | `POST` | Admin | `admin_user_id`, `auction_id` | `{ status, message, affected_rows }` |
| `admin_get_users.php` | `GET`/`POST` | Admin | `admin_user_id`, `search`, `limit`, `offset` | `{ status, users }` |
| `admin_delete_user.php` | `POST` | Admin | `admin_user_id`, `user_id` | `{ status, message }` |
| `admin_user_interest_analytics.php` | `GET`/`POST` | Admin | `admin_user_id`, `user_id` | `{ status, user, analytics: { total_views, total_searches, most_viewed_category, category_counts, top_auctions, recent_activity } }` |
| `admin_add_notification.php` | `POST` | Admin | `admin_user_id`, `title`, `message`, `audience`, `event_date`, `event_time` | `{ status, message, notification }` |
| `admin_delete_notification.php` | `POST` | Admin | `admin_user_id`, `notification_id` | `{ status, message, deleted_notification_id }` |
| `admin_get_feedback.php` | `GET`/`POST` | Admin | `admin_user_id` | `{ status, feedback }` |
| `admin_mark_feedback_reviewed.php` | `POST` | Admin | `admin_user_id`, `feedback_id` | `{ status, feedback }` |
| `admin_delete_feedback.php` | `POST` | Admin | `admin_user_id`, `feedback_id` | `{ status, message, deleted_feedback_id }` |
