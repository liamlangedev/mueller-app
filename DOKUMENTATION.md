# Projektdokumentation: Müller – Welche Tonne?

**Autor:** Liam Lange (Einzelarbeit)  
**Kurs / Projekt:** Q1b Informatik – Klausurersatzleistung (KI-gestützte WebApp)  
**Abgabe:** Dezember 2026  
**Repository:** [github.com/liamlangedev/mueller-app](https://github.com/liamlangedev/mueller-app)  
**Live-Demo (GitHub Pages):** [liamlangedev.github.io/mueller-app](https://liamlangedev.github.io/mueller-app/)

---

## 1. Problembezug, Ideenfindung und Zielgruppenanalyse

### 1.1 Das Problem (mit aktuellem Deutschland-Bezug)
Deutschland gilt zwar als Recycling-Land, doch in der Praxis scheitert die korrekte Mülltrennung im Alltag überraschend oft an Unsicherheit und fehlendem Überblick:

- **Fehlwürfe in der Gelben Tonne / im Gelben Sack:** Nach Angaben des **Umweltbundesamtes (UBA)** und der **Stiftung Zentrale Stelle Verpackungsregister (ZSVR)** liegt die Fehlwurfquote in der Gelben Tonne bzw. im Gelben Sack je nach Region bei **20 bis 40 %**. Häufig landen dort Restmüll oder sogenannte „stoffgleiche Nichtverpackungen“ (z. B. Plastikspielzeug oder Haushaltsgegenstände). Das erschwert die Sortierung, treibt die Kosten in den Anlagen nach oben und mindert die Qualität der recycelten Rohstoffe. Falsch entsorgte Batterien oder Akkus verursachen zudem immer wieder Brände in Sortieranlagen.
- **Wertstoffe im Restmüll:** Laut einer bundesweiten **Restmüllanalyse des Umweltbundesamtes** bestehen im Schnitt rund **39,3 %** (nach Gewicht) des deutschen Restmülls aus Bioabfällen und weitere **27,6 %** aus trockenen Wertstoffen (darunter ca. 6,7 % Kunststoffe, 5,2 % Altpapier, 4,6 % Altglas, 4,3 % Verbunde wie Getränkekartons, 3,5 % Alttextilien und 2,0 % Metalle). Nur rund **32,6 %** sind tatsächlicher Restabfall (z. B. Hygieneartikel oder Staubsaugerbeutel), rund **0,5 %** sind Problemabfälle. Etwa zwei Drittel des Restmülls könnten also bei korrekter Trennung verwertet werden.

**Persönlicher und lokaler Bezug:**  
Am Anfang des Projekts stand die Überlegung, welches alltägliche Problem sich sauber mit einer simplen Bildklassifizierung lösen lässt. Mülltrennung war sofort naheliegend, weil man sich im eigenen Haushalt, in der Schule oder beim Auszug in die erste Wohnung bzw. WG ständig selbst fragt: *„In welche Tonne gehört das jetzt eigentlich?“* Dadurch war ich von Anfang an **mein eigener Kunde**, weil ich das Problem selbst aus dem Alltag kenne. Ob Pizzakarton, Joghurtbecher mit Aludeckel oder Kassenbon – weil Trennregeln in Deutschland zudem kommunal unterschiedlich sind (z. B. Gelber Sack vs. Wertstofftonne) und am Mülleimer kaum jemand erst im Abfallkalender nachschlägt, landet vieles „zur Sicherheit“ im Restmüll.

### 1.2 Ideenfindung und Begründung der App als geeignetes Mittel
Die Leitfrage des Projekts lautete: **Wie lässt sich ein alltägliches Entscheidungsproblem mithilfe von simpler Bildklassifizierung niedrigschwellig lösen?**

Ein Smartphone haben die meisten Menschen beim Wegwerfen ohnehin griffbereit. Eine Web-App mit Kamerazugriff bietet gegenüber klassischen Infoblättern oder Suchmaschinen drei klare Vorteile:
1. **Geschwindigkeit („stupid simple“):** Die Bedienung ist bewusst auf zwei Hauptaktionen reduziert – *Kamera öffnen* oder *Foto wählen* – und sofort erscheint die passende Tonne, deutlich schneller als das Durchsuchen von PDF-Abfallkalendern.
2. **Handlungsorientierung:** Die App gibt nicht nur eine abstrakte Materialklasse aus, sondern übersetzt das Ergebnis direkt in eine konkrete Tonnenempfehlung (Gelbe Tonne, Papiertonne, Altglas-Container oder Restmüll) inklusive kurzem Praxistipp.
3. **Lerneffekt statt reiner Abhängigkeit:** Durch das integrierte **Trennquiz** und den **Tonnen-Guide** können Nutzer:innen typische Fehlerfälle nachschlagen und die Regeln mit der Zeit selbst verinnerlichen.

### 1.3 Grenzen der Anwendung
Damit die App realistisch eingeordnet werden kann, wurden ihre Grenzen von Anfang an klar benannt und auch in der Oberfläche kommuniziert:
- **Begrenzte Klassenanzahl:** Die Modelle kennen genau sechs Klassen (*Pappe, Papier, Glas, Plastik, Metall, Restmüll*) und ordnen jedes Bild zwingend einer dieser vier Tonnen zu – auch wenn Gegenstände wie Batterien oder Elektrokleingeräte fotografiert werden, die dort nicht hineingehören.
- **Keine Biotonne & gemischter Müll:** Essensreste sowie Bioabfall in Plastikverpackungen werden ebenfalls einer der bestehenden Tonnen (bzw. *Restmüll*) zugeordnet, da kein eigenes Biotonnen-Modell integriert ist. Eine Erweiterung um Bioabfall und weitere Sonderklassen wäre möglich, hätte den Umfang dieses Projekts jedoch gesprengt.
- **Verbundstoffe:** Mehrteilige Verpackungen (z. B. Joghurtbecher mit Aludeckel) werden nur als ein Objekt erkannt; Nutzer:innen müssen Deckel und Becher ggf. getrennt betrachten.
- **Aufnahmebedingungen:** Die zugrunde liegenden Trainingsbilder zeigen überwiegend einzelne Objekte vor ruhigem Hintergrund. Fotos aus einer vollen Küche oder stark verschmutzte Verpackungen sind fehleranfälliger.
- **Lokale Regeln:** Kommunale Besonderheiten (z. B. Wertstofftonne) kann eine statische App nicht vollständig abbilden; der örtliche Abfallkalender hat im Zweifel Vorrang.

---

## 2. Geplantes App-Design & Ideal Customer Profile (ICP)

### 2.1 Ideal Customer Profile (ICP)
- **Zielgruppe:** Junge Menschen (ca. 16–26 Jahre) – insbesondere Schüler:innen, Auszubildende und Studierende, die im Alltag noch lernen, richtig zu trennen (erste eigene Wohnung, WG oder eigener Haushalt) – inklusive meiner eigenen Perspektive als „eigenem Kunden“.
- **Verhalten & Einstellung:** Grundsätzlich umweltbewusst und bereit zu trennen, aber im Alltag pragmatisch und unter Zeitdruck; nutzen das Smartphone intuitiv als erstes Werkzeug.
- **Nutzungssituation:** Direkt am Mülleimer in der Küche oder im WG-Flur, wenn bei einem konkreten Abfallstück Unsicherheit herrscht.

### 2.2 Konkrete Persona
> **Jonas, 19 Jahre**, Auszubildender, wohnt seit drei Monaten in einer 3er-WG.  
> Er möchte seinen Müll ordentlich trennen, steht aber regelmäßig vor Detailfragen (z. B. beschichtetes Papier, verschmutzte Kartons, Joghurtbecher). Nachschlagen auf der Website der Stadtwerke dauert ihm im Alltag zu lang – im Zweifel wirft er das Teil in den Restmüll.

- **Bedürfnisse:** Schnelle, eindeutige Antwort direkt am Mülleimer („Welche Tonne?“), ohne App-Store-Download, ohne Registrierung und ohne Wartezeit.
- **Hürden:** Unübersichtliche lokale Vorgaben, lange Infotexte, wenig Motivation zum Auswendiglernen und Skepsis gegenüber Diensten, die eigene Kamerafotos auf fremde Server hochladen.

### 2.3 Überprüfung der Annahmen
Für das Konzept wurden zwei zentrale Annahmen formuliert und im Schulumfeld bzw. eigenen Testlauf überprüft:
1. **Annahme 1:** *Junge Menschen trennen oft nicht aus Gleichgültigkeit falsch, sondern weil sie bei konkreten Alltagsgegenständen unsicher sind.*  
   → **Überprüfung:** Eine vorab durchgeführte **Umfrage in der Klasse** bestätigte, dass viele Mitschüler:innen im Alltag grundsätzlich trennen möchten, aber bei konkreten Sonderfällen (z. B. beschichtetes Papier, Verbundverpackungen) unsicher sind. Auf Basis dieses Problems wurde die konkrete App-Umsetzung anschließend eigenständig entwickelt.
2. **Annahme 2:** *Ein Foto-Scan mit der App ist schneller und alltagstauglicher als das manuelle Nachschlagen im Internet oder Abfallkalender.*  
   → **Überprüfung:** Durch mich selbst im direkten Funktionstest mit Alltagsgegenständen und Testbildern geprüft: Der Zwei-Knopf-Ablauf (*Kamera öffnen* oder *Foto wählen* → Tonne) liefert deutlich schneller ein klares Ergebnis als das manuelle Suchen in Abfalltabellen. Ein breiter Zeittest mit weiteren externen Testpersonen ist als nächster Schritt vorgesehen.

---

## 3. Version A: Eigenes Modell (Teachable Machine)

### 3.1 Klassenwahl und Mapping auf deutsche Tonnen
Beide Modelle verwenden die sechs Klassen aus dem TrashNet-Schema (`ui/classes.js`), die eindeutig auf vier deutsche Entsorgungsziele abgebildet werden:

| Modellklasse | Deutsche Bezeichnung | Zugeordnete Tonne | Beispiel / Hinweis in der App |
| --- | --- | --- | --- |
| `cardboard` | Pappe & Karton | Papiertonne (Blau) | Flach falten |
| `paper` | Papier | Papiertonne (Blau) | Kassenbons/beschichtetes Papier → Restmüll |
| `glass` | Glas | Altglas-Container (Grün) | Deckel ab, nach Farbe sortieren |
| `plastic` | Plastik | Gelbe Tonne / Gelber Sack (Gelb) | Nur Verpackungen, leer löffeln reicht |
| `metal` | Metall | Gelbe Tonne / Gelber Sack (Gelb) | Dosen und Deckel |
| `trash` | Restmüll | Restmüll (Grau/Schwarz) | Alles Übrige (inkl. Essensreste, falls keine Biotonne) |

### 3.2 Umfang und Qualität der Trainingsdaten
Um ein deutlich robusteres Modell als mit einem einzelnen kleinen Datensatz zu erreichen, wurde Version A auf **rund 12.500 Fotos** aus vier kombinierten Quellen trainiert (vorbereitet über die Skripte in `scripts/`):
1. **TrashNet** (`garythung/trashnet`, MIT) – Basisdatensatz für die 6 Klassen.
2. **Garbage Classification** (`Dhurgananth/waste-garbage-management-dataset`, Mirror) – genutzt wurden 6 passende der 10 Klassen.
3. **Recycling-Datensatz** (`viola77data/recycling-dataset`, Apache-2.0).
4. **Kaggle Recyclable & Household Waste** (`alistairking/recyclable-and-household-waste-classification`, MIT).

**Qualitätssicherung und Vorverarbeitung (`scripts/`):**
- **Strikte Test-Trennung & Dubletten-Schutz:** Alle Testbilder aus den drei Evaluationssätzen (`data/test`, `test2`, `test3`) wurden strikt aus dem Training ausgeschlossen. Die Skripte (`prepare_extra.py`, `prepare_rc.py`, `prepare_al.py`) prüfen jedes Bild per **MD5-Hash** sowie per **Perceptual Hashing (`dHash`, Hamming-Abstand ≤ 4 zu Testbildern bzw. ≤ 2 zu anderen Trainingsbildern)**, um Datenlecks (*Data Leakage*) und identische Dubletten zuverlässig zu verhindern.
- **Sinnvolle Klassenbereinigung & Ausgleich:** Ungeeignete Klassen wie Batterien, Kleidung oder Schuhe wurden beim Import bewusst verworfen. Styropor, beschichtete Becher sowie Essensreste (z. B. Eierschalen, Kaffeesatz, Teebeutel) wurden gezielt auf `trash` (Restmüll) abgebildet. Da Restmüll unterrepräsentiert war, erhielt die Klasse ein höheres Kontingent (`CAP_BY = {"trash": 900}` statt `500` in `prepare_al.py`) sowie gespiegelte Oversampling-Kopien im Training.

### 3.3 Training, Fine-Tuning und Einbindung
Das Training erfolgte mit der **Teachable-Machine-Bibliothek** (`@teachablemachine/image` v0.8.4 auf Basis von TensorFlow.js, Basismodell MobileNetV2, `alpha=0.35`, Eingabegröße 224 × 224 Pixel).  
Über das eigene Trainingswerkzeug (`train.html`, angelehnt an das `teachablemachine-community`-Repository) wurden mehrere Trainingsläufe durchgeführt: Auf das klassische Transfer-Learning-Training des Dense-Heads (Standardvorgabe in `train.html`: **30 Epochen**) folgte ein gezieltes **Fine-Tuning** des MobileNetV2-Backbones – zunächst über die letzten 40 Schichten und in den finalen Runden über die **letzten 60 freigegebenen Schichten**, wobei die Epochenzahl beim Fine-Tuning in `train.html` zeitbasiert je Durchlauf berechnet wird (inklusive Daten-Augmentierung mit Zoom, Rotation, Spiegelung, Helligkeit/Kontrast/Sättigung und eingefrorenen `BatchNormalization`-Schichten).  

Das fertige Modell liegt als TensorFlow.js-Export in `models/a/` (`model.json`, `model.weights.bin`, `metadata.json`) und wird direkt über die lokal ausgelieferten Bibliotheken `vendor/tf.min.js` und `vendor/teachablemachine-image.min.js` im Browser ausgeführt.

---

## 4. Version B: Vortrainiertes Modell

### 4.1 Modellauswahl, Quelle und Lizenz
- **Modell:** `Raisingspree/trashnet-mobilenetv2-sbd`
- **Quelle:** [huggingface.co/Raisingspree/trashnet-mobilenetv2-sbd](https://huggingface.co/Raisingspree/trashnet-mobilenetv2-sbd)
- **Lizenz:** **MIT-Lizenz** (vollständig dokumentiert in `THIRD_PARTY.md` und im Projekt-Tab der App)
- **Architektur:** In PyTorch auf TrashNet vollständig trainiertes MobileNetV2, exportiert als ONNX-Modell (`models/b/model.onnx`, ca. 8,9 MB). Laut `models/b/config.json` erreicht das Modell auf dem ursprünglichen TrashNet-Testsplit eine Accuracy von 92,88 %.

**Begründung der Auswahl:**  
Das Modell nutzt exakt dieselben sechs Klassen in derselben Reihenfolge wie Version A (`cardboard`, `glass`, `metal`, `paper`, `plastic`, `trash`). Dadurch ist ein direkter Vergleich ohne Umetikettierung möglich. Gleichzeitig ist MobileNetV2 im ONNX-Format leichtgewichtig genug, um flüssig im Browser zu laufen.

### 4.2 Einbindung und Kombination (Ensemble A + B)
Version B wird clientseitig über **ONNX Runtime Web** (`vendor/ort.min.js`, MIT-Lizenz) geladen (`numThreads = 1`, damit auf GitHub Pages keine speziellen `COOP`/`COEP`-Serverheader erforderlich sind). Die Bildvorverarbeitung folgt exakt den Vorgaben aus `models/b/config.json`: direktes Skalieren auf 224 × 224 Pixel **ohne** Crop (im Unterschied zu Version A, das intern mittig quadratisch zuschneidet), RGB, `float32` im Format NCHW `[1, 3, 224, 224]`, ImageNet-Normalisierung mit `mean = [0.485, 0.456, 0.406]` und `std = [0.229, 0.224, 0.225]`, anschließend Softmax über die 6 Logits.

In der Live-App werden jedes Foto und jedes Quizbild parallel durch **Modell A und Modell B** geschickt. Die angezeigte Hauptempfehlung basiert auf dem **Mittelwert der Klassenwahrscheinlichkeiten (`A + B`)**, während die Einzelwerte beider Modelle sowie eine aufklappbare Übersicht aller 6 Klassenwerte transparent angezeigt werden. Bei niedriger Sicherheit (`< 60 %`) oder Uneinigkeit zwischen A und B blendet die App einen gezielten Warnhinweis ein – inklusive Prüfung, ob die zweitbeste Klasse ohnehin in dieselbe Tonne gehört, oder dem Sicherheitshinweis *„Im Zweifel: Restmüll.“* (`ui/app.js`).

---

## 5. Prototyp: Funktionalität, Bedienbarkeit & Veröffentlichung

### 5.1 Bewusste Architekturentscheidung: GitHub Pages statt Streamlit
In der ursprünglichen Aufgabenstellung war eine Streamlit-App vorgesehen. Für den finalen Prototyp wurde **Müller** jedoch bewusst als **statische Client-Side-Web-App (PWA) auf GitHub Pages** umgesetzt (lokal startbar über `python3 -m http.server 8081` bzw. `server.py`).

**Gründe für diese Entscheidung:**
1. **DSGVO-konformer Datenschutz („Lokal auf deinem Gerät“):** Bei typischen gehosteten Streamlit-Apps (z. B. auf `streamlit.io` auf US-Servern) wird jedes Foto zur Auswertung über das Internet an einen externen Server geschickt. Bei **Müller** laufen sowohl TensorFlow.js (Modell A, ~10 MB) als auch ONNX Runtime Web (Modell B, ~8,9 MB) direkt im Browser auf der Hardware der Nutzer:innen. **Keine Bilddaten verlassen das Gerät.**
2. **Offline-Fähigkeit vor der Mülltonne:** Gerade draußen am Müllplatz, im Hinterhof oder im Keller ist der Mobilfunkempfang oft schwach. Durch einen integrierten **Service Worker (`sw.js`)** und ein **Web-App-Manifest (`manifest.webmanifest`)** werden App-Oberfläche und beide KI-Modelle beim ersten Besuch lokal zwischengespeichert – danach funktioniert die Erkennung auch bei schlechtem Netz oder komplett **offline**.
3. **Eigenes UI-Design statt Streamlit-Standardoberfläche:** Mit dem starren Standard-Layout einer typischen Streamlit-Oberfläche wollte ich mich für eine mobile Kamera-App nicht zufriedengeben. Mit HTML/CSS/JS auf GitHub Pages ließ sich die Bedienung exakt so schlank und direkt gestalten, wie sie vor dem Mülleimer gebraucht wird.
4. **Performance & Zuverlässigkeit:** Keine Cold-Start-Wartezeiten und keine gemeinsam genutzte, auf ca. 2,7 GB RAM begrenzte Server-CPU wie bei kostenlosen Streamlit-Cloud-Instanzen; die Modelle sind kompakt genug (~19 MB gesamt), um flüssig (teils WebGL-beschleunigt) direkt auf dem Smartphone zu laufen.
5. **Wartungsfreiheit:** Alle Skripte, Schriften und Modellgewichte liegen gebündelt im Repository – für den laufenden Betrieb sind keine Python-Serverpakete nötig (eine `requirements.txt` dokumentiert lediglich `Pillow` für die optionalen Datensatz-Skripte in `scripts/`).

### 5.2 Funktionsumfang, Bedienbarkeit und Ausblick
Die Oberfläche (`index.html`, `ui/app.css`, `ui/app.js`) ist bewusst **„stupid simple“** gehalten:
- **Scannen (Zwei-Knopf-Prinzip):** Im Mittelpunkt stehen genau zwei klare Aktionen – *Kamera öffnen* oder *Bild wählen* (plus Drag & Drop und Testbeispiele) –, und sofort erscheint die Tonnenempfehlung samt Praxistipp. Für die fachliche Transparenz im Projekt (z. B. bei der Bewertung) bleiben die Einzelergebnisse und Klassenwahrscheinlichkeiten beider Modelle darunter aufklappbar sichtbar.
- **Trennquiz:** Nutzer:innen ordnen Testfotos selbst einer Tonne zu und sehen sofort, ob sie richtig lagen und was beide KI-Modelle geantwortet hätten.
- **Tonnen-Guide:** Kompakte Übersicht zu Gelber Tonne, Papiertonne, Altglas und Restmüll mit „Das gehört rein / Das nicht“-Listen.
- **Projekt- & Vergleichsseite:** Integrierte Projektinfos sowie eine eigene Evaluationsseite (`evaluate.html`).
- **Bewusster Ausblick (Kommunale Regeln):** Eine PLZ- oder Kommunen-Auswahl (z. B. für regionale Unterschiede zwischen Gelbem Sack und Wertstofftonne oder lokale Biotonnen-Regeln) wäre für eine flächendeckende Markteinführung sinnvoll, hätte durch die Vielzahl deutscher Abfallsatzungen den Rahmen dieses Prototyps jedoch gesprengt und ist daher als nächste Ausbaustufe festgehalten.

Das GitHub-Repository enthält eine ausführliche `README.md`, `DOKUMENTATION.md`, `requirements.txt`, `THIRD_PARTY.md`, `CONTRIBUTING.md`, `LICENSE` (MIT) sowie einen automatischen GitHub-Pages-Deployment-Workflow (`.github/workflows/pages.yml`), bei dem `scripts/build_site.py` vor der Veröffentlichung alle HTML-Links, Service Worker, Manifest, Modelle, WASM-Runtimes und Testbilder automatisch validiert.

---

## 6. Vergleich der beiden Versionen

### 6.1 Testkriterien und Testbedingungen
Beide Modelle (A, B sowie die Kombination A + B) wurden auf `evaluate.html` unter identischen Bedingungen gegeneinander getestet:
- **Kriterium 1 – Klasse richtig:** Exakte Vorhersage der Materialklasse (z. B. `cardboard`).
- **Kriterium 2 – Tonne richtig:** Richtige Entsorgungstonne, auch wenn die Unterklasse verwechselt wurde (z. B. `paper` statt `cardboard` → beides Papiertonne). Für Endnutzer:innen ist dies das entscheidende Praxiskriterium.
- **Testsätze:** Drei Datensätze mit jeweils **30 Fotos pro Klasse** (180 Fotos in Satz 1 und Satz 2 über alle 6 Klassen; **150 Fotos in Satz 3**, da der Recycling-Datensatz nur 5 der 6 Klassen abdeckt und keine `trash`-Klasse enthält). Keines dieser Testfotos war im Training von Version A enthalten.

### 6.2 Ergebnisse

| Modell | Satz 1: TrashNet (Klasse) | Satz 2: vielfältige Hintergründe (Klasse) | Satz 3: Recycling-Fotos (Klasse) |
| --- | ---: | ---: | ---: |
| **Version A (Teachable Machine)** | 81,1 % | **93,3 %** | **81,3 %** |
| **Version B (Vortrainiertes MobileNetV2)** | **95,0 %** | 61,1 % | 35,3 % |
| **A + B (Mittelwert)** | 91,7 % | **93,3 %** | 76,7 % |

Bei der **Tonnen-Genauigkeit** erreicht die Kombination **A + B** Werte von **93,9 %** (Satz 1), **97,8 %** (Satz 2) und **83,3 %** (Satz 3).

### 6.3 Methodische Einschränkungen und Fazit
- **Einschränkungen / Testbedingungen:** Im strengen Sinne handelt es sich **nicht um vollständig symmetrische Testbedingungen**, da Version A auf einem kombinierten Datensatz aus vier Quellen (~12.500 Bilder) trainiert wurde, das vortrainierte Vergleichsmodell B hingegen ausschließlich auf TrashNet. Zudem wurde Version B von seinen Autor:innen auf TrashNet trainiert (Satz 1 kann für B daher höher ausfallen), und bei 30 Bildern pro Klasse entspricht ein einzelnes Foto bereits 3,3 Prozentpunkten. Gerade diese Asymmetrie ist für das Projekt jedoch aufschlussreich.
- **Begründetes Fazit:** Version B glänzt unter Laborbedingungen (TrashNet: 95,0 %), verliert bei realistischen, vielfältigen Hintergründen jedoch massiv an Genauigkeit (61,1 % bzw. 35,3 % – klassischer *Domain Shift* / Overfitting auf den Ausgangsdatensatz). **Version A** generalisiert dank der breiteren Datenbasis (~12.500 Bilder) und Augmentierung über alle drei Testsätze hinweg deutlich stabiler (81–93 %). Die Kombination **A + B** fängt Ausreißer auf Satz 1 und 2 sehr gut ab, wird auf Satz 3 allerdings durch die vielen Fehlklassifikationen von B leicht heruntergezogen. Für eine reine Alltags-Nutzung ist damit ein breit trainiertes eigenes Modell (Version A) dem rein auf TrashNet vortrainierten Modell (Version B) klar überlegen.

---

## 7. Schwierigkeiten, Lösungen und Reflexion des KI-Einsatzes

### 7.1 Technische Schwierigkeiten und Lösungen im Projekt
1. **Einbruch von Modell B bei Alltagsfotos:** Das vortrainierte Modell versagte bei Bildern mit unruhigem Hintergrund. **Lösung:** Zusammenstellung eines deutlich größeren, gemischten Trainingsdatensatzes für Version A sowie Kombination beider Modelle als Ensemble.
2. **Klassenungleichgewicht bei Restmüll (`trash`):** Zu wenige Restmüll-Beispiele führten dazu, dass Restmüll oft fälschlich als Verpackung klassifiziert wurde. **Lösung:** Gezieltes Oversampling der Klasse `trash` (u. a. mit gespiegelten Varianten) und Einbindung von Lebensmittelresten als Restmüll.
3. **Instabilität beim Browser-Fine-Tuning (`train.html`):** Beim Nachtrainieren der letzten MobileNet-Schichten im Browser traten zunächst `NaN`-Werte im Loss und Abweichungen zwischen Training und Inferenz auf. **Lösung:** `BatchNormalization`-Layer wurden explizit im Inferenzmodus eingefroren (`training: false`), Learning-Rate-Cosine-Decay eingeführt und Input-Batches vorab auf ungültige Pixelwerte geprüft.

### 7.2 Reflexion des KI-Einsatzes beim Programmieren und Konzipieren
KI-Werkzeuge und KI-Agenten wurden in diesem Projekt gezielt als Arbeitswerkzeug eingesetzt, während Konzeption, Zielsetzung und die abschließende Präsentation (Pitch) in eigener Hand lagen:

- **Datensatz- und Modellrecherche:** Nach der eigenen Ideenfindung wurde ein KI-Agent damit beauftragt, geeignete Abfall-Bilddatensätze auf Basis von TrashNet sowie ein passendes vortrainiertes Referenzmodell zu recherchieren. So wurden die drei Zusatzdatensätze sowie `Raisingspree/trashnet-mobilenetv2-sbd` als Version B gefunden.
- **Gezieltes Fine-Tuning von Version A:** Statt blind auf Standardwerte zu vertrauen, wurde dem KI-Agenten konkret das `teachablemachine-community`-Repository als Grundlage vorgegeben, mit der Anweisung, das MobileNetV2-Basismodell über mehrere Trainingsläufe hinweg anzupassen und gezielt die **letzten 60 Schichten** für das Fine-Tuning freizugeben.
- **Umsetzung, UI und Repository-Feinschliff:** Die schlanke Zwei-Knopf-Oberfläche, das HTML/CSS/JS-Grundgerüst, die Datenskripte (`scripts/`), die Fehlersuche (z. B. beim BatchNorm-Einfrieren und der ONNX-Normalisierung) sowie das abschließende Aufpolieren des GitHub-Repositories (README, Struktur, Build-Validierung, PWA-Caching) entstanden in enger Zusammenarbeit mit KI.
- **Dokumentation & Eigenleistung:** Auch die Ausarbeitung dieser Projektdokumentation wurde effizient unterstützt, indem die eigene Vorgehensweise mündlich eingesprochen und durch die KI strukturiert sowie als Abgabe-PDF formatiert wurde. Die fachliche Überprüfung der Ergebnisse, bewusste Architekturentscheidungen (GitHub Pages statt Streamlit) und der anschließende **Pitch** erfolgen vollständig eigenständig.
- **Fazit:** KI-Agenten nehmen enorm viel Recherche-, Skript- und Formatierungsarbeit ab. Gleichzeitig erfordert ein funktionierendes ML-Projekt weiterhin eigene Kontrolle – von der Wahl sinnvoller Klassen und der ehrlichen Bewertung ungleicher Trainingsbedingungen bis hin zum Testen der fertigen Web-App.

---

## 8. Quellenverzeichnis

### Fachliche Quellen (Problembezug & Statistik)
- **Umweltbundesamt (UBA):** *Verpackungsabfälle / Fehlwürfe in der Gelben Tonne und im Gelben Sack* sowie *Restmüllanalyse in Deutschland (Zusammensetzung des Hausmülls)* – [umweltbundesamt.de](https://www.umweltbundesamt.de/)
- **Stiftung Zentrale Stelle Verpackungsregister (ZSVR):** *Hinweise zur Sammelqualität und Fehlwurfquoten bei Leichtverpackungen*

### Datensätze, Modelle und Bibliotheken
- **TrashNet-Datensatz:** Yang & Thung – [huggingface.co/datasets/garythung/trashnet](https://huggingface.co/datasets/garythung/trashnet) (MIT-Lizenz)
- **Garbage Classification (Mirror):** [huggingface.co/datasets/Dhurgananth/waste-garbage-management-dataset](https://huggingface.co/datasets/Dhurgananth/waste-garbage-management-dataset)
- **Recycling-Datensatz:** [huggingface.co/datasets/viola77data/recycling-dataset](https://huggingface.co/datasets/viola77data/recycling-dataset) (Apache-2.0)
- **Recyclable and Household Waste Classification:** [kaggle.com/datasets/alistairking/recyclable-and-household-waste-classification](https://www.kaggle.com/datasets/alistairking/recyclable-and-household-waste-classification) (MIT-Lizenz)
- **Version A Basis / Bibliothek:** Google Teachable Machine (`@teachablemachine/image`, Apache-2.0) & TensorFlow.js (Apache-2.0)
- **Version B Modell:** `Raisingspree/trashnet-mobilenetv2-sbd` – [huggingface.co/Raisingspree/trashnet-mobilenetv2-sbd](https://huggingface.co/Raisingspree/trashnet-mobilenetv2-sbd) (MIT-Lizenz)
- **ONNX Runtime Web:** Microsoft (`microsoft/onnxruntime`, MIT-Lizenz)
