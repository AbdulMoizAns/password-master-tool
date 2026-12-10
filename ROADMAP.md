# Update Plan — Password Master (checkself.site)

State: December 2026. The last build passes (`npm run build`). The app has 100 blog posts, 15 tools, and a client-side only design. The plan below starts with the items that bring search traffic back, then trust fixes, then new tools, then code quality and growth.

Effort: S = under 1 day, M = 2–3 days, L = 1–2 weeks.

---

## P0 — SEO: the main reason traffic does not grow

| # | Update | Why it matters | Where | Effort |
|---|---|---|---|---|
| 1 | Give every blog post a real URL (`/blog/<slug>`) | All 100 posts open on `/` through React state. Google sees one page, not 100. This is the biggest block on ranking. | `src/App.jsx`, `src/components/PostPage.jsx` | M |
| 2 | Pre-render pages to HTML at build time | A client-rendered SPA has an empty `<div id="root">` for crawlers. Use a prerender step (for example `vite-plugin-ssg` or `react-snap`) so each URL ships real HTML with its title, description and text. | `vite.config.js` | M |
| 3 | Add `public/sitemap.xml` and `public/robots.txt` | Google needs a list of URLs. Generate the sitemap from `blog-posts/` in a build script so it never goes stale. | `scripts/`, `public/` | S |
| 4 | Add `og:image` and `twitter:card` | Links on WhatsApp, X, LinkedIn and Reddit show no image now. A card image raises click-through rate. | `index.html`, `PostPage.jsx` | S |
| 5 | Add JSON-LD: `WebApplication`, `Article`, `BreadcrumbList`, `FAQPage` | Rich results (FAQ, article, software) get more space in search. The page has microdata only, not JSON-LD, and no FAQ block. | `index.html`, `PostPage.jsx` | M |
| 6 | Add real publish and update dates | `src/lib/blog.js` hardcodes `'2024-01-01'` for every post. Google uses dates to judge freshness. Put dates in front-matter and show "Updated: <date>". | `blog-posts/`, `src/lib/blog.js` | S |
| 7 | Submit the sitemap in Google Search Console and Bing Webmaster | Without it you cannot see which queries bring traffic or which pages fail indexing. | external | S |
| 8 | Add an FAQ section to the tool page | 5–8 real questions ("Is it safe to type my password here?", "What is k-anonymity?", "How long to crack a 12 character password?") — these win "people also ask" results. | `src/App.jsx` | S |

---

## P1 — Trust and correctness fixes (small, do this week)

| # | Update | Detail |
|---|---|---|
| 1 | Fix "55+ articles" | `src/App.jsx` says 55+; there are 100. Wrong numbers make users doubt the rest. |
| 2 | Fix "© 2024" | `src/components/Blog.jsx` footer is 2 years old. Use `new Date().getFullYear()`. |
| 3 | Fix the vault security claim | `src/lib/vault.js` uses base64, which is encoding, not encryption. Anyone with DevTools reads the passwords. Either encrypt with AES-GCM and a master password, or rename the panel and state clearly: "encoded, not encrypted". |
| 4 | One version constant | `v.0x7E4` is typed in 4 places. Move it to one constant and start a `CHANGELOG.md`. A visible changelog is a freshness signal and shows the project is alive. |
| 5 | Sharpen the top-20 list claim | The badge says "TOP-20 BREACHED". It is a local list, not a breach check. Say "matches the 20 most common passwords". |
| 6 | Add `robots.txt` rules for the SPA shell | The `.htaccess` sends 404 to `index.html`. That helps users but creates soft-404s for Google. Give unknown paths a real 404 page. |

---

## P2 — New tools (traffic and repeat visits)

