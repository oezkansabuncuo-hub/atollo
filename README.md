# Atollo

3D-Legespiel im Browser für zwei bis sechs Leute: Karten anlegen, Inseln schließen, Punkte holen.
Sechs Welten, an einem Gerät oder online mit Einladungscode.

**Spielen:** https://oezkansabuncuo-hub.github.io/atollo/

## So könnt ihr spielen

- **Gleichzeitig:** In jeder Runde bekommt jede Person eine Karte, und alle legen auf einmal. Wer einen Platz zuerst belegt, hat ihn.
- **Reihum:** Eine Person nach der anderen macht ihren Zug.
- **Über mehrere Tage (online):** Ihr könnt jederzeit gehen und später weiterspielen. Der Stand bleibt 30 Tage liegen, und auf Wunsch kommt eine Mitteilung, wenn du dran bist.

Eine Uhr und eine kleine Zusatzregel je Welt lassen sich beim Aufstellen einer Runde einschalten.

## Was wo liegt

| Datei | Wofür |
| --- | --- |
| `index.html` | Das ganze Spiel |
| `sw.js`, `manifest.webmanifest`, Bilder | Atollo als App auf dem Startbildschirm, Mitteilungen, Öffnen ohne Netz |
| `server/` | Der eigene Spielserver. Er läuft bei Cloudflare im kostenlosen Tarif |

## Online

Die Geräte verschlüsseln alle Züge mit dem Raumcode, der Server kann sie nicht lesen. Er reicht sie weiter, sagt, wer gerade da ist, und hebt den letzten Stand auf.
Ist er einmal nicht erreichbar, springen zwei öffentliche Server ein. Ein Konto braucht niemand.

Im kostenlosen Tarif kann nichts berechnet werden: Sind die Freimengen für einen Tag aufgebraucht, macht der Server bis Mitternacht (UTC) Pause, und die beiden öffentlichen Server übernehmen.
