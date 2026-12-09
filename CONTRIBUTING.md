# Zu Müller beitragen

- Verwende die [Issue-Vorlagen](https://github.com/liamlangedev/mueller-app/issues/new/choose) für Fehler und Ideen. Bei Browserfehlern helfen Gerät, Browserversion und Schritte zum Nachstellen. Hänge keine privaten Fotos an.
- Erstelle einen Branch von `main` und halte deinen Pull Request auf eine Änderung begrenzt. Bei sichtbaren Änderungen sind Screenshots einer schmalen und einer breiten Ansicht hilfreich.
- Dokumentiere bei neuen Modellen, Bildern oder Schriften die Herkunft und Lizenz in [THIRD_PARTY.md](THIRD_PARTY.md). Trainiere nicht mit den reservierten Testbildern.

## Lokal prüfen

```bash
node --check ui/app.js
node --check ui/classes.js
python3 scripts/build_site.py _site
python3 -m http.server 8081 --bind 127.0.0.1 --directory _site
```

Für einen erneuten Build gib einen neuen Zielordner an oder entferne den zuvor erzeugten `_site`-Ordner. Öffne `http://localhost:8081` im Browser und teste ein Beispielbild, eine Quizantwort und den Tonnen-Guide. Bei Änderungen am Scanner zusätzlich eine eigene Bilddatei testen und prüfen, ob beide Modellwerte erscheinen. Eine lokale Auswertung kannst du über `evaluate.html` starten; `data/test2/` und `data/train/` werden nicht mitgeliefert.
