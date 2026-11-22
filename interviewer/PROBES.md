# Probe sheet (generated from flaws.yaml; do not edit by hand)

Interviewer only. Pick 3 to 4 skills. Start with the open prompt in the guide, then use these only if the conversation gets there. Ladder each probe: *what do you notice* → *why does it matter in production* → *how would you fix and prove it* → *what breaks if…*

---

## FE · Frontend Engineering

### T1 · spot it and explain the impact (S1)

**FE-01** · `src/client/pages/ClassListPage.tsx` · *correctness*
- Flaw: List items keyed by array index.
- Ask: "The list is re-sorted when new classes are added and card state looks swapped. What would you check first?"
- Strong answer: Names index keys; explains reconciliation reuses DOM/state by position; uses cls.id.
- To move up: Explain React reconciliation in your own words using a bug you have seen.

**FE-02** · `src/client/components/ClassCard.tsx` · *security* · chain: BE-01 -> FE-02
- Flaw: Class description rendered as raw HTML (stored XSS).
- Ask: "An admin writes the class description. What could go wrong with how it is rendered, and who is exposed?"
- Strong answer: XSS; every visitor is exposed, not just the admin; sanitise on the server and/or render as text or sanitised markdown. Links to BE-01: anyone can become admin, so 'only admins write it' is not a control.
- To move up: Build a small XSS payload against your own app and fix it two ways (escape vs sanitise).

**FE-03** · `src/client/api.ts` · *correctness*
- Flaw: Fetch wrapper never checks res.ok, so error bodies are treated as data. Also sends 'Bearer null' when logged out.
- Ask: "The server returns a 409 'Class is full'. Walk me through what the UI does with that response."
- Strong answer: Notices the error JSON flows into success paths; wants a thrown typed error; connects to the crash in FE-06.
- To move up: Write an api client that throws on non-2xx and test the error path.

**FE-04** · `src/client/components/BookingForm.tsx` · *correctness*
- Flaw: Submit button is not disabled while the mutation is pending: double click books twice.
- Ask: "A customer double-clicks 'Book now' on a slow connection. What happens, end to end?"
- Strong answer: Two requests, two bookings, two charges. Disable while pending is the UI fix; the real fix is an idempotency key (BE-13).
- To move up: Reproduce the double submit in a test with a slow msw handler.

**FE-05** · `src/client/components/BookingForm.tsx` · *a11y*
- Flaw: Label not associated with its input; error shown by colour only and not announced.
- Ask: "How would a screen-reader user fill in this form? How would you check without one?"
- Strong answer: htmlFor/id or wrapping label; aria-describedby / role=alert for errors; tests by role/label; axe or keyboard walkthrough.
- To move up: Run a keyboard-only pass of the booking flow and list what you could not reach.

**FE-06** · `src/client/pages/ClassListPage.tsx` · *correctness*
- Flaw: Non-null assertion on query data; loading and error states are not rendered.
- Ask: "What does the user see while the request is in flight, and if it fails? What does the '!' promise the compiler?"
- Strong answer: The assertion silences the type system rather than handling undefined; wants isPending/isError branches; ties to FE-03.
- To move up: Replace each '!' in the codebase with a real branch and say what the user now sees.

### T2 · fix it and explain why it matters in production (S2)

**FE-07** · `src/client/hooks/useClasses.ts` · *correctness*
- Flaw: Query key omits the search term, so every search shares one cache entry.
- Ask: "Users type a search and the list does not change. Where do you look, and why does it only break after the first load?"
- Strong answer: Query key must include every input to the query function; explains cache identity; can describe the fix and a regression test.
- To move up: Write the failing test first: type in the search box and assert the list changes.

**FE-08** · `src/client/hooks/useBook.ts` · *correctness*
- Flaw: Mutations never invalidate or update cached queries; spots-left and my-bookings go stale (cancel has the same problem).
- Ask: "After booking, the class still shows the old spots left until a refresh. Why, and what are your options?"
- Strong answer: invalidateQueries vs optimistic update; knows the trade-off and rollback; sets staleTime deliberately.
- To move up: Pick one mutation and implement an optimistic update with rollback and a test.

