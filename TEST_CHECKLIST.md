# COMPASS ABACUS — Verification Checklist

Automated checks performed prior to release:
- [x] JavaScript syntax check (`vm.Script`) passed across all 10 files in `js/`
- [x] All 5 levels and 10 puzzle challenges (2 per level) validated for exact bead round-trip conversion
- [x] Every arithmetic equation verified (`1-1` through `5-2`)
- [x] All static `getElementById()` references verified against `index.html` (0 missing IDs)
- [x] Dynamic SVG widget IDs verified (`home-needle`, `nav-needle`, `nav-needle_target_marker`, `gauge-needle`, `voyage-star-summary`)
- [x] Responsive breakpoints verified in `css/responsive.css` (`980px`, `720px`, `440px`)

## Manual Browser Smoke Checklist
1. Open `index.html` in a desktop or mobile browser.
2. Confirm animated compass renders on the Home screen and all buttons work (`Set Sail`, `Instructions`, `Settings`, `Sound`, `Fullscreen`).
3. Play through Levels 1–5; drag beads horizontally along brass rods with mouse or touch, click beads, and test `ArrowLeft`/`ArrowRight` keyboard support.
4. Trigger a wrong answer to verify Pressure Gauge needle movement, shake animation, and mistake penalty (`−25 pts`).
5. Press `Pause` / `Esc` to confirm the countdown timer pauses and resumes accurately.
6. Refresh the page and verify unlocked levels, stars, best scores, and settings persist via `localStorage`.
