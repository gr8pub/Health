# Tools for the MVL Floor Check

All run with Node 18 or later, no installs, no network.

    node tools/mvl-drift-guard.mjs                         check the Floor page against floor/claims.json
    node tools/mvl-drift-guard.mjs --article FILE.txt      also check an article or sheet
    node tools/mvl-drift-guard.mjs --article FILE --release  open [CONFIRM] brackets fail (use before publishing)
    node tools/mvl-drift-guard.mjs --base origin/main      also check the service worker cache was bumped
    node tools/fixtures/self-test.mjs                      prove the guard catches planted faults
    node tools/csp-hash.mjs                                rewrite the page's CSP hashes after editing its scripts
    node tools/csp-hash.mjs --check                        only verify them

Change a fact in floor/claims.json first, then the page and the article, then run the guard.
The guard checks known facts and wording. It is not a fact check: a new wrong claim nobody listed will pass.
