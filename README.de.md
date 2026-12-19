<div align="center">

# 📚 PDF-Bibliothek

### Dein Google Drive ist eine graue Tabelle. Es sollte ein Bücherregal sein.

**Die PDF-Bibliothek fragt einmal — dann öffnet sie sich automatisch, nur wenn du zustimmst** —
deine Dateien als Bücher im Regal, Cover zeigen den Inhalt, in deiner
Sprache, in einem Theme, das sich nach dir anfühlt. Kostenlos, privat,
kein Konto, kein Tracking.

[English](README.md) · [العربية](README.ar.md) · **Deutsch** ·
[Datenschutz](PRIVACY.md) · [📸 Bebilderte Anleitung](docs/INSTALL_GUIDE.md)

![Gaming-Theme](docs/images/theme-gaming.png)

| Anime — Sakura-Nacht | PC-Gaming-Neon | Klassische Bibliothek |
| --- | --- | --- |
| ![Anime-Theme](docs/images/theme-anime.png) | ![Gaming-Theme](docs/images/theme-gaming.png) | ![Klassisches Theme](docs/images/theme-classic.png) |

</div>

## Die PDF-Krise ist echt

Du kennst das Gefühl: Hunderte PDFs — Bücher, Verträge, Rechnungen,
Behördenbriefe, Lernmaterial — begraben in Drives grauen Zeilen. Die
Dateien existieren. Eine zu finden fühlt sich wie ein Behördengang an:
scrollen, blinzeln, die falsche `scan_final_v2.pdf` öffnen, wiederholen.

Diese Erweiterung begann als eigene Idee von Abdul Rahman Ayash, aus seinem
eigenen Problem: ein persönlicher Schatz an PDF-Dateien, der in Google
Drive praktisch verloren ging. Die PDF-Bibliothek stellt denselben Schatz
als sichtbare Bücher ins Regal — **ohne eine einzige Datei zu verschieben,
umzubenennen oder zu löschen.** Du findest Dinge mit den Augen, nicht durch
Öffnen von zehn PDFs.

## Was du bekommst

- **⚡ Öffnet sich von selbst** — Drive betreten, und deine Bibliothek ist
  schon da, mit gespeichertem Theme und Sprache. Lieber normales Drive?
  **✕** drücken, und sie bleibt auf dieser Seite weg; jederzeit über
  **📖 Meine Bibliothek** wieder öffnen. Auto-Start lässt sich unter
  „Themes & anpassen“ ausschalten.
- **🗂️ Regale nach Kategorie** — Ordner, Religion, Bücher & Lernen,
  Immobilien, Geld & Bank, Behördenbriefe, PDFs, Bilder, Medien,
  Dokumente — aus Dateinamen klassifiziert, mit Zählern, Sofortsuche,
  Filtern, Sortierung und klickbarer **Bibliothekskarte**.
- **🖼️ Cover aus dem Dateiinhalt** — jedes Buch zeigt eine Miniatur aus
  seinem Inhalt (erste Seite / Bild), mit größerer Hover-Vorschau; fehlt
  sie, erscheint ein elegantes generiertes Cover.
- **🏷️ Dateityp-Icons auf einen Blick** — PDF, Word, Excel, PowerPoint,
  Bild, Video, Audio, Archiv, Code, Formular, E-Book… jeder Typ hat sein
  eigenes originales Icon, seine Farbe und sein Erweiterungs-Label auf der
  Karte, und das Abzeichen formt sich mit jedem Theme um (Neon-Sechseck
  bei Gaming, weicher rosa Ring bei Anime, doppelter Goldrahmen bei
  Klassisch). Im Geist von VS Code / Material Icon Theme, aber jede Form
  ist originales, per Code gezeichnetes SVG.
- **🎨 11 Themes mit echter Identität — kein Farbwechsel.** Jedes Theme
  zeichnet die ganze Szene neu und formt die Möbel um: Anime-Sakura-Nacht
  mit Mond, fallenden Blütenblättern, Pagode und Neonstadt;
  PC-Gaming-Perspektivraster, Skyline und HUD-Ring; Kino-Filmstreifen und
  Vorhänge; Kinder-Regenbogen und Ballons; klassische Bogenfenster und
  Buchrücken; Nacht-Polarlicht und Kiefern… Kartenecken, Buchrücken,
  Ordnerlaschen, Icon-Formen, Regalbretter, Buttons und Titel ändern sich
  mit jedem Theme.
