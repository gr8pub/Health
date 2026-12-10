# gr8 health

Free, private analysis of your wearable data, at **health.gr8.pub**.

Drop in an export from an Oura ring, a Garmin watch or Apple Health and get alerts, good and bad trends, and day, week, month and year views. No account, no subscription, no server. Your files are read by your own browser and stored only on your device.

**Just for curiosity: a toy, not health, medical or legal advice. Talk to a doctor before you change your health or lifestyle routine.**

A public-benefit project for general wellbeing and personal interest. It is not intended to diagnose, prevent, monitor, treat or manage any medical condition. See the Terms of use on the site's Help page.

## Why

Oura lets every user export their data from the Membership Hub, with or without a paid membership ([Oura support](https://support.ouraring.com/hc/en-us/articles/360025441594)). Without a membership the API is closed to Gen3 and Ring 4 users ([Oura support](https://support.ouraring.com/hc/en-us/articles/4415266939155)), so this tool works from the export file instead.

## Pages

- **Summary**: today's key readings against your own normal, recent alerts, improving and worsening trends, this week against last week.
- **Alerts**: unusual days, runs of three bad days, raised temperature, HRV down with resting heart rate up, sleep debt, irregular bedtimes, low activity, low blood oxygen, data gaps, and wins (personal bests, goal streaks).
- **Trends**: every measure over 30 days to 2 years, classed as improving, worsening, changing or steady.
- **Day, Week, Month, Year**: sleep stages, calendar heatmaps, best and hardest days, comparison with the previous period, day-of-week patterns.
- **Explore**: any measure, any range, including unrecognised columns from your files.
- **Patterns**: links between measures (same day and next day) and the effect of your own tags (alcohol, late meal, travel, and so on).
- **Temperature**: skin temperature against your normal, with an optional private cycle log.
- **Your data**: import, source priority, CSV export, backup and restore, delete everything.

## Supported files

| Source | What to drop | Notes |
|---|---|---|
| Oura | The ZIP from Membership Hub, Export data | CSV or JSON, any delimiter, JSON inside cells. Durations in seconds. |
| Apple Health | `export.zip` from the Health app | Streamed, so multi-gigabyte files work. Duplicate sources (Watch and iPhone) are resolved. |
| Garmin | The account data export ZIP, or CSVs from Garmin Connect reports | Daily summaries, sleep, stress, Body Battery, activities. |
| Anything else | Any daily CSV or JSON with a date column | Columns matched by name; unrecognised numbers kept under "Other fields". |

## How the analysis works

- **Your normal**: median and robust spread of the previous 28 days (adjustable), minimum 7 days of history.
- **Alerts**: a reading counts as unusual when it is 2 spreads or more from your normal (adjustable). One unusual day on its own is a Note (Watch at 3 spreads). Several unusual measures on one day are grouped into one alert, and "Worth attention" is kept for days when two or more body signals (heart rate, HRV, temperature, breathing, blood oxygen) move together.
- **Calibration**: on a synthetic steady year with no events, the app should raise few alerts. See Testing for the measured rate.
- **Trends**: Theil-Sen slope with a Mann-Kendall test. Shown only if statistically clear (p under 0.05, with a Benjamini-Hochberg correction across all measures) and at least a quarter of your normal day-to-day spread.
- **gr8 balance index**: our own simple blend of HRV, resting heart rate and sleep against your baseline, used when no device score exists. It is not an Oura score.

## Privacy

- Static page, no backend, no analytics, no cookies, no third-party scripts.
- Data is kept in your browser's IndexedDB on your device. "Delete all data" removes it.
- Works offline once loaded.

## Testing

`tests/make_data.py` builds synthetic Oura, Apple and Garmin exports with a planted few-day shift in several measures and a rising step trend. `tests/run.mjs` loads them in headless Chrome, visits every page and checks for errors. Real exports have not yet been tested; please open an issue with the file layout (column names only, never your data) if something is not recognised.

### Calibration (28 Nov 2026, synthetic data)

`tests/make_calibration.py` builds three kinds of synthetic year and `tests/calibrate.mjs` counts how many highlights the app shows. The aim is a quiet app: few highlights when nothing has changed.

| Synthetic year | Worth attention | Watch | Notes | Chance trends |
|---|---|---|---|---|
| Steady, nothing changed (3 runs) | 0 | 21 to 37 | 70 to 75 | 0 |
| Monthly cycle, no period log | 0 | 38 | 86 | 0 |
| A four-day shift in HRV, resting heart rate and temperature (3 runs) | 0 to 2 | 23 to 38 | 71 to 77 | 0 |

In the shifted runs the app showed the change within its first three days. Monthly temperature rises after the first one or two are shown as "possibly your cycle" notes. These are software checks on made-up numbers, not evidence about anyone's health, and results on real exports will differ.

### Layouts tested

Oura: semicolon and comma CSV, JSON inside cells, three different file naming schemes, ZIP64, uncompressed ZIP, a ZIP inside a ZIP, an unzipped folder. Apple: export.zip, an unzipped folder, and an 868 MB export.xml (about 5 seconds, under 60 MB of memory in Chrome). Garmin: account export ZIP and unzipped folder. None of these is a real export yet.

## Comparing devices

Wear two devices over the same days (say an Oura ring and an Apple Watch), import both, and the Devices page compares every measure they share: readings side by side, the daily difference with Bland-Altman limits of agreement, one plotted against the other, and the days they disagreed most. Verdicts: Match closely, Same pattern but offset, Partly agree, Diverge, No variation. `tests/devices.mjs` checks these verdicts on synthetic devices built from one shared set of days.

## Print, PDF and pictures

Every page has Print or PDF and Save as image (PNG). Printing always uses the light theme. Saving a picture works in Chrome and Edge; Safari and Firefox have not been tested and may refuse, in which case the app points to Print or PDF or the device's own screenshot.

## No need to unzip

Drop the ZIP as it arrives. The page opens it in your browser. If your computer has already unzipped it (Safari on a Mac does this by default), drop the whole folder or use "Choose a folder".

## Run it

Open `index.html` in a browser, or serve the folder with any static host. GitHub Pages serves it at health.gr8.pub through the `CNAME` file.

## Licence

MIT.

## Terms in brief

Free, "as is", no warranty. A toy, not health, medical or legal advice. Talk to a doctor before changing your health or lifestyle routine. Not for medical decisions: ask a doctor, nurse or pharmacist about your health, and call 999 (UK) in an emergency. No health data is collected; files stay in your browser. Oura, Garmin, Apple and Apple Health are trademarks of their owners; this project is independent of them. Nothing in the terms limits liability that cannot be limited by law, including for death or personal injury caused by negligence. Full terms are on the site's Help page. Governed by the law of England and Wales.

## Test it and tell us what breaks

So far gr8 health has only been tested on made-up exports. If you try it with your own export, please tell us what worked and what did not. Open Help on the site and use "Test it and tell us what breaks" to make a report that contains no health values, then open a GitHub issue or use the email button on that page. Please never post your real data. See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) and the [code of conduct](CODE_OF_CONDUCT.md).
