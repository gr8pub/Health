# Pitch Check (early version, revised 30 December 2026)

A free, single-page tool. A person pastes a health advert, social post, video transcript or product page. The page marks some persuasion phrases, asks five questions it cannot answer itself, shows signs of paid promotion, gives no score and a short list of what to check next. It can copy a plain-text report, or copy an audit prompt with the pasted text inside it for a deeper check in an AI chat.

The pasted text is not sent or saved by the page. The page loads its own files (manifest, icons, offline copy) and uses no localStorage.

## Files
- index.html (the whole tool: styles, script, the audit prompt in a script tag)
- manifest.webmanifest, sw.js (cache name pitch-check-v3, network first), icon-192.png, icon-512.png, apple-touch-icon.png

## Known limits
- Heuristic word matching. It cannot judge truth, images, video or audio. English only. Not medical advice.
- Many ways of telling people to stop treatment are missed. A warning that quotes a sales phrase can be flagged.
- There is no score (removed 30 December 2026, see below). Any stop-treatment mention still shows a warning.
- Transcripts are pasted by the user. A static page cannot fetch them: the official YouTube API needs permission to edit the video captions.
- Everything runs in the browser, so the page uses no AI tokens. Only the optional audit prompt uses an AI, in the user's own account.
- The offline copy can be cleared when the site's main app updates its own cache.

## First run on real marketing wording (30 December 2026)
- 15 pieces of real wording were run. All 15 scored "Few flags", including 4 that an advertising regulator had upheld complaints against. Some were fragments rather than full adverts.
- On this evidence the flag count did not separate compliant wording from non-compliant wording, so it was removed.

## Before it goes public (author's checklist)
- Run the page on at least ten real adverts and posts, and review the phrase lists (due 28 February 2027).
- Confirm the repository licence is the one you want for this tool.
- Decide whether the name "Pitch Check" is acceptable: other products use similar names.
- Decide whether to add Pitch Check to the New Year post.
