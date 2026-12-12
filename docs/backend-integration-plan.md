# Frontend–Backend Integration Execution Plan (`mahjong-frontend` ↔ `mahjong-backend`)

**Overall status — In progress.** Real authentication, tenant selection, owner invitations and recovery, staff administration, core store configuration, customers, floor, bookings, and staff memberships are wired. Chrome smoke checks cover sign-in, owner invitation and acceptance, cross-organization navigation, first-store selection, customer creation, and private booking with a backend quote. Phase exit checks below remain open until the remaining scenarios are verified.

Use this plan for integration scope and sequencing, the backend API reference and development Swagger for request and response contracts, and the project flow spec for product behavior. [Backend HTTP API](../../mahjong-backend/docs/schema/api.md) · [Staff booking and customer API](../../mahjong-backend/docs/staff-booking-api.md) · [Backend execution plan](../../mahjong-backend/docs/execution-plans/backend-execution-plan.md) · [Frontend architecture](frontend-architecture.md) · [Project flow](project-flow.md)

## Status and dependencies

| Phase | Deliverable | Status | Depends on |
| --- | --- | --- | --- |
| 0 | Local environment, fixture accounts, and API inventory | In progress | Backend and frontend repositories |
| 1 | Shared transport, real sign-in, session lifecycle, and scoped cache | In progress | 0 |
| 2 | Platform owner invitations and same-account recovery | In progress | 1 |
| 3 | First-store setup, staff assignments, and permissions | In progress | 1. Use 2 for the full new-owner flow |
| 4 | Store schedule, inventory, games, and pricing | In progress | 3 |
| 5 | Customer lookup and quick-add for booking | In progress | 3 |
| 6 | Wind-seat bookings, payments, and live floor by HTTP | In progress | 4 and 5 |
| 7A | Staff membership management | In progress | 5 |
| 7B | Customer self-service UI | Deferred | Confirm the surface and supported customer linking |
| 8 | Cross-tenant browser verification and rollout | In progress | 1–6, plus any enabled 7A features |
| 9 | Socket.IO and later feature integrations | Deferred | Backend capability for each item |

Use **Not started**, **In progress**, **Blocked**, **Verified**, or **Deferred**. Mark each checkbox when its behavior or deliverable is verified. Mark a phase **Verified** after its exit check and record the date, environment, and test evidence. For an unavailable backend dependency, record the endpoint or contract that is missing and the affected item.

### Backend dependencies to track

| Dependency | Current status | Frontend scope |
| --- | --- | --- |
| Platform-wide tenant directory and rename | Backend endpoints and grants are open | Phase 2 can ship the invitation list. A recovery picker needs a verified organization ID source |
| Staff account creation with public registration disabled | Scoped staff invitations support new and existing accounts | Phase 3 sends staff invitations from the Users screen |
| Customer organization discovery | Customer profile and history endpoints exist for a supplied organization | Phase 7B needs an agreed customer-facing discovery and linking flow |
| Socket.IO gateway and event contracts | Backend planned | Phase 6 ships HTTP snapshots and polling. Phase 9 owns the socket integration |
| Analytics, reports, gateway payments and other later modules | Backend work remains open | Keep outside the core rollout |

## End-to-end flows

| Actor | Flow | Phases |
| --- | --- | --- |
| Platform SuperAdmin | Sign in → send an invitation by owner email → track, resend, or cancel → see acceptance | 1–2 |
| Invited owner | Open the email link → authenticate an existing account or set a password for a new account → accept → sign in → select organization → create first store | 1–3 |
| Owner recovering access | Use email password reset when the existing email is accessible. For a lost email, platform support verifies identity → sends the replacement link → owner completes recovery on the same account → signs in again | 1–2 |
| OrgOwner or OrgAdmin | Select organization → create or select store → grant roles to existing accounts → edit permitted staff, catalog, policy, and pricing | 3–4 |
| StoreManager | Select assigned store → manage allowed staff and store-level configuration → review the floor and handle authorized overrides or refunds | 3–6 |
| StoreStaff | Select store, date, and slot → choose a free table or Wind seat → find or quick-add customer → get quote → create or join → check in → record payment and complete | 5–6 |
| Customer | Sign in → select a linked organization → view or edit own profile and view bookings or memberships for that organization | 7B |

## Shared frontend contract

