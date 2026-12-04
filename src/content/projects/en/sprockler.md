---
title: Sprockler
summary: Redesigned a research platform as a student project, was hired to build it, then added payments and failsafes in production.
tier: flagship
order: 2
role: Software Engineer & UX Designer (contract)
start: 2025-02
end: 2026-02
stack: [Laravel, PHP, Stripe, Mollie, SQL, SCSS, Figma]
categories: [web, backend]
outcome: { value: "100+", label: "organizations in 25+ countries use the platform" }
context: A research platform that connects people's stories with data, used by Dutch city governments and NGOs such as Oxfam Novib and the Red Cross.
links: { site: "https://sprockler.com/" }
caseStudy: true
gallery:
  - { alt: "Sprockler platform before the redesign", caption: "Before: the platform as we found it in the student project" }
  - { alt: "Sprockler platform after the redesign", caption: "After: the redesigned platform, live at sprockler.com" }
todo:
  - "Troubleshooting: how the contract failsafes worked (retries, a queue, a database transaction?)"
  - "A Mollie bug you found and fixed, if you remember one"
  - "What you learned, for the end of Results"
  - "Screenshots: check the client is fine with before/after images"
---

## From student project to job offer

Sprockler is a research platform that connects people's stories with data, used by Dutch city governments and NGOs such as Oxfam Novib and the Red Cross.

I first worked on it during my exchange semester at The Hague University of Applied Sciences, where our European Project Semester team took Sprockler on as a client. I led the initial UI/UX research: mapping user journeys, finding the usability bottlenecks, and turning the fixes into high-fidelity Figma prototypes and a design system. The result exceeded the client's expectations, and Sprockler offered me a contract to build it in production.

## Problem

The redesign had to move from Figma into a legacy Laravel codebase that was already in production, without breaking it. At the same time, the platform needed a payment and billing flow it could rely on, including when a user's network connection failed partway through.

## My contribution

As Software Engineer & UX Designer (contract, Feb 2025 to Feb 2026), I:

- Led the frontend redesign: turned the Figma prototypes into responsive SCSS and HTML, and rebuilt core components such as the navigation bars, step cards and authentication flows, working with designers and client stakeholders.
- Integrated Stripe (Checkout, Webhooks and Invoicing) into the legacy Laravel app and shipped it to production.
- Built backend failsafes that make sure the database contract is still generated when the network drops.
- Debugged and optimized the existing Mollie API endpoints in the live application.
- Wrote custom SQL migrations and PHP helper functions for dynamic global routing, and managed the development and server environments (Herd, NGINX, Apache).

## Technical decisions

### Stripe Checkout instead of a custom payment form

Building our own payment form inside a legacy codebase would have meant more code to write, test and maintain. Stripe's hosted Checkout made the integration quicker to build and deploy, and gave users a smoother payment flow. Webhooks tell the backend when a payment has gone through, and Invoicing keeps the billing records.

### One design system from prototype to production

The design system from the student project became the base of the SCSS rewrite, so the production components follow the same rules as the prototypes the client had approved.

### An AI coding agent in a legacy codebase

I used Google Antigravity as a coding agent for most of the work, including new features and debugging in code I had not written. It made an unfamiliar Laravel codebase faster to navigate.

## Troubleshooting: contracts lost when the network dropped

**The problem.** If a user's connection dropped during a transaction, the database contract for it could fail to be created, which meant lost transaction data.

**The fix.** I added backend failsafes that guarantee the contract is generated even when the network drops partway through, which eliminated that data loss.

## Results

- The redesign is live as the current Sprockler website
- Stripe payments and invoicing running in production
- No more transaction data lost to network drops
