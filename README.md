# Rinormotion

Website for Rinormotion: Athletik, Reha und Performance mit Rinor Maxhuni.

## Lokal starten

Voraussetzung: Node.js 22 oder neuer.

```bash
npm ci
npm run build
npm run preview
```

Danach die lokale Vorschau unter <http://localhost:4173> öffnen. Zum Beenden im Terminal `Ctrl+C` drücken.

## Prüfen

```bash
npm test                 # HTML-Prüfung, Build und Playwright-Browser-Tests
npm run test:a11y        # Barrierefreiheitsprüfung mit axe-core
npm run check:links      # Lokale Links und Assets
npm run lighthouse       # Lighthouse-Leistung, Barrierefreiheit und SEO
```

Pull Requests und Änderungen an `main` starten die GitHub-Actions-Pipeline. Sie prüft HTML, Build, Browser- und Accessibility-Tests, Links, Lighthouse sowie Sicherheitslücken; die Playwright-Suite läuft mit Node.js 22 und 24.

## Website-Inhalte und Veröffentlichung

- Seiten, Navigation und Texte: `index.html`
- Eigene Styles: `src/styles.css`
- Rinors Porträt: `assets/rinor-portrait-640.webp`
- Service-Worker-Cache: `sw.js`

Für lokale Inhalts- oder Style-Änderungen `npm run build` und anschließend `npm run preview` ausführen. Änderungen werden nach einem erfolgreichen Merge auf `main` automatisch über GitHub Pages veröffentlicht. Der Service Worker zeigt die neue Version beim nächsten Besuch an; nicht abgesendete Kontaktformular-Eingaben bleiben dabei erhalten.

## Kontaktanfragen empfangen

Das Kontaktformular sendet keine Daten an einen Online-Dienst und speichert keine Anfragen. Nach dem Ausfüllen wird ein vorausgefüllter E-Mail-Entwurf an `kontakt@rinormotion.de` erstellt. Der Besucher muss den Entwurf in seinem E-Mail-Programm öffnen und selbst absenden. Wenn kein E-Mail-Programm eingerichtet ist, kann der Versand nicht abgeschlossen werden.

Anfragen landen nicht im Website-Adminbereich. Der frühere clientseitige `/admin`-Demo-Bildschirm wurde entfernt, weil er keine echte serverseitige Anmeldung bot. Ein Adminbereich sollte erst mit einem geschützten Backend wieder eingerichtet werden.

## Sicherheit und Hosting

Die Website setzt eine Content-Security-Policy als HTML-Meta-Policy. Zusätzliche HTTP-Sicherheitsheader stehen in `nginx.conf` für Nginx/YunoHost-Deployments. Diese Nginx-Einstellungen wirken nur, wenn sie auf dem Webserver tatsächlich eingebunden sind; GitHub Pages übernimmt sie nicht. Wegen der bestehenden Inline-Skripte erlaubt die Policy `unsafe-inline`, aber nicht `unsafe-eval`.

## Browser updates

The service worker checks for a newer deployed site version whenever the site is opened online. Updated pages and assets are activated automatically; if a contact form contains unsent input, the site waits for the visitor to submit it or choose **Jetzt aktualisieren**. Publishing a new source-code version still requires deploying it to the website host.

## Licensing

rmotion is distributed under the project-specific **TeamGreis Proprietary Commercial License (TG-PCL-1.0)**.

- [LICENSE](LICENSE) — permissions and restrictions
- [COPYRIGHT.md](COPYRIGHT.md) — ownership and attribution
- [NOTICE](NOTICE) — short rights notice
- [CONTRIBUTING.md](CONTRIBUTING.md) — contribution requirements

The license grants Felix Greis and TeamGreis the permissions described there. Subject to Rinor Maxhuni's express acceptance, it is intended to guarantee him the same permissions—including commercial use, modification, and distribution—at least through 1 January 2028 (inclusive), and perpetually thereafter while its terms are respected. Felix Greis may voluntarily provide updates and improvements, which Rinor may use under the license once made available. There is no obligation to develop, publish, deliver, or support updates. This permission does not transfer ownership of pre-existing code. See the full license for details.
