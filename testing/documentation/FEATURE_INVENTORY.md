# Feature Inventory — AI Auction

| Module | Feature | Android | Web (`web-app`) | Backend API |
|---|---|---|---|---|
| **Auth** | User Login / Admin Login Toggle | `MainActivity` | `/login` (`LoginPage`) | `user_login.php` |
| **Auth** | User Registration | `RegisterActivity` | `/register` (`RegisterPage`) | `register_user.php` |
| **Auth** | Forgot Password | `ForgotPasswordActivity` | `/forgot-password` | `forgot_password.php` |
| **Auth** | Logout Confirmation | `ProfileActivity` / `AdminDashboardActivity` | `PortalLayout` (`Dialog`) | Client session clear |
| **User** | Personalized Home Feed | `HomeActivity` | `/home` (`UserDashboardPage`) | `get_recommended_auctions.php`, `get_auctions.php` |
| **User** | Auction Details & View Tracking | `AuctionDetailsActivity` | `/auctions/:id` (`AuctionDetailsPage`) | `get_auctions.php`, `track_auction_view.php` |
| **User** | AI Visual Search & Text Search | `SearchActivity` | `/search` (`SearchPage`) | `visual_search.php`, `text_search.php`, `track_auction_view.php` |
| **User** | Alerts / Notifications (10s Poll) | `UserNotificationActivity` | `/notifications` | `user_get_notifications.php` |
| **User** | Submit Feedback + Sentiment | `FeedbackActivity` | `/feedback` | `user_add_feedback.php` |
| **User** | Profile View / Edit / Avatar | `ProfileActivity` | `/profile` | `get_user_profile.php`, `update_user_profile.php`, `update_user_profile_image.php` |
| **Admin** | Dashboard KPIs & Quick Actions | `AdminDashboardActivity` | `/admin` (`AdminDashboardPage`) | `admin_stats.php` |
| **Admin** | Manage / Add / Edit / Delete Auctions | `AdminManageAuctionsActivity`, `AdminAddAuctionActivity` | `/admin/auctions`, `/new`, `/:id/edit` | `admin_get_auctions.php`, `upload_image.php`, `admin_create_auction.php`, `admin_edit_auction.php`, `admin_delete_auction.php` |
| **Admin** | Manage Users (Search / Delete) | `AdminManageUsersActivity` | `/admin/users` | `admin_get_users.php`, `admin_delete_user.php` |
| **Admin** | User Interests Analytics | `UserInterestsActivity` | `/admin/user-interests` (`UserInterests`) | `admin_get_users.php`, `admin_user_interest_analytics.php` |
| **Admin** | Manage Notifications | `AdminManageNotificationsActivity` | `/admin/notifications` | `admin_add_notification.php`, `admin_delete_notification.php` |
| **Admin** | Feedback & Sentiment Overview | `AdminViewFeedbackActivity` | `/admin/feedback` | `admin_get_feedback.php`, `admin_mark_feedback_reviewed.php`, `admin_delete_feedback.php` |