**FE-09** · `src/client/components/ClassCard.tsx` · *a11y*
- Flaw: Clickable div (no keyboard access, no role); focus outline removed globally in styles.css; availability shown by colour alone.
- Ask: "Can I open a class using only the keyboard? What would you change, and what would you not change?"
- Strong answer: Use a link/button; never remove focus styles without replacing them; add text/icon for status, not colour alone.
- To move up: Fix one a11y issue and add a test that would have caught it.

**FE-10** · `src/client/pages/ClassListPage.tsx` · *performance*
- Flaw: Whole lodash imported for one sort; a request fires on every keystroke with no debounce.
- Ask: "The search box feels laggy and the bundle is large. How do you find out what is big, and what is firing?"
- Strong answer: Bundle analyser / network panel before guessing; native sort or lodash-es per-method; debounce or useDeferredValue; cancels stale requests.
- To move up: Measure the bundle before and after and write down the numbers.

**FE-11** · `src/client/pages/ClassDetailPage.tsx` · *maintainability*
- Flaw: Hand-rolled fetch in useEffect (no cleanup, no error handling) in an app that already uses TanStack Query.
- Ask: "Navigate between two classes quickly. What can go wrong? Why do you think this page differs from the list page?"
- Strong answer: Out-of-order responses and setState after unmount; no error state; consistent data-fetching approach; abort or use the query library.
- To move up: Move it to useQuery and delete the effect. What did you gain?

**FE-12** · `src/client/pages/LoginPage.tsx` · *security*
- Flaw: 30-day JWT in localStorage; the admin page is hidden by decoding the token on the client.
- Ask: "What does storing the token here expose? Is hiding the admin page a control?"
- Strong answer: XSS can read it (FE-02); httpOnly cookie trade-offs incl. CSRF; short-lived access token + refresh; UI gating is UX, the server must enforce.
- To move up: Write a one-page note comparing localStorage vs httpOnly cookie for this app.

**FE-13** · `src/client/components/BookingForm.tsx` · *correctness*
- Flaw: Money computed and displayed with raw floats; dates shown with toLocaleString() and no time zone.
- Ask: "The total shows $99.99000000000001 for some classes. Why? And a customer in another time zone sees the wrong day. Why?"
- Strong answer: Binary floating point; integer minor units or a decimal type, Intl.NumberFormat; store UTC and render in an explicit zone; ties to DA-02 and DA-05.
- To move up: Write tests for three money edge cases and one DST edge case.

**FE-14** · `tests/client/ClassListPage.test.tsx` · *quality*
- Flaw: Component tests select by CSS class and count nodes; no test covers search, errors or the empty state, so FE-07 and FE-06 go unnoticed.
- Ask: "All client tests are green, yet search is broken. What does that tell you about these tests, and what would you add?"
- Strong answer: Tests assert what users see via roles/labels; behaviours missing from the suite; an error/empty/loading matrix; MSW at the network boundary.
- To move up: Rewrite one test to query by role and add the missing behaviour test.

### T3 · failure modes and trade-offs (S3)

**FE-15** · `src/client/App.tsx` · *performance*
- Flaw: Everything ships in one bundle; no route-level code splitting, no error boundary, no performance measurement.
- Ask: "Product says the first load is slow on mobile. How do you establish whether that is true, where the time goes, and what you would change first?"
- Strong answer: Measures first (Web Vitals, Lighthouse, real-user data, bundle analysis); separates network, JS, render; route-level lazy loading; budgets in CI; error boundary for resilience.
- To move up: Add a performance budget and one Web Vitals measurement to the pipeline.

---

## BE · Backend Engineering

### T1 · spot it and explain the impact (S1)

**BE-01** · `src/server/routes/auth.ts` · *security* · proof test · chain: BE-01 -> FE-02
- Flaw: Registration trusts a 'role' field from the request body (privilege escalation / mass assignment).
- Ask: "Walk me through registration. Who decides a new user's role?"
- Strong answer: Spots that anyone can register as admin; allow-list the fields you accept; never take authority from the client.
- To move up: Write a test that proves a new user cannot choose their role.

