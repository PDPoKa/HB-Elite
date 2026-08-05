# HB Elite v2.0

Dieses Update erweitert das vorhandene HB-Elite-Projekt um einen vollständigen Gym-Tracker.

## Neu in v2.0

- frei wählbare Satzanzahl
- Gewicht, Wiederholungen und RPE je Satz
- Aufwärm- und Arbeitssätze
- Pausentimer
- Ganzkörper A und B
- Übungsbibliothek mit Suche
- letzte Trainingswerte
- Trainingshistorie
- persönliche Rekorde
- geschätztes 1RM
- lokales Speichern im Browser

## Installation als Update

1. Beende den Entwicklungsserver mit `Strg + C`.
2. Entpacke dieses ZIP.
3. Kopiere alle enthaltenen Dateien direkt nach:

   `C:\Users\kiang\Documents\hb-elite`

4. Wähle bei Rückfragen **Dateien im Ziel ersetzen**.
5. Öffne das Terminal im Projektordner:

```powershell
cd $HOME\Documents\hb-elite
```

6. Pakete prüfen:

```powershell
npm install
```

7. App starten:

```powershell
npm run dev
```

8. Browser öffnen:

`http://localhost:3000`

Passwort:

`ABI2027`

## GitHub und Vercel aktualisieren

Wenn alles funktioniert:

```powershell
git status
git add .
git commit -m "HB Elite v2.0 Gym Tracker"
git push origin main
```

Vercel baut danach automatisch die neue Website.

## Speicherung

Die Gym-Daten werden in dieser Version lokal im Browser gespeichert. Das bedeutet:
- Auf demselben Browser bleiben die Daten erhalten.
- Auf mehreren Geräten sind sie noch nicht synchron.
- Cloud-Synchronisierung mit Supabase folgt in einem späteren Update.
