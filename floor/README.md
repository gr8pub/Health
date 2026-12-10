# MVL Floor Check

A free weekly checker for the Minimum Viable Longevity Floor, a companion to the article by Gareth Wong on FixTheWorld.4Good.Space.

**A toy, not health, medical or legal advice. Talk to a doctor before changing your health or lifestyle routine.**

- Single static page: index.html. No build step, no analytics, no calls to any other website.
- Ticks are saved in the browser (localStorage) and never sent anywhere. A backup code lets people move them between devices.
- Installable as a web app (manifest.webmanifest and sw.js). The service worker is network first, so updates arrive; bump CACHE in sw.js when index.html changes.
- Wall-hold timer runs on the page only.

Status: draft of 10 December 2026. Do not link from anywhere public until the article is live. Remove the "Draft, not yet released" badge (id draftBadge) at that point.

Licence: to be chosen by the author before release. None is set here.

Extra draft pages added 10 December 2026, not linked from anywhere yet so they can be tried first (review 31 January 2027): doctor.html, calendar.html, group.html, compare.html.
