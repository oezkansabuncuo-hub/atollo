# Atollo

3D-Legespiel im Browser für zwei bis zwölf Leute: Karten anlegen, Inseln schließen, Punkte holen.
Sechs Welten, an einem Gerät oder online mit Einladungscode.

**Spielen:** https://oezkansabuncuo-hub.github.io/atollo/

## So könnt ihr spielen

- **Gleichzeitig:** In jeder Runde bekommt jede Person eine Karte, und alle legen auf einmal. Wer einen Platz zuerst belegt, hat ihn.
- **Reihum:** Eine Person nach der anderen macht ihren Zug.
- **Über mehrere Tage (online):** Ihr könnt jederzeit gehen und später weiterspielen. Der Stand bleibt 30 Tage liegen, und auf Wunsch kommt eine Mitteilung, wenn du dran bist.

Beim Aufstellen einer Runde lässt sich einschalten, was ihr mögt. Ohne diese Schalter gelten nur die Grundregeln:

- **Palast:** Steht auf manchen Landspitzen. Die Insel zählt fertig 3 statt 2 Punkte je Karte, unfertig nichts.
- **Rasthaus:** Steht an manchen Brücken. Die Brücke zählt fertig 2 statt 1 Punkt je Karte, unfertig nichts.
- **Zusatzregel der Welt:** Fast jede Welt hat eine eigene kleine Regel, zum Beispiel einen Sandsturm.
- **Mehr Figuren** (7, 10 oder 14 je Person) und eine **Uhr**.

Der **Überblick** im Spiel zeigt, wem welches Gebiet gehört, was noch im Stapel ist und welche Lücken keine Karte mehr füllen kann.

## Was wo liegt

| Datei | Wofür |
| --- | --- |
| `index.html` | Das ganze Spiel |
| `sw.js`, `manifest.webmanifest`, Bilder | Atollo als App auf dem Startbildschirm, Mitteilungen, Öffnen ohne Netz |
| `klang/` | Musik und Geräusche. Geladen wird immer nur die Welt, in der ihr gerade spielt |
| `server/` | Der eigene Spielserver. Er läuft bei Cloudflare im kostenlosen Tarif |
| `werkstatt/` | Einzelteile, Prüfungen und Notenblätter, aus denen das Spiel gebaut wird. Zum Spielen nicht nötig |

## Online

Die Geräte verschlüsseln alle Züge mit dem Raumcode, der Server kann sie nicht lesen. Er reicht sie weiter, sagt, wer gerade da ist, und hebt den letzten Stand auf.
Ist er einmal nicht erreichbar, springen zwei öffentliche Server ein. Ein Konto braucht niemand.

Im kostenlosen Tarif kann nichts berechnet werden: Sind die Freimengen für einen Tag aufgebraucht, macht der Server bis Mitternacht (UTC) Pause, und die beiden öffentlichen Server übernehmen.

## Musik und Geräusche

Die sechs Stücke sind für Atollo geschrieben und mit echten Instrumenten zusammengesetzt. Alle Aufnahmen dafür sind frei nutzbar (CC0 oder gemeinfrei):

- Instrumente: [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE), Schlagzeug: [Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums)
- Karten, Holz, Stein, Wasser: [Kenney](https://kenney.nl/assets/casino-audio) und [rubberduck](https://opengameart.org/content/100-cc0-sfx), geladen über den [Open Game SFX Index](https://github.com/Legerdo/open-game-sfx-index)
- Vögel: kvgarlic, Wind: felix.blume, Kaminfeuer: ezwa, Grillen: Lisa Redfern, zusammengestellt für [Blanket](https://github.com/rafaelmardojai/blanket)

Ohne Netz erzeugt der Browser Musik und Geräusche selbst.
