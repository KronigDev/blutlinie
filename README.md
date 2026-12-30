<h1 align="center">Blutlinie</h1>

<p align="center">
  <b>Neon-Tower-Defense für den Browser.</b><br>
  Die komplette Spiellogik ist in <a href="https://github.com/anomalyco/blood">Blood</a> geschrieben und läuft als WebAssembly.
</p>

<p align="center">
  <a href="https://github.com/KronigDev/blutlinie/raw/main/dist/blutlinie.html">Spiel herunterladen</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="docs/2026-12-30-tower-defense-design.md">Design</a> ·
  <a href="LICENSE">MIT-Lizenz</a>
</p>

![Freifeld: Türme bilden das Labyrinth, die Gegner suchen den Weg hindurch](docs/bilder/freifeld.png)

## Spielen

[`dist/blutlinie.html`](https://github.com/KronigDev/blutlinie/raw/main/dist/blutlinie.html) speichern und doppelklicken.
Es ist eine einzige Datei mit 222 KB, ohne Installation, Server oder Internet.

## Was drin ist

- **3 Karten** mit je 30 Wellen und Bossen in Welle 10, 20 und 30, danach ein Endlosmodus
  - *Serpentine*: ein langer, fester Pfad
  - *Zange*: zwei Eingänge, die erst spät zusammenlaufen
  - *Freifeld*: kein Pfad, deine Türme bauen das Labyrinth
- **6 Türme** mit je 3 Stufen und am Ende einer von 2 Spezialisierungen
- **8 Gegnertypen**, darunter fliegende Drohnen, Heiler, Wächter mit Schild und Bosse, die Türme lahmlegen
- **3 Schwierigkeitsgrade**, Tempo 1× bis 3×, Wellenvorschau und 5 Zielprioritäten
- **Automatisches Speichern** zwischen den Wellen und Rekorde je Karte und Schwierigkeit
- **Tastatur, Maus und Touch**; Musik und Geräusche werden live erzeugt

| Turm | Stärke | Spezialisierungen |
|---|---|---|
| Blaster | Schnelle Schüsse auf ein Ziel | Gatling, Flak |
| Kanone | Flächenschaden, trifft keine Drohnen | Mörser, Napalm |
| Frost | Bremst alle Gegner in Reichweite | Permafrost, Kältebruch |
| Tesla | Blitz springt von Gegner zu Gegner | Sturm, Überladung |
| Laser | Wird stärker, je länger er ein Ziel hält | Prisma, Fokus |
| Sniper | Enorme Reichweite, harte Einzeltreffer | Railgun, Assassine |

<p>
  <img src="docs/bilder/boss.png" alt="Bosskampf in Welle 30 auf der Karte Serpentine" width="72%">
  <img src="docs/bilder/handy.png" alt="Ausbau einer Kanone in der Handyansicht" width="20%">
</p>

## Tasten

| Taste | Aktion |
|---|---|
| `1` bis `6` | Turm wählen, mit gehaltener Umschalttaste mehrere bauen |
| Pfeiltasten, `Enter` | Feld wählen, bauen oder Turm öffnen |
| `Leertaste` | Nächste Welle starten |
| `U` | Turm ausbauen |
| `Q` / `E` | Erste oder zweite Spezialisierung |
| `T` | Zielpriorität wechseln |
| `X` | Turm verkaufen |
| `P` / `F` / `A` | Pause, Tempo, Wellen automatisch starten |
| `M` / `N` | Geräusche, Musik |
| `Esc` | Auswahl aufheben, Menü |

## Aufbau

| Ordner | Inhalt |
|---|---|
| `game/` | Blood: Karten, Wegfindung, Gegner, Türme, Wellen, Spielstand, Regeltests |
| `game/data.blood` | Alle Balancing-Werte |
| `web/` | JavaScript: Darstellung (Canvas), Ton (Web Audio), Eingabe, Speichern |
| `tools/` | Bauen, Packen und ein Bot, der ganze Partien spielt |
| `tests/` | Browsertests für Chrome und Firefox |
| `dist/` | Das fertige Spiel in einer Datei |

Die Simulation läuft in festen Schritten von 1/60 Sekunde und ist mit gleichem Startwert reproduzierbar.
Das WASM-Modul braucht keine Importe vom Browser, deshalb läuft dieselbe Datei auch in Node, wo der Bot spielt.

## Selbst bauen

Nötig sind Node, eine Bash (unter Windows Git Bash), [Blood 0.0.26](https://github.com/anomalyco/blood/releases) und
LLVM 23.1.7 mit `clang` und `wasm-ld`. Entpacke beides als `blood/` und `llvm/` in den Ordner `.toolchain` **neben** dem
Repo oder setze `BLUTLINIE_TOOLCHAIN` auf einen anderen Ordner außerhalb des Repos. Blood lehnt einen Cache im Repo ab.

```sh
bash tools/build.sh                             # game/ -> web/td.wasm
node tools/pack.mjs                             # web/  -> dist/blutlinie.html
source tools/env.sh && blood test --engine vm   # Regeltests
bash tools/balance.sh                           # Bot spielt ganze Partien
cd tests && npm install && npm test             # Browsertests, brauchen Chrome
```

Wer nur Darstellung oder Ton ändert, braucht Blood nicht: `web/td.wasm` liegt bei, `node tools/pack.mjs` genügt.

Blood ist Pre-Alpha. Neuere Versionen können den Code brechen, deshalb ist die Version hier festgehalten.
Gebaut wurde bisher nur unter Windows.

## Bekannte Grenzen

- Getestet in Chrome und Firefox unter Windows. Safari und echte Handys sind ungetestet.
- Die Oberfläche gibt es nur auf Deutsch.

## Lizenz

Der Code steht unter der [MIT-Lizenz](LICENSE).

Die Schrift [Chakra Petch](https://github.com/cadsondemak/Chakra-Petch) steht unter der SIL Open Font License, siehe
[`web/fonts/LICENSE.txt`](web/fonts/LICENSE.txt).
