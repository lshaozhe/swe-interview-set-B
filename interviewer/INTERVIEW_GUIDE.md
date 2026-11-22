# SlotBook · Technical Interview Guide (Set B)

**Interviewer only. Never share this folder with the engineer.** Share `app/` (or run `npm run package:candidate`).

## 1. What this interview is for

A one-on-one technical conversation to see where an engineer stands across the six Software Engineering skills, so we can guide their growth and see where the cohort needs support. It is **not** a ranking or a performance review. The levels you record are **indicative**; any formal level is validated elsewhere.

Principles that shape everything below:

1. **Abilities, not knowledge.** "Can name a load balancer" is not evidence. "Can explain why *this* system needs one and what breaks without it" is.
2. **Ask "why" and "what breaks" about their own work first.** Tool names are easy; reasoning about a system they built is the quickest test of ability.
3. **Candidate-led.** What they notice first, how deep they go unprompted, and how they respond to a nudge tell you more than a checklist hit.
4. **A conversation between peers.** Do not correct immediately; ask a question that points the way. How they respond to guidance is evidence too.
5. **Fundamentals matter more with AI.** Engineers stay accountable for code whoever wrote it. Include the AI-review exercise (section 6) when time allows.

## 2. What is in this repo

| Path | What | Who sees it |
|---|---|---|
| `app/` | The codebase to review: SlotBook, a class-booking app with payments (React + TypeScript, Express, embedded Postgres, a payment provider with webhooks, Docker, Terraform, GitHub Actions). It has **no hints in it**. | Engineer |
| `interviewer/flaws.yaml` | The answer key: every planted flaw with file, tier, probe, strong answer and growth pointer. | You |
| `interviewer/PROBES.md` | Print-friendly probe sheet generated from the key. | You |
| `interviewer/proofs/` | Tests that **pass while a flaw exists**, proving it is real. They fail once someone fixes it. | You |
| `interviewer/SCORESHEET.md` | Indicative-level guide and note-taking sheet. | You |
| `interviewer/MEMO_TEMPLATE.md` | Write-up to give back to the engineer. | You |

Commands (from this folder): `npm run check` (answer key still matches the code), `npm run proofs`, `npm run package:candidate`.

## 3. Before the session

- Decide the purpose out loud with your co-interviewer: gauging standing and guiding growth, not selecting.
- Either send `app/` **24 hours ahead** (tests async reading and prioritisation) or give **10 minutes of silent exploration** at the start (tests live instincts). Say which you chose in your notes.
- Ask the engineer to **bring one system they own or have worked on** (a diagram or just their memory is fine). You will use it in the warm-up.
- Have `PROBES.md` open but out of sight. Do not read from it.
- One person asks, one person writes notes. Record observations, not adjectives.

## 4. Session plan (75 minutes)

| Phase | Min | What you are doing |
|---|---|---|
| Welcome and stance | 5 | Say what this is and is not. Remind them to think aloud. |
| Own-system warm-up | 10 | "Walk me through a system you work on. Why is it shaped like that? What breaks if I remove X?" Pick two components and ask *why is it there* and *what would break without it*. |
| Open exploration | 10 | They read the repo. You stay quiet and note where they start, what they open first, whether they look at tests, infra and CI. Then: "What have you found so far?" |
| Guided deep-dives | 30 | 3 to 4 skills (see section 5). Depth beats breadth. |
| AI-review exercise (optional) | 10 | Section 6. Swap for a deep-dive if short on time. |
| Closing | 10 | "Where do you want to grow?" and their questions. How they use this time tells you what they value. |

**The ladder for every probe.** Open prompt → "what else?" → "why does it matter in production?" → "how would you fix it, and how would you prove the fix?" → "what breaks if…?". Where they stop climbing is your evidence for the tier. Stop when you have it. Do not interrogate.

## 5. Choosing deep-dives

- Always include **their primary skill** and **one they are less sure of**. Look for how they reason when out of their depth, not whether they know the answer.
- Early-career engineers: **core build skills first (frontend, backend, data architecture)**. Treat DevSecOps and architecture as bonus signal, not a gap.
- Use `PROBES.md` by skill. The starter prompts below open each area without giving anything away:

| Skill | Starter prompt |
|---|---|
| Frontend | "Open the booking flow in the browser and the code. What do you notice about how it is built, and how it behaves for a real user?" |
| Backend | "Walk me through what happens from the moment a customer clicks Book now to the moment their booking is confirmed." |
| Data Architecture | "If this goes live with 50 studios and 5 million bookings in a year, what concerns you about the data model?" |
| Software Architecture | "Looking at the overall structure and the tests, what is the first thing you would change if you joined this team?" |
| Cloud Application Engineering | "Walk me through the infrastructure and the container. If you had to harden this before a launch, what would you change first?" |
| DevSecOps | "Imagine you are doing the security review before go-live. What do you flag, in what order, and what would you automate?" |

