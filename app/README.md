# SlotBook

A class-booking app for small fitness and craft studios. Customers browse classes, book spots and pay online. Studio admins add classes.

> **Your task.** Treat this as a code review of a codebase you have just inherited from another team. Explore it however you like and tell us what you notice: what concerns you, what you would change first, and why. There are no trick questions. We are interested in how you think, not whether you reach a particular answer.

## Stack

- **Frontend:** React 19, TypeScript, Vite, React Router, TanStack Query, React Hook Form + Zod
- **Backend:** Node.js, Express 5, Zod (shared schemas), Drizzle ORM
- **Database:** Postgres 16 semantics (an embedded Postgres is used so the app runs with no setup)
- **Payments:** a hosted payment provider; charges settle asynchronously and are confirmed by a webhook
- **Tests:** Vitest, Testing Library, MSW, Supertest
- **Delivery:** Docker, Terraform (AWS: Lambda, S3, RDS), GitHub Actions

## User stories

- **Customer:** *"I want to see upcoming classes with price and spots left, so I can decide what to book."*
- **Customer:** *"I want to book one or more spots and pay, so my place is held."*
- **Customer:** *"I want to see and cancel my bookings, and get a refund according to the policy (full refund more than 24 hours before the class, half after)."*
- **Admin:** *"I want to add classes with a description, time, capacity and price."*

## Run it

```bash
npm install
npm run dev:server   # API on http://localhost:3001
npm run dev:client   # UI on http://localhost:5173
npm test
npm run typecheck
```

Demo accounts (password `password123`): `admin@slotbook.test`, `member@slotbook.test`.

## Layout

```
src/client/    React app (pages, components, hooks)
src/server/    Express API (routes, services, db)
src/shared/    Schemas and types shared by client and server
tests/         Server and client tests
infra/         Terraform for the payment webhook and receipts
```
