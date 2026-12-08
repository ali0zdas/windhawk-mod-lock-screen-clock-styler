# CASE-005: Dizüstü Bilgisayar Uykudan Uyandıktan Sonra Siyah Arka Plan Oluşması

- **Durum:** Kapalı (Closed / Çözüldü)
- **GitHub Issue:** [#1](https://github.com/ali0zdas/windhawk-mod-lock-screen-clock-styler/issues/1)
- **Açılış Tarihi:** 2026-11-04
- **Bildiren:** `nbaib`

---

## 1. Sorun Özeti
Dizüstü bilgisayar uyku modundan uyandıktan sonra kilit ekranında siyah arka plan oluşması.

## 2. Yapılan İşlem ve Çözüm
- Uyku/uyanma (`SuspendResumeCallback`) ve ekran durumu (`GUID_CONSOLE_DISPLAY_STATE_LOCAL`) bildirimleri ile uyanma sonrası gecikme/throttle mekanizması düzeltildi (bkz. commit `6bccb5b`: `fix: correct display state GUID, guard date fallback, and optimize UI tick throttle`).
- Issue kapatıldı.
