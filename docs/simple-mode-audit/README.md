# Simple mode across 388 missions

| Measure | Before | After |
| --- | ---: | ---: |
| Sampled states | 6,908 | 8,792 |
| Median visible words | 47 | 26 |
| 95th percentile | 86 | 35 |
| Longest screen in words | 206 | 58 |
| Longest instruction in words | 160 | 20 |
| Multiple question groups | 82 | 0 |
| More than two action signals | 1,671 | 0 |

## Individual phone review

[Read all 388 review notes](phone-review.csv). Each row records a finding, change or prerequisite for one mission. The two phone columns count available instruction lines with no computer, Apple Passwords on iPhone and Google Password Manager on Android. This includes alternative paths, optional instructions and steps behind a prerequisite. It excludes setup, answer and report screens. A nonzero line count does not mean a phone can complete the mission alone.

The browser sample below measures the entire rendered screen separately. We reviewed the app's instructions and did not sign in to providers, submit requests, test hardware, or verify every provider menu. Specialist exercises can still need a partner, legal advice or another device.

![Android guidance, prerequisites and report questions](phone-review.png)

![Instagram, setup and password report examples](samples.png)

Start with missions.csv for one line per mission. summary.csv gives the overall and screen-family comparisons. The generated files before.csv and after.csv contain the individual phone screens, with visible text included.

The comparison uses commit e4e9c38 as the baseline. Reproduce it at the project root with Python, Playwright and Chromium installed.

    python scripts/simple-audit.py --baseline e4e9c38 --out /tmp/simple

## How to read the counts

Screen words include the logo, controls and text below the fold. They come from Chromium innerText in a 390 × 844 touch viewport with Read enabled, menus and optional details closed. A contraction, hyphenated label or domain counts as one word. Numbers count. Decorative marks and icons do not. Instruction words cover the step text, briefing lead or on-site preview. Some screens contain only a question or a status, so that field can be zero. Spoken words use the current Read prompt. Floating words cover the guide instructions only, excluding its two-word logo.

Each row is a rendered state, not a required visit. Longer routes contribute more rows. Medians and 95th percentiles weight each sampled screen equally. A lower per-screen median does not guarantee a shorter route.

## Coverage

All 388 nonlegacy missions. The sample includes the briefing, initial setup choices where applicable, each reachable instruction, before and after opening a link, sample step answers, and all 445 report questions with prerequisite answers chosen as needed. The revised flow also has separate optional broker checklist screens. Each available device choice is sampled individually, and password manager variants include supported pairs. The default route uses Show all steps. These are representative states, not every permutation of answers, accounts and device combinations. User-created missions, optional expanded help, external sites, map screens and post-completion history are outside this audit.

Visible questions count rendered question groups. Action signals flag imperative verbs, menu transitions and question groups for editorial review. Floating signals apply the same check to the floating prompt. Review signals counts samples where either exceeds two. These are language checks, not a guarantee about how many taps a third-party site requires. They can miss compound requests or count alternatives twice. Navigation and optional help are included in word totals, not treated as required tasks.
