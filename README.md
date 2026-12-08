# Müller

Foto von einem Müllstück machen, die App zeigt die passende Tonne. Zwei Modelle schauen sich jedes Foto an. Ihr Mittelwert ist die Antwort, beide Einzelergebnisse stehen darunter.

- **Version A:** eigenes Modell mit Teachable Machine, trainiert auf rund 7.700 Fotos aus TrashNet und einem Zusatzdatensatz.
- **Version B:** vortrainiertes MobileNetV2 (`Raisingspree/trashnet-mobilenetv2-sbd`) als ONNX.

Alles läuft im Browser. Fotos verlassen das Gerät nicht.

![Scanner und Sortierempfehlung von Müller](docs/scan.webp)

## Starten

```bash
python3 server.py
# dann http://localhost:8081 öffnen
```

Der Kamerazugriff benötigt `localhost` oder HTTPS. Alternativ kannst du ein Bild wählen, einfügen oder in den Scanner ziehen.

## Die Tonnen

![Tonnen-Übersicht mit Regeln](docs/tonnen.webp)

## Ergebnisse

Beide Testsätze haben je 180 Fotos (30 pro Klasse). Keines war im Training von A.

| | Satz 1 (TrashNet) | Satz 2 (vielfältige Hintergründe) |
|---|---|---|
| Version A | 77,2 % | 92,2 % |
| Version B | 95,0 % | 61,1 % |
| A + B gemittelt | 85,6 % | 92,8 % |

Die Antwort der App ist der Mittelwert, weil er über beide Sätze am stabilsten ist. Die Vorbehalte dazu stehen auf der Seite „Vergleich“ (`evaluate.html`). Kurz: B kennt Satz 1 möglicherweise aus seinem Training, und Satz 2 stammt aus einer Quelle, die teilweise in A's Training steckt.

## Grenzen

- Kennt nur sechs Klassen und wählt immer eine, auch bei Batterien oder Essensresten.
- Restmüll ist schwach erkannt (A auf Satz 1: 12 von 30).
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

## Browser-Tests

Mit Playwright in deiner Python-Umgebung und installiertem Chromium:

```bash
CHROMIUM_BIN=/usr/bin/chromium python tests/ui_smoke.py
```

Die Tests starten ihren eigenen lokalen Server. Der Modellvergleich wird mit einem echten Testfoto ausgeführt; ein vollständiges Training gehört nicht zum UI-Test.