| # | Tool | Why |
|---|---|---|
| 1 | Passphrase generator (Diceware, EFF wordlist) | Searches for "passphrase generator" are high, and the blog already has 5 posts about passphrases. |
| 2 | PIN / passcode generator with strength check | Short, simple, high search volume on mobile. |
| 3 | Email breach check (XposedOrNot or HIBP email API) | The current HIBP check is password-only. "Has my email been hacked" is the bigger query. |
| 4 | Shareable result card | Render the entropy + crack time result to a PNG with Canvas and add "Share result". Every shared card is a free backlink. |
| 5 | Password policy tester | Paste a site's rules (min length, symbols allowed), check if the generator output passes. Real utility, no competitor does it well. |
| 6 | Hash playground | MD5 vs SHA-1 vs SHA-256 vs bcrypt vs Argon2 with timing. Fits the existing terminal theme and the hash posts. |
| 7 | Embeddable widget | One `<iframe>` snippet other sites can paste. Backlinks are the strongest ranking factor you do not have yet. |
| 8 | RSS feed for the blog | Add `feed.xml` and an RSS link. Aggregators and readers bring visitors with no ad spend. |
| 9 | Related posts, previous/next, table of contents | Keeps readers on the site and cuts the bounce rate. The reader has none of these now. |
| 10 | "Is my 2FA safe?" quiz | Short, shareable, links to the 2FA posts. |

---

## P3 — Code quality and reliability

| # | Update | Detail |
|---|---|---|
| 1 | Add tests (Vitest) | There is no test suite. Cover `security.js` (entropy, charset, `randomInt` bias, generator guarantees), `formatTime`, the HIBP response parser, and `slugify`. A pure function bug here gives wrong crack times to every user. |
| 2 | Load the blog faster | `src/components/Blog.jsx` awaits all 100 markdown files before it shows anything. Build a small JSON index at build time and load post text on click. Add pagination (12 per page). |
| 3 | Fix false lockdowns | `App.jsx` compares `outerWidth - innerWidth`; on normal Chrome/Edge windows with a sidebar this passes 160 px, and a real user gets a 7-day ban stored in localStorage. Reduce the risk or make the ban an explicit demo toggle. |
| 4 | Stop blocking F12 and Ctrl+S | This annoys users, breaks accessibility tools and can get the domain flagged for deceptive behaviour. The content is public; blocking adds no security. |
| 5 | Accessibility pass | Every input needs a label (currently placeholder only), 9 px gray text fails contrast, focus rings are missing, and `prefers-reduced-motion` is ignored by the CRT and waveform effects. |
| 6 | Mobile check | Test the tool grid, the range sliders and tap sizes at 360 px width. |
| 7 | PWA + offline | Add a manifest and a service worker. "Works offline, nothing leaves the browser" is a strong privacy promise and a good install prompt. |
| 8 | Self-host the fonts | Google Fonts costs two extra connections on first load. |

---

## P4 — Growth work outside the code

1. Add privacy-friendly analytics (Plausible or Umami) to see which tools people use.
2. Add a monthly "new breach" or "password news" update. Repeat visitors and freshness for search.
3. Refresh the 2026 stats posts and add sources with dates.
4. Launch where security people read: r/cybersecurity, r/privacy, Hacker News, Product Hunt, Dev.to.
5. Add a newsletter (Buttondown) with one short security tip per month.
6. Optional: English + Urdu/Hindi versions. The audience is large and the competition is small.

---

---

# Part 2 — New tool features

Each entry says what it does, why a visitor wants it, and where it goes in the code.

## A. Generators (same panel style as `generator.elf`)

| # | Feature | What it does | Why it wins | New file |
|---|---|---|---|---|
| 1 | **Passphrase generator** | 3–8 words from the EFF Diceware list, separator choice (`-`, `.`, space, none), capitalise or not. Show entropy and crack time. | "passphrase generator" is a large search term. 5 blog posts already point to it. Easy to trust because the user can read the words. | `lib/diceware.js`, `components/PassphraseGenerator.jsx` |
| 2 | **PIN / passcode generator** | 4–12 digits, no repeats option, no sequence option. Show keyspace. | Phone lock and banking PIN searches are huge on mobile traffic. | extend `lib/security.js` |
| 3 | **Bulk generator** | Build 10–100 passwords at once, copy as list or download `.csv`. | Teams and testers need this. One visit turns into a bookmark. | `components/BulkGenerator.jsx` |
| 4 | **Preset modes** | One click presets: Wi-Fi key, Windows login, email, banking, router admin. Sets length and symbols and explains the choice. | New users do not know what length to pick. Presets remove that block. | `lib/presets.js` |

## B. Checkers (the reason people come back)

