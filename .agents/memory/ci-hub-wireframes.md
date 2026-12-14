---
name: CI Hub wireframes vs canvas frames
description: Where the CI Hub source-of-truth wireframes live, and why the existing ci-hub canvas frames must not be treated as wireframes
---
The four `ci-hub` frames on this project's canvas (Insights Library, Insight Detail, Compliance Review, Weekly Digest) are an agent redesign built from four screenshots (attached_assets/image_17970078*.png), not the original wireframes. They changed wording, labels, data and navigation (e.g. "View"→"Open", added a "Weekly Digest" nav item and a "Compliance hold" tab).

**Why:** The "Signal room" design-pack brief (2026-12-11) treats the wireframes as the source of truth for screens, wording, data and actions. The original wireframe frames (1, 2, 2a, 3?, 4, 4a?, 4b, manager views, landscape, health dashboard, export, nudge, email entry points) were never on this canvas.

**How to apply:** For any restyle, take wording and data from the original wireframes (or the four screenshots), never from the ci-hub mockup files. Do not edit, move or delete original wireframe frames; work on copies beside them. Design pack is unzipped at attached_assets/design-pack/.

## Signal room restyle: signal counts (decided Dec 2026)
- Backorder insight uses 14 signals (9 field, 5 online), as in reference 2, because SMay2 asked for a paged evidence log. The wireframe says 3; its 3 signals are kept word for word as signals 1–3.
- Micro-Tech clips keeps the wireframe's 1 field signal: the 2a wording ("one source so far", Weak) depends on it.
- **Why:** the wireframe wins on data unless a reference feature the user asked for needs more.
- **How to apply:** keep library counts, card headers and logs in step. Report every change as a dummy value.