**BE-02** · `src/server/routes/bookings.ts` · *security* · proof test
- Flaw: Any logged-in user can read any booking by id (IDOR): authenticated, never authorised.
- Ask: "User A knows the id of User B's booking. What happens?"
- Strong answer: Authentication is not authorisation; scope queries by owner; return 404 not 403 to avoid leaking existence; a test per route.
- To move up: List every route that takes an id and say how each is scoped.

**BE-03** · `src/server/routes/bookings.ts` · *security* · proof test
- Flaw: Booking owner can be set from the request body.
- Ask: "Look at how the booking's user is chosen. What could a caller do?"
- Strong answer: Create bookings on behalf of others; identity comes from the verified token only.
- To move up: Explain where each piece of data in a request should come from (token, path, body).

**BE-04** · `src/server/routes/bookings.ts` · *correctness*
- Flaw: Hand-rolled, partial input checks; the shared zod schema used by the client is never used on the server (quantity can be negative, huge or a string).
- Ask: "What does this endpoint do with quantity = -5? Where should validation live and what happens at the boundary?"
- Strong answer: Validate at the edge with the same schema the client uses; reject unknown fields; consistent 400 shape; ties to SA-03.
- To move up: Add schema validation to one route and a table-driven test of bad inputs.

**BE-05** · `src/server/middleware/error.ts` · *security* · proof test
- Flaw: Error handler returns stack traces to the client; unexpected input produces a 500 with internals.
- Ask: "Send a login request with no password. What comes back, and who should see that?"
- Strong answer: Leaks internals; map known errors to 4xx, log details server-side with a request id, return a generic body for 5xx.
- To move up: Design an error-response shape and apply it to two routes.

### T2 · fix it and explain why it matters in production (S2)

**BE-06** · `src/server/routes/auth.ts` · *security* · proof test
- Flaw: Login responses differ for unknown email (404) vs wrong password (401): account enumeration. No throttling.
- Ask: "What can an attacker learn from the login endpoint without knowing any password?"
- Strong answer: Enumeration; identical message and timing; rate limit per account and IP; lockout trade-offs (DoS).
- To move up: Describe the login hardening checklist for this API.

**BE-07** · `src/server/routes/auth.ts` · *security*
- Flaw: bcrypt cost factor 4 is far below a sensible work factor.
- Ask: "Passwords are hashed here. Is that enough? What does the number mean and how would you choose it?"
- Strong answer: Cost is exponential work; tune to ~250ms on prod hardware; hashing vs encryption vs encoding; rehash on login to upgrade.
- To move up: Benchmark cost factors on your laptop and choose one with reasons.

**BE-08** · `src/server/routes/auth.ts` · *security*
- Flaw: 30-day token with no refresh or revocation; role claim baked into the token.
- Ask: "An admin is demoted, or a token is stolen. What happens for the next 30 days? What would you change?"
- Strong answer: Short-lived access token + refresh rotation, server-side revocation list or session store, re-check role from the DB for sensitive routes; trade-off between stateless and revocable.
- To move up: Sketch the token lifecycle you would want and what each part costs.

**BE-09** · `src/server/routes/classes.ts` · *performance* · proof test
- Flaw: Caller controls page size with no upper bound; offset pagination; NaN is not handled.
- Ask: "What happens at limit=100000, or limit=abc? What changes once there are 5 million rows?"
- Strong answer: Cap and validate; offset cost grows with page; keyset/cursor pagination; stable ordering; total counts are expensive.
- To move up: Implement a capped, validated limit and write the boundary tests.

**BE-10** · `src/server/routes/payments.ts` · *security* · proof test
- Flaw: Webhook is unauthenticated: no signature check (the secret in config is never used), and JSON is parsed before the raw body is available.
- Ask: "Anyone on the internet can POST to this URL. What can they do and how would you stop it?"
- Strong answer: Forged 'paid' events confirm bookings for free; verify the provider HMAC over the raw body; timestamp tolerance to prevent replay; constant-time compare.
- To move up: Implement signature verification against a sample payload and test the rejects.

**BE-11** · `src/server/services/bookingService.ts` · *reliability* · proof test
- Flaw: Webhook handling is not idempotent: a retried event re-sends emails and re-runs state changes; the provider retries by design.
- Ask: "The provider says it delivers 'at least once'. What does that mean for this handler?"
- Strong answer: Dedupe on event id or make the transition conditional (only pending -> paid); safe to run twice; unknown ref should be 2xx-logged vs retried forever, with reasons.
- To move up: Make the handler idempotent and write the replay test.

