# Requirements Traceability Matrix

| Requirement Area | Web Route / Screen | Android Screen | Backend Endpoint(s) |
|---|---|---|---|
| Auth & Roles | `/login`, `/register`, `/forgot-password` | `MainActivity`, `RegisterActivity`, `ForgotPasswordActivity` | `user_login.php`, `register_user.php`, `forgot_password.php` |
| Personalized Home | `/home` | `HomeActivity` | `get_recommended_auctions.php`, `get_auctions.php` |
| Auctions CRUD | `/admin/auctions`, `/new`, `/:id/edit` | `AdminManageAuctionsActivity`, `AdminAddAuctionActivity` | `admin_get_auctions.php`, `admin_create_auction.php`, `admin_edit_auction.php`, `admin_delete_auction.php` |
| Search & AI | `/search` | `SearchActivity` | `text_search.php`, `visual_search.php`, `track_auction_view.php` |
| User Interests | `/admin/user-interests` | `UserInterestsActivity` | `admin_get_users.php`, `admin_user_interest_analytics.php` |
| Users & Profile | `/profile`, `/admin/users` | `ProfileActivity`, `AdminManageUsersActivity` | `get_user_profile.php`, `update_user_profile.php`, `admin_get_users.php`, `admin_delete_user.php` |
| Notifications | `/notifications`, `/admin/notifications` | `UserNotificationActivity`, `AdminManageNotificationsActivity` | `user_get_notifications.php`, `admin_add_notification.php`, `admin_delete_notification.php` |
| Feedback & Sentiment | `/feedback`, `/admin/feedback` | `FeedbackActivity`, `AdminViewFeedbackActivity` | `user_add_feedback.php`, `admin_get_feedback.php`, `admin_mark_feedback_reviewed.php`, `admin_delete_feedback.php` |
