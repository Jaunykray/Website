# Deine Musik-Portfolio Website
## Anleitung: Inhalte selbst anpassen

---

## Ordnerstruktur

```
musicsite/
│
├── index.html          ← Nie anfassen
├── content.json        ← HIER änderst du ALLES
│
├── css/
│   └── style.css       ← Nie anfassen
├── js/
│   └── main.js         ← Nie anfassen
│
├── audio/              ← Deine MP3-Dateien rein
├── video/              ← (optional, falls lokale Videos)
├── images/
│   ├── covers/         ← Artwork-Bilder der Tracks
│   └── about/          ← Fotos für die About-Seite
```

---

## content.json – Die einzige Datei die du bearbeitest

Öffne `content.json` mit einem Texteditor (z.B. TextEdit auf Mac, Notepad auf Windows,
oder besser: [VS Code](https://code.visualstudio.com/) – kostenlos).

---

### 1. Deine Basis-Infos ändern

```json
"artist": {
  "name": "Hier deinen Namen eintragen",
  "tagline": "Composer · Film · TV",
  "email": "deine@email.com",
  "instagram": "https://instagram.com/deinprofil",
  "imdb": ""
}
```

---

### 2. Showreel-Video einbetten

Gehe zu deinem YouTube-Video → Teilen → Einbetten.
Du siehst eine URL wie: `https://www.youtube.com/embed/ABC123xyz`
Diese URL trägst du hier ein:

```json
"showreel": {
  "videoUrl": "https://www.youtube.com/embed/ABC123xyz",
  "headline": "Music that moves pictures.",
  "subline": "Film · Documentary · Advertising"
}
```

---

### 3. Tracks hinzufügen / ändern

Für jeden Track brauchst du:
- Die **MP3-Datei** im Ordner `audio/`
- Das **Artwork-Bild** im Ordner `images/covers/`

```json
"tracks": [
  {
    "title": "Dein Track-Titel",
    "genre": "Orchestral",
    "year": "2024",
    "client": "Name des Auftraggebers",
    "audioFile": "audio/mein-track.mp3",
    "coverImage": "images/covers/mein-artwork.jpg",
    "previewStart": 30
  }
]
```

> **previewStart**: Ab welcher Sekunde soll die Vorschau starten?
> Beispiel: `30` = der Track startet bei 0:30 wenn die Maus drüber geht.

**Weiteren Track hinzufügen:** Kopiere den ganzen Block `{ ... }` und füge ihn mit einem Komma getrennt ein:

```json
"tracks": [
  { ...Track 1... },
  { ...Track 2... },
  { ...NEUER TRACK... }
]
```

---

### 4. About-Seite füllen

```json
"about": {
  "bioShort": "Kurzer Einleitungssatz.",
  "bioLong": "Längerer Text über dich und deine Arbeit.",
  "credits": [
    { "label": "Film", "value": "Filmtitel · Regie: Name" },
    { "label": "Werbung", "value": "Marke, Agentur" }
  ],
  "images": [
    { "file": "images/about/foto1.jpg", "caption": "" },
    { "file": "images/about/foto2.jpg", "caption": "" }
  ]
}
```

Bilder kommen in den Ordner `images/about/` – JPEG oder PNG, idealerweise Hochformat (3:4).

---

### 5. Passwort für Clients & Projects ändern

```json
"projects": {
  "password": "DEIN_NEUES_PASSWORT",
  ...
}
```

---

### 6. Projekte auf der geschützten Seite hinzufügen

Für YouTube-Clips: Gehe zu deinem Video → Teilen → Einbetten → URL kopieren.

```json
"items": [
  {
    "title": "Projektname",
    "client": "Auftraggeber",
    "year": "2024",
    "description": "Kurze Projektbeschreibung.",
    "clipUrl": "https://www.youtube.com/embed/CLIP_ID",
    "fullUrl": "https://www.youtube.com/embed/FULL_ID"
  }
]
```

`clipUrl` = kurzer Ausschnitt (Teaser)
`fullUrl` = vollständige Version (als Link zugänglich)

---

## Website online stellen (kostenlos)

### Option A: Netlify (empfohlen, kostenlos)
1. Gehe zu [netlify.com](https://netlify.com) → Account erstellen
2. Ziehe deinen `musicsite/`-Ordner auf die Netlify-Seite
3. Fertig – deine Website hat sofort eine URL

### Option B: GitHub Pages (für Technik-Affine)
1. GitHub-Account erstellen
2. Neues Repository erstellen
3. Dateien hochladen
4. Settings → Pages aktivieren

---

## Häufige Fehler

| Problem | Lösung |
|---|---|
| Bild erscheint nicht | Dateiname in JSON muss exakt passen (Groß-/Kleinschreibung!) |
| Audio spielt nicht | MP3 muss im `audio/`-Ordner liegen |
| Seite ist leer | JSON-Datei auf Tippfehler prüfen (fehlendes Komma, fehlende Anführungszeichen) |
| Video lädt nicht | YouTube-Embed-URL verwenden, nicht die normale URL |

**JSON-Datei prüfen:** Kopiere den Inhalt von content.json und füge ihn auf
[jsonlint.com](https://jsonlint.com) ein – dort siehst du sofort ob ein Fehler drin ist.

---

Fragen? Schreib einfach weiter mit Claude und zeige den Fehler oder Inhalt,
den du ändern möchtest.

---

## Neue Ordnerstruktur für Tracks

```
musicsite_clean/
├── audio/
│   └── general/        ← MP3s für "General Music" Tracks
├── video/
│   └── film/           ← MP4s für "Music for Film" Tracks
├── images/
│   └── covers/         ← Artworks nur für General Music Tracks
```

### Film-Track hinzufügen (Video-Kachel)

```json
{
  "title": "Mein Film Score",
  "genre": "Score",
  "year": "2024",
  "client": "Auftraggeber",
  "videoFile": "video/film/meinfilm.mp4",
  "previewStart": 5,
  "category": "film"
}
```

- `videoFile` statt `audioFile` → wird als Video-Kachel angezeigt
- Kein `coverImage` nötig → erster Frame des Videos wird als Poster genutzt
- `previewStart` → ab welcher Sekunde das Video beim Hover startet
- Videos bitte als **MP4 (H.264)** exportieren für beste Browser-Kompatibilität
- Empfohlene Größe: max. 30 Sekunden Clip, unter 20 MB

### General Music Track (Audio-Kachel)

```json
{
  "title": "Mein Track",
  "genre": "Orchestral",
  "year": "2024",
  "client": "Auftraggeber",
  "audioFile": "audio/general/meintrack.mp3",
  "coverImage": "images/covers/meinartwork.jpg",
  "previewStart": 30,
  "category": "general"
}
```