### T3 · failure modes and trade-offs (S3)

**BE-12** · `src/server/routes/bookings.ts` · *data-integrity* · proof test
- Flaw: Cancel can be called repeatedly and refunds each time; no state machine; refund amount computed in floats; provider call and DB update are not atomic.
- Ask: "Cancel is clicked twice, or the provider call succeeds and the DB write fails. Walk me through each outcome and how you would make money movement safe."
- Strong answer: Explicit booking states and allowed transitions; refund idempotency key; record intent before calling the provider and reconcile; refunds are an append-only ledger; ties to DA-10 and SA-07.
- To move up: Draw the booking state machine and mark which transitions move money.

**BE-13** · `src/server/routes/bookings.ts` · *reliability* · proof test
- Flaw: No idempotency key: a client retry or double submit creates a second booking and a second charge.
- Ask: "The mobile client times out and retries the POST. How does the server know it has seen this request before?"
- Strong answer: Idempotency-Key header persisted with the response, unique constraint, replay returns the original result; what to do on key reuse with a different body; ties to FE-04.
- To move up: Design the idempotency table and the exact server behaviour for a replay.

---

## CL · Cloud Application Engineering

### T1 · spot it and explain the impact (S1)

**CL-01** · `infra/main.tf` · *security*
- Flaw: Receipts bucket is public for read and write; public-access block disabled.
- Ask: "What does this bucket policy allow, and to whom? What is in the bucket?"
- Strong answer: Anyone can read other customers' receipts and upload arbitrary content; keep private, serve with short-lived pre-signed URLs; block public access at account level.
- To move up: Describe how a customer should download their own receipt.

**CL-02** · `infra/main.tf` · *security*
- Flaw: The webhook Lambda runs with full admin rights.
- Ask: "If this function is compromised, what can the attacker do? What permissions does it actually need?"
- Strong answer: Blast radius; least privilege scoped to the specific secret, bucket prefix and log group; separate roles per function.
- To move up: Write the minimal IAM policy this function needs.

**CL-03** · `infra/main.tf` · *security* · chain: CL-03 + BE-10
- Flaw: Function URL open to the internet with no auth; the only possible guard (signature check) is missing.
- Ask: "Who can invoke this function today? What are your options to restrict it?"
- Strong answer: Public by design for webhooks, so verification inside is mandatory (BE-10); alternatives: API Gateway with WAF and throttling, IP allow-list from the provider; throttling and alarms.
- To move up: Compare Function URL and API Gateway for this webhook with cost and control.

**CL-04** · `Dockerfile` · *delivery*
- Flaw: Image uses node:latest, runs as root, installs dev dependencies, copies the whole context (including .env) and starts the watch-mode dev server in production.
- Ask: "Read this Dockerfile as if you were about to ship it. What would you change, in order?"
- Strong answer: Pin versions; multi-stage build; non-root user; .dockerignore; npm ci --omit=dev; start the built artefact; no secrets baked in; healthcheck.
- To move up: Produce a hardened Dockerfile and compare image size and scan results.

### T2 · fix it and explain why it matters in production (S2)

**CL-05** · `infra/main.tf` · *reliability*
- Flaw: 3-second timeout, no dead-letter queue, no concurrency limit; asynchronous retries will deliver the same event repeatedly.
- Ask: "A webhook takes 4 seconds under load. Trace what the provider and Lambda each do next."
- Strong answer: Timeout means the provider retries; Lambda may also retry asynchronously; idempotency is the real protection (BE-11); DLQ/on-failure destination; reserved concurrency to protect the DB; alarms.
- To move up: List the failure modes of 'webhook -> Lambda -> DB' and the signal for each.

**CL-06** · `infra/main.tf` · *reliability*
- Flaw: Database is internet-facing, unencrypted, single-AZ, with no backups and skip_final_snapshot.
- Ask: "A regulator asks about data at rest, backups and disaster recovery for this database. What do you say, and what do you change?"
- Strong answer: Private subnets and security groups; encryption with KMS; automated backups and PITR; Multi-AZ and what it does and does not protect; test restores; RPO/RTO.
- To move up: Write RPO and RTO targets for this app and the design that meets them.

