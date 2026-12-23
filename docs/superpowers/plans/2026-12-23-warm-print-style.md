# Warm Print Restyle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the existing site with the "warm print" (Тёплая печать) graphic treatment without changing structure, copy, or behavior.

**Architecture:** CSS-only change in `css/style.css`: warm ink/paper tokens, warm vignette + print grain on the existing fixed `.overlay`, recolored components, simplified dividers, calmer captions, warmer snow. `index.html`, `js/custom.js`, fonts and background images stay untouched.

**Tech Stack:** Static HTML/CSS, jQuery/Vegas (unchanged). No test framework; checks are grep + CDP screenshots.

**Spec:** `docs/superpowers/specs/2026-12-23-warm-print-style-design.md`

## Global Constraints
- Touch only `css/style.css`. Do not edit `index.html`, `js/custom.js`, vendor files, fonts or images.
- Keep: black/gold palette, JetBrains Mono, centered hero, role line sizes (~1.8rem desktop / 1.1rem mobile), visible Nene art, transparent `#more` over the same fixed background and `.overlay`, full-page fixed snow.
- No glow/halo shadows, no framed/circled icons, no new motion/effects, no layout or copy changes.
- Tokens: `--bg #0c0906`, `--bg-deep #060403`, `--gold #d9a24e`, `--gold-bright #efbf72`, `--gold-soft rgba(217,162,78,.45)`, `--cream #f2e8d5`, `--muted #b6a88f`.

## Review Focus
- Readability of text over bright slides after the vignette change (hero and `#more`).
- Grain must sit over art but under text and never intercept pointers (`.overlay` stays `pointer-events:none; z-index:0`).
- `#more` must stay transparent with no own scrim.
- Mobile portrait slide selection and layout must not regress.
- No left-over cool gray hard-coded colors anywhere in `css/style.css`.

---

### Task 1: Warm tokens, base chrome, overlay + grain

**Files:** Modify `css/style.css`.

**Interfaces:** Produces CSS custom properties listed in Global Constraints; `.overlay::after` grain layer.

- [ ] **Step 1: Verify the cold colors are present (baseline fail check).**
  Run: `grep -nE "#(0d1117|e6edf3|8b949e|aab3bd|d5dde5|d5dbe1|f2f5f8|30363d|454c54)" css/style.css`
  Expected: several matches.

- [ ] **Step 2: Update `:root`, body/typography base, scrollbar, selection, preloader.**
  Set the tokens above; base `body` uses `var(--bg)` / `var(--cream)`; `a` uses `var(--cream)`, hover/active/focus `var(--gold-bright)`; `p` uses `var(--muted)`. Warm scrollbar: track `var(--bg)`, thumb `#2b2118` with 2px `var(--bg)` border, hover `#423323`. Selection `rgba(217,162,78,0.35)`. Preloader bg `var(--bg)`; spinner ring `rgba(217,162,78,0.18)`, top `var(--gold)`.

- [ ] **Step 3: Warm overlay + print grain.**
  `.overlay` uses `radial-gradient(ellipse at center, rgba(14,10,6,0.42) 0%, rgba(11,8,5,0.62) 58%, rgba(7,5,3,0.88) 100%)`; add `.overlay::after { content:''; position:absolute; inset:0; background-image:<SVG feTurbulence noise data URI>; opacity:0.22; mix-blend-mode:overlay; }`.

- [ ] **Step 4: Verify no cool base colors remain in Task 1 scope, then commit.**
  Run: `grep -nE "#(0d1117|e6edf3|8b949e|30363d|454c54)" css/style.css` → Expected: no matches (except any mapped in Task 2 scope handled next).
  Commit: `git add css/style.css && git commit -m "Warm print: tokens, overlay grain, base chrome"`

### Task 2: Component recolors, dividers, captions, snow

**Files:** Modify `css/style.css`.

**Interfaces:** Consumes tokens from Task 1.

- [ ] **Step 1: Recolor hero + `#more` components.**
  Replace hard-coded cool colors with warm equivalents: `#f2f5f8`→`#f4ead7`, `#e6edf3`→`var(--cream)`, `#d5dde5`/`#d5dbe1`→`#d9cfbb`, `#aab3bd`→`#b6a88f`, `#e3a13a`→`var(--gold)` (hover/active gold → `var(--gold-bright)`), `#ffc866`→`var(--gold-bright)`, `#8b949e`→`var(--muted)`. Replace text-shadow `rgba(0,0,0,0.7|0.75|0.85)` with `rgba(6,4,2,0.8)`. Player bar track `rgba(230,237,243,0.14)`→`rgba(242,232,213,0.14)`; player focus outline `var(--gold)`.

- [ ] **Step 2: Simplify divider.**
  `.divider::before/::after` become solid `1px` rules `rgba(217,162,78,0.45)` (no gradient). Keep width/margins/`✦`.

- [ ] **Step 3: Calmer captions.**
  `.social h3`: remove `text-transform: uppercase`, `letter-spacing: 0.02em`, `font-size: 12px` (mobile `10.5px`). `.stack-item span`: remove uppercase, `letter-spacing: 0.02em`, `font-size: 11px`, color `#cbbc9f`; hover stays `var(--cream)`. Keep icons/labels layout unchanged.

- [ ] **Step 4: Warmer, quieter snow.**
  `.snow { opacity: 0.42; filter: sepia(1) saturate(3.8) hue-rotate(-14deg) brightness(0.9); }`

- [ ] **Step 5: Grep check + commit.**
  Run: `grep -nE "#(0d1117|e6edf3|8b949e|aab3bd|d5dde5|d5dbe1|f2f5f8|30363d|454c54|e3a13a|ffc866)|rgba\(0,0,0,0\.(7|75|85)" css/style.css` → Expected: no matches.
  Commit: `git add css/style.css && git commit -m "Warm print: warm components, quieter captions and snow"`

### Task 3: Visual verification

**Files:** None committed (temp CDP script/screenshots in `C:\Users\testb\AppData\Local\Temp\opencode`).

- [ ] **Step 1:** Run `node --check js/custom.js` → Expected: exit 0.
- [ ] **Step 2:** Start a local static server on the repo and capture CDP screenshots via headless Chrome with `Emulation.setDeviceMetricsOverride`: 1920×1080 hero, 1920×1080 scrolled to `#more`, 390×844 hero, 390×844 `#more`. Expected: warm palette, subtle grain, art visible, text readable, no layout shifts.
- [ ] **Step 3:** Evaluate computed styles: `getComputedStyle(document.querySelector('#more')).backgroundColor` is `rgba(0, 0, 0, 0)`; `.overlay` `pointer-events: none`; grain opacity ≤ 0.25. Fix any issue in `css/style.css` and commit.
