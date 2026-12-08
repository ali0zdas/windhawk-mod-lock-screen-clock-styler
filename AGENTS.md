# Windhawk Mod Geliştirme Kuralları (AGENTS.md)

## 1. Operasyonel Kısıtlar
- Windhawk modları daima Windhawk mod şablonu formatına (`// ==WindhawkMod== ... // ==/WindhawkMod==`) tam uyumlu olmalıdır.
- Kod C++20 / C++17 standartlarında yazılmalı, MinGW-w64 ve Clang derleyicileriyle hatasız derlenebilecek şekilde bağımlılıklar (`@compilerOptions`) eksiksiz tanımlanmalıdır.
- `Wh_ModInit`, `Wh_ModUninit` ve `Wh_ModSettingsChanged` yaşam döngüleri titizlikle korunmalı, thread güvenliğine ve RAII prensiplerine uyulmalıdır.
- Tüm loglama işlemleri `Wh_Log` üzerinden yapılmalıdır.
- Kod içi yorum satırları ve geliştirme dili tamamen İngilizce (English) olmalıdır.

## 2. Çok Dilli Yerelleştirme Standartları
- Yeni bir ayar (`setting`), seçenek veya özellik eklendiğinde/değiştirildiğinde; modun desteklediği 14 dilin tamamında (`en`, `tr-TR`, `zh-CN`, `zh-TW`, `ja-JP`, `ko-KR`, `de-DE`, `es-ES`, `pt-BR`, `fr-FR`, `it-IT`, `pl-PL`, `ru-RU`, `uk-UA`) ilgili alanların (`$name:<locale>`, `$description:<locale>`) yerelleştirmeleri eşzamanlı olarak eklenmeli ve güncellenmelidir.
- Tema adları (`$options` etiketleri), ekran görüntüsü ve mod tanıtımlarındaki marka bütünlüğünü korumak adına tüm dillerde orijinal adlarıyla (İngilizce) bırakılmalıdır.
- Yerelleştirmelerde hedef dilin resmi Windows arayüz terminolojisine (özellikle Tayvan `zh-TW` ve Anakara `zh-CN` terim farklılıklarına) titizlikle uyulmalıdır.
