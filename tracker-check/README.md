# Tracker Check (early test version, 31 December 2026)

A single page that reads an iPhone or iPad App Privacy Report, a PCAPdroid CSV from Android, or the output of a short Windows script, and ranks apps by the tracking domains they contacted. Everything runs in the browser.

## Known limits
- Tested only with made-up files. No real device recording yet.
- The Windows script has never been run on Windows. It misses brief connections, UDP traffic and browsers using secure DNS.
- iPhone and iPad use Apple's tracker flag. Android and Windows use a list of 200 domains, so scores are not comparable.
- It cannot show what data was sent.

## Credits
The Android and Windows domain list is taken from [Tattle](https://github.com/HrishikeshSriramoju/tattle) by HrishikeshSriramoju, MIT licence (see LICENSE-tattle.txt). Tattle does the iPhone job with more features.