**CL-07** · `src/server/services/emailService.ts` · *observability*
- Flaw: Unstructured console logging only: no request ids, metrics, traces or alarms; a failing webhook would be invisible.
- Ask: "It is 2am and bookings are being paid for but never confirmed. How do you find out, and how do you find the cause?"
- Strong answer: Structured logs with correlation ids, RED metrics, alarms on webhook failure rate and DLQ depth, traces across provider -> Lambda -> DB, a runbook; avoids logging PII.
- To move up: Define three SLIs and the alarm for each for the booking flow.

### T3 · failure modes and trade-offs (S3)

**CL-08** · `infra/main.tf` · *reliability*
- Flaw: Each Lambda invocation opens its own database connection to a public RDS endpoint: a traffic spike exhausts connections; no pooling or proxy.
- Ask: "Traffic spikes to 500 concurrent webhooks. What happens at the database, and how do you design for it?"
- Strong answer: Connection limits vs concurrency; RDS Proxy or pooling, reserved concurrency, queue in front to smooth bursts; VPC placement and cold-start cost; secrets from Secrets Manager rather than env.
- To move up: Estimate connections at peak and show how your design stays below the limit.

---

## SA · Software Architecture

### T1 · spot it and explain the impact (S1)

**SA-01** · `src/server/routes/bookings.ts` · *maintainability*
- Flaw: Business rules (refund policy, payment checks) live in the route handler, not in a service; the route is the only place to test them.
- Ask: "Where would you put the refund policy so it can be tested and changed? How would you test it today?"
- Strong answer: Thin handlers; policy as a pure function; service layer; testable without HTTP; the refund rule has no test at all.
- To move up: Extract the policy into a pure function with a table-driven test.

**SA-06** · `tests/server/bookings.api.test.ts` · *quality*
- Flaw: The webhook test asserts nothing meaningful: it passes whatever the endpoint does.
- Ask: "Does this test fail if I delete the handler body? What is it protecting?"
- Strong answer: A test must be able to fail for the reason it exists; mutation testing mindset; assert the state change (booking confirmed).
- To move up: Strengthen it so the forged-webhook proof (BE-10) would fail it.

### T2 · fix it and explain why it matters in production (S2)

**SA-02** · `src/server/services/bookingService.ts` · *reliability*
- Flaw: Email and payment-provider calls happen inside the request: a mail outage returns a 500 even though the booking row was committed, and latency adds up.
- Ask: "The email provider is down. What does the customer see, what is in the database, and what should have happened?"
- Strong answer: Side effects after commit; queue or outbox with retry and backoff; user-visible success should not depend on email; timeouts on every outbound call.
- To move up: Move one side effect behind a queue interface and test the failure path.

**SA-03** · `src/shared/schemas.ts` · *maintainability*
- Flaw: A shared contract exists but only the client uses it; the server re-implements (and weakens) the rules, so they will drift.
- Ask: "This schema is shared by client and server. Who actually uses it, and what happens when the rules change?"
- Strong answer: One source of truth for request/response shapes; derive types; consider ts-rest, tRPC or OpenAPI; contract tests; versioning when clients lag.
- To move up: Make the server consume the schema and add a contract test.

**SA-04** · `src/server/services/bookingService.ts` · *quality*
- Flaw: Services import a global db singleton and call providers directly: tests must mock modules or share one global database.
- Ask: "How do you test this service in isolation, and what does that tell you about its dependencies?"
- Strong answer: Dependency injection or factory; seams at the I/O boundary; trade-off between module mocking and in-memory/real-DB integration tests.
- To move up: Refactor one service to take its dependencies as arguments.

**SA-05** · `tests/server/bookingService.unit.test.ts` · *quality*
- Flaw: Unit tests assert which functions were called with which arguments (interactions), not outcomes.
- Ask: "We refactored internals and 30 tests failed though nothing user-visible changed. What does that say about these tests?"
- Strong answer: Tests coupled to implementation; assert on observable results (rows, responses); test pyramid and where mocks belong (true external boundaries only).
- To move up: Rewrite one interaction test as an outcome test.