- **🖼️ Eigenes Hintergrundbild** — dein Foto oder ein Lieblings-Animebild
  als Bibliothekshintergrund, mit Reglern für Deckkraft und Unschärfe und
  Entfernen per Klick. Es wird lokal verkleinert und **nur auf deinem
  Gerät** gespeichert; es wird nie auf einen Server hochgeladen. (Du bist
  für die Rechte an deinem Bild verantwortlich.)

  ![Eigenes Hintergrundbild](docs/images/theme-custom-bg.png)
- **🌍 Drei Sprachen, automatisch nach Gerät** — العربية (RTL), English,
  Deutsch. Beim ersten Start wird die Browser-/Gerätesprache erkannt
  (`ar*` → Arabisch, `de*` → Deutsch, sonst Englisch); deine manuelle Wahl
  gewinnt danach immer und wird gespeichert. Gemischte Dateinamen werden
  mit korrekter Richtung dargestellt.
- **🎛️ Mach es zu deinem** — Kartengröße, Dichte, Regalreihenfolge (Bücher
  zuerst / Arbeit zuerst / Spaß zuerst), Miniaturen, Animationen,
  Auto-Start an/aus.
- **📖 Ein PDF-Reader, der sich wie ein Buch öffnet** — Cover, klickbares
  Inhaltsverzeichnis aus PDF-Lesezeichen, Doppelseiten, Volltextsuche,
  Papier-/Hell-/Nachtmodus, Lesefortschritt, letzte Seite wird gemerkt.
  Optional können PDF-Links im Web in diesem Reader öffnen — das ist
  **Opt-in**: Es fragt Website-Zugriff nur an, wenn du es im Popup
  einschaltest, und Ausschalten entfernt die Berechtigung.
- **🔒 Privat per Design (DSGVO-freundlich)** — keine Konten, keine
  Server, keine Analyse, kein Tracking, keine Cookies, kein Remote-Code,
  keine Datensammlung. Minimal-Berechtigungen: Standardmäßig erreicht die
  Erweiterung nur `drive.google.com`. Alles läuft lokal in deinem Browser,
  nur Ansicht. Details in [PRIVACY.md](PRIVACY.md).

## Installation in einer Minute (kostenlos, Entwicklermodus)

**📸 [Bebilderte Schritt-für-Schritt-Anleitung mit roten Kreisen und Pfeilen](docs/INSTALL_GUIDE.md)**
(Deutsch / English / العربية) — oder die Kurzversion:

1. Repository als ZIP herunterladen und entpacken.
2. `chrome://extensions` in Chrome öffnen.
3. **Entwicklermodus** einschalten (oben rechts).
4. **Entpackte Erweiterung laden** und den Ordner mit `manifest.json` wählen.
5. Google Drive öffnen — eine einmalige Frage erscheint: **Immer automatisch öffnen?** Ja = öffnet bei jedem Drive-Besuch, Nein = manuell über „Meine Bibliothek“. Entscheidung jederzeit unter Themes & anpassen änderbar. ✕ für
   normales Drive, 📖 **Meine Bibliothek** zum Zurückkommen.

> Den Ordner an seinem Platz lassen — Chrome lädt die Erweiterung von dort.

![Bibliothek öffnet automatisch](docs/images/guide-08-library-auto.png)

## Ehrliche Grenzen

- Zeigt die aktuell in der Drive-Seite geladenen Elemente; in Drive
  scrollen lädt mehr, dann Aktualisieren drücken.
- Kategorien und Dateitypen werden aus Dateinamen/Erweiterungen geraten —
  selten landet eine Datei im falschen Regal oder bekommt ein generisches Icon.
- Miniaturen hängen davon ab, was Google Drive für die Datei erzeugt hat.
- Auto-Start gilt für Drive-Ordner-Seiten (`/drive…`), nicht für die
  Vorschau einer einzelnen Datei. Schließen lässt dich im normalen Drive,
  bis du wieder öffnest oder die Seite neu lädst.
- Gescannte PDFs ohne eingebetteten Text sind anschaubar, aber nicht
  durchsuchbar (kein OCR).
- Eigene Hintergrundbilder sind auf 10 MB pro Datei begrenzt und werden
  vor dem lokalen Speichern verkleinert; sehr große Bilder können bei
  vollem Browser-Speicher abgelehnt werden.