| Layer | Location | Responsibility |
| --- | --- | --- |
| Transport | `src/lib/http/axiosClient.ts` and `axiosBaseQuery.ts` | Resolve the API URL, attach auth and scope headers, handle cancellation and refresh, normalize errors, unwrap responses |
| Server state | Shared `baseApi`, with endpoint injection in `src/modules/<domain>/api/` | Define typed requests and responses, scoped query keys and invalidation tags, pagination, and mutations |
| Client state | `src/modules/<domain>/store/` and existing session state | Keep identity, tokens, selected scope, filters, drawers, and local drafts |
| Feature hooks | `src/modules/<domain>/hooks/` | Bind queries, selectors and forms to screen props, derive permission-aware actions, map feedback |
| Screens and components | `src/screens/` and module or shared components | Render views, accessible controls, and the loading, empty, error, and success states supplied by hooks |

- [ ] Keep one server-state source of truth. Read entity lists and details from RTK Query. Keep modal drafts, form values and filters in client state, and avoid copying API lists into domain reducers.
- [ ] Reuse current screen, layout, and component boundaries. Move direct Axios and mock data calls out of screens as each flow is wired. Inventory mock imports before removing fixtures used by other flows.
- [x] Restore the pre-integration dashboard sidebar, navigation groups, seat map, table list, and booking dialog. Verify the original components with tenant-scoped availability and booking requests in a browser fixture. Live smoke checks with the current local demo accounts remain open.
- [ ] Keep Axios, `baseApi`, and Redux store dependencies acyclic. Pass the RTK Query state and dispatch context through the adapter or bind session access after store construction.
- [ ] Map business errors using the backend `errorCode` when supplied. Preserve HTTP status, message or validation messages, and `X-Request-Id` for troubleshooting. Choose one place to show each error so a form error and a global toast don’t duplicate feedback.
- [ ] Use the API response as the source of truth for permissions, availability, booking and payment state, prices, and processed mutations. Keep ordinary edit drafts and selections responsive while requests run.

### Request scope and caching

Every HTTP path below is relative to `/api/v1`. Resource IDs such as `bookingId`, `tableId`, or `invitationId` are path parameters. Tenant context uses headers.

| Scope | Examples | Headers | Cache identity |
| --- | --- | --- | --- |
| Public | Login, register, refresh, password reset, invitation acceptance | Omit tenant headers. Login and refresh use their request bodies | Keep one-time tokens and credentials out of long-lived query state |
| Account or platform | `/auth/me`, bare `/me/permissions`, `/organizations`, invitation management, platform owner recovery | Bearer token with `tenantScope: 'none'` | Current signed-in account |
| Organization | `/organization/*`, `/stores`, organization permissions | Bearer token and `X-Organization-Id` | Account and organization ID |
| Store | `/store/*`, store permissions | Bearer token, `X-Organization-Id`, `X-Store-Id` | Account, organization ID, and store ID |
| Customer | Scoped `/me/profile`, `/me/bookings`, `/me/memberships`, `/me/permissions?audience=customer` | Bearer token and `X-Organization-Id` | Account, organization ID, and customer audience |

- [ ] Carry scope IDs in endpoint arguments and tag IDs while transmitting them only in headers where they represent tenant context. Include resource identifiers, filters, paging, and sorting in query identity where applicable.
- [ ] Capture the validated scope when starting a request. Use that same scope for callbacks, invalidation and authorized retries. When a parent scope changes, clear child selection, close stale drawers or drafts with confirmation where appropriate, and stop obsolete polling and queries.
- [ ] Skip scoped queries until the required IDs and permissions resolve. Prevent a previously selected tenant from flashing while the next scope loads. Handle out-of-order responses, and clear server cache and sensitive UI state when logging out or switching accounts.
- [ ] Forward RTK Query's abort signal into Axios. Handle `204 No Content`, generic `{ success, data }` responses, and paginated data with `items` and `meta`. Preserve snapshot `asOf` when the endpoint supplies it. Use server pagination for large lists.
- [ ] Generate `Idempotency-Key` once at submission for endpoints that require it. Keep the key, actor, captured scope, method, path, and payload stable for retries of the same action. Use a new key after a material payload change or for a new action. Keep transport retries and explicit user retries from creating duplicates.
- [ ] Treat `401` as a session problem on protected requests, `403` as denied scope or permission, and booking or idempotency `409` responses as conflicts requiring an action-specific recovery. Keep validation feedback next to fields where the response can be mapped.

## Phase 0 — Environment and contract verification

**Status — In progress.** Backend APIs are available for local verification. Collect the current contracts before implementing adapters.

