# Werkstatt

Hier liegen die Einzelteile, aus denen `index.html`, die Musik und die Geräusche gebaut werden. Zum Spielen braucht man nichts davon.

| Ordner | Inhalt |
| --- | --- |
| `spiel/src` | Das Spiel in Teilen: Regeln (`engine.js`), Grafik, Welten (`w_*.js`), Klang, Online, Oberfläche |
| `spiel/test` | Bauen (`check.sh`), Prüfungen (`alles.sh <dateien>`), Ausliefern (`liefern.sh`) |
| `musik` | Noten und Tonstudio: `stuecke.py` (die sechs Stücke), `geraeusche.py`, `werk.py`, `liefere.py` |

`aufbauen.sh` legt alles wieder so hin, wie die Skripte es erwarten (`/home/claude/g`, `/home/claude/klang`, `/home/claude/server`), und lädt die nötigen Pakete.

Für neue Musik braucht es zusätzlich die freien Aufnahmen. Sie sind zu groß für dieses Verzeichnis:

- `quellen/vsco`: https://github.com/sgossner/VSCO-2-CE (CC0)
- `quellen/vdrums`: https://github.com/sfzinstruments/virtuosity_drums (CC0)
- `quellen/kenney/audio`: Ordner `audio` aus https://github.com/Legerdo/open-game-sfx-index (CC0): casino-audio, impact-sounds, rpg-audio, interface-sounds und die Pakete von rubberduck
- `quellen/natur`: birds, wind, fireplace und summer-night aus https://github.com/rafaelmardojai/blanket (CC0 oder gemeinfrei)

Ablauf: `python3 stuecke.py`, `python3 geraeusche.py`, `python3 liefere.py`, danach `spiel/test/check.sh`.
