# AI Auction — Backend, AI Server & QA Suite

Backend services for the **AI Auction** full-stack project, containing the PHP REST API, MySQL integration, Flask AI discovery server, React web app source, and automated testing framework.

## Repository Structure
- `Backend-main/` — PHP REST API endpoints (auth, auctions, users, notifications, feedback, and user interests analytics).
- `auction_ai/` — Python Flask AI server with pre-trained model (`model.h5`, ~24.41 MB).
- `web-app/` — React + TypeScript + Tailwind CSS web frontend source.
- `testing/` — Automated QA suite (Selenium, Appium, Mocha, Autocannon, ExcelJS) covering 415 test cases.

## Prerequisites
- **XAMPP** (Apache + MySQL + PHP)
- **Python 3.x** (for `auction_ai/`)
- **Node.js & npm** (for `web-app/` and `testing/`)

## Setup & Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/tamilazhaganr3810/Aiauction-backend.git
   cd Aiauction-backend
   ```

2. **PHP Backend (`Backend-main/`):**
   - Start **Apache** and **MySQL** in XAMPP.
   - Place/serve `Backend-main/` under XAMPP `htdocs` and import your MySQL database schema into phpMyAdmin.
   - Copy `.env.example` (if present) to `.env` and update database credentials locally.

3. **AI Server (`auction_ai/`):**
   > Note: `venv/` is excluded from Git to keep the repo within GitHub limits.
   ```bash
   cd auction_ai
   python -m venv venv
   venv\Scripts\activate      # Windows
   pip install -r requirements.txt
   python app.py
   ```

4. **Web App (`web-app/`):**
   > Note: `node_modules/` is excluded from Git.
   ```bash
   cd web-app
   npm install
   npm run dev
   ```

5. **Automated Testing (`testing/`):**
   ```bash
   cd testing
   npm install
   npm run test:all
   npm run report
   ```
   Test coverage includes Web, Android, API, Auth/RBAC, Database, Cross-Platform Integration, Performance, Reliability, Accessibility, Validation, AI Discovery, and Security (415 test cases total, including `SEC-AND-001` to `SEC-AND-005`).

## Related Repositories
- **Android Frontend:** [Aiauction-frontend](https://github.com/tamilazhaganr3810/Aiauction-frontend)
- **Web Application:** [aiauction-web](https://github.com/tamilazhaganr3810/aiauction-web)
