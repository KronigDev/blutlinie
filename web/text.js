// Namen und Beschreibungen. Zahlen kommen immer aus dem Blood-Modul.
export const TOWERS = [
  { name: 'Blaster', color: '#5cf2b8', desc: 'Schnelle Schüsse auf ein Ziel. Schwach gegen Panzerung.',
    specs: [['Gatling', 'Feuert mehr als doppelt so schnell.'], ['Flak', 'Explosive Geschosse, doppelter Schaden gegen Drohnen.']] },
  { name: 'Kanone', color: '#ffc857', desc: 'Trifft alles im Umkreis. Erreicht keine Drohnen.',
    specs: [['Mörser', 'Riesige Reichweite und Explosion, langsam.'], ['Napalm', 'Setzt Getroffene 3 Sekunden in Brand.']] },
  { name: 'Frost', color: '#9be8ff', desc: 'Bremst alle Gegner in Reichweite.',
    specs: [['Permafrost', 'Bremst um 60 % und friert manche kurz ein.'], ['Kältebruch', 'Getroffene nehmen 30 % mehr Schaden.']] },
  { name: 'Tesla', color: '#8b98ff', desc: 'Blitz springt von Gegner zu Gegner. Gut gegen Panzerung.',
    specs: [['Sturm', 'Springt auf bis zu 10 Gegner.'], ['Überladung', 'Betäubt kurz, doppelt stark gegen Schilde.']] },
  { name: 'Laser', color: '#c8ff4d', desc: 'Wird stärker, je länger er auf einem Ziel bleibt.',
    specs: [['Prisma', 'Drei Strahlen gleichzeitig.'], ['Fokus', 'Lädt sich bis zum Sechsfachen auf.']] },
  { name: 'Sniper', color: '#f3f0ff', desc: 'Enorme Reichweite, harte Einzeltreffer, manchmal kritisch.',
    specs: [['Railgun', 'Durchschlägt alles auf einer Linie.'], ['Assassine', 'Erledigt Geschwächte sofort, stark gegen Bosse.']] },
];
export const ENEMIES = [
  { name: 'Läufer', many: 'Läufer', color: '#ff3b55', tip: 'Läufer: keine Besonderheiten.' },
  { name: 'Flitzer', many: 'Flitzer', color: '#ff7a2f', tip: 'Flitzer sind sehr schnell. Frost bremst sie aus.' },
  { name: 'Panzer', many: 'Panzer', color: '#e0304a', tip: 'Panzerung schluckt kleine Treffer. Nimm Kanone, Tesla oder Sniper.' },
  { name: 'Schwärmer', many: 'Schwärmer', color: '#ff6fa3', tip: 'Schwärme kommen in Massen. Flächenschaden hilft.' },
  { name: 'Drohne', many: 'Drohnen', color: '#ff4fd8', tip: 'Drohnen fliegen geradewegs zum Kern. Kanonen treffen sie nicht.' },
  { name: 'Heiler', many: 'Heiler', color: '#ffc9d2', tip: 'Heiler flicken ihre Nachbarn. Schalte sie zuerst aus.' },
  { name: 'Wächter', many: 'Wächter', color: '#c65bff', tip: 'Wächter-Schilde laden sich ohne Treffer nach 3 Sekunden wieder auf.' },
  { name: 'Boss', many: 'Bosse', color: '#ff1f3d', tip: 'Der Boss legt Türme in seiner Nähe lahm, ruft Schwärme und kostet 5 Leben.' },
];
export const MAPS = [
  { name: 'Serpentine', desc: 'Ein langer, fester Pfad. Guter Einstieg.' },
  { name: 'Zange', desc: 'Zwei Eingänge, die erst spät zusammenlaufen.' },
  { name: 'Freifeld', desc: 'Kein Pfad: Deine Türme bauen das Labyrinth.' },
];
export const DIFFS = ['Leicht', 'Normal', 'Schwer'];
export const PRIOS = ['Vorderster', 'Hinterster', 'Stärkster', 'Schwächster', 'Nächster'];
export const REFUSALS = {
  cash: 'Dafür reicht das Geld nicht.', site: 'Hier kann man nicht bauen.', occupied: 'Hier steht schon ein Turm.',
  blocks: 'Das würde den letzten Weg versperren.', enemy: 'Hier läuft gerade ein Gegner.',
  none: 'Hier steht kein Turm.', denied: 'Das geht gerade nicht.',
};
