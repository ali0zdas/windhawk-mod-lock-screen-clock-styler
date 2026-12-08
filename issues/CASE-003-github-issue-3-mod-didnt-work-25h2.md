# CASE-003: Modun Çalışmaması (`mod didnt work` — Windows 11 25H2 Build 26200)

- **Durum:** Açık (Open — Araştırılıyor / `CASE-001` ile ilişkili)
- **GitHub Issue:** [#3](https://github.com/ali0zdas/windhawk-mod-lock-screen-clock-styler/issues/3)
- **Açılış Tarihi:** 2026-11-10
- **Bildirenler:** `nguyenaltgoesbruh-creator` (açan), `digitalikert` (detaylı teknik yorum)
- **Mod Sürümü:** `v0.6.0`
- **İşletim Sistemi (digitalikert):** Windows 11 Home, version 25H2 (OS Build `26200.7462`)

---

## 1. Sorun Özeti
Mod Windhawk'ta yüklü ve etkin olmasına rağmen kilit ekranı saati varsayılan Windows 11 saati olarak kalıyor; stil, font boyutu ve diğer ayar değişiklikleri etki etmiyor.

## 2. `digitalikert` Tarafından Paylaşılan Kritik Bulgular (2026-11-10)
- **Sistem:** Windows 11 Home 25H2 (`Build 26200.7462`), diğer Windhawk modları sorunsuz çalışıyor.
- **Denenenler:**
  - `LockApp.exe` hem mod özel hem de global Windhawk process inclusion listesine eklendi.
  - Çakışabilecek diğer modlar devre dışı bırakıldı.
  - Detaylı debug logging açıldı — **hiçbir mesaj görünmedi**.
  - Microsoft DebugView ile test edildi — **Windhawk ile ilgili hiçbir mesaj yakalanmadı**.
  - **Kritik Bulgu:** Ekran kilitliyken dahil 40 saniye boyunca PowerShell üzerinden `LockApp.exe` süreci izlendi — **`LockApp.exe` süreci hiç tespit edilmedi!**
  - Buna rağmen kilit ekranı normal şekilde çalışıyor ve PIN giriş ekranından önce varsayılan saat ve tarihi gösteriyor.

## 3. Teknik Hipotezler ve Araştırılacaklar
`CASE-001` (Build `26200.9457`) ile aynı Windows 11 `26200` (25H2) dalında yaşanıyor olması dikkat çekici:
1. **Yeni Kilit Ekranı Süreci / Web veya Shell Hosting:** Windows 11 25H2 (`26200`) bazı sistemlerde veya yapılandırmalarda kilit ekranı `LockApp.exe` yerine farklı bir süreç (`LogonUI.exe`, `ShellExperienceHost.exe` veya yeni bir Lock Screen host süreci) üzerinden mi çiziliyor?
2. **Süreç İzleme Yetkisi / Oturum İzolasyonu:** `LockApp.exe` farklı bir oturumda veya korumalı süreç olarak çalıştığı için kullanıcının PowerShell scripti görmemiş olabilir mi, yoksa gerçekten hiç başlatılmıyor mu?
3. **Windhawk Enjeksiyon Kapsamı:** `@include LockApp.exe` dışındaki bir süreç hedeflenmesi gerekiyor mu veya Windhawk servis ayarlarında (kritik sistem süreçleri / global exclusion) bir engel mi var?

## 4. Sonraki Adımlar
- Kullanıcıya hangi PowerShell komutuyla izlediğini sormak ve `LogonUI.exe` / çalışan tüm süreçleri (`tasklist` veya Process Explorer ile) kontrol etmesini istemek.
- Windows 11 25H2 Build `26200`'de kilit ekranını render eden sürecin değişip değişmediğini doğrulamak.
