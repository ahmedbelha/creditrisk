# Requirements Document

## Introduction

This feature adds a real-time offer submission and approval workflow to the Compass Bank platform. Clients can apply for featured financial offers (e.g., high-yield savings, auto lease) directly from their dashboard. Admins can review, approve, or reject those applications from the Admin Dashboard. Both sides reflect status changes within 3–5 seconds using short-polling — no WebSockets required. The implementation follows the existing SupportTicket architecture pattern and reuses the established JWT auth, `AuthUtils`, and `apiService.ts` conventions.

## Glossary

- **Client**: An authenticated platform user with role `CLIENT`.
- **Admin**: An authenticated platform user with role `ADMIN` or `MANAGER`.
- **ClientOffer**: A JPA entity representing a single offer application submitted by a Client. Fields: `id`, `user` (ManyToOne), `category`, `description`, `status`, `submittedAt`, `updatedAt`.
- **ClientOfferRepository**: Spring Data JPA repository providing `findByUserIdOrderBySubmittedAtDesc` and `findAllByOrderBySubmittedAtDesc`.
- **ClientOfferController**: Spring REST controller exposing the four `/api/client-offers` endpoints.
- **clientOfferService**: TypeScript service object in `apiService.ts` wrapping the four REST endpoints.
- **OfferStatus**: Enumerated string value — one of `PENDING`, `APPROVED`, or `REJECTED`.
- **Poller**: The `setInterval`-based mechanism in the React components that re-fetches offer data every 3 seconds.
- **DashboardPage**: The React page at `/dashboard` used by Clients.
- **AdminDashboardPage**: The React page at `/admin` used by Admins.
- **AuthUtils**: Spring component that resolves the currently authenticated user from the `SecurityContext`.
- **JWT**: JSON Web Token used for stateless authentication across all protected endpoints.

---

## Requirements

### Requirement 1: Offer Submission by Client

**User Story:** As a Client, I want to apply for a featured offer from my dashboard, so that I can request financial products without leaving the platform.

#### Acceptance Criteria

1. WHEN a Client submits a POST request to `/api/client-offers` with a valid `userId`, a `category` that is one of `SAVINGS_PLUS` or `CAR_LEASE`, and a `description` of 1–500 characters, THE ClientOfferController SHALL persist a new ClientOffer with `status` set to `PENDING` and return the created offer as a `ClientOfferDto` with HTTP 201.
2. IF the `userId` in the request does not match the authenticated Client's own ID and the caller does not have `ADMIN` or `MANAGER` role, THEN THE ClientOfferController SHALL return HTTP 403 Forbidden.
3. IF the `userId` references a user that does not exist in the database, THEN THE ClientOfferController SHALL return HTTP 404 Not Found.
4. IF the request body is missing `userId`, `category`, or `description`, OR if `category` is blank or whitespace-only, OR if `description` is blank, whitespace-only, or exceeds 500 characters, THEN THE ClientOfferController SHALL return HTTP 400 Bad Request.
5. WHEN a Client clicks "Apply Now" on a featured offer card in DashboardPage, THE clientOfferService SHALL call `POST /api/client-offers` with the authenticated user's `id`, the offer `category`, and the offer `description`.
6. WHEN the submission succeeds, THE DashboardPage SHALL replace the "Apply Now" button with a status badge showing `PENDING` within 2 seconds of the server response.
7. IF the submission request fails due to a network or server error, THEN THE DashboardPage SHALL display an inline error message on the offer card and re-enable the "Apply Now" button so the Client can retry.

---

### Requirement 2: Client Offer Status Polling

**User Story:** As a Client, I want my dashboard to automatically reflect the latest status of my submitted offers, so that I know when an admin has approved or rejected my application without refreshing the page.

#### Acceptance Criteria

