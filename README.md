# Ingenieurbüro Demidko

Zweisprachige Website für Sondermaschinenbau, Automatisierung und Retrofit. Node.js erzeugt die deutsche und englische Fassung als statische HTML-Seiten. Für den Build werden keine npm-Pakete benötigt.

## Lokal ansehen

```powershell
npm.cmd run dev
```

Die Vorschau läuft unter [localhost:4173](http://127.0.0.1:4173/). Nach Text- oder Layoutänderungen den Build erneut ausführen und die Seite neu laden. Für eine vorhandene Ausgabe startet `npm.cmd run preview` nur den HTTP-Server. Die Vorschau per HTTP lädt die lokale Jost-Schrift zuverlässig.

```powershell
npm.cmd run build
```

Das Verzeichnis `dist/` enthält die vollständige Website und wird bei jedem Build neu erzeugt. Für die spätere Veröffentlichung den Inhalt von `dist/` auf einen statischen Webhost übertragen. Die bestehenden deutschen Einstiegspfade wie `/leistungen.html` und `/galerie.html` sind vorhanden. Die Produktionsdomain für Canonicals und Sitemap steht in `src/content/office.mjs`.

## GitHub Pages

Die [öffentliche Vorschau](https://ruslanlomaka.github.io/demidko-website/) wird aus dem Stammverzeichnis des Branches `codex/pages` veröffentlicht. Für einen neuen Stand `DEMIDKO_SITE_URL` beim Build auf die Vorschau-URL setzen und den Inhalt von `dist/` auf diesem Branch veröffentlichen. Die Datei `.nojekyll` dort beibehalten, damit GitHub Pages die HTML-Dateien direkt ausliefert. Der Quellcode liegt auf `main`.

## Aufbau

| Ort | Inhalt |
| --- | --- |
| `src/content/de.mjs` und `en.mjs` | Seiten- und Navigationstexte |
| `src/content/projects.json` | Projekte und Anwendungsbeispiele mit deutschen und englischen Texten |
| `src/content/office.mjs` | Kontaktdaten und Bildgrößen der redaktionellen Seiten |
| `src/templates/` | Gemeinsames Layout und Seitentypen |
| `public/assets/` | CSS, lokale Schrift und optimierte Bilder |
| `scripts/` | Build, lokale Vorschau und Aufbereitung der Quellenbilder |

Ein neuer Eintrag in `projects.json` erzeugt je eine deutsche und englische Detailseite und eine Karte in der Projektübersicht. Die Startseite zeigt die ersten drei Einträge. `slug` bleibt nach Veröffentlichung stabil. Das Feld `image` nennt den gemeinsamen Dateinamen, die aufsteigend sortierten Breiten und die Höhe des größten Bildes. Die Varianten liegen unter `public/assets/images/` und heißen beispielsweise `maschinenumbau-640.webp` und `maschinenumbau-1200.webp`. Für jedes Projekt ist der deutsche und englische Bildnachweis unter `source` erforderlich. Der Build prüft die Projektangaben und die benötigten Dateien, bevor er die bisherige Ausgabe ersetzt.

## Quellen und Veröffentlichung

Die [ursprüngliche Website](https://ingenieure-koeln.com/index.html), ihre [Leistungsübersicht](https://ingenieure-koeln.com/leistungen.html) und [Projektgalerie](https://ingenieure-koeln.com/galerie.html) liefern die Angaben zum heutigen Büro, zum Angebot und zum Coilkipper. Das KBD-Unternehmensprofil von 2016 liefert die übrigen Bilder, die Entwicklungsbeispiele und die Vorlage für das SVG-Signet. Die Original-PDF wird lokal als Quelle für `scripts/prepare-media.py` verwendet. Zum optionalen Wiederaufbereiten sind Python, Pillow und Poppler nötig.

Das Layout greift die große Projektfotografie und das klare Raster des [sbp-Relaunchs](https://yearning.de/projekt/sbp-website-relaunch/) und die kompakte B2B-Leistungsnavigation des [Bremetz-Entwurfs](https://foldnow.studio/en/project/bremetz-industrial-website/) auf. Die PDF nutzt DTL Nobel T. Die Website verwendet den geometrisch verwandten freien Jost, lokal eingebunden mit der mitgelieferten SIL Open Font License.

Die Leistungssymbole stammen aus [Lucide](https://lucide.dev/icons/). Die Lizenz liegt bei den Icon-Dateien.

Die Kontaktseite verlinkt auf E-Mail und Telefon. Der Kartenlink öffnet die Adresssuche von OpenStreetMap. Vor der Veröffentlichung den Entwurf der Datenschutzhinweise anhand des tatsächlichen Hosting- und E-Mail-Betriebs ergänzen. Dazu gehören die beteiligten Dienstleister und Empfänger, der Umgang mit Serverprotokollen, etwaige Drittlandübermittlungen und die Speicherfristen oder deren Kriterien. Anbieter- und Bildangaben vom Büro freigeben lassen und bei Bedarf berufsbezogene Pflichtangaben ergänzen.

## Späterer Redaktionsablauf

Telegram-Nachricht oder Sprachnachricht mit Bildern → Textentwurf und Bildzuordnung → neuer Projekteintrag mit Bilddateien → Vorschau und Freigabe über einen Git-Pull-Request → statischer Build des freigegebenen Stands.

Dabei lassen sich Spracheingabe, Bildaufbereitung und Vorschautexte automatisieren. Die redaktionelle Freigabe gehört in den Git-Ablauf, damit Ansprechpartner, Projektdaten und Bildrechte vor der Veröffentlichung geprüft werden können. Bot, Transkription und Deployment sind spätere Integrationen.
