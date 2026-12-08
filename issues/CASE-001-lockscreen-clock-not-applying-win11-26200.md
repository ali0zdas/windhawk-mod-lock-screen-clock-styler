# CASE-001: Kilit Ekranında Özel Saat Stilinin Uygulanmaması (`Win + L`)

- **Durum:** Yanıt Bekleniyor (Awaiting User Feedback / Verbose Logs)
- **İlk Bildirim Tarihi:** 2026-11-12
- **Kanal:** E-posta
- **Mod Sürümü:** Lock Screen Clock Styler `v0.6.0`
- **Hedef Süreç:** `LockApp.exe`
- **İşletim Sistemi:** Windows 11 Build `26200.9457` (Canary / Insider)

---

## 1. Sorun Özeti
Kullanıcı modun etkin ve `LockApp.exe` hedefli olmasına rağmen `Win + L` ile kilit ekranına geçildiğinde varsayılan Windows 11 saatinin görünmeye devam ettiğini, seçtiği özel temanın uygulanmadığını bildirdi.

---

## 2. Toplanan Veriler ve İnceleme Bulguları
Kullanıcıdan alınan ek bilgiler ve ekran görüntüleri (`C:\Users\HP\Desktop\mod issue mail docs\2.png` - `5.png`) incelendi:

- **Windows Sürümü:** `Build 26200.9457`
- **Mod Ayarları (`4.png`):**
  ```json
  {"clockStyle":"pixel","timeFormat":"24h","showSeconds":1,"glassOpacity":45,"clockFontSize":140,"verticalOffset":0,"clockAlignment":"auto","hideDefaultWidgets":0,"hideDefaultClock":1,"showDateCapsule":1,"showBatteryStatus":1}
  ```
- **Süreç Listeleri (`4.png`, `5.png`):** Özel inclusion/exclusion listesi boş, varsayılan liste devre dışı bırakılmamış.
- **Log Durumu (`4.png`):** Windhawk ayarlarında **Debug logging** seçeneği `None` olarak bırakılmış. Bu nedenle kullanıcı log sekmesinde kritik hata görmediğini belirtmiş olsa da modun iç izleme kayıtları (`Wh_Log`) loglara yansımamış.

---

## 3. İletişim Geçmişi ve Önerilen Çözüm Adımları

### 1. Yanıt (2026-11-12)
- İlk mailde ekran görüntüleri eklenmediği için nazikçe ekran görüntüleri, `winver` build bilgisi ve log çıktısı istendi.

### 2. Yanıt (2026-11-12)
Kullanıcıya sırasıyla şu adımlar önerildi ve ek sorular soruldu:
1. **Windhawk'ı Tamamen Yeniden Başlatma:** Sistem tepsisindeki (system tray) Windhawk simgesine sağ tıklayıp **Exit** ile çıkış yapıp uygulamayı yeniden başlatmak.
2. **`LockApp.exe` veya Bilgisayarı Yeniden Başlatma:** Görev Yöneticisi → Ayrıntılar (`Details`) sekmesinden askıda kalabilecek `LockApp.exe` sürecini sonlandırmak (veya doğrudan PC'yi yeniden başlatmak), ardından `Win + L` ile test etmek.
3. **Modu Kaldırıp Yeniden Yükleme:** Windhawk üzerinden **Remove** ile modu kaldırıp, Windhawk'ı yeniden başlattıktan sonra modu temiz şekilde tekrar kurmak.
4. **Durum ve Çakışma Soruları:**
   - Mod kurulumdan beri hiç mi çalışmadı, yoksa sonradan mı bozuldu?
   - Kilit ekranı, oturum açma arayüzü veya kabuk (shell) bileşenlerini değiştiren başka bir Windhawk modu kullanılıyor mu?
5. **Son Çare — Debug Log Toplama:** Yukarıdaki adımlar sonuç vermezse **Debug logging** ayarının **Verbose** (veya **Log all**) yapılarak kaydedilmesi, `Win + L` sonrası **Advanced → Show log output** çıktısının paylaşılması istendi.

---

## 4. Sonraki Adımlar
- Kullanıcıdan gelecek geri bildirim ve (sorun devam ederse) Verbose log çıktısı bekleniyor.
- Log çıktısında `FindCoreWindow`, `SetWindowsHookEx(WH_GETMESSAGE)` veya XAML ağaç yapısında Build `26200.9457` kaynaklı bir kırılma görülürse mod tarafında uyumluluk güncellemesi yapılacak.
