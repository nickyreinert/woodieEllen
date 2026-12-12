# Spielanpassungen – konsolidiertes Protokoll

Die chronologischen Notizen wurden thematisch geordnet und Wiederholungen zusammengeführt. Spätere Präzisierungen gelten, wenn sie frühere Aussagen konkretisieren. Dieses Dokument fasst den vereinbarten Umsetzungsumfang zusammen.

## 1. Fortschritt, XP und Level

- XP werden direkt an der jeweiligen Aktion angezeigt, zum Beispiel `+10 XP`.
- Die zentrale Anzeige zeigt ausschließlich den aktuellen XP-Fortschritt bis zum nächsten Level. Kaufzähler und Umrechnungen in benötigte Käufe entfallen.
- Jede Spielwelt hat ein eigenes Level. Die zentrale Levelanzeige muss erkennen lassen, zu welcher Welt das angezeigte Level gehört.
- Das Level wird nicht zusätzlich in der gerenderten Spielwelt eingeblendet. Der aktuelle Spieltag bleibt dagegen in jeder Welt sichtbar.
- Den Fehler beheben, durch den der Level-Fortschrittsbalken teilweise unkontrolliert springt.

## 2. Upgrade- und Aktionskarten

- Gekaufte Upgrades und Ausbaustufen bleiben sichtbar und werden als gekauft bzw. nicht mehr verfügbar ausgegraut dargestellt.
- Gesperrte Upgrades erklären direkt, warum sie gesperrt sind, welche Voraussetzung fehlt und wie diese erfüllt werden kann.
- Karten trennen Funktionserklärung und Kennzahlen:
  - **Beschreibung:** verständlicher Fließtext zur Funktion.
  - **Kennzahlen:** aktueller Zustand und Zustand nach dem Upgrade (IST → SOLL), klar hervorgehoben.
- Kennzahlen und Funktion bleiben auch bei vollständig ausgebauten Karten sichtbar.
- Button-Titel werden auf einheitliche Begriffe geprüft. Dieselbe Personalart oder Aktion erhält überall dieselbe Bezeichnung.
- Redundante Fragezeichen werden entfernt. Falls ein Fragezeichen eine notwendige Funktion hat, bleibt höchstens eines und seine Bedeutung ist verständlich.

## 3. Aktionen an den Spieltakt koppeln

Alle Aktionen sollen grundsätzlich an den Spieltakt gebunden sein. Die Mechanik gilt für sämtliche bereits vorhandenen Welten.

- Manuelle Aktionen und Automatisierung sind getrennt ausbaubar:
  - **Manuell:** Upgrades erhöhen die Menge, die der Spieler bei einer eigenen Aktion ausführen kann.
  - **Automatisiert:** Upgrades erhöhen die automatisch ausgeführte Menge oder Häufigkeit pro Takt.
- Die Pfade dürfen sich ergänzen; einzelne Upgrades können bei Bedarf beide verbessern.
- Zu den betroffenen Aktionen gehören unter anderem Bäume fällen und pflanzen, Holz verkaufen sowie Bretter sägen. Entsprechende Produktions- und Verkaufsaktionen der anderen Welten sind ebenfalls einzubeziehen.
- Aktionskarten zeigen dezent die jeweilige Menge bzw. Anzahl der Aktionen pro Takt.
- Aktionsmengen, Upgrade-Stufen und Geschwindigkeiten sind so auszubalancieren, dass mehr Interaktion und Strategie entstehen, ohne unnötige Komplexität.

## 4. Wirtschaft und Balancing zwischen den Welten

### Produktions- und Verkaufskapazitäten

