# Drittquellen

| Was | Quelle | Lizenz |
|---|---|---|
| Datensatz TrashNet (Testbilder in `data/test`, Training und freigestellte Dose `ui/can.webp` aus `metal100.jpg`) | [garythung/trashnet](https://huggingface.co/datasets/garythung/trashnet), Yang & Thung | MIT (laut Datensatzkarte) |
| Zusatz-Trainingsdaten (nicht im Repo) | [Dhurgananth/waste-garbage-management-dataset](https://huggingface.co/datasets/Dhurgananth/waste-garbage-management-dataset), Mirror von „Garbage Classification“ | auf Hugging Face als MIT angegeben; die Originallizenz konnten wir nicht prüfen, deshalb liegen diese Bilder nicht im Repo |
| Zusatz-Trainingsdaten (nicht im Repo) | [viola77data/recycling-dataset](https://huggingface.co/datasets/viola77data/recycling-dataset) | Apache-2.0 |
| Zusatz-Trainingsdaten (nicht im Repo) | [alistairking/recyclable-and-household-waste-classification](https://www.kaggle.com/datasets/alistairking/recyclable-and-household-waste-classification) auf Kaggle | MIT (laut Datensatzseite) |
| Version B, `models/b/model.onnx` | [Raisingspree/trashnet-mobilenetv2-sbd](https://huggingface.co/Raisingspree/trashnet-mobilenetv2-sbd) | MIT |
| Teachable-Machine-Bibliothek, `vendor/teachablemachine-image.min.js` | [googlecreativelab/teachablemachine-community](https://github.com/googlecreativelab/teachablemachine-community) | Apache-2.0 |
| TensorFlow.js, `vendor/tf.min.js` | [tensorflow/tfjs](https://github.com/tensorflow/tfjs) | Apache-2.0 |
| ONNX Runtime Web, `vendor/ort*.js/.wasm` | [microsoft/onnxruntime](https://github.com/microsoft/onnxruntime) | MIT |
| Lokale Schriftdateien (lateinischer Zeichensatz) | [Archivo Black](https://github.com/google/fonts/tree/main/ofl/archivoblack) und [DM Sans](https://github.com/google/fonts/tree/main/ofl/dmsans) | SIL OFL 1.1, Lizenztexte in `ui/fonts` |
| Basismodell von Version A | MobileNetV2 (ImageNet), geladen von Googles Teachable-Machine-Speicher beim Training | Apache-2.0 |