1. WHILE a Client is viewing DashboardPage, THE Poller SHALL call `GET /api/client-offers/user/{userId}` every 3 seconds.
2. WHEN the Poller receives a successful response, THE DashboardPage SHALL update each offer card's status badge to reflect the current `OfferStatus` (`PENDING`, `APPROVED`, or `REJECTED`).
3. WHEN the Client navigates away from DashboardPage, THE Poller SHALL stop and no further polling requests SHALL be made.
4. IF a polling request fails due to a transient network or server error (non-401/403), THEN THE DashboardPage SHALL silently suppress the error and retry on the next 3-second interval, up to 5 consecutive failures before stopping the Poller.
5. IF a polling request returns HTTP 401 or HTTP 403, THEN THE DashboardPage SHALL stop the Poller immediately and not retry.
6. IF the `userId` path parameter does not match the authenticated user's identity and the caller is not `ADMIN` or `MANAGER`, THEN THE ClientOfferController SHALL return HTTP 403 Forbidden.

---

### Requirement 3: Admin Offer Listing with Polling

**User Story:** As an Admin, I want to see all submitted client offers in real time on the Admin Dashboard, so that I can act on new applications within seconds of submission.

#### Acceptance Criteria

1. WHILE an Admin is viewing AdminDashboardPage, THE Poller SHALL call `GET /api/client-offers/admin` every 3 seconds.
2. WHEN the Poller receives a successful response, THE AdminDashboardPage SHALL update the "Offer Requests" panel table to reflect the current list of all ClientOffers ordered by `submittedAt` descending.
3. WHEN the Admin navigates away from AdminDashboardPage, THE Poller SHALL stop and no further polling requests SHALL be made.
4. IF a polling request fails due to a transient network or server error, THEN THE AdminDashboardPage SHALL silently suppress the error and retry on the next interval.
5. IF the caller does not have `ADMIN` or `MANAGER` role, THEN THE ClientOfferController SHALL return HTTP 403 Forbidden for `GET /api/client-offers/admin`.
6. THE AdminDashboardPage SHALL display each offer's `userName`, `category`, `description`, `status`, and `submittedAt` in the "Offer Requests" panel.

---

### Requirement 4: Admin Approve / Reject Decision

**User Story:** As an Admin, I want to approve or reject a client offer from the Admin Dashboard, so that the client receives a decision on their application.

#### Acceptance Criteria

1. WHEN an Admin clicks "Approve" on an offer row whose current status is `PENDING`, THE AdminDashboardPage SHALL call `PATCH /api/client-offers/{offerId}/status` with `{ "status": "APPROVED" }`.
2. WHEN an Admin clicks "Reject" on an offer row whose current status is `PENDING`, THE AdminDashboardPage SHALL call `PATCH /api/client-offers/{offerId}/status` with `{ "status": "REJECTED" }`.
3. WHEN the PATCH request succeeds, THE AdminDashboardPage SHALL update the offer's displayed status within 2 seconds of the server response, without waiting for the next polling cycle.
4. IF the `offerId` does not exist, THEN THE ClientOfferController SHALL return HTTP 404 Not Found.
5. IF the caller does not have `ADMIN` or `MANAGER` role, THEN THE ClientOfferController SHALL return HTTP 403 Forbidden.
6. IF the request body `status` field is blank, missing, or not one of `APPROVED` or `REJECTED`, THEN THE ClientOfferController SHALL return HTTP 400 Bad Request.
7. WHEN the ClientOfferController processes a valid status update, THE ClientOfferController SHALL set `updatedAt` to the current server timestamp before persisting.
8. WHILE a status-update request for a specific offer is in flight, THE AdminDashboardPage SHALL disable the Approve and Reject buttons for that offer.
9. IF the PATCH request fails due to a network or server error, THEN THE AdminDashboardPage SHALL display an error notification and re-enable the Approve and Reject buttons for that offer.

---

### Requirement 5: Real-Time Status Visibility for Client

