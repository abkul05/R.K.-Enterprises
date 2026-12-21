# RK Enterprises — Stitching & Apparel Manufacturing Platform

Full-stack B2C Retail + B2B Bulk manufacturing web platform for **RK Enterprises**, specializing in **men's T-shirts, tailored trousers, zip-up outerwear, and industrial zippers**.

## Tech Stack
- **Backend:** Java 17, Spring Boot 3.3.5, Spring Security (JWT), Spring Data JPA, Flyway, PostgreSQL 16
- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide Icons
- **Payments:** Razorpay Java SDK + `checkout.js` with HMAC-SHA256 verification (*automatic Demo Mode fallback when keys are unset*)
- **AI Advisor:** Groq Chat Completions API (`openai/gpt-oss-120b`) for fabric, GSM, zipper gauge, and styling suggestions (*automatic Demo Mode fallback when key is unset*)

---

## Key Features
- **Live Stitched Catalog & Inventory:** Filter by category (`t-shirts`, `trousers`, `zippers`), fabric, GSM, search, and availability. Every SKU displays retail price, bulk MOQ rate, stitching specs, and real-time variant quantities.
- **Automatic B2B Bulk Pricing & GST:** Orders automatically unlock wholesale unit prices when combined quantity hits each product's MOQ, with Indian textile GST (5% ≤ ₹1,000/unit, 12% > ₹1,000/unit).
- **Concurrency-Safe Stock Management:** Pessimistic locking reserves inventory at checkout and records every deduction/production batch in `stock_movements`.
- **Custom Bulk Quote Workflow:** Buyers can request custom manufacturing runs (embroidery, screen printing, size breakdowns, delivery dates); admins quote unit rates from the console.
- **Groq AI Fabric & Styling Advisor:** Structured textile recommendations linked directly to live RK Enterprises SKUs.
- **Admin Operations Console:** Inventory KPIs, category stock chart, low-stock alerts, product & variant creator, batch stock adjustments, order production status pipeline, and quote desk.

---

## Quick Start (Windows / PowerShell)

### 1. Start PostgreSQL with Docker Compose
```powershell
docker compose up -d
```
*(Or point `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD` to an existing PostgreSQL 16 instance.)*

### 2. Configure Environment Variables
Copy `.env.example` to `.env` (or export variables in your shell). Leave Razorpay & Groq keys blank to start in safe **DEMO** mode, or fill them in to activate **LIVE** mode:
```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxx
GROQ_API_KEY=gsk_xxxxxxxx
```

### 3. Run the Spring Boot Backend
```powershell
cd backend
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-17'
.\mvnw.cmd spring-boot:run
```
Backend runs at `http://localhost:8080`. Flyway automatically creates the schema and seeds Men's T-Shirts, Trousers, Zippers, features, and realistic stock counts.

**Default local dev admin account:**
- Email: `admin@rkenterprises.in`
- Password: `Admin@12345`

### 4. Run the React Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` requests straight to `http://localhost:8080`.

---

## Running Verification Checks
- **Backend tests** (uses in-memory H2 in PostgreSQL compatibility mode):
  ```powershell
  cd backend
  $env:JAVA_HOME = 'C:\Program Files\Java\jdk-17'
  .\mvnw.cmd test
  ```
- **Frontend production build:**
  ```powershell
  cd frontend
  npm run build
  ```

---

## API Overview
| Area | Endpoints |
| --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Public Catalog | `GET /api/catalog/categories`, `GET /api/catalog/products`, `GET /api/catalog/products/{id}` |
| Orders & Quotes | `POST /api/orders`, `GET /api/orders/my`, `POST /api/quotes`, `GET /api/quotes/my` |
| Razorpay Payments | `GET /api/payments/status`, `POST /api/payments/razorpay/create-order`, `POST /api/payments/razorpay/verify`, `POST /api/payments/webhook` |
| Groq AI Advisor | `GET /api/ai/status`, `POST /api/ai/suggest` |
| Admin (`ROLE_ADMIN`) | `GET /api/admin/dashboard`, `POST/PUT/DELETE /api/admin/products`, `PATCH /api/admin/variants/{id}/stock`, `GET/PATCH /api/admin/orders`, `GET/PATCH /api/admin/quotes` |