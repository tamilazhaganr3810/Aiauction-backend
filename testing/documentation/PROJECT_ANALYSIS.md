# Project Analysis — AI Auction Full-Stack Platform

## 1. Workspace & Component Locations
- **Android Application**: `c:\Users\Tamilazhagan\Desktop\Final App\frontend\Frontend-main\Frontend-main\AIuction2`
  - **Package / Application ID**: `com.example.aiuction2`
  - **Launcher Activity**: `.SplashActivity` → `.MainActivity`
  - **SDK & Build**: `compileSdk = 36`, `minSdk = 29`, `targetSdk = 34`, Java 11, Gradle (`app/build/outputs/apk/debug/app-debug.apk`)
  - **Networking**: Retrofit2 (`2.9.0`), OkHttp (`4.9.3`), Gson, Glide (`4.16.0`)
- **Web Application**: `c:\Users\Tamilazhagan\Desktop\Final App\backend\web-app`
  - **Stack**: React 19, TypeScript 5.7, Vite 6, Tailwind CSS v4, React Router DOM v7, Axios, Lucide React
  - **Dev Server & Proxy**: `http://localhost:5174/` proxying `/Aiuction` → `http://localhost`
  - **Env Vars (`.env`)**: `VITE_API_BASE_URL=/Aiuction/api`, `VITE_BACKEND_ROOT_URL=/Aiuction`, `VITE_AI_SERVICE_URL=http://127.0.0.1:5000`
- **PHP Backend**: `c:\Users\Tamilazhagan\Desktop\Final App\backend\Backend-main\AI-AUCTION-Backend-main\Aiuction` (deployed at `c:\xampp\xxampp 2\htdocs\Aiuction\`)
  - **Stack**: Procedural PHP (`mysqli`) on Apache (`http://localhost/Aiuction/api/`)
- **MySQL Database**: `aiuction_db` on MariaDB/MySQL (`127.0.0.1:3306`)
- **Python Flask AI Service**: `c:\Users\Tamilazhagan\Desktop\Final App\backend\auction_ai\app.py` (`http://127.0.0.1:5000`)

## 2. User Roles & Authentication
- **Roles**: `user` and `admin` (`users.role` enum).
- **Session Model**: Stateless client-managed session (`SharedPreferences("aiuction_prefs")` on Android, `localStorage("aiuction_prefs")` on Web). Client passes `user_id` or `admin_user_id` in requests; admin endpoints verify `role = 'admin' AND is_active = 1` in `users`.

## 3. End-to-End Data Flow (User Search → Admin User Interests)
1. **User Search / View**:
   - Web `SearchPage.tsx` (on text/visual search) or `AuctionDetailsPage.tsx` / Android `AuctionDetailsActivity.java` (on detail view) calls `POST /Aiuction/api/track_auction_view.php` with `{ user_id, auction_id?, category, auction_title, activity_type: 'search' | 'view' }`.
   - `track_auction_view.php` validates active `user_id`, normalizes category (`Car`, `Bike`, `Electronics`, `Furniture`), deduplicates within 10s, and inserts into `aiuction_db.user_auction_views`.
2. **Personalized Home Page**:
   - Web `UserDashboardPage.tsx` (`For You` tab) & Android `HomeActivity.java` call `GET /Aiuction/api/get_recommended_auctions.php?user_id=...`.
   - Aggregates `user_auction_views` (`HAVING search_count >= 3 OR view_count >= 1`), ranks by recency-weighted score, and queries `auctions` for the top category.
3. **Admin User Interests**:
   - Web `UserInterests.tsx` (`/admin/user-interests`) & Android `UserInterestsActivity.java` call `GET /admin_get_users.php` and `GET /admin_user_interest_analytics.php?admin_user_id=...&user_id=...` to render top-3 searched auctions, category badges, search counts, and primary interest percentage (`topCategoryCount / totalActivity * 100`).
