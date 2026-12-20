# AI Auction — React + Vite Web Application

## 1. Project Overview
**AI Auction (`AIuction`)** is a role-based auction discovery and administration platform with AI-powered visual classification and natural-language search. This React + Vite + TypeScript web application provides feature parity with the existing Android application while connecting to the exact same PHP REST backend, MySQL database (`aiuction_db`), and Python Flask AI microservice.

---

## 2. Technology Stack
- **Frontend (Web)**: React 19, TypeScript 5.7, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), React Router DOM v7, Axios, Lucide React
- **Frontend (Mobile Reference)**: Android (Java, Retrofit2, Glide, Material Components)
- **Backend API**: Procedural PHP (`mysqli`) running on Apache (XAMPP)
- **Database**: MySQL / MariaDB (`aiuction_db`)
- **AI Microservice**: Python Flask + TensorFlow/Keras (`MobileNetV2` 5-class classifier + 1280-d embedding cosine-similarity OOD detector + ImageNet-1k negative-domain gate)

---

## 3. System Architecture
```text
React + Vite Web App (localhost:5174)
   │  /Aiuction/api/*  (Vite dev proxy -> http://localhost)
   ▼
Apache / PHP REST API (http://localhost/Aiuction/api/*.php)
   ├──► MySQL / MariaDB (aiuction_db)
   └──► Python Flask AI Service (http://127.0.0.1:5000/visual-search)
```

---

## 4. Folder Structure (`web-app/`)
```text
web-app/
├── .env
├── .env.example
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components/
    │   ├── AuctionCard.tsx
    │   ├── StatusBadge.tsx
    │   ├── navigation/
    │   │   ├── Navbar.tsx
    │   │   └── Sidebar.tsx
    │   └── ui/
    │       ├── Button.tsx
    │       ├── Card.tsx
    │       ├── Dialog.tsx
    │       ├── Input.tsx
    │       ├── Skeleton.tsx
    │       ├── Table.tsx
    │       └── index.ts
    ├── hooks/
    │   ├── useAuth.ts
    │   └── useToast.ts
    ├── layouts/
    │   ├── AuthLayout.tsx
    │   └── PortalLayout.tsx
    ├── pages/
    │   ├── admin/
    │   │   ├── AdminAddAuctionPage.tsx
    │   │   ├── AdminDashboardPage.tsx
    │   │   ├── AdminEditAuctionPage.tsx
    │   │   ├── AdminManageAuctionsPage.tsx
    │   │   ├── AdminManageNotificationsPage.tsx
    │   │   ├── AdminManageUsersPage.tsx
    │   │   └── AdminViewFeedbackPage.tsx
    │   ├── auth/
    │   │   ├── ForgotPasswordPage.tsx
    │   │   ├── LoginPage.tsx
    │   │   └── RegisterPage.tsx
    │   └── user/
    │       ├── AuctionDetailsPage.tsx
    │       ├── FeedbackPage.tsx
    │       ├── NotificationsPage.tsx
    │       ├── ProfilePage.tsx
    │       ├── SearchPage.tsx
    │       └── UserDashboardPage.tsx
    ├── routes/
    │   └── AppRouter.tsx
    ├── services/
    │   ├── apiClient.ts
    │   ├── auctionService.ts
    │   ├── authService.ts
    │   ├── feedbackService.ts
    │   ├── index.ts
    │   ├── notificationService.ts
    │   ├── statsService.ts
    │   └── userService.ts
    ├── store/
    │   ├── authStore.tsx
    │   └── toastStore.tsx
    ├── types/
    │   └── index.ts
    └── utils/
        ├── formatters.ts
        └── validators.ts
```

---

## 5. Android vs. Web Feature Comparison

| Feature | Android App | React Web App | Status |
|---|---|---|---|
| User / Admin Role-Toggled Login | `MainActivity` | `/login` (`LoginPage`) | Parity |
| User Registration | `RegisterActivity` | `/register` (`RegisterPage`) | Parity |
| Forgot Password | `ForgotPasswordActivity` | `/forgot-password` (`ForgotPasswordPage`) | Parity |
| User Dashboard & Category Filter | `HomeActivity` | `/home` (`UserDashboardPage`) | Parity + Live Stats |
| Auction Details | `AuctionDetailsActivity` | `/auctions/:id` (`AuctionDetailsPage`) | Parity |
| AI Visual Search & Text Search | `SearchActivity` | `/search` (`SearchPage`) | Parity + History & Retry |
| User Alerts (10s Polling) | `UserNotificationActivity` | `/notifications` (`NotificationsPage`) | Parity |
| Submit Feedback | `FeedbackActivity` | `/feedback` (`FeedbackPage`) | Parity (category-mapped) |
| Profile Edit & Avatar Upload | `ProfileActivity` | `/profile` (`ProfilePage`) | Parity |
| Admin Dashboard & Stats | `AdminDashboardActivity` | `/admin` (`AdminDashboardPage`) | Parity + Sentiment Bar & Table |
| Admin Manage / Add / Delete Auctions | `AdminManageAuctionsActivity`, `AdminAddAuctionActivity` | `/admin/auctions`, `/admin/auctions/new` | Parity |
| Admin Edit Auction | `AdminEditAuctionActivity` (stub on Android) | `/admin/auctions/:id/edit` | Wired to `admin_edit_auction.php` |
| Admin Manage Users | `AdminManageUsersActivity` | `/admin/users` (`AdminManageUsersPage`) | Parity |
| Admin Manage Notifications | `AdminManageNotificationsActivity` | `/admin/notifications` | Parity |
| Admin View / Review / Delete Feedback | `AdminViewFeedbackActivity` | `/admin/feedback` | Parity + Mark Reviewed |