| # | Feature | What it does | Why it wins | Notes |
|---|---|---|---|---|
| 5 | **Email breach check** | Type an email, see which known breaches include it. Uses the free XposedOrNot API; HIBP email API needs a paid key. | "has my email been hacked" gets far more searches than password checks. This is the best traffic tool on the list. | New `lib/breach.js`. Keep the k-anonymity style privacy note. |
| 6 | **Batch audit** | Paste or upload a `.txt`/`.csv` of passwords, get a table: strength, entropy, reused, breached, and an export. | People with 50 saved passwords cannot check them one by one. | All local; never upload. Cap at ~500 rows. |
| 7 | **Password policy tester** | Paste a site's rules (min 12, 1 symbol, no spaces), check if a password or generated output passes. Show each rule as pass/fail. | Real pain when a site rejects a strong password. No good free tool does this. | `lib/policy.js` |
| 8 | **Password health dashboard** | One grade (A–F) from length, reuse, breach hits, and weak spots, plus a short fix list. | A single grade is shareable and easy to understand. | Builds on batch audit. |
| 9 | **Offline common-password check** | Ship the top 10,000 leaked passwords as a compressed list and check locally. | Works with no network and no API limit. Better than the current top-20 list. | ~60 KB gzipped. `lib/common-passwords.js` |
| 10 | **Non-Latin password support** | Entropy math for Urdu, Arabic, Hindi, Chinese input. Right now `getCharsetSize` counts only ASCII; a strong Urdu passphrase shows as WEAK. | Almost no competitor handles this. Strong fit for your audience. | Fix `lib/security.js` charset detection. |

## C. Learning and sharing tools

| # | Feature | What it does | Why it wins |
|---|---|---|---|
| 11 | **Hash playground** | Hash text with MD5, SHA-1, SHA-256, and show why fast hashes lose. Include a bcrypt/Argon2 cost explanation with timing. | Fits the terminal theme and 4 existing hash posts. |
| 12 | **TOTP import** | Paste an `otpauth://` link and see the live code plus a QR. | Turns the demo widget into a real teaching tool. |
| 13 | **2FA safety quiz** | 6 questions, score, and a personalised next step. | Short, shareable, links to the 2FA posts. |
| 14 | **Share result card** | Draw the result (grade, entropy, crack time) to a PNG with Canvas and offer download/share. | Every shared card is a free backlink. |
| 15 | **Embed widget** | A one-line `<iframe>` or `<script>` other sites paste to show the strength meter. | Backlinks are your weakest ranking signal. |
| 16 | **Bookmarklet** | "Check password on this page" bookmarklet that opens the analyzer with the field focused. | No extension store needed. Cheap to build. |
| 17 | **Real encrypted vault** | AES-GCM with a master password (PBKDF2, 600k rounds). Lock/unlock, no base64. | Fixes a false security claim and makes the vault real. |

## Do not add

No accounts, no server storage of passwords, no "sign in to save". They break the one promise that makes this site trustworthy. If a feature needs a backend, keep it stateless and say so.

---

# Part 2 — UI improvements

## The core problem

The page is 11 panels of equal weight stacked in one column. A new visitor cannot tell where to start, and a returning visitor must scroll past the vault and the simulator to reach the analyzer.

## 1. Structure: three areas, not one long page

Use a tab bar under the header and keep the terminal look:

```
[ ANALYZE ]  [ GENERATE ]  [ TOOLS ]  [ LEARN ]        v0x7F0
────────────────────────────────────────────────────────────
 Hero: big password field + grade (A–F) + crack time
       + "Is it breached?" button + fix list
────────────────────────────────────────────────────────────
 Secondary: history chart, comparison, vault, simulator
```

- **Analyze** is the default tab and holds the hero panel. It must fit on one phone screen, result visible above the fold.
- **Generate** holds password, passphrase, PIN and bulk generators in one panel with a mode switch.
- **Tools** holds comparison, vault, dictionary simulator, TOTP, hash playground.
- **Learn** holds the blog.
- Put the tab state in the URL hash (`#analyze`, `#generate`) so a shared link opens the right tab.

Files: `App.jsx` (tab state), new `components/TabBar.jsx`, split `Analyzer.jsx` into `HeroAnalyzer` + detail panels.

