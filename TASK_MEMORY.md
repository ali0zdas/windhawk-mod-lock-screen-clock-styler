# Task Memory

## Current snapshot

- **Mod:** Lock Screen Clock Styler (`lock-screen-clock-styler.wh.cpp`)
- **Version:** v3.1.0 (Development / Ready for lock screen test)
- **Active Branch:** `main`
- **Locales Supported:** 14 languages fully localized
- **Active Community Issue:** #2 (Custom fonts & text shadow toggle)

## Key milestones & decisions

1. v3.0.0 PR #7027 merged & refactored; per-theme grouped settings + 14-locale polish applied.
2. v3.1.0 implemented:
   - Live seconds (`HH | MM | SS`) added for Modern & Classic Flip Clocks (equal-sized 3rd card when `showSeconds` is `on`).
   - Three new Apple-inspired vector clock styles (`appleStencil`, `appleTall`, `appleRails`) built purely with C++/WinRT `PathGeometry` (no external font dependencies).
   - Shared GPU-accelerated `Windows.UI.Composition` Liquid Glass engine (`D2D1GaussianBlur` + `D2D1Saturation` + specular rim + `DropShadow`) applied to all 3 Apple styles and Minimalist Sonoma (`liquidGlass` default `-1` → `40` on Sonoma, `75` on Apple styles).
   - Adjustable vertical stretch (`100%–240%`) and stroke weight (`fontWeight`) for `appleTall`.
3. Backward compatibility preserved: all existing flat keys and `minimalistSettings` YAML paths kept intact.

## Next steps

- [ ] User manual verification on Windows 11 lock screen (`Win + L`) across all new & updated styles.
- [ ] Finalize Apple theme display names & capture updated screenshots for README before release.
