# Lock Screen Clock Styler — Architecture

## 1. Overview

This Windhawk mod restyles the Windows 11 lock screen clock, date capsule, battery telemetry, and lock screen widgets inside `LockApp.exe`. It builds every visual in memory with C++/WinRT and injects it into the lock screen visual tree from the lock screen's own UI thread.

There is no XAML Diagnostics TAP (`InitializeXamlDiagnosticsEx`) and no `CoreDispatcher.RunAsync` usage.

## 2. Process and security boundaries

- **Target process:** `LockApp.exe` only (`@include LockApp.exe`).
- **Never touched:** `LogonUI.exe` and `winlogon.exe` (Secure Desktop). Credential entry and authentication remain outside the mod's reach.
- **Stack:**
  - C++/WinRT and the Windows UI XAML runtime (`Windows.UI.Xaml.dll`).
  - Windhawk API (`windhawk_api.h`, `windhawk_utils.h`, `Wh_Log`).
  - Win32 message hooks (`WH_GETMESSAGE`, `WH_CALLWNDPROC`) for thread discovery and dispatch.
  - In-memory XAML construction with `wuxc::Grid`, `wuxc::Border`, `wuxc::TextBlock`, `wuxs::Ellipse`, and related types.

## 3. UI-thread discovery and injection

1. `Wh_ModInit` loads settings, registers a private window message, creates a stop event, and starts a worker thread.
2. The worker enumerates top-level windows in the current process until it finds a `Windows.UI.Core.CoreWindow`.
3. It installs a thread-specific `WH_GETMESSAGE` hook on that window's thread.
4. The worker posts `WM_NULL` every 500 ms. The hook runs on the lock screen UI thread, throttles work to 500 ms (seconds visible) or 1000 ms (seconds hidden), and calls `Window::Current().Content()`.
5. A recursive `VisualTreeHelper` walk finds the root grid and the stock clock/widget elements.
6. The mod hides the requested elements, builds the selected clock, and appends it to `LockRootGrid` (or `MainPageContainer` when that is the only root available).

The hook is the only place where XAML is touched during normal operation.

## 4. Lock screen visual tree map (Windows 11 LockApp)

- **Root containers:** `LockRootGrid` → `MainPageContainer`
- **Clock/date container:** `TimeAndDatePanel`
  - Clock: `Time` (`TextBlock`)
  - Date: `Date` (`TextBlock`)
- **Widget/weather containers:** `AdaptiveCardDetailContainer`, `DetailTextPanel`, `LockWidgetCanvas`
- **Status elements:** `BatteryPercentageTextBlock`, `NetworkStatusBaseText`, `NetworkStatusOverlayText`

`LockRootGrid` is preferred when both root candidates exist, so the clock is appended to the innermost lock screen grid.

## 5. Lifecycle

### Attach and rescan

- On the first tick, `AttachToTree` walks the current visual tree.
- A full rescan runs every three seconds, and immediately when the root or clock reference is missing.
- If the root changed, the old clock is removed, strong references are cleared, and the new root is adopted.
- The clock is only rebuilt when it is missing or detached. Otherwise only the time/date text is refreshed.

### Default element visibility

- `TimeAndDatePanel`, `Time`, and `Date` are tracked separately from widget elements.
- Before hiding an element, the mod saves `ReadLocalValue(VisibilityProperty)` and whether the value was set at all.
- Restore uses `SetValue` for a saved local value and `ClearValue` for an unset value, so Windows bindings and visual states are not overwritten.
- Only elements that this mod actually hid are tracked. Stale entries are pruned on every scan.

### Settings changes

- `Wh_ModSettingsChanged` does not touch XAML directly.
- It installs a temporary `WH_CALLWNDPROC` hook on the lock screen UI thread, sends a registered message with `SendMessageW`, and waits for the hook procedure to finish.
- `RebuildOnUiThread` reloads settings, restores the stock elements, removes the old clock, and reattaches.
- If the synchronous dispatch fails, a `g_settingsDirty` flag makes the next UI tick retry.

### Unload

1. `Wh_ModUninit` signals the worker stop event and joins the worker.
2. It runs `TeardownOnUiThread` synchronously on the UI thread with the same `WH_CALLWNDPROC` mechanism.
3. Teardown unhooks the `WH_GETMESSAGE` hook from the UI thread, restores default element visibility, removes the clock, and clears strong references.
4. Strong XAML globals and element containers are marked `[[clang::no_destroy]]`, so CRT static destructors never release XAML objects at process exit.

## 6. Rendering and caching

- A `TimeCache` stores the last rendered hour, minute, second, AM/PM state, date, and battery values to avoid redundant DirectWrite passes.
- The date cache is updated even when the active style has no date capsule; this prevents Sonoma from reformatting the date on every tick.
- The AM/PM cache is updated even when the style embeds AM/PM in its main text; this keeps dirty checking effective for Sonoma and Aura.
- The pixel style updates only the dots whose digit value changed.

## 7. Components

- **Flip clock:** two (or three when `showSeconds` is enabled) acrylic frosted cards with a horizontal split seam and rounded corners.
- **Vintage flip clock:** matte charcoal flap cards with ivory digits, hinge clips, a split seam, and an optional 3rd seconds card.
- **Sonoma & Apple Liquid Glass styles (`macos`, `appleStencil`, `appleTall`, `appleRails`):** clean typography and custom vector `PathGeometry` digits rendered through a shared `Windows.UI.Composition` Liquid Glass pipeline (D2D1 Gaussian blur + saturation backdrop refraction, diagonal specular fill gradients, crisp rim strokes, and alpha-masked drop shadows), with adjustable vertical stretch and stroke thickness.
- **Cyberpunk:** obsidian chassis, acid-yellow and magenta brackets, telemetry bar, pulsing `//` separators.
- **Retro pixel:** 7×11 dot-matrix digits with active/inactive dot brushes.
- **Default only:** keeps the stock clock and optionally hides widgets.

## 8. Limitations

- The mod tracks the first `Windows.UI.Core.CoreWindow` in the process. Windows 11 normally renders the lock screen clock on the primary display.
- The lock screen UI thread must be responsive for synchronous settings change and teardown. If it is not, updates are deferred or XAML references are intentionally left for process exit.
- `showSeconds` is ignored for the 2-row vertical stack styles (`verticalBahnschrift`, `verticalSegoe`, `verticalImpact`) because those layouts have no seconds row.