---

## 6. API Integration Overview
All requests are routed through `src/services/apiClient.ts` to `/Aiuction/api`:
- **Auth**: `user_login.php`, `register_user.php`, `forgot_password.php`
- **Auctions & Search**: `get_auctions.php`, `text_search.php`, `visual_search.php`, `upload_image.php`, `admin_get_auctions.php`, `admin_create_auction.php`, `admin_edit_auction.php`, `admin_delete_auction.php`
- **Users & Profile**: `get_user_profile.php`, `update_user_profile.php`, `update_user_profile_image.php`, `admin_get_users.php`, `admin_delete_user.php`
- **Notifications**: `user_get_notifications.php`, `admin_add_notification.php`, `admin_delete_notification.php`
- **Feedback**: `user_add_feedback.php`, `admin_get_feedback.php`, `admin_mark_feedback_reviewed.php`, `admin_delete_feedback.php`
- **Stats & Health**: `ping.php`, `test_db.php`, `stats.php`, `admin_stats.php`

---

## 7. Database Integration Overview
Uses the existing `aiuction_db` MySQL/MariaDB database:
- `users` (`user_id`, `name`, `email`, `password`, `role`, `is_active`, `profile_image`)
- `auctions` (`auction_id`, `title`, `description`, `category`, `start_date`, `location`, `image_url`, `` `contact number` ``, `created_by`, `status`, `is_active`, `price`)
- `notifications` (`notification_id`, `title`, `message`, `audience`, `event_date`, `event_time`, `is_active`)
- `feedback` (`feedback_id`, `user_id`, `auction_id`, `category`, `rating`, `comment`, `sentiment`, `is_reviewed`)

---

## 8. AI Integration Details
- **Visual Search**: `visual_search.php` forwards uploaded images to the Flask AI service (`http://127.0.0.1:5000/visual-search`), which runs a `MobileNetV2` 5-class classifier (`car`, `bike`, `electronics`, `furniture`, `invalid`), 1280-d embedding cosine-similarity OOD checks, and an ImageNet-1k negative-domain gate before querying MySQL for matching active auctions.
- **Natural-Language Text Search**: `text_search.php` parses price constraints (`under`, `below`, `above`), locations (`in`, `at`, `near`), categories, and keywords against MySQL.
- **Note**: No Small Language Model (SLM) or RAG document-QA pipeline exists in the project.

---

## 9. Environment Variables
Configured in `.env` (see `.env.example`):
```env
VITE_API_BASE_URL=/Aiuction/api
VITE_BACKEND_ROOT_URL=/Aiuction
VITE_AI_SERVICE_URL=http://127.0.0.1:5000
```

---

## 10. Installation, Execution & Production Deployment
### Local Development
1. Start XAMPP Apache (`80`) and MySQL (`3306`).
2. *(Optional for Visual Search)* Start the Flask AI service:
   ```powershell
   cd "c:\Users\Tamilazhagan\Desktop\Final App\backend\auction_ai"
   python app.py
   ```
3. Install & run the web app:
   ```powershell
   cd "c:\Users\Tamilazhagan\Desktop\Final App\backend\web-app"
   npm install
   npm run dev
   ```
   Open `http://localhost:5174/`.

### Production Build
```powershell
npm run build
```
Deploy the generated `dist/` folder to Apache/Nginx on the same origin as `/Aiuction/` (or configure a reverse proxy for `/Aiuction` to the PHP server).

---

## 11. Testing & Verification Summary
- **Production Build**: `tsc -b && vite build` passed with zero errors.
- **Live Connectivity**: `ping.php`, `test_db.php`, and `stats.php` verified via Vite proxy (`/Aiuction/api`).
- **Authentication**: Verified `user_login.php` with existing `user` (`tamil@gmail.com`) and `admin` (`admin@example.com`) accounts.
- **Cross-Platform CRUD**: Verified creating an auction via Web proxy, reading it from direct PHP (`get_auctions.php`), updating it via direct PHP (`admin_edit_auction.php`), reading the update via Web proxy, and deleting the temporary test record.
- **AI Text Search**: Verified `text_search.php` with `"car"` and `"bike in Trichy"`.

---

## 12. Known Limitations
- **Flask AI Visual Search**: Requires `auction_ai/app.py` running on port `5000`; when stopped, Visual Search displays a retryable error.
- **Per-User Reminder Toggles**: `update_notification_toggle.php` and `update_notification_reminder.php` in the existing PHP backend reference a missing `db.php` file and were left untouched per backend freeze rules.
