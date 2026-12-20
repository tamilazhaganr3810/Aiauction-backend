# Test Plan — AI Auction Full-Stack QA

## 1. Scope & Test Environment
- **Isolated Test Data**: Synthetic test users & synthetic test auction records created and cleaned up per suite; zero production user records modified.
- **Layers Covered**:
  1. **API & Security Tests** (Node.js): Auth, RBAC, SQLi/XSS input checks, CRUD, Search, User Interests, Recommendations, Feedback, Notifications.
  2. **Web E2E Tests** (Selenium WebDriver): Login/Register/Logout, User Home personalization, Search, Details, Profile, Feedback, Notifications, Admin Dashboard, Manage Auctions, Manage Users, User Interests, Manage Notifications, Manage Feedback.
  3. **Android E2E Tests** (Appium): Executed if Android emulator/device + Appium server are available; otherwise marked `BLOCKED` with exact environment gap.
