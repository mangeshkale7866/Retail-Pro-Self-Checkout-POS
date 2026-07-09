# Retail Pro Self-Checkout POS

A real-time retail billing system inspired by supermarket self-checkout counters. Customers enter item numbers such as `001`, `002`, or `003`, and each product appears line by line on the billing screen with tax calculated instantly and totals updated over WebSockets.

## Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | React, TypeScript, Vite, Tailwind CSS, shadcn/ui | POS billing interface |
| Backend | Python, FastAPI, SQLAlchemy | API and WebSocket server |
| Database | PostgreSQL 16 (Docker) | Product catalog and invoice storage |
| Communication | WebSockets (`/ws/pos`) | Real-time scan and cart updates |

## Features

- Three-column billing layout: **Item Number**, **Product Name**, **Amount**
- Real-time item scanning with instant subtotal, tax, and final total updates
- Three tax categories:
  - **Non-taxable** (0%) — milk, rice, bread, essentials
  - **Standard taxable** (12%) — snacks and household goods
  - **Highly taxable** (28%) — alcohol and imported products
- Checkout flow with cash, UPI, and card payment options
- Invoice generation and cart reset after successful payment
- 25 pre-seeded products in PostgreSQL

## Project Structure

```text
.
|-- backend/
|   |-- app/
|   |   |-- services/
|   |   |   |-- cart.py          # Cart and tax calculations
|   |   |   |-- checkout.py      # Invoice completion
|   |   |   `-- products.py      # Item code lookup helpers
|   |   |-- config.py
|   |   |-- database.py
|   |   |-- main.py              # FastAPI + WebSocket endpoints
|   |   |-- models.py
|   |   `-- schemas.py
|   |-- .env.example
|   `-- requirements.txt
|-- db/
|   `-- init.sql                 # Schema + 25 product seed data
|-- frontend/
|   |-- src/
|   |   |-- components/          # UI, checkout, invoice, catalog
|   |   |-- hooks/               # WebSocket hook
|   |   |-- lib/
|   |   `-- types/
|   |-- package.json
|   `-- vite.config.ts
|-- docker-compose.yml
`-- README.md
```

## Design Decisions

1. **WebSockets over polling** — Every scan pushes the full cart state back immediately, which matches how real POS terminals behave.
2. **Server-side tax calculation** — Tax rules live in the backend so the frontend cannot miscalculate totals.
3. **Simple item numbers** — Products use codes `001` to `025` for fast manual entry and demos. The backend also accepts `1` and maps it to `001`.
4. **Dockerized PostgreSQL** — The database starts with one command and auto-runs `db/init.sql` on first boot.
5. **shadcn-style UI** — Clean retail-focused layout with a large scan input, live billing table, and running totals panel.

---

## Setup Instructions

You need these installed:

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Python 3.11+
- Node.js 18+

### Step 1: Initialize PostgreSQL (Docker)

From the project root:

```powershell
docker compose up -d
```

**What this does:**

1. Starts PostgreSQL 16 in a container named `retail-pro-postgres`
2. Creates database `retail_pro`
3. Runs `db/init.sql` automatically on first startup
4. Creates `products`, `invoices`, and `invoice_items` tables
5. Seeds 25 products across all three tax categories

**Verify the database is healthy:**

```powershell
docker compose ps
```

You should see the postgres service as `healthy`.

**If you already ran Docker before and need a fresh database** (for example after changing `init.sql`):

```powershell
docker compose down -v
docker compose up -d
```

The `-v` flag removes the old volume so initialization runs again.

**Database connection details:**

| Setting | Value |
|---------|-------|
| Host | `localhost` |
| Port | `5432` |
| Database | `retail_pro` |
| User | `retail_user` |
| Password | `retail_pass` |

---

### Step 2: Run the Backend (FastAPI)

Open a terminal in the `backend` folder:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Backend URLs:**

| URL | Description |
|-----|-------------|
| http://127.0.0.1:8000/health | Health check |
| http://127.0.0.1:8000/products | Product catalog JSON |
| http://127.0.0.1:8000/docs | Interactive API docs |
| `ws://127.0.0.1:8000/ws/pos` | Real-time POS WebSocket |

Keep this terminal open while using the app.

---

### Step 3: Run the Frontend (React)

Open a **second** terminal in the `frontend` folder:

```powershell
cd frontend
npm install
npm run dev
```

**Open the POS in your browser:**

http://localhost:5173

Keep this terminal open while using the app.

---

## How to Use the POS

1. Open http://localhost:5173
2. Confirm the connection badge shows **CONNECTED**
3. Enter an item number such as `001` and press **Add to Bill**
4. Watch the item appear in the billing table
5. Scan more items — subtotal, tax, and final total update instantly
6. Complete payment or clear the cart to start over

### Sample Item Numbers

| Code | Product | Tax |
|------|---------|-----|
| `001` | Fresh Milk 1L | 0% |
| `002` | Basmati Rice 1kg | 0% |
| `003` | Whole Wheat Bread | 0% |
| `009` | Potato Chips 150g | 12% |
| `011` | Dishwash Liquid 750ml | 12% |
| `018` | Imported Wine 750ml | 28% |
| `019` | Premium Whisky 750ml | 28% |
| `025` | Premium Coffee 250g | 28% |

Full list: open http://127.0.0.1:8000/products or use the Product Catalog panel in the UI.

---

## WebSocket API

### Scan an item

```json
{
  "action": "scan",
  "item_code": "001"
}
```

### Clear cart

```json
{
  "action": "clear_cart"
}
```

### Complete checkout

```json
{
  "action": "checkout",
  "payment_method": "cash",
  "amount_tendered": "500.00"
}
```

For `upi` and `card`, omit `amount_tendered`.

### Response types

- `cart` — live cart update after scan or clear
- `invoice` — receipt after successful checkout (cart is cleared automatically)
- `error` — invalid item or payment issue

---

## Troubleshooting

| Problem | Likely Cause | Fix |
|---------|--------------|-----|
| `ERR_CONNECTION_REFUSED` on port 5173 | Frontend not running | Run `npm run dev` in `frontend/` |
| `ERR_CONNECTION_REFUSED` on port 8000 | Backend not running | Run `uvicorn app.main:app --reload` in `backend/` |
| WebSocket shows DISCONNECTED | Backend is down | Start the FastAPI server |
| Item not found | Old database seed data | Run `docker compose down -v` then `docker compose up -d` |
| Database connection error | Docker not running | Start Docker Desktop, then `docker compose up -d` |

---

## Tax Calculation Logic

For each scanned item:

```text
tax_amount = base_price × tax_rate
line_total = base_price + tax_amount
```

Rates:

- `non_taxable` → 0%
- `standard` → 12%
- `high` → 28%

Cart totals are the sum of all line items, recalculated after every scan.

---

## License

This project is provided as a demonstration self-checkout system for educational and development use.
