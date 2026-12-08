// Modell-Klassen (TrashNet) -> deutsche Entsorgung. Gilt für Modell A und B (gleiche Labels).
window.CLASSES = ["cardboard", "glass", "metal", "paper", "plastic", "trash"];

// Die vier Ziele, die die App kennt. Farben = übliche Tonnenfarben in Deutschland.
window.BIN_TYPES = {
  gelb:  { label: "Gelbe Tonne", alt: "oder Gelber Sack", prep: "Ab in die", color: "#facc15", ink: "#1a1400",
           yes: ["Joghurtbecher", "Getränkedosen", "Folien & Tüten", "Tetrapaks", "Konservendosen"],
           no: ["Spielzeug aus Plastik", "Zahnbürsten", "Pfandflaschen (zurück in den Laden!)"] },
  blau:  { label: "Papiertonne", alt: "blaue Tonne", prep: "Ab in die", color: "#3b82f6", ink: "#fff",
           yes: ["Zeitungen & Hefte", "Kartons (flach!)", "Eierkartons", "Papiertüten"],
           no: ["Kassenbons", "Backpapier", "Pizzakarton mit Fettflecken", "Taschentücher"] },
  glas:  { label: "Altglas-Container", alt: "nach Farbe: weiß, grün, braun", prep: "Ab in den", color: "#22c55e", ink: "#04210f",
           yes: ["Marmeladengläser", "Weinflaschen", "Ölflaschen", "blaues Glas zum Grünglas"],
           no: ["Trinkgläser", "Spiegel & Fensterglas", "Glühbirnen", "Porzellan"] },
  rest:  { label: "Restmüll", alt: "graue/schwarze Tonne", prep: "Ab in den", color: "#9ca3af", ink: "#111",
           yes: ["Hygieneartikel", "Staubsaugerbeutel", "Kassenbons", "Zigarettenkippen", "kaputtes Geschirr"],
           no: ["Batterien & Akkus (Sammelbox!)", "Elektrogeräte (Wertstoffhof)", "Farben & Lacke"] },
};

window.BINS = {
  cardboard: { name: "Pappe & Karton", type: "blau", tip: "Flach falten – dann passt viel mehr rein." },
  paper:     { name: "Papier",         type: "blau", tip: "Kassenbons und beschichtetes Papier gehören in den Restmüll." },
  glass:     { name: "Glas",           type: "glas", tip: "Deckel ab, nach Farbe sortieren. Pfandflaschen zurück in den Laden." },
  plastic:   { name: "Plastik",        type: "gelb", tip: "Nur Verpackungen. Leer löffeln reicht – ausspülen musst du nicht." },
  metal:     { name: "Metall",         type: "gelb", tip: "Dosen und Deckel. Alufolie zu einer Kugel knüllen." },
  trash:     { name: "Restmüll",       type: "rest", tip: "Wenn's nirgends sonst passt. Im Zweifel lieber hier als falsch im Gelben Sack." },
};

// Lokalbezug: eigene Gemeinde eintragen (erscheint oben in der App).
window.LOCAL = {
  place: "Deine Gemeinde",
  note: "Regeln je Landkreis – im Zweifel gilt dein Abfallkalender",
};
