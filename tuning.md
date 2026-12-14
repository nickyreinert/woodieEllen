# Offen: Balance-Prüfung

Alle übrigen Punkte des Protokolls sind umgesetzt. Offen ist nur die Balance-Prüfung (mit dem Simulator `tools/playtest/sim.js`), die später gemacht wird.

Zusätzlich zu Abschnitt 4: Aktionsmengen, Upgrade-Stufen und Geschwindigkeiten der takt-gekoppelten Aktionen so ausbalancieren, dass mehr Interaktion und Strategie entstehen, ohne unnötige Komplexität.

## Wirtschaft und Balancing zwischen den Welten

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

## Umgesetzt (Stand dieser Runde)

- Weltübergreifende Kosten: Wollhalle/Spinnerei (Feld) und Nektarhalle/Schleuderei (Imkerei) kosten zusätzlich Bretter, die Schleuderei auch Wolle (`x:()=>({…})` an der Upgrade-Definition). Bretter/Wolle werden dazu in anderen Welten in der Kopfleiste eingeblendet. Werte sind ein erster Wurf und noch mit dem Simulator zu prüfen.
- Weltübergreifende Inputs (Feld braucht Holz, Imkerei braucht Bretter, Konzern braucht Möbel), als Zusatzkosten beim Kauf (`x:` an der Upgrade-Definition), n = bisherige Stufe:
  - Feld: Weide erweitern `400+200n` Holz, Schaf kaufen `150+50n` Holz (vorher `40+20n` / `15+5n`, zu billig: das Holz war nie ein Engpass); beide höchstens so viel wie die Holz-Lagerkapazität, damit nichts dauerhaft gesperrt ist. Simulator (Seed 1, Feld ab Start offen, Lager 0, also der Grenzfall Preis = ganzes Lager): alle 30 Schafe nach 358 s statt 226 s, 18 Weiden nach 474 s statt 505 s, gleich viele Käufe (420 statt 421), Feld-Level gleich; der Holzhandel hielt nie mehr als 95 % des Lagers zurück (0 von 49 Messpunkten).
  - Imkerei: Bienenvolk kaufen `15+5n` Bretter, Blumenwiese erweitern `30+15n` Bretter (zusätzlich zu Nektarhalle/Schleuderei).
  - Konzern: Praktikantin und Folien-Praktikantin `5+2n` Möbel, Strategieberaterin und Controllerin `8+3n`, Sekretärin `10+5n`, Abteilungsleiterinnen `15+5n`. Faktor 5 geprüft und nicht übernommen: Im Simulator binden im Konzern nur die Taler (Seed 1 mit Konzern ab Start: nach dem Startgeld 0,4 bis 3,3 Mio. Taler, die erste Praktikantin kostet 10 Mio.; kein Konzern-Personal in 60 Min.). Möbel lagen nie im Weg: 14 Tischlereien machen rund 35 Möbel pro Takt, selbst der teuerste ×5-Preis (Abteilungsleiterin Stufe 20: 550 Möbel) wäre in etwa 16 Takten gebaut, bei 2,8 Bio. Taler Preis.
  - Damit die Automatik nichts wegverkauft: Holzhandel behält Holz für die anderen Welten zurück, Baumarkt die Bretter (über alle offenen Welten), Möbelhaus und Konzern-Möbelhäuser die Möbel, Wollhallen die Wolle für die anderen Welten (Schleuderei). Zurückgehalten wird die größte Menge, die ein sichtbares, kaufbares Upgrade einer offenen Welt braucht, dessen Talerpreis schon erreichbar ist (`resNeed`). Vorher war es der billigste sichtbare Preis, auch ohne genug Taler: Der Baumarkt hielt z. B. 5 Bretter (Wollhalle) und verkaufte den Rest, der Bestand kam nie auf die 52 bis 130 Bretter der teureren Upgrades. Upgrades, deren Taler noch fehlen, halten nichts zurück, die Händler verkaufen also weiter, während man spart. Die Schäferinnen scheren bis Puffer plus Woll-Reserve.
  - Karte zeigt den Input im Kostenblock (rot, wenn er fehlt) und als Sperrgrund „🔒 Holz/Bretter/Möbel aus Wald“, der Tooltip nennt Menge, Bestand und Herkunft. Holz steht im Feld, Möbel im Konzern in der Kopfleiste.
  - Holz (Feld) und Möbel (Konzern) mit dem Simulator geprüft (siehe oben), Bretter (Imkerei) noch nicht.
- Wolle im Feld fiel im Simulator auf 0 (Ursache, kein Fehler bei Schur, Dieben oder Tierarzt): Die Wollhallen verkaufen mehr, als die Herde liefert (19 Hallen × 16 Wolle × Werbung ≈ 815 Absatz pro Takt gegen 274 Schafe × 1,25 ≈ 342 Wolle), dazu nehmen die Spinnereien 5 Wolle je Aktion. Die 5.200 Vliese waren ein alter Vorrat, den die Schäferinnen (20 × bis 300 pro Schur) in wenigen Takten abgeschoren haben. Garn bleibt bei 0 bis 4, weil die Strickerinnen jedes Garn sofort verarbeiten (die Garn-Reserve gilt nur für die Händlerinnen, wie im Wald für Sägewerk und Tischlerei). Fehler war nur, dass die Wollhallen keine Wolle für die Schleuderei zurückhielten (siehe Reserve oben).
- Konzern-Kosten (wie Setzling im Wald, Grassamen im Feld, Blumensamen in der Imkerei): Ein Meeting kostet `MEET_PRICE` = 4.000 Taler je Synergie, die es bringt (`meetCost()` = 4.000 × Synergien pro Meeting), also rund 10 % des Synergie-Werts (40.000), mit Unternehmensberatung/Regionalbüros weniger. Praktikantinnen zahlen es auch und lassen das Meeting aus, wenn das Geld fehlt. Die Kosten erscheinen in der Konzern-Bilanz als Ausgaben. Folien, Strategien und Verwerten kosten nichts extra (sie verbrauchen die Vorstufe). Erster Wurf, nicht mit dem Simulator geprüft.
- Konzern-Verwerten per Klick (wie die Händler der anderen Welten): Synergien `max(2, 2 × Synergien pro Meeting)`, Folien `max(2, 2 × Folien pro Klick)`, Strategien `max(2, 2 × Strategien pro Klick)`. Vorher wurde der ganze Bestand verkauft. Den Rest übernehmen Sekretärin und Controllerin.
- Konzern-Freischaltung: Folien-Praktikantin und Controllerin erst nach Präsentations-Weiterbildung, Strategieberaterin erst nach Strategie-Weiterbildung. Controller-Automatiken zählen bei „Alles automatisch“ erst, wenn ihr Verwerten-Button sichtbar ist. Die Abteilungs-Schalter (Wald, Feld, Imkerei) zählen dort nicht mit und werden vom Sammelschalter nicht umgeschaltet, sie behalten ihren eigenen Schalter.
- Prozesskarte (ⓘ im Feld- und Imkerei-Bild): Vorrat, Zufluss, Abnahme und Verkauf pro Takt, Engpass rot, Überschuss orange. Wald und Konzern haben noch keine Karte.
