# Müller · Welche Tonne?

**Fotografiere ein Abfallstück und finde heraus, in welche Tonne es gehört.** Müller ist ein Schulprojekt zur Mülltrennung und Bilderkennung. Die Modelle laufen direkt im Browser; deine Fotos werden nicht hochgeladen.

[**App öffnen**](https://liamlangedev.github.io/mueller-app/) · [Quiz spielen](https://liamlangedev.github.io/mueller-app/#quiz) · [Tonnen-Guide lesen](https://liamlangedev.github.io/mueller-app/#guide) · [Modellvergleich ansehen](https://liamlangedev.github.io/mueller-app/evaluate.html)

[![Pages](https://github.com/liamlangedev/mueller-app/actions/workflows/pages.yml/badge.svg?branch=main&event=push)](https://github.com/liamlangedev/mueller-app/actions/workflows/pages.yml) [![MIT](https://img.shields.io/badge/license-MIT-385b35)](LICENSE)

<a href="https://liamlangedev.github.io/mueller-app/">
  <img src="https://raw.githubusercontent.com/liamlangedev/mueller-app/main/docs/scanner.webp" width="1060" alt="Müller im Browser: großer Schriftzug Welche Tonne?, Kameraschaltfläche und eine zerdrückte Dose als Scan-Beispiel">
</a>

## Was kann Müller?

- **Scannen:** Foto aufnehmen, Bild auswählen, einfügen oder hineinziehen. Die App zeigt eine Tonnenempfehlung und die Ergebnisse beider Modelle.
- **Üben:** Im Quiz ein Testfoto einer Tonne zuordnen und die Antwort mit den Modellen vergleichen.
- **Nachschlagen:** Der Tonnen-Guide zeigt für Papier, Verpackungen, Altglas und Restmüll Beispiele und typische Fehlwürfe.

<details>
<summary>Vorschau: Tonnen-Guide</summary>

<img src="https://raw.githubusercontent.com/liamlangedev/mueller-app/main/docs/guide.webp" width="1060" alt="Tonnen-Guide mit den Übersichten für Gelbe Tonne, Papiertonne, Altglas und Restmüll">

</details>

> Die App erkennt sechs Klassen: Pappe, Papier, Glas, Plastik, Metall und Restmüll. Für Batterien, Elektrogeräte und Bioabfall ist der Scan nicht geeignet. Im Zweifel gelten die Regeln deiner Kommune.

## Lokal starten

Du brauchst Python 3 und einen Browser. Es gibt keine npm-Installation und keinen API-Schlüssel.

```bash
git clone https://github.com/liamlangedev/mueller-app.git
cd mueller-app
python3 -m http.server 8081 --bind 127.0.0.1
```

Öffne anschließend [localhost:8081](http://localhost:8081). Kamera-Zugriff setzt `localhost` oder HTTPS voraus. Die veröffentlichte Demo ist statisch; das lokale Trainingswerkzeug benötigt zusätzliche Daten.

## Wie funktioniert die Erkennung?

| Modell | Ansatz |
| --- | --- |
| **A** | Eigenes Teachable-Machine-Modell, auf rund 7.700 Beispielen aus TrashNet und einem Zusatzdatensatz trainiert. Die letzten 40 Schichten wurden feinabgestimmt. |
| **B** | Vortrainiertes MobileNetV2 als ONNX-Modell (`Raisingspree/trashnet-mobilenetv2-sbd`). |
| **A + B** | Die App mittelt die Wahrscheinlichkeiten pro Klasse und ordnet die führende Klasse einer Tonne zu. |

### Dokumentierte Testergebnisse

Klassen-Genauigkeit bei jeweils 180 Fotos (30 pro Klasse):

| Modell | TrashNet (im Repo) | Vielfältige Hintergründe (nicht im Repo) |
| --- | ---: | ---: |
| A | 83,9 % | 92,8 % |
| B | 95,0 % | 61,1 % |
| **A + B** | **95,0 %** | **94,4 %** |

Kleine Testsätze und mögliche Überschneidungen mit Trainingsdaten begrenzen die Aussagekraft: B wurde mit TrashNet trainiert, und Testsatz 2 stammt zum Teil aus derselben Quelle wie As Trainingsdaten. Die Tabelle misst die richtige **Klasse**, nicht die Trefferquote unter beliebigen Alltagsbedingungen. Der [Modellvergleich](https://liamlangedev.github.io/mueller-app/evaluate.html) zeigt zusätzlich die Tonnen-Genauigkeit.

## Projektstruktur und Beiträge

| Pfad | Inhalt |
| --- | --- |
| [`index.html`](index.html), [`ui/`](ui/) | Scan, Quiz, Guide und Projektinformationen |
| [`evaluate.html`](evaluate.html), [`train.html`](train.html) | Modellvergleich und lokales Trainingswerkzeug |
| [`models/`](models/), [`vendor/`](vendor/) | Modelle und lokal ausgelieferte Browser-Bibliotheken |
| [`data/test/`](data/test/), [`scripts/`](scripts/) | Testfotos, Datensatz-Hilfen und statischer Build |

Fehler oder Ideen kannst du über die [Issue-Vorlagen](https://github.com/liamlangedev/mueller-app/issues/new/choose) melden. Hinweise zum Testen und Einreichen findest du in [CONTRIBUTING.md](CONTRIBUTING.md).

**Lizenz:** Der Code steht unter der [MIT-Lizenz](LICENSE). Herkunft und Lizenzen der Modelle, Fotos, Schriften und Bibliotheken stehen in [THIRD_PARTY.md](THIRD_PARTY.md).
