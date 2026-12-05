# CashSync

An order, stock and cash-flow assistant for small online clothing shops in Nepal that take orders through chat apps.
Final-year project, October 2026 to June 2027.

## The problem

Small shops sell through Telegram, WhatsApp and Facebook chats. Orders arrive as free-text messages in Romanised Nepali, Nepali and English,
and owners copy them by hand into notebooks or spreadsheets. Stock goes wrong, cash-on-delivery money is hard to track,
and there is no time left to plan for festival seasons like Dashain and Tihar.

## What CashSync will do

- Read order messages from Telegram, WhatsApp or pasted chats into waiting orders, matched against the shop's products, and ask about anything missing instead of guessing.
- Take stock only when the owner approves an order, and track it through delivery and payment.
- Show cash flow: what came in, what went out on stock, delivery, ads, packing and returns, and what the shop kept.
- Forecast demand with festival dates, and flag customers who have gone quiet or are risky for cash on delivery.
- Keep each shop's data separate, with owner, staff, customer and Super Admin roles.

## Planned stack

React (Vite) web app, Node.js + Express API in TypeScript, MongoDB, and a Python (FastAPI) service for forecasts and analysis, run with Docker Compose.

## Plan

| Dates | Phase | Milestone |
|---|---|---|
| 10 Oct – 22 Nov 2026 | Foundation and proposal | |
| 23 Nov – 25 Dec 2026 | Data and literature review | M2 · 25 Dec |
| 26 Dec 2026 – 29 Jan 2027 | Design and test specification | M3 · 29 Jan |
| 30 Jan – 5 Mar 2027 | Core prototype and Telegram | M4 · 5 Mar |
| 6 Mar – 9 Apr 2027 | Analytics, AI and WhatsApp | M5 · 9 Apr |
| 10 Apr – 2 May 2027 | Integration; internal defence 25 Apr – 2 May | |
| 3 – 24 May 2027 | Evaluation and report | M6 · 24 May |
| 25 May – 6 Jun 2027 | Final defence 28 May, viva, poster, code | M7 · 6 Jun |

## Status

Proposal stage. Code will be added here as it is written.

- `website/`: first design of the landing page. Static HTML, CSS and JavaScript; open `website/index.html` in a browser.

## Data and ethics

Testing will use simulated (synthetic) chat messages and shop data, labelled as such, plus a public dataset. No real customer messages are collected.