- Das Abfangen von PDF-Links ist aus, bis du es einschaltest und
  Website-Zugriff erteilst; manche login-geschützten PDFs müssen
  heruntergeladen und lokal geöffnet werden.

## Datenschutz & Berechtigungen (Kurzfassung)

Keine Daten werden gesammelt, gesendet, synchronisiert oder verkauft — es
gibt keinen Server, an den sie gehen könnten. Einstellungen, dein
Hintergrundbild und Lesepositionen leben nur im lokalen Speicher deines
Browsers. Standardmäßig erreicht die Erweiterung nur `drive.google.com`;
breiter Website-Zugriff ist eine optionale Berechtigung allein für das
optionale Abfangen von PDF-Links. Die vollständige, verständliche
Erklärung steht in [PRIVACY.md](PRIVACY.md) (Deutsch / English / العربية).

## Urheberrechtshinweis (Hintergründe & Icons)

Die eingebauten Theme-Szenen und Dateityp-Icons sind **originale, per Code
generierte Grafiken** (lokal gezeichnetes SVG/CSS) — keine geschützten
Figuren, Logos oder Bilder aus Anime, Spielen, Filmen oder Icon-Paketen.
Wenn du ein **eigenes Hintergrundbild** setzt, bist du für dessen Rechte
verantwortlich: Nutze nur Bilder, die dir gehören oder die du nutzen
darfst. Dein Bild bleibt im lokalen Speicher deines Browsers auf deinem
Gerät, wird nie auf einen Server hochgeladen und von der Erweiterung nicht
geteilt oder veröffentlicht.

## Mitwirken

Issues und Pull Requests sind willkommen — besonders: bessere
Namens-Klassifizierung für deine Sprache, neue originale Theme-Szenen und
Drive-Layout-Änderungen, die die Element-Erkennung brechen. Architektur,
Berechtigungs-Begründungen, Speichergrenzen und Testanleitung stehen in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md); jsdom-Simulationstests liegen
in `tests/` (`cd tests && npm install && npm test`). Vanilla JS/CSS ohne
Build-Schritt — lies den Code, er ist zum Prüfen gemacht.

## Credits

Von **Abdul Rahman Ayash** (عبدالرحمن عياش), erstellt in Zusammenarbeit mit **Muse**.

Wenn dich die Bibliothek vor grauen Drive-Zeilen rettet, hilft ein ⭐ Stern
anderen mit derselben PDF-Krise, sie zu finden. Kein Druck — sie zu nutzen
und einem Freund zu erzählen, der in PDFs ertrinkt, hilft genauso.

## Lizenz & Haftungsausschluss

[CC BY-NC 4.0](LICENSE) — kostenlos für Lernen, Hobby und private Nutzung, mit Namensnennung von Abdul Rahman Ayash (erstellt mit Muse). **Kommerzielle Nutzung, Verkauf und gewinnorientierte Weiterveröffentlichung sind verboten.** Bereitstellung „wie
besehen“, ohne jegliche Gewährleistung; Nutzung auf eigene Verantwortung.
Der Autor haftet nicht für Schäden oder Datenverlust. Die Erweiterung
ändert nur die Darstellung; sie löscht, verschiebt oder verändert keine
Dateien. Keine Verbindung zu Google.
- **3.4.2:** Der Reader prüft vor dem Öffnen die `%PDF`-Signatur und den Content-Type; Drive-/Docs-Links werden nie abgefangen, und bei einer Login-/HTML-Seite erscheint eine klare Schaltfläche „In Drive / Original-Link öffnen“ statt der Sackgasse „Invalid PDF structure“.
- **3.5.0:** Start-Button zur Drive-Wurzel, detaillierte Bibliothekskarte mit allen sichtbaren Ordnern, schärfere w720-Cover (fast leere erste Seiten erhalten ein generiertes Cover), Englisch als Basissprache mit Gerätesprache, zentrierter eigener Hintergrund, Ordnernavigation bleibt in der Bibliothek, Drive-Bereiche (Meine Ablage, Für mich freigegeben, Zuletzt, Markiert, Papierkorb) und automatisches progressives Laden aller erreichbaren Elemente mit echtem Zähler. Ehrliche Grenze: ohne Drive-API/OAuth (bewusst nicht angefordert) werden Elemente aus dem gesammelt, was Drive selbst in der Seite lädt.
