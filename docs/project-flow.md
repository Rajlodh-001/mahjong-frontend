# Project Flow & Functional Specification (`mahjong-frontend`)

> **Living Document:** This file captures all user, staff, and admin flows for the **Mahjong Parlor Booking & Management Platform** from a **frontend UX & business-rule perspective**. Whenever a flow changes, update this document first before modifying screens or modules.

---

## 1. Table Booking Flows (3 Core Flows)

Every booking flow starts from the same **Venue + Date + 3-Hour Slot** selection, followed by **Game Format** (`American`, `Singaporean`, `Hong Kong`) and self-declared **Skill Level** (`Beginner`, `Intermediate`, `Advanced` — verified rankings are out of scope).

```text
[Select Venue & Date]
        │
        ▼
[Select 3-Hour Slot] ──(Slot Full?)──▶ [Join Waitlist]
        │
        ▼
[Select Format & Skill Level]
        │
        ├──▶ Flow A: Book Private Table (Full table blocked; no other players can join)
        ├──▶ Flow B: Host Open Table    (Set open seats; listed publicly; WhatsApp share link)
        └──▶ Flow C: Join Open Table    (Reserve 1+ seats; blocked once table is full)
```

### Flow Comparison & Rules

| Flow | What the Player Does | Frontend Rules & UI Behavior |
| :--- | :--- | :--- |
| **A. Book a Private Table** | Reserves the entire table for their group | All 4 seats (`East`, `South`, `West`, `North`) are marked **Booked/Blocked**. Full-table pricing applies. Table is hidden from public "Join" listings. |
| **B. Host an Open Table** | Creates an open game, picks 1–3 seat positions (e.g., solo or pair), and leaves remaining seats open | Selected seats are booked; remaining seats appear in public open-table listings. Confirmation screen provides a **WhatsApp share link** to invite friends. |
| **C. Join an Open Table** | Filters open games, picks 1 or more **specific free seat positions** (`East/South/West/North`) | Seat count and positions update immediately in UI state. Joining is **disabled/blocked** as soon as all 4 seats are booked or the table is private. |

### Matchmaking & Waitlist
- **Simple Matchmaking (Filter & Suggest):** Players filter open tables by **Date**, **Slot**, **Format**, **Skill Level**, and **Available Seats**. *(Automated pairing is out of scope.)*
- **Waitlist:** When a slot has no available tables/seats, the UI offers a **Join Waitlist** action and tracks waitlisted entries for staff follow-up.

---

## 2. Cinema-Style Visual Seat Map & Inventory Flow

### Inventory Structure
- **4 Predefined 3-Hour Slots / Day** (configurable operating hours per venue/store).
- **Playing Areas** (e.g., Main Hall, VIP Room) → **Physical Tables** → **Seats (4 per table)**.
- **Double-Booking Protection:** A table/seat already assigned to a slot cannot be selected again in that slot.
- **Turnaround & Maintenance Blocks:** Staff can block specific tables or slots for turnaround time or maintenance.

### Visual Seat Map States
Admins and front-desk staff see a cinema-style floor layout with color-coded seat/table states:
- **Free:** Available for booking or physical allotment.
- **Booked:** Confirmed private, hosted, or joined seat.
- **Held:** Temporarily locked during checkout or staff hold.
- **Blocked / Maintenance:** Unavailable due to turnaround or staff maintenance block.

Staff can **create playing areas & physical tables**, **assign/reassign physical tables** (private full-table, host open seats, or join specific Wind seat positions), and **block/release tables** directly from the seat map drawer.

---

## 3. Events & Ticketing Flow

### Player / User Flow
1. Browse upcoming **Events & Workshops** (filter by date/category).
2. View event details (format, skill level, seat capacity, ticket price).
3. Select ticket quantity → Checkout (apply wallet credits if eligible) → Receive **Confirmation & Reference Code**.

### Staff / Admin Flow
- **Create / Edit** event details, capacity, and ticket pricing.
- **Publish / Cancel** events (cancelling triggers refund-to-wallet or gateway refund flow).
- **Manage Attendee List:** View registered attendees, check-in status, and reference codes.

---

## 4. Wallet, Refunds & Payments Flow

### Wallet & Credits
- Players hold **Wallet Credits** with **expiration/validity dates**.
- **Staff Adjustments:** Staff can **Add** or **Remove** credits, but **must enter a reason** (recorded in the ledger).
- **Redemption at Checkout:** Applying wallet credits follows studio rules (e.g., max redeemable percentage or minimum order rules).

### Payments & Cancellations
- **Payment Gateway UI (Razorpay / Cashfree):** Supports **Cards**, **UPI**, and **Net Banking**.
- Every booking/ticket links to a transaction record with status: **Successful**, **Pending**, or **Failed**.
- **Automatic Cancellation Deadlines:** UI displays the active cancellation cutoff; cancellations within policy route refunds to **Wallet** or original payment method.

---

## 5. Notifications & Messaging Triggers (Frontend UX)
- **Booking / Ticket Confirmations, Cancellations & Reminders:** Triggered for Push, SMS, and **WhatsApp Business API** (plus host invite share links).
- **Bulk / Scheduled WhatsApp:** Requires an explicit **confirmation modal** in the admin UI before sending (since conversation charges apply).

---

## 6. Admin Panel, Reports & Settings Flow

### Admin Dashboard (`OverviewScreen`)
Displays real-time summary cards and ApexCharts visualizations for:
- **Bookings**, **Revenue**, **Collections**, **Refunds**, **Table Capacity**, and **Cancellations**.

### Reports
- **Date-filtered reports** across bookings, revenue, wallet credits, and events.
- **Export:** One-click export to **Excel (`.xlsx`)** and **CSV (`.csv`)**.

### Settings & Role-Based Access
- **Venue Configuration:** Pricing tiers, operating hours (4 slots), cancellation deadlines, and per-user booking limits.
- **RBAC:** Navigation, screens, and action buttons are gated by the **Permission Matrix** (integrated via `src/config/navigation.ts` and `@casl/react`).
