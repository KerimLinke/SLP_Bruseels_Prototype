# Team Brussels – Startup Launchpad 26/27 (UnternehmerTUM)

## What this repo is
Working prototype for our Startup Launchpad project (Module 4: Prototype, Iterate & Test).
The prototype is used to test our most critical assumptions with real users
(apprentices and experienced skilled workers in manufacturing SMEs).

## Problem
German manufacturing SMEs are losing tacit know-how as experienced (baby boomer)
skilled workers retire. Exits often happen on short notice (e.g. early retirement
programs with ~6 months lead time), so there is little structured knowledge transfer.
Much of this knowledge is visual/practical and never written down.

## Our solution (current idea)
Voice-based software for manufacturing SMEs:
- In non-routine situations (e.g. a new or special machine, rare edge cases),
  an AI interviewer guides the experienced worker to talk through what they are
  doing – while they work.
- The AI turns this into step-by-step audio tutorials.
- Tutorials land in a searchable library that apprentices can use on demand,
  even after the expert has retired.

## Target users
- Knowledge givers: experienced skilled workers close to retirement
- Knowledge takers: apprentices / less experienced colleagues
- Buyer: SME production management

## Prototype goals
- Simple, clickable/usable flow, not production-ready
- Core flow: record (guided by AI questions) → generate tutorial → search & play in library
- Must be easy to demo and to test with users (simple UI, works in the browser, ideally on a phone)

## Team
- Vincent – technical product development / prototyping
- Svenja – project management / coordination
- Julius – business model, market & competition, go-to-market
- Kerim – customer discovery, user interviews

## Working agreements
- Language in code and UI: English
- Always pull before starting work; one branch per task; merge via pull request
- Keep it simple: prefer few dependencies and free tools (no paid subscriptions)
- No real personal data or company-internal content from interviews in the repo

## Tech stack
Next.js (App Router) + TypeScript + Tailwind CSS, no backend. UI text lives in locales/de.json and locales/en.json (German default, choice stored in localStorage). Deploy: Vercel (free Hobby plan).