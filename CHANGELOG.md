# Changelog

Alle nennenswerten Änderungen an Blutlinie werden in dieser Datei festgehalten.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/de/1.1.0/), und dieses Projekt folgt
[Semantic Versioning](https://semver.org/lang/de/).

## [Unreleased]

### Hinzugefügt

- MIT-Lizenz für den Code.

## [1.0.0] - 2026-12-30

Erste Version.

### Hinzugefügt

- **Spiellogik in Blood 0.0.26**, übersetzt nach WebAssembly ohne Importe vom Browser: feste Schrittweite,
  reproduzierbarer Zufall und Wegfindung über ein Distanzfeld.
- **Karten:** Serpentine, Zange und Freifeld mit je 30 Wellen, danach Endlosmodus. Bauten, die den letzten Weg
  versperren, werden abgelehnt.
- **Türme:** Blaster, Kanone, Frost, Tesla, Laser und Sniper mit je 3 Stufen und 2 Spezialisierungen.
- **Gegner:** Läufer, Flitzer, Panzer, Schwärmer, Drohne, Heiler, Wächter und Boss.
- **Komfort:** 3 Schwierigkeitsgrade, Tempo 1× bis 3×, Pause, Wellenvorschau, 5 Zielprioritäten, Verkaufen,
  automatisches Speichern zwischen den Wellen und Rekorde.
- **Bedienung** mit Maus, Tastatur und Touch, für Desktop und Handy im Hoch- und Querformat.
- **Ton:** 20 Geräusche und Musik, live erzeugt mit Web Audio.
- **Eine einzige Datei** (`dist/blutlinie.html`), die ohne Server und Internet läuft.
- **Prüfung:** 13 Regeltests, Browsertests für Chrome und Firefox und ein Bot, der ganze Partien spielt.

[Unreleased]: https://github.com/KronigDev/blutlinie/compare/v1.0.0...dev
[1.0.0]: https://github.com/KronigDev/blutlinie/releases/tag/v1.0.0
