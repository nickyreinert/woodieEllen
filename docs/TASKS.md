# Offene Tasks

- [ ] **Ressourcen-Label im Konzern**
  - Ist: Oben steht die Ressource (z.B. "Synergien" = Bestand); im zweiten Container (Produktion/Aktion) steht ebenfalls "Synergien".
  - Soll: Dort steht die Bezeichnung der Produktionsstätte/Arbeit (z.B. "Think Tank"), nicht der Ressourcenname.
  - Gilt für alle Welten/Ressourcen.

- [ ] **Welten-übergreifende Inputs**
  - Ist: Welten sind bei den Inputs voneinander unabhängig.
  - Soll: Feld braucht Holz, Imkerei braucht Bretter, Konzern braucht Möbel.
  - Mechanik umsetzen und Balance prüfen.

- [ ] **Konzern-Bilanz und Auto-Schalter**
  - Ist: Bilanz (Einnahmen/Ausgaben pro Takt) fehlt im Konzern; Auto-Schalter liegt oben im Abteilungs-Container (Wald).
  - Soll: Bilanz mit Einnahmen/Ausgaben pro Takt anzeigen.
  - Soll: Auto-Schalter unter die Interaktionen (Aktions-Container "Meeting einberufen / Synergien verwerten …").
  - Einheitliches UI in allen Welten.

- [ ] **Tooltip bei Taler-Anzeige**
  - Ist: Globales Vermögen oben rechts ohne Aufschlüsselung.
  - Soll: Tooltip zeigt pro Welt den Taler-Beitrag.
  - Soll: Tooltip zeigt die Summe pro Takt.

- [ ] **Konzern: Prozessübersicht und Animation**
  - Ist: Prozessübersicht-Button/Flow schwer verständlich; Figuren (z.B. Fliegen, Schafe) laufen teils rückwärts.
  - Soll: Verständlicherer Prozessflow, gleiche Struktur in jeder Welt.
  - Soll: Ausrichtung der Figuren in der Animation korrigieren.

## Runde 2

- [x] **6. Konzern-Kosten**
  - Ist: Synergien (Meeting einberufen / Synergien verwerten) sind kostenlos; Gras (Feld) und Samen (Wald) kosten Geld.
  - Soll: Gleiche Logik wie bei Gras/Samen; prüfen, wo Synergien Kosten haben müssen.
  - Soll: Wirtschaft des Konzerns auf Stimmigkeit prüfen.

- [x] **7. Feld-Prozess**
  - Ist: "Gras wird gefressen → Vlies → Wolle"; Vlies fehlt in der Ressourcenliste.
  - Soll: Gras → Wolle; Vlies ergänzen oder entfernen.
  - Soll: Prozessreihenfolge fachlich korrigieren.

- [x] **8. Prozessübersicht**
  - Ist: Rohstoffe nicht als Kette dargestellt; Übersicht scrollt mit.
  - Soll: Kette links nach rechts wie in einer Fabrik (Ressource → Verarbeitung → Ergebnis, mit Verkaufs-Knoten).
  - Soll: Übersicht bleibt beim Scrollen sticky (statt der Ressourcenübersicht).
  - Soll: Hover über Ausbau-Container zeigt interaktive Vorschau, wie sich der Prozess mit dem Upgrade verändert (z.B. mehr Produktion an anderer Stelle).

- [x] **9. Konzernzentrale "Alles automatisch (5/5)"**
  - Ist: Anzeige stimmt nicht, da nur zwei Aktionsbuttons sichtbar sind.
  - Soll: Auto-Logik und Freischaltung (Level 4) prüfen.
  - Soll: Nur freigeschaltete Aktionen zählen.

- [x] **10. Konzern "Synergien verwerten"**
  - Ist: Zähler zählt automatisch hoch (z.B. "18 × 40.000", "20 ×").
  - Soll: Anzeige, wie viele Synergien pro Aktion verwertet werden, abhängig vom Level (aktuell max. 2).
  - Soll: Prüfen, ob die Aktion-Logik korrekt ist und ob dasselbe bei anderen Aktionen passiert.
