# Integrated flight and conditional economic impacts

## Flight workspace

At `/map/`, **Launch flight** opens the existing Dragon Flyght simulator inside
Storm Signal, rather than navigating away. A short transform animation follows
the button's dragonfly into the flight canvas; reduced-motion users skip it.
**Return to map**, or Escape inside the flight, unloads the game and keeps the
existing map, selected asset, scenario and analysis in memory. Leaving unloads
its renderer and sound, so a closed game does not keep running in the background.
The homepage Flight action now enters `/map/?flight=1` with the same workspace.
The standalone `/dragonfly/` route still works.

The embedded game explicitly requests Richardson, hides duplicate navigation and
uses quieter instrument panels. Route comparisons and assumptions live in an
expandable HUD; nearby labels are capped and prioritize open rescue reports. Its weather, procedural assumptions, game events
and geographic coverage remain independent of the map's flood analysis. No
claim is made that the game is a visualization of the currently analyzed hazard.
A ready/error message is accepted only from the configured frame and origin;
load failures leave Retry and Return available. The existing external Three.js
scripts and geographic providers still need network access.

Design direction (focused polish, existing brand preserved):
- Product: investigate local hazard evidence, then explore a response simulation.
- Character: measured, geographic, tactile.
- World: field maps and aircraft instruments.
- Moments: the flight scene and its entry animation.
- Signature: a single dragonfly moves from launch control to workspace.

## Economic impact

Open **Economic impact** in navigation, use the link in Results, or open a building's
inspector and expand **Property & business loss scenario**. Enter assumptions
and choose **Calculate scenario**. Inputs are kept in memory per building, with
a separate standalone scenario. Reloading clears them. Editing any value clears
the displayed result until recalculated; no network request or external model is
used. Blank values mean unknown, while explicit zeros mean not applicable.

This feature does not replace or recalibrate the NFIP claim-severity model.
That output is now labeled experimental claim severity, not property-value loss.
Neither mapped exposure nor a flight-game event supplies a financial estimate.

The conditional model uses distinct components:

- Repairs = building replacement cost (excluding land) × assumed repair fraction.
- Contents/inventory loss = a separately entered amount, excluding repairs.
- Interruption = daily business revenue × contribution margin × (closure days +
  reopening days / 2), assuming a linear reopening from zero to full capacity.
- Future business loss = daily revenue × contribution margin × reduced-demand
  fraction × days **after** full reopening. This window does not overlap closure
  or gradual recovery. Reduced demand is explicitly a scenario assumption.
- Extra recovery costs = separate costs such as temporary relocation; exclude
  anything already counted in repairs, contents or the contribution margin.
- Total = those five components. Gross revenue at risk is displayed separately,
  never added to contribution losses a second time.

Physical repair % and economic loss / replacement cost % are different metrics.
The latter may exceed 100% and is not a decline in market value. If any component
is unknown, show a known subtotal but leave the total and its ratio unavailable.
All dollars are nominal, undiscounted scenario dollars. No insurance, tax,
regional multiplier, inflation or discounted cash-flow model is included.

Categories are informed by FEMA Hazus's separation of physical and business
interruption losses and Ready.gov's impact categories; this is a small transparent
scenario calculator, not an implementation of Hazus or a validated forecast:
- https://www.fema.gov/sites/default/files/documents/fema_hazus-flood-model-technical-manual-6-1.pdf
- https://www.ready.gov/sites/default/files/2020-07/business-impact-analysis-worksheet.pdf

## Validation

`node --test test/economic-loss.test.js test/flight-workspace.test.js test/homepage.test.js`
checks reconciliation, missing data, zero scenarios, non-overlapping time windows,
uncapped combined ratios, invalid inputs, destination validation, and entry paths.
Use `npm run build` for syntax and production assets. Browser verification covers
in-place flight, returning with the map still present, and the editable economic
scenario. The broader suite also depends on local ML packages and fixture caches.