**User Story:** As a Client, I want to see my offer status change to "Approved" or "Rejected" within 5 seconds of the admin's decision, so that I receive near-instant feedback.

#### Acceptance Criteria

1. WHEN an Admin updates an offer's status, THE ClientOfferController SHALL persist the new `OfferStatus` and return the updated `ClientOfferDto` with HTTP 200.
2. WHEN the Client's Poller next fires after an admin decision, THE DashboardPage SHALL display the updated `OfferStatus` badge within 3500ms of the admin's PATCH request completing.
3. WHILE an offer has status `APPROVED`, THE DashboardPage SHALL render its status badge with a green background. WHILE an offer has status `REJECTED`, THE DashboardPage SHALL render its status badge with a red background. WHILE an offer has status `PENDING`, THE DashboardPage SHALL render its status badge with an amber background.
4. WHEN an offer reaches `APPROVED` or `REJECTED` status, THE DashboardPage SHALL hide the "Apply Now" button for that offer category and show only the status badge. WHILE an offer has status `PENDING`, THE DashboardPage SHALL show the status badge and hide the "Apply Now" button.
5. IF the Poller fails to retrieve an updated status after 5 consecutive errors, THEN THE DashboardPage SHALL display a stale-data warning indicator on the affected offer card.

---

### Requirement 6: Security and Authorization

**User Story:** As a platform operator, I want all offer endpoints to be protected by JWT authentication and role-based access control, so that clients cannot access admin data and unauthenticated users are rejected.

#### Acceptance Criteria

1. THE ClientOfferController SHALL require a valid JWT Bearer token on all four endpoints (`POST /api/client-offers`, `GET /api/client-offers/user/{userId}`, `GET /api/client-offers/admin`, `PATCH /api/client-offers/{offerId}/status`).
2. IF a request arrives with an absent, malformed, expired, or invalid-signature JWT token, THEN THE JwtAuthFilter SHALL return HTTP 401 Unauthorized before the request reaches the ClientOfferController.
3. THE SecurityConfig SHALL include `/api/client-offers/**` in the set of routes that require authentication, accessible to roles `CLIENT`, `ADMIN`, and `MANAGER`.
4. IF the caller has role `CLIENT` and attempts to access `GET /api/client-offers/admin` or `PATCH /api/client-offers/{offerId}/status`, THEN THE ClientOfferController SHALL return HTTP 403 Forbidden.
5. IF `AuthUtils.isCurrentUserOwner(userId)` returns `false` and the caller does not have `ADMIN` or `MANAGER` role, THEN THE ClientOfferController SHALL return HTTP 403 Forbidden.

---

### Requirement 7: Data Integrity and Persistence

**User Story:** As a platform operator, I want offer records to be reliably stored and retrievable, so that the audit trail is complete and consistent.

#### Acceptance Criteria

1. THE ClientOffer entity SHALL be persisted to the `client_offers` MySQL table with a database-generated `id`, a non-null `user_id` foreign key, a non-null `category` of max 100 characters, a non-null `description` of max 500 characters, a non-null `status` constrained to `PENDING`, `APPROVED`, or `REJECTED` and defaulting to `PENDING`, and non-null `submittedAt` and `updatedAt` timestamps both initialized to the server time at creation.
2. THE ClientOfferRepository SHALL return offers ordered by `submittedAt` descending, with ties broken by `id` descending, for both `findByUserIdOrderBySubmittedAtDesc` and `findAllByOrderBySubmittedAtDesc`.
3. WHEN a ClientOffer's status is updated via `PATCH /api/client-offers/{offerId}/status`, THE ClientOfferController SHALL update `updatedAt` to `LocalDateTime.now()` before saving.
4. THE `client_offers` table SHALL have a database index on `user_id` to support efficient per-user queries.
5. WHILE the ClientOfferRepository executes `findByUserIdOrderBySubmittedAtDesc(userId)`, THE repository SHALL return only ClientOffer records whose `user.id` equals the provided `userId`.