- [ ] Start PostgreSQL and Redis. Build the backend, apply migrations with `pnpm migration:run`, and run `pnpm seed:demo`. The demo seed loads `DEMO_SEED_PASSWORD` from the shell or `.env.demo-seed`. Verify the SuperAdmin, owner, org admin, store manager, and store staff accounts. [Backend setup](../../mahjong-backend/README.md#local-demo-accounts)
- [ ] Set `VITE_API_URL` to the reachable API origin or the full `/api/v1` base. The client adds `/api/v1` to a bare origin. Add the exact browser frontend origin to backend `CORS_ORIGINS`. For LAN testing, use the server's reachable IP and port in the frontend API URL and verify `/api/v1/health` from the test machine.
- [ ] Verify the invitation and recovery frontend URLs against `FRONTEND_RESET_URL`. Use development link logging for local testing if configured, then verify delivery through the intended mail transport before rollout.
- [ ] Confirm fixture coverage for two organizations, a second store, a customer linked to both organizations, enabled and disabled staff, and a new owner with zero stores. Keep isolation and high-privilege mutation tests in a disposable environment.
- [ ] Compare the routes below with Swagger or controller DTOs before implementation. Record operation status codes, tenant headers, audience, permissions, pagination, response shape, idempotency requirements, and feature flags.
- [ ] Run baseline lint and build. Record which screens are mocked, which helpers already make HTTP calls, and whether the release target has an established frontend test runner. Keep a browser smoke checklist available during development.

**Exit check** — Health and Swagger respond, the frontend can reach the backend, demo credentials work, and the integration team can run scoped requests against repeatable test data.

## Phase 1 — Transport, authentication, session, and tenant switching

**Status — In progress.** Replace demo sign-in and establish a stable API and session layer before feature queries.

| Method and route | Input and success | Integration behavior |
| --- | --- | --- |
| `POST /auth/login` | `{ email, password }` → `200` token pair | Fetch profile and platform permissions after signing in |
| `POST /auth/login/mobile` | `{ mobileNumber, password }` → `200` token pair | E.164 verified mobile account. Handle the disabled feature response |
| `POST /auth/register` | `{ email, password }` → `201` profile | Registration is controlled by `AUTH_REGISTRATION_ENABLED`. Follow with normal sign-in |
| `POST /auth/refresh` | `{ refreshToken }` → `200` rotated pair | A single refresh attempt for concurrent protected requests |
| `POST /auth/logout` | `{ refreshToken }` → `204` | Revoke the server session and clear local state |
| `GET /auth/me` | Bearer token → `200` profile | Display identity and initialize the account session |
| `GET /me/permissions` | Bearer token → scope and `permissions[]` | Bare call for platform. Add scope headers for organization or store |
| `GET /organizations`, `GET /stores` | Paginated accessible organizations and stores | Call stores after organization selection. Organization header only on stores |

- [x] Create shared `baseApi` and `axiosBaseQuery`. Register the RTK Query reducer and middleware in `src/app/store.ts`. Inject auth and tenant-discovery endpoints through the session module and keep the existing feature module boundaries.
- [ ] Set auth and tenant scope explicitly for account, platform, and customer endpoints. Verify invitation management and recovery never inherit the active store. Keep bearer auth and the API's JSON refresh flow. Add cookie credentials only if the backend explicitly changes its session contract.
- [x] Replace demo tokens and email-derived SuperAdmin detection in `LoginScreen`. Resolve platform organization creation and recovery capability from bare `/me/permissions`. Gate authenticated routes and high-privilege actions while session bootstrap is pending. Handle an identity with multiple valid scopes using an explicit allowed portal selection if the UI exposes both.
- [ ] Implement token-only session rotation. Avoid calling the login reducer during refresh because it resets tenant and portal state. Coalesce concurrent protected `401` responses from the same session. Compare the request's token with the current token before starting a second refresh for a late response.
- [ ] Overwrite the expired Authorization header on replay. Retry once only, after confirming the account and session are unchanged. Replay a protected mutation only when its operation semantics or original idempotency key make a retry safe. Keep public email, token and auth submissions out of the refresh loop.
- [ ] Make a late refresh result harmless after logout or account switch. Revoke the server refresh session on logout. Clear local session, cache, drafts and active subscriptions even when the logout request fails, and handle an ended session once.
- [x] Restore the session after reloading the same browser tab. Save the current token pair and selected organization and store IDs in session storage. Validate the account, portal permissions, and saved tenant IDs before opening the protected route. Clear the saved session on sign-out or rejected credentials. Keep bearer tokens, credentials, and one-time links out of URLs, app logs, and production state inspectors.
- [ ] Connect tenant switcher and permission selectors. Provide user-facing states for no organization, no store, invalid saved scope, denied access, loading and expired session. Defer scoped screen fetches until the selected scope is verified.
- [ ] Test wrong credentials, a seeded platform admin, ordinary tenant staff, direct protected navigation, expired token, ten concurrent protected requests producing a single refresh, failed refresh, repeated `401`, and logout during refresh. Verify headers on each scope.

**Exit check** — Real users land in the portal their permissions allow. A token refresh preserves the selected tenant and a logout or scope change clears stale data.

## Phase 2 — SuperAdmin owner invitations and recovery

**Status — In progress.** The platform UI is a layout with mock organization and invitation state. The backend supports invitation management and recovery.

| Method and route | Request | Result |
| --- | --- | --- |
| `POST /organizations` | `{ name, ownerEmail }` | `201` with a pending invitation. The organization is created upon acceptance |
| `GET /organizations/invitations` | Pagination | Invitation ID, name, email, status, and expiry |
| `POST /organizations/invitations/:invitationId/resend` | Invitation ID in path | `200` with rotated link expiry. Use the prior invite's email |
| `POST /organizations/invitations/:invitationId/cancel` | Invitation ID in path | `200` with cancelled status when permitted |
| `POST /auth/owner-invitations/accept` | `{ token, password }` | `201` with the created organization |
| `POST /auth/forgot-password` | `{ email }` | `202` with a generic response |
| `POST /auth/reset-password` | `{ token, newPassword }` | `204` and reauthentication |
| `POST /platform/owner-recoveries` | `{ organizationId, replacementEmail, verificationReason }` | `204` after issuing the link |
| `POST /auth/owner-recoveries/complete` | `{ token, newPassword }` | `204` after recovery on the same user account |

- [x] Wire `SuperAdminOrganizationsScreen` through `organizationsApi` and `useOrganizations`. Use one invitation form with the organization name and owner email. Remove the obsolete owner UUID form or route from this flow. Require platform `create:Organization` for invitation actions.
- [ ] Show pending, accepted, expired and cancelled invitations using backend status and expiry. The invite lifetime is 24 hours. Resend is available for pending or expired invitations and rotates the link. Cancel uses a confirmation. Hide closed-invitation actions and reconcile using the server after each mutation.
- [ ] Handle email send failures through the invitation list. Creation can commit before delivery fails, so refresh the list after an ambiguous failure and resend an existing pending invitation when appropriate. Avoid automatically submitting a second create request while resolving a timeout.
- [ ] Integrate the existing `/owner-invitation`, `/forgot-password`, `/reset-password`, and `/owner-recovery` pages through session API hooks. Read one-time links from the fragment, remove the fragment from the address bar after capture, and keep the token in transient form state. Show invalid, used, expired, and missing-link states.
- [ ] On invite acceptance, let an existing user enter their account password and a new user set a password, including when public registration is disabled. Follow the current rule of eight characters minimum for a new password and a 72 UTF-8 byte input limit. Route the user back to sign-in after success.
- [ ] Gate assisted recovery on platform `recoverOwner:Organization`. Require the organization UUID, verified replacement email, and independent support verification reference. Show that the link lasts 30 minutes and changes the existing owner's credentials. On completion, sign in again and verify that the owner and organization IDs are preserved.
- [ ] Decide how the platform operator selects an organization for recovery. Start with an operator-supplied verified UUID. If a picker is required, add a scoped platform lookup or expose the organization ID on accepted invitations. Track this as a backend dependency for the picker. `GET /organizations` lists the signed-in account's memberships, and the invitation list currently exposes invitation IDs.
- [ ] Keep platform-wide organization listing and renaming gated until dedicated platform read/update endpoints and permissions are agreed. Tenant renaming belongs in Phase 3. Owner email is sufficient for invitations, so account autocomplete is outside this flow.
- [ ] Test invite pending → accept → owner sign-in for both new and existing users, wrong password, resend, cancel, expiry, replay, delivery failure, recovery rejection for ordinary staff, and revoked old owner sessions post-recovery.

**Exit check** — A SuperAdmin can invite a person by email from the platform UI. The invited owner can accept and sign in. Assisted recovery restores access to that same account using a verified replacement email.

## Phase 3 — First store, staff roles, and permissions

**Status — In progress.** Integrate tenant navigation, first-store creation, and role administration.

| Scope | Method and route | Use |
| --- | --- | --- |
| Organization | `GET/PATCH /organization` | Read and edit permitted organization fields |
| Organization | `GET/POST /stores` | Select an authorized store or create the first store |
| Store | `GET/PATCH /store` | Read and update the selected store |
| Organization | `GET/POST /organization/members` | Paginate members and grant a role to an existing user ID |
| Organization | `PATCH /organization/members/:userId`, `PATCH /organization/members/:userId/status` | Grant or revoke a role, or set membership enabled state |
| Store | `GET /store/members`, `PATCH /store/members/:userId` | List scoped staff and manage StoreStaff assignments as authorized |
| Organization | `GET /organization/roles`, `GET/PATCH /organization/roles/:roleId/permissions` | Read role grants and update `{ permissionId, enabled }` |

- [x] Use an explicit first-store empty state for a new owner. Submit `{ name }` to `POST /stores` with the organization header. Refresh the store list, select the returned store ID after verifying its parent scope, and open setup. Users without store creation permission see an empty-access state.
- [ ] Connect staff management using the account's user UUID. Send `storeId` in an organization-level role assignment for `StoreManager` or `StoreStaff`. For the store-scoped membership route, use the selected store headers. For organization-wide `OrgAdmin`, omit the store ID.
- [ ] Integrate grant, revoke, and membership status actions with confirmation, server pagination, role filters that the API supports, and field-level failure feedback. Invalidate scoped member and permissions queries after changes.
- [ ] Apply defaults from the backend permission response. Owner can grant org admin and scoped store roles. Org admin can grant store roles. A store manager can grant StoreStaff only in their assigned store. Keep backend authorization as the final decision on all writes.
- [ ] Resolve permissions at the needed organization and store scopes. Filter sidebar entries and quick actions, gate direct routes, and respect `fields` when rendering editable inputs. Handle permission changes while a drawer is open, including a clean `403` if access is revoked before submission.
- [x] The Users screen invites staff by email with an organization or store role. The invitee accepts with their existing password or sets one for a new account. Direct grants by existing user UUID remain available.
- [ ] Verify new-owner first-store creation, staff activation and revocation, permission changes isolated to one tenant, a store manager blocked from a sibling store, staff opening a restricted route directly, and an organization administrator switching between valid stores.

**Exit check** — A newly invited owner can create a first store and assign an existing staff account. Staff can sign in and see only actions and stores allowed by the backend.

## Phase 4 — Venue setup, schedule, catalog, and pricing

**Status — In progress.** Connect the management screens to real store inventory and quote inputs.

| Scope | Method and route | Use |
| --- | --- | --- |
| Organization | `GET/POST /organization/table-configurations`, `PATCH /organization/table-configurations/:configurationId` | Table configurations |
| Store | `GET /store/table-configurations`, `GET/POST /store/areas`, `PATCH /store/areas/:areaId` | Read configurations and manage playing areas |
| Store | `GET/POST /store/tables`, `PATCH /store/tables/:tableId` | Table inventory, area, configuration, SKU, and capacity |
| Store | `GET/POST /store/tables/:tableId/blocks`, `DELETE /store/tables/:tableId/blocks/:blockId` | Table maintenance or unavailability windows |
| Organization | `GET/POST /organization/game-formats`, `GET/POST /organization/skill-levels`, `PATCH /organization/{game-formats or skill-levels}/:id` and `/:id/toggle` | Manage game formats and skill levels |
| Store | `GET /store/game-formats`, `GET /store/skill-levels` | Read catalog options at the current store |
| Store | `GET/POST /store/time-slots`, `PATCH /store/time-slots/:slotId` and `/:slotId/toggle` | Slot templates |
| Store | `GET/PATCH /store/operating-hours`, `GET/PATCH /store/settings/policies` | Operating hours, time zone, booking and hold settings |
| Organization / store | `GET/PUT /organization/pricing/base`, `GET/PUT /store/pricing/base` | Base prices. Enforce the permission on the chosen scope |
| Store | `GET/POST /store/pricing/weekday-rules`, `PATCH /store/pricing/weekday-rules/:ruleId` | Weekday price overrides |
| Store | `GET/POST /store/pricing/special-dates`, `PATCH /store/pricing/special-dates/:ruleId` | Special-date overrides and active state |
| Store | `GET /store/pricing/quote` | Quote by date, slot, table, booking mode, and seat count where applicable |

- [ ] Connect `ManageTablesScreen`, slot and pricing screens, game configuration, skill levels, and store settings using feature APIs and hooks. Populate selectors from returned active records and UUIDs. Replace fixed mock slot IDs and prevent stale values on store changes.
- [ ] Use the store time zone for operational dates and schedule templates. Keep slot date as `YYYY-MM-DD` and use ISO timestamps with offsets for time windows. Respect operating hours, disabled slots, turnaround, and maintenance reported by the backend.
- [ ] Keep the UI aligned with configured seat capacity, sharing rules and private-room restrictions. Render maintenance and conflict errors against the affected table or slot. Refresh floor and quote data after configuration changes.
- [ ] Submit and display integer INR minor units converted for the UI at the boundary. Handle priority between special-date, weekday, and base prices from the backend quote. Show `PRICE_NOT_CONFIGURED` with the relevant setup action for permitted users. Use the booking response as the recorded price.
- [ ] Verify one full configuration path from an empty store, overlapping blocks and slots, inactive catalog entries, a private-only table, missing rates, price precedence, and scope-specific write permissions.

**Exit check** — A permitted operator can configure a store and obtain a valid quote and availability inputs using real store data.

## Phase 5 — Customer lookup and quick-add

**Status — In progress.** Complete before the booking form submits a customer ID.

- [ ] Wire `GET/POST /store/customers` and `PATCH /store/customers/:customerId` for authorized store staff. Use `GET/POST /organization/customers` and `PATCH /organization/customers/:customerId` for organization management. Customer creation requires `Idempotency-Key`.
- [ ] Search with the supported `phone` filter using the full international number. Handle blank queries and loading, no-match, found, duplicate, and error states. Keep email as a profile field. Add an email search control only if a corresponding scoped backend filter is later implemented.
- [ ] Quick-add from the booking drawer with `displayName`, `phone`, optional supported profile fields, and a stable idempotency key. On success, select the returned customer profile ID, preserve the booking draft and scope, and refresh the customer list.
- [ ] Support profile edits only where authorized by the backend response and effective permission. Display conflicts such as an attempted phone change on a linked profile. Clear selected customers and lookup results on tenant change.
- [ ] Verify the same verified login can link to distinct customer profiles across two organizations. Verify lookup, profile edit, and cross-tenant customer UUID rejection, and that reused phone numbers do not merge tenant records.

**Exit check** — Staff can find or create a customer in the active tenant and pass the returned profile ID to booking.

## Phase 6 — Wind-seat bookings, staff payment, and live floor over HTTP

**Status — In progress.** Start with the HTTP floor snapshot. The backend owns seat locks and booking lifecycle decisions.

| Method and route | Main operation | Idempotency key |
| --- | --- | --- |
| `GET /store/tables/availability` | `date`, `slotId`, optional `areaId`, plus paging and snapshot `asOf` | — |
| `GET /store/bookings` | `fromDate`, `toDate`, `slotId`, `formatId`, `skillLevelId`, and paging | — |
| `POST /store/bookings` | Date, slot, table, customer profile, `bookingFlow` and supported seat/game/payment fields | Required |
| `POST /store/bookings/:bookingId/join` | Join the target open session with a customer and supported seat fields | Required |
| `POST /store/bookings/:bookingId/confirm` | Confirm a hold with the selected payment mode and supported details | Required |
| `POST /store/bookings/:bookingId/record-payment` | Record a collected payment with method and optional reference | Required |
| `POST /store/bookings/:bookingId/cancel` | Cancel and enter an override reason where required | Required |
| `POST /store/bookings/:bookingId/record-refund` | Record a manually issued refund with a reason | Required |
| `POST /store/bookings/:bookingId/{check-in or complete or no-show}` | Apply the requested lifecycle transition | Current API has no key requirement |
| `POST /store/bookings/:bookingId/reassign-table` | Submit compatible destination `tableId` and applicable override reason | Current API has no key requirement |

- [ ] Connect `TablesMapScreen`, `BookingsScreen`, and `ManagementBookingsScreen` to the same scoped availability and booking APIs. Load real slot and area IDs. Render available, held, booked, and blocked Wind positions alongside table occupancy states, empty states, maintenance, and holds.
- [ ] Implement `private` for full-table bookings, `host` for opening a shared game, and `join` for attaching to an existing open session. Staff select an organization-scoped customer, date and slot, target, and eligible seat positions or player count. The first booking sets game format and skill level. Join displays inherited settings and their locked status.
- [ ] Fetch a quote from the backend before submission. Send `bookingMode` to the quote endpoint and `bookingFlow` to booking creation. Use the price from the booking response for receipts and booking totals. Update availability when a quote or seat selection becomes stale. Select the actual joinable booking ID the API returns for the open session.
- [ ] Support direct confirmation and a temporary hold where the UI exposes it. Use the backend expiry for the hold countdown, refresh after expiry, and recover from a failed confirmation without pretending the seat is still reserved.
- [ ] Separate `pay_now` and `pay_later` from payment status. Pay Now captures the staff-recorded method at creation or confirmation. Pay Later can settle through `record-payment`. Expose the supported manual methods and optional reference. Keep gateway payments and `upi_link` deferred.
- [ ] Wire lifecycle actions with permission checks and server result states. Show reasons for invalid transitions, payment still due, seat contention, session format mismatch, cancellation cutoff, and required override. Record manual refunds only for a pending refund when the staff role allows it.
- [ ] Preserve draft inputs when a seat conflict occurs, invalidate the affected availability, and let the operator reselect. Disable duplicate submits while pending. Use the same idempotency key after a lost response. For lifecycle actions without server idempotency, re-read the current status before offering to repeat an ambiguous request.
- [ ] Use targeted invalidation for the active store, dates and affected bookings after committed mutations, including both source and destination on reassignment. Avoid optimistic seat allocation or payment settlement. Treat checked-in occupancy and an overdue session according to the API response.
- [ ] Refresh the active floor snapshot about every 10 seconds while visible. Stop polling when hidden, offline, signed out, or missing scope, and refetch on focus or reconnect. Display the last good snapshot with a stale state when refresh fails. Invalidate on relevant local actions even while polling is disabled.
- [ ] Verify private, host, join, expired hold, concurrent claims for the same Wind seat, check-in/complete/no-show, reassignment, Pay Now, Pay Later, cancellation/refund, retry after a lost response, and tenant switch during a draft or fetch.

### Booking and retry feedback

| Backend outcome | Frontend response |
| --- | --- |
| `SEAT_ALREADY_BOOKED` | Refetch the affected availability and keep the date, slot, and customer draft so staff can choose another seat |
| `SEAT_HOLD_EXPIRED` | Clear the held state and ask staff to reselect from the latest floor snapshot |
| `SESSION_CONFIG_LOCKED` or `VIP_FULL_TABLE_ONLY` | Re-read the session or table capabilities and show permitted modes and locked inputs |
| `PRICE_NOT_CONFIGURED` | Show the missing pricing state and link to setup when the operator can manage prices |
| `IDEMPOTENCY_IN_PROGRESS` | Keep the same submission and key. Let staff retry after checking for the original result |
| `IDEMPOTENCY_KEY_CONFLICT` | Keep the original action distinct from the edited draft. Refresh state before starting a new submission with a new key |
| Invalid transition, unpaid balance or missing override reason | Refetch the booking when its state may have changed, then show the next allowed action or the required field |

**Exit check** — Staff can book, check in, settle, and close a reservation from real availability, and a second operator can see committed changes through HTTP refresh within the polling window.

## Phase 7 — Memberships and customer self-service

**Status — 7A In progress · 7B Deferred until the customer-facing surface is confirmed.**

### 7A — Staff membership management

- [ ] Integrate `GET/POST /organization/membership-plans`, `GET/PATCH/DELETE /organization/membership-plans/:planId`, `GET /organization/memberships`, `POST /organization/memberships/assign`, and `PATCH /organization/memberships/:membershipId`.
- [ ] Use organization-scoped membership permissions. Pick a customer within the same organization. Assign using an idempotency key and dates with explicit offsets. Display the assignment's captured discount in basis points and its current active, paused, expired, or cancelled state.
- [ ] Verify overlapping periods are rejected, retirement keeps existing assignments, and plan edits do not alter an existing assignment's recorded discount. Keep membership pricing separate from checkout until the backend supports applying it.

### 7B — Customer-facing surface

- [ ] Confirm which frontend hosts customer self-service and how the customer selects a linked organization. The staff tenant switcher lists accessible staff organizations and needs a separate customer discovery decision.
- [ ] When the surface is approved, wire `GET/PATCH /me/profile`, `GET /me/bookings`, and `GET /me/memberships`. The general account profile uses `tenantScope: 'none'`. Organization customer profile and history use the organization header and the customer audience for permission queries.
- [ ] Verify a customer account with separate linked profiles in two organizations sees separate history in each and can access only its own profile. Show a clear unlinked or unavailable state.

**Exit check** — Mark 7A and 7B separately against their approved scope. Staff can manage membership plans and assignments where enabled. A future customer UI must pass the two-organization self-service test before release.

## Phase 8 — Browser verification and rollout

**Status — In progress.** Run these checks after the first production-facing staff integration is assembled.

- [ ] Run `pnpm lint` and `pnpm build` in each changed repo. Run affected backend unit and PostgreSQL integration tests for contract changes. Run the frontend browser suite or documented local browser scenarios against a disposable seeded environment.
- [ ] Verify the full new-tenant journey with two sessions. SuperAdmin invites an owner, owner accepts with public registration disabled, owner creates the first store and grants a staff account, staff signs in and creates a booking that appears in the selected store.
- [ ] Verify boundaries with two organizations and two stores. Switch tenants while a list and a retry are in flight. Confirm old account data is never rendered in the new scope, the original retry carries the original tenant context, a mixed tenant header pair is rejected, and obsolete forms cannot submit to the new tenant.
- [ ] Verify role revocation, a store manager accessing a sibling store, customer profiles with a shared verified phone across tenants, invalid direct route access, and sign-out followed by a different login in the same browser.
- [ ] Exercise slow network, refresh rotation, resend after email delivery failure, expired links, HTTP `204`, server validation errors, seat conflicts, and reload or reconnect while a floor view is open. Inspect the network for tenant headers and booking retry identity. Confirm disabled features have an explicit empty or unavailable state.
- [ ] Replace mock success messages and mock-backed screens included in the release. Check that excluded frontend placeholders are hidden or clearly unavailable. Collect request IDs and error codes for regressions without exposing credentials or customer data.
- [ ] Before enabling a rollout, verify mail delivery, origin allowlist, database migrations and access seed, frontend API URL, tenant switch behavior, and route availability in the target environment. Record phase evidence and remaining feature dependencies.

### Minimum browser scenarios

| Scenario | Setup and action | Expected evidence |
| --- | --- | --- |
| Platform invitation to new tenant | Seeded platform account invites a new email with registration disabled. Open the link in a separate session | Invitation is pending before acceptance. Acceptance creates one organization and the new owner can see it |
| First booking at a new store | New owner creates a store, sets up pricing and inventory, and grants an existing store staff account | Staff sees the correct store. The returned booking shows the selected customer and captured price |
| Scope switch during a request | Open organization A's floor and start a delayed request. Switch to organization B before it finishes | B displays only its data. A's late result updates only A's cache or is discarded |
| Scope switch during an ambiguous mutation | Submit a booking in A and simulate losing the response before switching to B | A retry either stops safely or uses A's captured headers and original key. B receives no mutation |
| Seat contention | Two staff sessions select the same Wind seat and submit | One success. The other session receives a conflict and a refreshed floor |
| Staff role revoked mid-session | Revoke the active staff membership from another authorized session, then try a protected write | The backend denies the write and the frontend reloads scope permissions without claiming success |
| Owner recovers access | Issue a recovery link for the original owner and complete it from a separate browser session | User ID and owned organization stay the same, and the old session can no longer access protected data |
| Shared customer across organizations | Look up the same verified phone in A and B, and open the corresponding profile and bookings | Profile IDs and booking histories differ by organization. A foreign profile UUID cannot be submitted to a booking in B |

**Exit check** — The full owner-to-staff-booking journey and tenant-isolation checks pass in a browser against the deployed API contract. All released success states reflect a completed backend operation.

## Phase 9 — Deferred transport and feature integrations

**Status — Deferred.** Reopen only after the backend capability is available and included in the rollout scope.

- [ ] **Socket.IO.** Agree on the backend's authenticated read-only store room `org:{orgId}:store:{storeId}` and post-commit events `table.availability.updated`, `table.block.updated`, and `booking.payment.updated`. Authorize the tenant and `read:Table` on handshake and handle token expiry, room cleanup on scope change, multi-instance broadcasts and disconnects. Use date and slot to invalidate the active HTTP snapshot as supported by the event payload. Refetch on reconnect and retain 10-second visible-tab polling when disconnected. [Backend live table plan](../../mahjong-backend/docs/execution-plans/backend-execution-plan.md#phase-5--socketio-live-table-view--http-fallback-polling)
- [ ] **Analytics and reports.** Keep out of the core rollout. Wait for a confirmed backend contract for KPIs, reporting scope, date ranges and exports before connecting dashboards or report controls.
- [ ] **Later workflows.** Track food ordering, events, wallet credits, online payment processing, public booking, waitlists, and automated notifications against the backend plan. Add a dedicated contract and a phased browser acceptance check before wiring each workflow.

## Verification record

| Date | Phase | Status | Environment or commit | Commands and browser scenarios | Open dependency or follow-up |
| --- | --- | --- | --- | --- | --- |
| 2026-12-11 | 0–3 | In progress | Local Chrome with PostgreSQL and Redis | Signed-out route protection, real SuperAdmin and owner login, invitation list, logout, organization/store resolution, and scoped staff list | Session refresh concurrency and role mutations need browser verification |
| 2026-12-11 | 2, 8 | In progress | Disposable database with development email links | Browser sent an owner invite and accepted it with registration disabled. Switching from the demo organization to the invited organization hid the previous tenant’s customer list | Live SMTP, assisted owner recovery and tenant switch during an in-flight mutation remain open |
| 2026-12-11 | 3–6 | In progress | Disposable database with demo accounts | Browser created and selected a store, created a table and catalog entries, saved a base rate, added a customer, fetched availability and a quote, and confirmed a private booking visible in the booking list | Store policies, operating-hours edits, maintenance actions and remaining booking mutations are wired and need browser checks |
| 2026-12-11 | 7A | In progress | Staff membership screens wired | Frontend build and lint | Membership mutations and overlap handling still need browser verification | — |
