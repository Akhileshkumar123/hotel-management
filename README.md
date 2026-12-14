# Akhilesh Hotel Management (Standalone Web App)

A standalone HTML, CSS, and JavaScript hotel management application converted from the original PHP + MySQL starter project. It runs directly in any modern browser with zero backend server or database setup required—all records are persisted locally in `localStorage`.

## Modules

1. **Dashboard** — Active rooms, live bookings, customer count, paid revenue, today's arrivals/departures/in-house summary, and recent bookings.
2. **Room management** — Add rooms, edit room numbers/types/nightly rates, toggle `Active` or `Maintenance` status, and see live occupancy.
3. **Booking management** — Create guest reservations with date-overlap protection, automatic customer matching/creation by phone number, and nightly rate locking.
4. **Customer management** — Guest directory with search by name, phone, or email, plus booking counts.
5. **Check-in / Check-out** — Move bookings through `Booked` → `Checked in` → `Checked out` (or `Cancelled`).
6. **Restaurant management** — Manage menu items, record walk-in or booking-linked food orders, and mark orders `Served` or `Cancelled`.
7. **Billing & invoices** — Generate itemized invoices (room nights + linked non-cancelled restaurant orders + extra charges) and mark invoices as `Paid`.
8. **Reports & analytics** — Date-range filtering for new bookings, completed stays, paid revenue, restaurant sales, daily activity bars, and paid invoice history.

## Project Structure

```text
f:\appp\
├── index.html
├── style.css
├── script.js
└── README.md
```

## How to Run

1. Open `index.html` directly in Chrome, Edge, or Firefox (or serve the folder with any static server, e.g. VS Code Live Server on `http://localhost:8080`).
2. On first launch, either:
   - Create an administrator account (username 4–50 chars, password 12+ chars), **or**
   - Click **Use demo admin (`admin` / `Admin@123456`)** to sign in immediately.
3. Use **Reset demo data** in the sidebar at any time to restore the initial 12 rooms and 5 restaurant menu items.

## Notes

- Pre-seeded with 12 sample rooms (`101`–`106` Standard, `201`–`204` Deluxe, `301`–`302` Suite) and 5 sample menu items.
- Data is stored in browser `localStorage` under `akhilesh_hotel_db_v1`. Clearing browser site data removes local records.