### T3 · failure modes and trade-offs (S3)

**SA-07** · `src/server/services/bookingService.ts` · *reliability*
- Flaw: Booking row, provider charge and payment row are three separate non-atomic steps across a network boundary: crashes leave orphan charges or holds.
- Ask: "The process crashes right after the provider charge succeeds. What state are we in, and how do we recover without double-charging?"
- Strong answer: Distributed consistency without 2PC: record intent first, idempotent provider call with a key, outbox/saga, reconciliation job, compensating actions; defines which side is the source of truth.
- To move up: Write the failure table: for each step that can crash, the resulting state and the recovery.

**SA-08** · `tests/server/bookings.api.test.ts` · *quality*
- Flaw: Test strategy gaps: the concurrency case is a todo, there are no tests for refunds, webhooks' state change or auth edge cases, and no end-to-end test of the checkout journey.
- Ask: "If you could add five tests before launch, which and why? What would you refuse to ship without?"
- Strong answer: Risk-based: money movement, authorisation, concurrency, idempotency; the right level for each (unit, integration, e2e); a small e2e smoke for checkout; CI gates and flake policy.
- To move up: Write a one-page test plan ranked by risk for the booking flow.

---

## DA · Data Architecture

### T1 · spot it and explain the impact (S1)

**DA-01** · `src/server/db/ddl.ts` · *performance* · proof test
- Flaw: No secondary indexes: bookings.class_id / user_id and classes.starts_at are queried constantly; foreign keys are not automatically indexed in Postgres.
- Ask: "This app goes live and bookings reaches a million rows. Which queries slow down first, and how would you confirm it?"
- Strong answer: Foreign key columns and filter/sort columns; EXPLAIN ANALYZE; composite index column order; the write cost of indexes.
- To move up: Run EXPLAIN on one query before and after adding an index and share the plan.

**DA-02** · `src/server/db/ddl.ts` · *data-integrity* · proof test
- Flaw: Money stored as REAL (32-bit float).
- Ask: "Why is it risky to store prices in this column type? What would you use?"
- Strong answer: Rounding error and drift; integer cents or NUMERIC(12,2) plus currency code; do the arithmetic in the database or in integers.
- To move up: Migrate one column to minor units on paper: steps, backfill, rollback.

### T2 · fix it and explain why it matters in production (S2)

**DA-03** · `src/server/db/ddl.ts` · *data-integrity*
- Flaw: No CHECK constraints (status values, quantity > 0, capacity >= 0, amount >= 0); no ON DELETE behaviour on foreign keys.
- Ask: "What stops a bug from writing status = 'confirmd' or quantity = -3? What happens when a class is deleted?"
- Strong answer: Let the database enforce invariants; CHECK or enum types; deliberate ON DELETE choices; defence in depth next to app validation.
- To move up: List five invariants for this schema and where each is enforced.

**DA-04** · `src/server/services/bookingService.ts` · *performance* · proof test
- Flaw: N+1: one class lookup per booking; the class list also runs one count query per class.
- Ask: "My bookings is slow for a user with 100 bookings. Find the query pattern."
- Strong answer: 1 + N round trips; a join or batched IN; quantifies (101 queries); notes the same pattern in the class list; knows when an ORM hides this.
- To move up: Count queries per request in a test so this cannot return unnoticed.

**DA-05** · `src/server/db/ddl.ts` · *data-integrity*
- Flaw: TIMESTAMP without time zone for event times; refund windows rely on server clock arithmetic.
- Ask: "A studio in Singapore and a customer in London. What does 'starts at 9am' mean in this column?"
- Strong answer: timestamptz stores an instant; the studio's zone is a separate attribute for display; DST and recurring classes; ties to FE-13.
- To move up: Write down how you would model a weekly class across a DST change.

**DA-06** · `src/server/db/ddl.ts` · *delivery*
- Flaw: Schema created by CREATE IF NOT EXISTS at boot: no migrations, no versioning, no rollback; every instance races to run it.
- Ask: "We need to add a column to a table with 50 million rows in production. Walk me through it."
- Strong answer: Versioned migrations in CI (Flyway, Liquibase, Drizzle/Prisma migrate); expand/contract; avoid long locks; migration runs once, not per instance; backward-compatible deploys.
- To move up: Write the expand/contract plan for splitting one column into two.