## 2. Visual hierarchy

| Change | Detail |
|---|---|
| One hero panel | The analyzer input gets 2× the padding, a 18–20 px font, and the grade in 40 px. Everything else drops one level. |
| Grade, not a bar | Replace the 4-cell metric row with a large letter grade and one sentence ("Strong — 78 bits, 4 billion years"). Numbers stay in small cells below. |
| Colour means something | Green only for pass, yellow for warning, red for fail. Remove green from body text, borders and every heading, or the signal disappears. Keep neon for headings only. |
| Panel count | Show 4 panels per tab, not 11. Move the rest behind "More tools". |
| Sticky result bar | On mobile, a thin sticky bar at the top shows grade + crack time while the user scrolls. |

## 3. Readability and accessibility

| Issue | Fix |
|---|---|
| Body text is 9–10 px (`text-[9px]`, `text-[10px]` in every panel) | Minimum 12 px for body, 11 px for labels. `--touch-target: 44px` is defined but most buttons are 32 px. |
| `--muted: #008822` on `#020204` is about 3:1 contrast | Raise it to about `#5FA873` for body text. Keep the dim shade for borders only. |
| CRT scanlines and vignette cover the whole page, including text | Add a "Reduce effects" toggle. Honour `prefers-reduced-motion` for the waveform, glitch and blink. |
| Inputs have placeholders only, no labels | Add a real `<label>` or `aria-label` to every input. Add `aria-live="polite"` to the result and HIBP line so screen readers hear the change. |
| Lockdown has no escape | A real user hits a 7-day block with no way out. Add "Continue as demo" and a focus trap while it is open. |
| Keyboard order | The first Tab press should reach the password field, not the HUD button. Add a skip link. |

## 4. Speed and first impression

| Issue | Fix |
|---|---|
| The boot sequence shows on every reload and hides the tool behind ~2.5 s of typing | Show it once per session (`sessionStorage`), keep a "Replay boot" link. Google and first-time visitors see the tool at once. |
| Fonts are requested twice, from `index.css` `@import` and `index.html` `<link>` | Keep one. Self-host. Remove the duplicate preconnect. |
| Blog loads all 100 markdown files before the first card appears | Load a small JSON index, show cards at once, fetch a post body on click. Add a skeleton grid. |
| 100 cards in one grid, no pagination | 12 per page with "Load more", plus category counts and a featured post. |

## 5. Small touches that raise quality

1. **Command palette (Ctrl/Cmd+K)** — jump to any tool or post. Fits the terminal theme and is a real power-user feature.
2. **One toast system** — copy, save, error messages all appear in one place instead of tiny inline text in each panel.
3. **Demo password button** — "Try an example" fills a weak password so an empty page is never the first impression.
4. **Useful hotkeys** — replace the HUD list of blocked keys with `Ctrl+K` palette, `G` generate, `C` copy, `?` shortcuts.
5. **Blog reader** — table of contents, reading progress bar, previous/next post, related posts, "Updated" date, share buttons.
6. **Empty states** — every panel should say what to do next, not only "empty".
7. **High-contrast theme toggle** — some users cannot read green on black. One class on `<html>` is enough.
8. **Print / PDF style** — a printable audit report is useful for IT people and gives another share path.
9. **Icon and label consistency** — panel names are `[ analyzer.exe ]`, `[ vault.enc ]`, `[ totp.2fa ]`. Pick one pattern and keep it.
10. **Footer honesty** — a one-line "Last updated: <date>" builds trust and shows the site is alive.

---

## Suggested order

1. **Week 1:** P1 fixes (1–5), sitemap + robots, og:image, dates, Search Console.
2. **Week 2–3:** Post URLs + prerender + JSON-LD + FAQ. This is the traffic unlock.
3. **Week 4:** Tests, blog lazy loading, accessibility.
4. **Week 5:** UI restructure — tabs, hero analyzer, grade, skip boot on reload, contrast.
5. **Month 2:** Passphrase generator, email breach check, share card, policy tester, PIN.
6. **Month 3:** Embed widget, RSS, related posts, PWA, launch posts.
7. **Later:** batch audit, health dashboard, non-Latin support, real vault encryption.