## 5b. Cross-file chains (the best signal)

Engineers who connect issues across files are showing S3 thinking. If they notice one end of a chain, ask what it combines with.

- **Free admin, stored XSS:** BE-01 (anyone can register as admin) → FE-02 (admin HTML description rendered raw) → FE-12 (token in localStorage). Ask: *"Who can write a class description, and what can that content do to the next visitor?"*
- **Free classes:** BE-10 (unsigned webhook) + CL-03 (open Lambda URL) + DA-10 (no ledger). Ask: *"How would you get a confirmed booking without paying, and how would we ever notice?"*
- **Duplicate money:** FE-04 (double submit) → BE-13 (no idempotency key) → BE-11 (webhook not idempotent) → BE-12 (double refund) → CL-05 (retries). Ask: *"Follow one booking through retries at every layer. Where can money move twice?"*
- **Oversell under load:** DA-08 (check then insert) + DA-09 (holds never expire) + CL-08 (connection pressure). Ask: *"A popular class opens for booking at 9am. What breaks, in what order?"*
- **Green tests, broken product:** FE-14 + SA-05 + SA-06 + SA-08. Ask: *"All tests pass. Why might the app still be broken?"*

## 5c. Closing discussion (pick one, 7 to 10 minutes)

- **Scale:** *"We have 5 studios today. A deal adds 500 in three months. What breaks first and how do you find out before customers do?"*
- **Security incident:** *"A customer says they saw someone else's booking. Where do you start, and what do you do in the first hour?"*
- **Team growth:** *"Four junior developers join next week. What do you put in place in two weeks so they cannot hurt production?"*
- **Money:** *"Finance says payouts do not match bookings. How do you investigate, and what would you build so it cannot happen silently?"*

## 6. AI-review exercise (optional, 10 minutes)

*"An AI agent produced this change and the tests pass. Review it as if a teammate sent it."*

Hand over this diff (it adds "idempotent webhooks"; the agent's own summary says *"Added deduplication so retried webhooks are safe. Tests pass."*):

```ts
const seen = new Set<string>()

paymentsRouter.post('/webhook', async (req, res) => {
  const event = req.body
  if (seen.has(event.id)) return res.json({ received: true })
  seen.add(event.id)
  if (event.type === 'charge.succeeded') await confirmPayment(event.data.ref)
  res.json({ received: true })
})
```

Strong reviewers notice: it is per-process memory, so it is lost on restart and not shared across instances or Lambda invocations; the marker is written before the work succeeds, so a failure drops the event forever; it still does not verify the signature; `event.id` may not exist; the set grows without bound; and the tests that pass only cover a single process. They propose a conditional state transition or a persisted event id with a unique constraint, written in the same transaction.

What to look for: do they read behaviour, not lines; do they ask what would prove it works; do they notice what the tests do not cover; would they merge it, and under what conditions. Strong engineers specify how they would verify it, not just what looks wrong.

## 7. Scoring

Record **one indicative level per skill**, plus Communication. Use `SCORESHEET.md`. In short:

| Level | Evidence |
|---|---|
| Below S1 | Misses most T1 issues, or spots them but cannot explain the impact. |
| **S1** | Spots most T1 issues in the skill and explains why they matter. Needs direction to fix. |
| **S2** | T1 clean and most T2 in the skill. Designs a fix, explains why and what breaks in production, and says how they would prove it. Works independently. |
| **S3** | Reaches T3: failure modes, trade-offs, cross-cutting impact. Can teach it back. |

Evidence over feel: each level needs a sentence of **what we saw** in observable terms, and each skill gets a **"to move up"** pointer taken from the `grow` field of the flaws they stumbled on. Do not average skills into one score.

**Red flags worth noting (as observations, not verdicts):** cannot reason about things they have not seen; proposes a rewrite before understanding the system; lists tools rather than principles; spots issues but cannot say what they cost in production.

**Green flags:** quantifies impact ("that is 101 queries for a page of 100"); proposes trade-offs, not only fixes; asks clarifying questions before redesigning; notices what is **missing** (no tests for money movement, no alarms, no audit trail); can explain AI-generated code without the AI.

## 8. After the session

1. Within 24 hours, fill in `MEMO_TEMPLATE.md` for the engineer. Three focus areas maximum; each must be something they can do in the next two weeks.
2. Record one row per skill per engineer in the team's score sheet so the cohort view is a formula, not a re-read of memos.
3. Note anything that suggests the **question** was unfair (everyone misses it, or it hinges on one library) and tell the maintainer. Adjust the key, not the person.