**DA-07** · `src/server/routes/classes.ts` · *performance*
- Flaw: Search with a leading wildcard ILIKE cannot use a b-tree index; escaping of % and _ in user input is not handled.
- Ask: "Search gets slow at 100k classes. Why, and what are your options short of adding a search engine?"
- Strong answer: Sequential scan; pg_trgm GIN index or full-text search; when to reach for a dedicated search service; escaping wildcards.
- To move up: Compare ILIKE, trigram and full-text on a sample and write what you picked and why.

### T3 · failure modes and trade-offs (S3)

**DA-08** · `src/server/services/bookingService.ts` · *data-integrity* · proof test
- Flaw: Capacity is enforced by check-then-insert in application code with no transaction or lock: concurrent requests oversell.
- Ask: "Two people click 'Book' on the last spot at the same moment. Walk me through what happens and how you would guarantee one wins."
- Strong answer: Time-of-check/time-of-use race; options: transaction with SELECT ... FOR UPDATE on the class row, atomic conditional UPDATE of a remaining-spots counter, SERIALIZABLE with retry; trade-offs (contention, hot rows, retries); proves it with a concurrent test.
- To move up: Write a concurrent test that fails today and passes after your fix.

**DA-09** · `src/server/services/bookingService.ts` · *data-integrity*
- Flaw: Pending bookings hold a spot forever: nothing expires an unpaid hold; availability is an aggregate recomputed on every read.
- Ask: "A customer starts checkout and never pays. What happens to the spot? What if 10,000 people do that for a popular class?"
- Strong answer: Holds need an expiry and a sweeper (or a conditional status check at read time); inventory as a first-class counter vs derived; abuse and denial-of-inventory; metrics on abandoned holds.
- To move up: Design the hold lifecycle and the job that reclaims expired holds.

**DA-10** · `src/server/db/ddl.ts` · *data-integrity*
- Flaw: One mutable payments row per booking: no immutable ledger of charges and refunds, no provider event log, so finance cannot reconcile.
- Ask: "Finance asks why this month's payouts differ from our bookings. What data do you have to answer that, and what would you want?"
- Strong answer: Append-only ledger, one row per money movement with provider ids; webhook events stored raw; reconciliation job; no destructive updates on financial facts.
- To move up: Sketch the ledger tables and a reconciliation query.

---

## DSO · DevSecOps

### T1 · spot it and explain the impact (S1)

**DSO-01** · `src/server/routes/auth.ts` · *security* · proof test
- Flaw: Plaintext passwords are written to the logs.
- Ask: "What ends up in our log aggregator when someone logs in? Who can read it?"
- Strong answer: Credentials in logs are a breach; redact at the logger; never log request bodies on auth routes; rotate anything already leaked.
- To move up: Add a log-redaction rule and a test that proves it.

**DSO-02** · `.env` · *security*
- Flaw: A populated .env with live-looking keys is committed (and copied into the image).
- Ask: "What is wrong with this file being in the repository, and what do you do now that it has been?"
- Strong answer: Assume compromised: rotate, then remove; history still has it; .gitignore plus secret scanning (gitleaks, push protection); secrets from a manager.
- To move up: Set up secret scanning locally and in CI and show it catching a test secret.

**DSO-03** · `src/server/config.ts` · *security*
- Flaw: The JWT secret silently falls back to a hardcoded default if the env var is missing.
- Ask: "What happens in production if JWT_SECRET is not set? What would you rather happen?"
- Strong answer: Fail fast at startup; anyone can forge tokens with a known default; validate config with a schema.
- To move up: Add a zod-validated config that refuses to boot without secrets.

**DSO-04** · `package.json` · *delivery*
- Flaw: Dependencies on 'latest' and '*': builds are not reproducible and a compromised release is pulled automatically.
- Ask: "Two developers install a week apart. What can differ? What is a safer policy?"
- Strong answer: Pin or caret with a committed lockfile and npm ci; Renovate/Dependabot with review; cooldown on brand-new releases; audit.
- To move up: Write the dependency update policy for the team.

