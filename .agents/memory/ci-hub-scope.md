---
name: CI Hub app scope
description: Which CI Hub pages the owner uses, and card layout choices he asked for
---
The owner said he will not use Landscape or Health dashboard. They stay visible in the left rail but cannot be clicked, and their routes redirect to /insights.
**Why:** owner request, 14 Dec 2026.
**How to apply:** don't build or polish those pages unless he asks. Insight cards have no History section, and the close X sits on the right after the prev/next arrows.

Library rows do not open on click; the user switches between list and split view with the toggle on the right only. A digest cannot be cancelled once it is sent or scheduled; after sending, the only link is "Back to Insights Library".
There are two sign-ins, picked on a demo sign-in page or from the user menu in the bottom-left: CI Lead (full access) and Regional sales manager (read only; South Europe IT/ES/FR plus Global; held/pricing insights hidden; no send, edit or digest). There is no Marketing manager role.
**Why:** owner requests, 14 Dec 2026.
Regional sales manager (Italy · ETM) sees only the Dashboard page from wireframe A2 · 7; only its first insight (Olympus backorder) opens a card, other View buttons and Export are inert on purpose. The Franchise/Country/Competitor filters must work (user asked, Dec 2026); the default ETM + Italy selection must keep the wireframe numbers. There is no white top bar; search lives in the library's dark header.
RSM 'View all insights' opens a read-only card grid at /dashboard/all (same header). Pricing/held insight and digest bar are left out for that role.

## CI Lead layout: three-pane (Dec 2026)
- The CI Lead Insights screen follows the "A2 · 1 three-pane" wireframe the user attached: top bar tabs, dark sidebar (All / New / Urgent / Compliance review), digest strip, list pane, insight card pane with Overview/Signals tabs and Send/Edit popovers. RSM keeps the old rail + dashboard.
- **Why:** user asked to "fix the current web app for CI lead with this attached view"; it replaced the earlier dark library header and table.
- No card is open by default: /insights shows a full-width table; opening an insight shows list + card, and X closes it (user request).
- **How to apply:** new CI Lead UI changes go into the three-pane frame; don't revive the old library table/header unless asked.

## RSM layout (Dec 2026)
- RSM landing follows wireframe "A2 · 7 settled layout": same dark top bar/sidebar frame as CI Lead (sidebar THIS WEEK: All 12 / New 5 / Urgent 2), three bar cards (competitor navy, theme cyan, franchise purple as in the wireframe), one "All insights" table with search and "See N more".
- **Why:** user supplied that wireframe as "the view of the regional sales manager landing page"; the old dark header + AI summary + card grid view is gone.

## CI Lead digest selection (Dec 2026)
- No "Personalise selection" button. "Review and send digest" opens selection mode in place (checkboxes on list/table, card may stay open).
- Users star insights while reading; selection pre-ticks starred (offers "Starred only") or, if none starred, all sendable insights. Held pricing insight is never tickable.
- **Why:** user asked for star-as-you-read feeding the digest.

- CI Lead lands on **New** (`/insights` = New; All insights is `?f=all`, second in the sidebar). The digest strip appears only on New; stars and Select all are on every page. Digest = all starred unsent insights from any page, else all new insights.
- RSM card uses the same split view as the CI Lead (no blurred drawer): dashboard rows on the left (rows without a card shown inactive), card on the right, same slide-in and drag-to-resize edge. Prev/next only moves through rows that have a card.
- Navigation (user request, Dec 2026): sidebar = sections (CI Lead: Insights, Landscape and Health disabled; RSM: only "Your Dashboard"); top bar = views as text tabs, no icons (CI Lead: New, All insights, Urgent, Compliance review; RSM: New, All insights). Both roles land on New; RSM starts with no filters.
- CI Lead lands on New with every sendable new insight pre-starred; strip says "Deselect all to personalise it".
- Every RSM dashboard row opens a card: missing cards are generated from the row (RSM-only, CI Lead lists unaffected).
