# Jung for Beginners

An interactive, single-page introduction to Carl Jung's analytical psychology for complete beginners.

Open `jung/index.html` in any browser. No build step or dependencies (fonts load from Google Fonts).

It covers the psyche, ego, persona, personal and collective unconscious, complexes, archetypes, shadow, anima/animus, the Self, individuation, psychological types, dreams and synchronicity, with a clickable map of the psyche, a type builder, a dream walkthrough and quizzes. Quotes are checked against *The Collected Works of C.G. Jung* and cited by volume and paragraph (§).

## Daily Jung widget

`widget/index.html` is a small companion card: one idea a day from the course, with a plain definition, a cited quote, a reflection question and a note box (saved in your browser only). A drawing of the psyche as an island marks where the idea lives. Use Previous and Today to browse earlier days.

## Daily Jung iPhone widget

`jung-widget/` holds the source of the same daily card as a Home and Lock Screen widget for the Claude app on iPhone and iPad (iOS 26.4 or later): `widget.js` (layout and the 15 ideas, with shortened quotes) and `widget.json` (its settings). It picks the same idea for each date as `widget/index.html`.

## My day iPhone widget

`schedule-widget/` holds the source of a Home and Lock Screen widget for the Claude app on iPhone (iOS 26.4 or later) that shows today's and tomorrow's Google Calendar events as a board, marking the event on now, the next one, clashes and all-day items. Calendar replies used for local checks (`replies.json`) are git-ignored.