### T2 · fix it and explain why it matters in production (S2)

**DSO-05** · `src/server/index.ts` · *security* · proof test
- Flaw: CORS allows any origin by default and credentials are enabled.
- Ask: "Which websites can call this API from a user's browser today? Is that a problem for a token in localStorage?"
- Strong answer: Allow-list origins; understand what CORS does and does not protect (not a server-side control, not CSRF); credentials plus wildcard is invalid in browsers and signals misunderstanding.
- To move up: Explain CORS, CSRF and SameSite in your own words with one example each.

**DSO-06** · `src/server/index.ts` · *security* · proof test
- Flaw: No rate limiting, no security headers (helmet), framework advertised, no body-size or content-type policy.
- Ask: "List what you would add to this API before exposing it to the internet."
- Strong answer: Rate limits (per IP and per account), helmet/HSTS/CSP, hide framework, request size limits, timeouts, WAF in front; where each belongs (app vs edge).
- To move up: Add two of these and test them.

**DSO-07** · `.github/workflows/ci.yml` · *delivery*
- Flaw: Third-party action pinned to a moving branch; npm install instead of npm ci; no dependency audit, SAST, secret scan or image scan.
- Ask: "What could an attacker do through this pipeline, and what checks are missing?"
- Strong answer: Pin actions to a commit SHA; npm ci; npm audit/SCA, SAST (CodeQL/Semgrep), secret scanning, image scanning (Trivy); SBOM; where each gate sits.
- To move up: Add two gates and describe what each would have caught here.

**DSO-08** · `.github/workflows/ci.yml` · *security*
- Flaw: A secret is interpolated into a shell command and echoed; long-lived AWS keys are used instead of short-lived federation.
- Ask: "Where will that secret end up, and what is the alternative to storing AWS keys in GitHub at all?"
- Strong answer: Masking is best-effort; secrets reach logs and process lists; OIDC federation to an assumed role with short sessions scoped to the repo and branch.
- To move up: Replace static keys with OIDC on a small repo and explain the trust policy.

**DSO-09** · `infra/main.tf` · *security*
- Flaw: A real-looking default database password in code; secrets embedded in Lambda environment variables (and therefore in Terraform state).
- Ask: "Where do the secrets in this stack live, who can read them, and what does terraform state contain?"
- Strong answer: State holds secrets in plain text, so encrypt and restrict state; Secrets Manager/SSM with rotation; no defaults for secrets; random_password and managed master user passwords.
- To move up: Move one secret to Secrets Manager and describe the read path and rotation.

**DSO-10** · `.github/workflows/ci.yml` · *quality*
- Flaw: The pipeline runs tests only: no typecheck, lint, format, coverage or build verification; no pre-commit hooks.
- Ask: "What do you want the pipeline to guarantee before anything reaches main, and what is cheap enough to run on every push?"
- Strong answer: Fast feedback ordering (typecheck/lint/unit first); required checks on branch protection; coverage as a signal, not a target; standards encoded as automated checks rather than documents.
- To move up: Propose the required checks and their time budget.

### T3 · failure modes and trade-offs (S3)

**DSO-11** · `.github/workflows/ci.yml` · *security*
- Flaw: pull_request_target with a checkout of the PR head, secrets in scope and permissions: write-all: a pull request from a fork can run its own code with our secrets.
- Ask: "A stranger opens a pull request from a fork. Walk me through what runs and with whose permissions."
- Strong answer: pull_request_target runs in the base repo context with secrets; checking out untrusted code there is the classic pwn-request; use pull_request, split trusted/untrusted workflows, least-privilege permissions, environment approvals.
- To move up: Explain the difference between the two triggers to a teammate with a diagram.

**DSO-12** · `.github/workflows/ci.yml` · *delivery*
- Flaw: Every push to any branch builds and deploys a ':latest' image to the single environment: no staging, approvals, immutable tags, or rollback.
- Ask: "A bad build ships at 5pm on a Friday. How do you find out which version is running, and how do you get back?"
- Strong answer: Immutable tags (commit SHA), environment promotion with approvals, progressive rollout/canary, automated rollback on health/alarms, deploy only from main, DB migrations ordered with deploys.
- To move up: Draw the path from commit to production with the control at each step.
