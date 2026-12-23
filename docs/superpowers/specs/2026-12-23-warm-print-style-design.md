# Warm print restyle — short design

## Intent
Structure stays as it is (hero + `#more` with stack / github / music). The current graphics feel lifeless because cool GitHub-dark neutrals fight the warm sepia Nene art, gold is flat, and the micro-typography/ornaments read as generic. Goal: make the graphics feel warm, tactile and authored — a black/gold "printed zine" take on the current layout.

## Goals / non-goals
- Goals: warm ink/paper palette derived from the duotone art; subtle print grain over the fixed backgrounds; warm vignette; amber gold used as ink; consistent warm neutrals for all secondary text, lines and icons; calmer captions.
- Non-goals: no layout/structure/copy changes, no new fonts or images, no background re-bake, no new features or motion. Keep: black/gold, JetBrains Mono, centered hero, large role line, visible art, transparent `#more`, full-page snow.

## Approaches considered
1. **Warm print (chosen)** — fixes the root cause (cold palette + flat texture) with the lowest risk; keeps the calm structure.
2. Film still — brighter art, frame, corner metadata, 35mm grain. More atmospheric, but frame/corners add chrome that fights minimalism.
3. Ink & gold — halftone dots, brush underline, brackets. Most character, but easy to over-decorate.

## Design (calls I made)
- Tokens: `--bg #0c0906`, `--bg-deep #060403`, `--gold #d9a24e`, `--gold-bright #efbf72`, `--gold-soft rgba(217,162,78,.45)`, `--cream #f2e8d5`, `--muted #b6a88f`. Replace hard-coded cool grays (`#8b949e`, `#aab3bd`, `#d5dde5`, `#d5dbe1`, `#f2f5f8`, `#e6edf3`, `#30363d`, `#454c54`) with warm equivalents.
- Overlay: warm radial vignette `rgba(14,10,6,.42) → .62 @58% → rgba(7,5,3,.88)`; print grain (SVG feTurbulence noise, ~0.22 opacity, overlay blend) on `.overlay::after` so it covers both screens, sits over art but under text.
- Text shadows: warm black `rgba(6,4,2,.8)`.
- Divider: thin solid warm rules instead of fading gradients, keep small `✦`.
- Micro-typography: social/stack captions switch from uppercase tracked 10–11px to normal case 11–12px, letter-spacing `.02em`; icons/labels structure unchanged. Role line sizes unchanged.
- Recolor everything else warm: preloader bg + spinner, scrollbar, selection, footer, stats, player controls/track/focus, hover states. No glow.
- Snow: adjust warm-dust filter/opacity (~0.42) so it reads as amber dust, not white bokeh.

## Files & verification
- Touches `css/style.css` only (HTML/JS unchanged).
- Verify with CDP screenshots: 1920×1080 hero + scrolled `#more`, 390×844 hero + `#more`; check readability, visible art, subtle grain.
