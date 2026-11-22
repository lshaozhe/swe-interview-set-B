// INTERVIEWER-ANNOTATION-START
// [DA-01 · T1 · performance] No secondary indexes: bookings.class_id / user_id and classes.starts_at are queried constantly; foreign keys are not automatically indexed in Postgres.
//     Look near: CREATE TABLE IF NOT EXISTS bookings
// [DA-02 · T1 · data-integrity] Money stored as REAL (32-bit float).
//     Look near: price REAL NOT NULL
// [DA-03 · T2 · data-integrity] No CHECK constraints (status values, quantity > 0, capacity >= 0, amount >= 0); no ON DELETE behaviour on foreign keys.
//     Look near: status TEXT NOT NULL DEFAULT 'pending'
// [DA-05 · T2 · data-integrity] TIMESTAMP without time zone for event times; refund windows rely on server clock arithmetic.
//     Look near: starts_at TIMESTAMP NOT NULL
// [DA-06 · T2 · delivery] Schema created by CREATE IF NOT EXISTS at boot: no migrations, no versioning, no rollback; every instance races to run it.
//     Look near: // Schema bootstrap. Runs on every start-up.
// [DA-10 · T3 · data-integrity] One mutable payments row per booking: no immutable ledger of charges and refunds, no provider event log, so finance cannot reconcile.
//     Look near: CREATE TABLE IF NOT EXISTS payments
// INTERVIEWER-ANNOTATION-END
// Schema bootstrap. Runs on every start-up.
export const DDL = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member'
);

CREATE TABLE IF NOT EXISTS classes (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  starts_at TIMESTAMP NOT NULL,
  capacity INTEGER NOT NULL,
  price REAL NOT NULL,
  instructor TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  class_id INTEGER NOT NULL REFERENCES classes(id),
  status TEXT NOT NULL DEFAULT 'pending',
  quantity INTEGER NOT NULL DEFAULT 1,
  amount REAL NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  booking_id INTEGER NOT NULL REFERENCES bookings(id),
  provider_ref TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  amount REAL NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
`
