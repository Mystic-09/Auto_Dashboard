# Digital Car Dashboard

Een digitaal autodashboard dat voertuigdgegevens overzichtelijk en interactief weergeeft. Het dashboard is ontworpen voor bediening met een Xbox-controller via de JavaScript 

## Overzicht
Het dashboard heeft als doel om klassieke dashboardinformatie te simuleren, waaronder:
- Snelheidsmeter
- Toerenteller
- Brandstofniveau
- Motortemperatuur
- Waarschuwingsmeldingen
- Dag- en nachtmodus
- Bediening via de RT- en LT-triggers van een Xbox-controller
- Automatisch schakelen: rond 2000 rpm bij weinig gas, later bij meer gas en kickdown bij volgas
- Het toerental beweegt geleidelijk bij versnellen en schakelen
- Weergave van de huidige versnelling op de toerenteller
- Rijgedrag houdt rekening met motorkoppel, overbrengingsverhoudingen, voertuiggewicht, luchtweerstand, uitrollen en motorremming

## Controllerbediening
| Controller | Dashboardactie |
| --- | --- |
| RT-trigger | Gas geven |
| LT-trigger | Remmen |

## Vereisten
- Een moderne browser, bijvoorbeeld Google Chrome of Microsoft Edge
- Optioneel: een Xbox-controller met USB-verbinding
- Visual Studio Code met de extensie **Live Server**

## Project starten
1. Clone deze repository of download de projectmap.
2. Open de projectmap in Visual Studio Code.
3. Sluit de Xbox-controller via USB aan, indien beschikbaar.
4. Open `frontend/index.html`.
5. Klik met de rechtermuisknop en kies **Open with Live Server**.
6. Druk eventueel op een controllerknop om deze te activeren in de browser.
7. Gebruik RT om gas te geven en LT om te remmen.

De controller wordt door de JavaScript Gamepad API uitgelezen. Om dezelfde waarden te krijgen als in een echt dashboard kunnen apparaatverschillen, zogeheten *dead zones* en browserbeveiligingen van invloed zijn op de invoer.