- Produktion, Verarbeitung und Verkauf pro Takt für alle Welten gegenüberstellen. Automatisierte Produktion und manuelle bzw. automatische Absatzkapazität müssen zusammenpassen.
- Insbesondere den Wollüberschuss in der Feldwelt untersuchen: Beobachtet wurden etwa 26.000 Wolle im Lager bei nur 60 Wolle pro Verkaufsvorgang, während die Schafe weiterproduzieren und den Bestand teils sofort ausgleichen.
- Prüfen, ob die Ursache ein individueller Ausbauzustand oder ein systematisches Balancingproblem ist. Upgrade-Stufen und ihre Wirkung auf Produktion und Absatz mit der bereits angepassten Waldwelt vergleichen.
- Spieler müssen angesammelte Ressourcen tatsächlich abbauen können. Dauerhafte Produktion oberhalb der erreichbaren Absatzkapazität darf keinen unauflösbaren Überschuss erzeugen.
- Nicht pauschal nur die Verkaufskapazität erhöhen: zuerst die gesamte Produktions-, Verarbeitungs- und Absatzmechanik analysieren.

### Weltübergreifender Fortschritt

- Ausbau früherer Welten soll in späteren Welten einen spürbaren Vorteil bieten und langfristig wirtschaftlich relevant bleiben.
- Dieser Vorteil darf den eigenständigen Fortschritt und die Herausforderung späterer Welten nicht trivial machen. Preise, Investitionskosten und Anforderungen sind entsprechend auszubalancieren.
- Zusätzliche Ressourcen oder Voraussetzungen (zum Beispiel Holz für den Feldausbau) sind nur dann einzuführen, wenn sie das Zusammenspiel verbessern, ohne unnötige Komplexität zu schaffen.
- Der Fortschritt soll weder wie ein Neustart bei null wirken noch trivial oder frustrierend werden.

### Mehrstufige Wertschöpfungsketten

- In allen Welten sollen zusammenhängende Produktionsketten wirtschaftlich sinnvoll sein, zum Beispiel **Wolle → Garn → Pullover** und **Holz → Bretter → Möbel**.
- Hochwertige Endprodukte sollen attraktiv sein. Mehr Verkäufe höherwertiger Produkte erfordern entsprechend mehr verarbeitete Waren und Rohstoffe.
- Rohstoffe müssen sinnvoll zwischen Direktverkauf, Zwischenprodukten und Endprodukten aufteilbar sein. Produktion, Verarbeitung und Verkauf der einzelnen Stufen müssen aufeinander abgestimmt und ausbaubar bzw. automatisierbar sein.
- Die Optimierung der gesamten Kette soll langfristig den größten wirtschaftlichen Erfolg ermöglichen. Eine Spezialisierung auf einzelne Stufen bleibt eine mögliche, aber gegebenenfalls weniger effiziente Strategie; isoliertes Maximieren einer Ressource darf nicht der offensichtliche wirtschaftliche Königsweg sein.
- Engpässe sollen strategische Entscheidungen fördern und nicht den Spielfortschritt blockieren.

## 5. Spielwelt-UI und Benachrichtigungen

- Die zusätzliche Überschrift „Dein Wald“ entfernen.
- Anzeigen für Bäume und Zäune verständlich beschriften; insbesondere muss klar sein, was die Zaun-Anzeige bedeutet. Die bestehende Grafik kann grundsätzlich bleiben.
- Den Spieltag in jeder Welt anzeigen. Levelinformationen gehören in die zentrale Fortschrittsanzeige und werden nicht doppelt in der Spielwelt dargestellt (siehe Abschnitt 1).
- Benachrichtigungen bleiben sichtbar, solange der Mauszeiger darüber steht.
- Die Zusammenfassung der Ereignisse während längerer Abwesenheit bleibt deutlich länger sichtbar, damit sie in Ruhe gelesen werden kann.

## 6. Figuren und Grafiken

- Den Hund in der Feldwelt so positionieren, dass er natürlich in die Umgebung integriert ist und nicht über den Schafen schwebt.
- Woody Allen als übergreifenden Chef in allen Welten konsistent darstellen, nicht nur in der ersten Welt.
- Gebäude erhalten eine stimmige, einheitliche Designsprache. Das einfache, günstige Haus kann als Referenz dienen; das Schloss soll überarbeitet werden.
- Auch Gebäude ohne XP-Produktion sollen visuell ansprechend und passend gestaltet sein.
- SVG ist bevorzugt; wenn sich ein Motiv damit nicht überzeugend umsetzen lässt, sind gerenderte Grafiken ebenfalls möglich. Maßgeblich ist das visuelle Ergebnis.
