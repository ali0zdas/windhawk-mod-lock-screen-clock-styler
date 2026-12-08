# Known Issues and Design Notes

1. **Secure Desktop protection**
   - The mod only targets `LockApp.exe` (`@include LockApp.exe`).
   - It never hooks or injects into `LogonUI.exe` or `winlogon.exe`. Credential entry and the Secure Desktop stay untouched.

2. **XAML objects are UI-thread affine**
   - Every XAML read and write must happen on the lock screen's `Windows.UI.Core.CoreWindow` thread.
   - The mod installs a `WH_GETMESSAGE` hook on that thread, so periodic updates and visual-tree scans run in the correct context.
   - Settings reloads and unload cleanup are dispatched synchronously with a `WH_CALLWNDPROC` hook, a registered window message, and `SendMessageW`. `CoreDispatcher.RunAsync` is not used because queued callbacks can outlive the DLL.

3. **UWP AppContainer permissions**
   - `LockApp.exe` is a UWP process, so external file access is restricted.
   - All custom UI is created in memory with C++/WinRT types (`Grid`, `Border`, `TextBlock`, `Ellipse`, etc.). No external templates or assets are loaded.

4. **YAML parsing of colons in settings text**
   - A `$description` containing a colon (for example `0: fully transparent`) can be parsed as a mapping key.
   - Keep every `$name`, `$description`, and `$options` value quoted with double quotes.

5. **Visual-tree re-creation / duplicate clocks**
   - Windows can rebuild the lock screen tree, including `LockRootGrid` and `MainPageContainer`.
   - The mod rescans every three seconds. If the root changed, it removes the previous clock instance, clears stale element references, and injects exactly one new clock.
   - Only one `CoreWindow` is tracked. Windows 11 normally renders the lock screen clock on the primary display; multi-window setups are not specially handled.

6. **Unload safety**
   - Strong XAML globals and element containers are marked `[[clang::no_destroy]]`.
   - `Wh_ModUninit` stops the worker thread, runs teardown synchronously on the UI thread, unhooks the message hook from that same thread, and only then returns.
   - If the UI thread is unresponsive and synchronous teardown fails, the mod unhooks the message hook and intentionally leaves XAML references alone rather than releasing them from the wrong thread. A process that is still shutting down will reclaim them.

7. **Seconds display defaults (`showSeconds: auto`)**
   - `flip`, `vintage`, `macos`, `appleStencil`, `appleTall`, and `appleRails` default to hiding seconds under `auto` to preserve clean classic lock screen proportions; setting `showSeconds` to `Always Show` enables live seconds on all of them (as a 3rd card on Flip Clocks and `:SS` on Apple/Sonoma styles).
   - Vertical stack styles (`verticalBahnschrift`, `verticalSegoe`, `verticalImpact`) have no seconds row, so `showSeconds` is ignored for them.
   - The settings value is the single source of truth; there is no per-theme seconds memory.

8. **Settings changes and the UI thread**
   - `Wh_ModSettingsChanged` normally blocks until the UI thread has reloaded settings and rebuilt the clock.
   - If the synchronous dispatch fails, the change is deferred to the next UI tick instead of mutating XAML state from the Windhawk thread.
