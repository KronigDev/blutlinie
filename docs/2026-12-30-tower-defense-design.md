# Neon-Tower-Defense in Blood: Design

Status: umgesetzt in Version 1.0.0 (30.12.2026).

## Ziel

Ein komplettes, ausgereiftes Tower-Defense-Spiel im Browser, dessen Spiellogik in
[Blood](https://github.com/anomalyco/blood) geschrieben ist und als WebAssembly läuft.

**Kein Ziel:** Multiplayer, Konten, Server, fremde Grafiken oder Sounds.
**Wäre ein Fehlschlag:** Spielregeln in JavaScript; ein Spiel, das nicht gewinnbar oder ohne
Gegenwehr gewinnbar ist.

## Ansätze

1. **Blood-Simulation + dünne JS-Schicht (gewählt).** Blood hat kein DOM/Canvas; JS zeichnet nur,
   spielt Töne, nimmt Eingaben an und speichert.
2. `ui.web` aus dem Blood-Repo: für App-Oberflächen gedacht, unpassend für Partikel und viele Gegner.
3. Pixelpuffer komplett in Blood rendern: "reiner", aber unscharf auf HiDPI und langsam.

## Aufteilung

- `game/*.blood`: Karten, Wegfindung, Gegner, Türme, Projektile, Wellen, Wirtschaft, Spielstand.
  Feste Schrittweite 1/60 s, deterministisch (eigener RNG), Einheiten in Kacheln.
- Exporte: Zustand liegt in `std.hot` hinter einem `u64`-Handle. JS ruft Aktionen auf und
  lässt sich Snapshots in eigene Puffer schreiben. Keine Host-Imports.
- `web/`: Canvas-Renderer, WebAudio, HUD, localStorage.

## Spiel

- Raster 24 x 14. 3 Karten: fester Pfad, zwei Eingänge, offenes Feld (Türme bilden das Labyrinth).
- Wegfindung: Distanzfeld vom Ausgang. Bauen, das einen Weg komplett versperrt, wird abgelehnt.
- 30 Wellen, danach Endlosmodus. Bosse in Welle 10, 20, 30.
- 6 Türme (Blaster, Kanone, Frost, Tesla, Laser, Sniper), 3 Stufen, dann eine von 2 Spezialisierungen.
- 8 Gegner: Läufer, Flitzer, Panzer, Schwarm, Drohne (fliegt), Heiler, Schildträger, Boss.
- 3 Schwierigkeitsgrade, Tempo 1x/2x/3x, Pause, 5 Zielprioritäten, Verkaufen, Wellenvorschau,
  Hotkeys, Touch, Autosave zwischen Wellen, Highscores je Karte und Schwierigkeit.

## Prüfung

- `blood test` für die Regeln.
- Node-Bot spielt ganze Partien gegen das echte WASM: passiv verliert, vernünftiges Spiel gewinnt.
- Durchlauf im echten Browser mit Screenshots.
