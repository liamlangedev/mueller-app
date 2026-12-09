<p align="center"><img src="docs/banner.png" alt="Müller – Foto machen. Richtige Tonne wissen."></p>

# Müller

Foto von einem Müllstück machen, die App zeigt die passende Tonne. Zwei Modelle schauen sich jedes Foto an. Ihr Mittelwert ist die Antwort, beide Einzelergebnisse stehen darunter.

- **Version A:** eigenes Modell mit Teachable Machine, trainiert auf rund 7.700 Fotos aus TrashNet und einem Zusatzdatensatz. Die letzten 60 Schichten des Basisnetzes sind zusätzlich feinabgestimmt, mit Restmüll doppelt gewichtet.
- **Version B:** vortrainiertes MobileNetV2 (`Raisingspree/trashnet-mobilenetv2-sbd`) als ONNX.

Alles läuft im Browser. Fotos verlassen das Gerät nicht.

## Starten

```bash
python3 server.py
# dann http://localhost:8081 öffnen
```

Kamera und Bildauswahl funktionieren nur über `localhost` oder HTTPS.

## Die Tonnen

![Tonnen-Übersicht mit Regeln](docs/screenshot-tonnen.png)

## Ergebnisse

Beide Testsätze haben je 180 Fotos (30 pro Klasse). Keines war im Training von A.

| | Satz 1 (TrashNet) | Satz 2 (vielfältige Hintergründe) |
|---|---|---|
| Version A | 83,9 % | 93,3 % |
| Version B | 95,0 % | 61,1 % |
| A + B gemittelt | 95,0 % | 93,9 % |

Die Antwort der App ist der Mittelwert, weil er über beide Sätze am besten ist. Die Vorbehalte dazu stehen auf der Seite „Vergleich“ (`evaluate.html`). Kurz: B kennt Satz 1 möglicherweise aus seinem Training, und Satz 2 stammt aus einer Quelle, die teilweise in A's Training steckt.

## Grenzen

- Kennt nur sechs Klassen und wählt immer eine, auch bei Batterien oder Essensresten.
- Restmüll ist bei A auf Satz 1 noch am schwächsten (20 von 30).
- Regeln unterscheiden sich je Landkreis. Im Zweifel gilt der Abfallkalender.

## Aufbau

```
index.html        App (Scannen, Quiz, Tonnen, Über)
evaluate.html     Vergleich A und B
train.html        Training von Version A im Browser
ui/               Styles, Logik, Tonnen-Daten
models/a, b/      Modelle
data/test/        Testsatz 1 (TrashNet)
scripts/          Aufteilung der Daten
```

Die Trainingsbilder liegen nicht im Repo. Die Herkunft steht in [THIRD_PARTY.md](THIRD_PARTY.md). Lizenz: [MIT](LICENSE) für den Code.
