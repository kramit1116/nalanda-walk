# Design: Nalanda Walk

Hindi name **नालंदा: एक सैर**.

## Who it is for

**A girl of twelve from Bihar Sharif**, on the school bus home. She saw knee-high red walls, a board she could not read from behind forty others, and a guard with a whistle. She was told this was the
greatest university in the world. She did not see it. Tonight she has her father's phone.

And someone far away who will never get there, and who may only want to sit in a quiet court for ten minutes.

## The moment

Dawn, a ruined court. You stand where the verandah was, by a row of stone post bases that hold nothing. You hold one button. Beside you a red post grows out of its stone. The
wall behind you climbs, course by course, with a thin line of lamplight along its top edge. It goes round the court like a slow wave; the roof closes over your head and the light changes, because now you are *inside*.
You let go, and it sinks back. Nothing has been explained yet.

### What the prototype showed

`prototype/`, looked at in pictures from a headless browser (`docs/pictures/`), not on a phone and by no person.

- It works, and cheaply: the whole monastery is **one mesh, 15,612 triangles, 3 draw calls** with its shadow. The rising is done in the shader: every point knows how high its wall stands today.
- **Where you stand decides everything.** From the middle of the court the ruin is a thin line far away and the rising happens to somebody else. Under the lost verandah, an arm's length from the post bases, it happens to *you*.
- **It must begin beside you and travel outwards.** All at once looks like a lift.
- A wall cut open by a shader is hollow. Painting its back faces as a lit top of broken brick cures it from above; low walls near the eye still show ragged holes. Build real ruin tops for the walls near the start.
- Plaster belongs to the past only. On the ruin the same wall is bare brick; the change of skin is half the effect.
- "How sure are we" reads well as four kinds of drawing. It went flat because it had no light. Keep the sun and the shadows in it.
- The first colours were far too red. Brick here is pale rose and dust.
- The build machine draws it at 4 to 8 frames a second *in software*, so nothing is known about real speed. Shadows are the cost: draw them again only while something rises.

## How much we build

Small, and finished with care: **one monastery whole, one street, one great temple, and the rest as distance.**

1. **The monastery** you can enter: court, verandah, cells, stairs, shrine, up to the roof terrace. Model: Monastery 1 (first written as 9; a second search attaches these to Monastery 1): 34 cells, a shrine in the middle of the east side, a stair in the south-west corner.
2. **The street**: the wide open way from south to north between monasteries (east) and temples (west), about 60 m of it.
3. **The great temple (Temple 3)** at its south end, seen and walked around, not climbed. Here the slider goes through *time*: seven buildings, each swallowing the last one. As the walls rise you see the smaller, older ones inside.
4. The other monasteries and temples as simple masses, right in place and size, in the same language of certainty. At a distance, and in mist, they are enough.
5. Trees, a pond with lotus, birds, fields.

**And an empty field.** The great library is what everyone asks about. No one knows where it stood. So there is a quiet, grassy place with nothing on it, and a listening stone: what is told about the library, by whom, how many centuries later, and that it has not been
found. Holding the button there raises nothing. I believe this will be remembered longest.

## How sure are we

The second control is a cloth drawn over the world. Everything turns into a drawing on palm-leaf-coloured ground, still lit by the same sun:

| Level | Mark | Colour |
|---|---|---|
| **Excavated**: it was found in the ground | solid, brick by brick | madder `#99290f` |
| **A witness wrote it**: Xuanzang, Yijing | lines of ink, slanting like writing | indigo `#124d5c` |
| **Like others of its time**: found at similar places | rows of dots | ochre `#8c6b1f` |
| **Our guess** | only an outline, nearly empty | grey `#736b66` |

Colour is never the only sign. A guess looks *empty*, so you see at a glance how much air there is in any reconstruction. Touching a part says, in one sentence, what it is, how sure we are, and why, with the source.

**The rule that keeps it honest:** a part has three answers, not one: *was it there, how big, how did it look*. The view shows the weakest of the three; the card shows all three. A red post: that posts stood there is excavated (the bases); that they were
red is a witness; their thickness is a guess. So the post is drawn as a guess. A test fails if any answer or source is missing.

## What we know, and from where

The primary books (Ghosh's guide, the ASI reports, the UNESCO dossier) could not be opened from the build session. These come from search results, so **every number lives in one file, `data/site.json`**, with source, the words it rests on, and `checked: false` until
somebody has seen the page. Correcting a number there must be enough to correct the world.

| What | Value | Trust | Source |
|---|---|---|---|
| Remains | about 488 m north to south, 244 m east to west; 11 monasteries, 6 brick temples | good, several agree (one swaps the directions) | [Wikipedia](https://en.wikipedia.org/wiki/Nalanda_mahavihara), citing the literature |
| The way between | about 30 m wide, temples west, monasteries east | good | the same |
| Eight monasteries in one line | from Monastery 1 on the eastern side | fair | [Civil Society](https://www.civilsocietyonline.com/travel/nothing-like-nalanda/) |
| One monastery | 50 to 60 m a side | fair, no exact plan | [studiomatrx.org](https://www.studiomatrx.org/guides/nalanda-mahavihara-architecture) and others |
| Monastery 9, or Monastery 1: accounts differ | 34 cells, shrine in the middle of the east side, stair south-west | fair for a monastery there, weak for which one | [uploaded report](https://www.scribd.com/document/538920857/MAAIH53) |
| Cells | about 3 × 3 m, some with a brick bed and a corner shelf | **weak**, a travel page | [hiddenroutes.in](https://hiddenroutes.in/guide/nalanda-mahavihara-rajgir-bihar) |
| Verandah | "a little more than two metres", from beam holes in Monastery 1; the source says height, but check that | weak | [indianvagabond.com](https://indianvagabond.com/2024/01/27/nalanda-mahavihara-archaeological-site/) |
| Temple 3 | about 30.5 m high, seven phases | fair | search results; find a scholarly source |
| Temple 12 | 52 × 50 m | fair, two agree | search results; as above |
| Storeys | Yijing: three, each about twelve feet. Xuanzang's text: four. **They differ: show it** | fair, through later pages | [a transcription](http://nalanda-insatiableinoffering.blogspot.com/2009/08/itsing-and-hwui-luns-description.html) |
| Look | red columns, carved balustrades, long eaves, tiled roofs; a brick wall round it all, one gate | fair, in translation | [Shambhala](https://www.shambhala.com/nalanda/), [Beal on Wikiquote](https://en.wikiquote.org/wiki/Xuanzang) |
| Life | a bell each morning; a hundred or a thousand monks walk to the great pools | fair | [Wikipedia](https://en.wikipedia.org/wiki/Nalanda_mahavihara), after Yijing |

The prototype uses 9 cells a side at 4.4 m, which gives a court of 34 m and an outside of 52 m. That fits the 50 to 60 m but remains **our arithmetic**: 4 + 4 beside the gate, 4 + 4 beside the shrine, 9 + 9 on the other sides make 34.
Before building, search once more for the plan (Ghosh, *A Guide to Nalanda*; M. Stewart, *Nālandā Mahāvihāra*; ICOMOS evaluation of no. 1502). If the owner opens the network for UNESCO, read the dossier first.

## How a visit goes

1. **The first view is the ruin at dawn**, already there while the rest loads. One line: "दबाए रखिए · Hold". No menu, no title over it.
2. After the first rising: "Walk", "Be led", "Sit". Then nothing on the screen but two small controls at the lower edge: the sun-dial strip for ruin ↔ whole (it can be left anywhere), and the cloth for "how sure".
3. **Walk.** Phone: drag to look, touch the ground to go there, softly; no two joysticks. Keyboard: arrows or WASD, Q and E to turn. Mouse: drag. Nobody can fall, get stuck or be lost: walls stop you, "back to the court" is always there.
4. **Be led.** The walk goes by itself in seven minutes, at a slow pace, never turning while it moves. For motion sickness: instead of gliding, it fades from one standing place to the next. Pause is any touch.
5. **Sit.** Anywhere. The eye goes down to a sitting height, the controls disappear, the sun goes on slowly, someone sweeps, pigeons return. There is no end and no reward.
6. **Hours**: dawn, noon, evening, night with oil lamps. Seasons are left out, except that one hour is *monsoon noon*: rain off the eaves, seen from the verandah.

**Six listening stones**, each 40 to 60 seconds in text and in the device's own voice, Hindi and English: a cell (a bed, a shelf, a lamp: who slept here); the bell and the pools; a debate in the court (what was studied); the kitchen or the well (who fed them: the
villages); Temple 3 (seven times over); the empty field (the library, and the end of the place: what the sources say, and where they do not agree). Every sentence has its source behind a small mark. The Hindi is written for a twelve-year-old, not for a board.

**It is a sacred place.** No points, no collecting, no jumping on shrines, no running. No figure of the Buddha is invented: the shrine shows the empty base that was found, and says so. No monks as moving dolls: people are heard and never seen. A broom, a far recitation as a wordless hum, sandals on brick.

## Look

A **dusty dawn and a drawn cloth.** Two hands: the world, in soft real light, matt, no gloss, colours of brick, lime, dust and lotus leaves; and the drawing, on palm leaf. Not a game: no lens flare, no golden dust, no letters floating in the air.

| Role | Colour |
|---|---|
| Brick / lime plaster / painted wood | `#b98468` / `#e6d8bf` / `#a4553f` |
| Dawn sky / grass / night | `#e9b98c` / `#7d8250` / `#1b2440` |
| Paper of all words | `#f3e9d2`, ink `#2a211a` |

Type: **Martel** (OFL; Devanagari and Latin, made for reading) for the stones, and its bold for the few buttons. Text sits on a strip of palm leaf at the lower edge, never over the middle of the picture. Check on `@fontsource`.

**Sound**, all made in code: wind that changes when the walls stand; mynas and a far koel; the brush of a broom; water drawn at the well. As the walls rise, the outside *closes*: birds become duller, your steps get the echo of a court. That change of room is the second half of the moment. The bell is one, low, and rare.

## How it is built

- three.js 0.188, TypeScript, Vite. No models, no pictures: geometry from `data/site.json` by plain functions in `src/core/` (tested without a screen): each part = shape, today's height, three certainties with sources.
- One material does the rising, the brick, the plaster and the drawing, as in the prototype. Merged meshes for each region; a shadow map drawn only when the sun or the walls move; no lights but sun, sky and at night at most four lamps (the rest are bright points with painted glow).
- **Ruin heights** near the start are modelled, with real broken tops; elsewhere noise. How high each wall stands today is itself a guess unless a source says so. Say it on the card.
- A plain page without WebGL: the same six stones as text with drawn plans, so it works on any phone and with a screen reader. In the 3D view the current place, what is ahead and the parts near you are also said in words.
- Quality steps by itself: measure the first 60 frames, then lower resolution, shadows, far trees, in this order. Offline after the first visit. Nothing is sent anywhere.
- Budgets: first view under 5 MB is easy (the prototype is 0.55 MB before compression); aim for **1.5 MB**, and the first picture within 4 s on a slow phone link. At most 150,000 triangles and 40 draw calls in any view, because real frame rates cannot be measured here.

## Choices not taken

- **The whole site in detail**: ten more monasteries of guesses. One place done well says more.
- **Photographs or scans**: other people's work, and heavy. **Avatars and crowds**: dolls in a sacred place.
- **Bricks that fly into place**: a trick; the wall should grow as if time ran backwards.
- **A fire at the end.** People will expect it. It is told at the empty field with its sources and their doubts, not staged.
- **A percentage of certainty**: it looks exact and is not.

## Risks

| Risk | What we do |
|---|---|
| Our numbers are second-hand | one file, `checked` flags, a public list "please correct us" in the README, and a request to the owner |
| Slow on ordinary phones | the budgets above; a person must try it: first question in `for-people.md` |
| Motion sickness | led walk by fades, no head bobbing, slow turns, narrower view while moving |
| The history is a quarrel for some | only what sources say, both when they differ, no adjectives |
| It is pretty but empty | the stones and the empty field come before trees and ponds |

## Milestones

1. **The moment.** The monastery from `site.json`, start under the verandah, hold to raise, sound that closes, Hindi and English. *Check:* tests: every part has three certainties and sources, 34 cells, sizes equal to `site.json`, no gaps or overlaps above 2 cm at the corners; pictures at 0,
   25, 50, 75, 100% at 390, 820 and 1440 px, looked at; the room sound rendered to a file, before and after.
2. **How sure are we.** The cloth, cards on touch, the legend. *Check:* each of the four marks can be told apart in a grey picture; every part can be reached by keyboard and has a card.
3. **Walk, be led, sit**, and the four hours. *Check:* a bot walks for twenty minutes of game time at random and never leaves the world, falls or gets stuck; the led walk passes every stone; no turn faster than 30° a second.
4. **The street, Temple 3 through its seven buildings, the distance, the empty field.** *Check:* triangles and draw calls from 50 places in `results/views.json`.
5. **The stones.** Text, voice, sources, the plain page. *Check:* every sentence has a source or is marked as ours; reading level; axe; keyboard only; reduced motion.
6. **Finished.** Quality steps, offline, size and load time in `results/`, then "Done means" in RULES.md. Delete `prototype/`.

`docs/for-people.md` should ask: what did you feel when the roof closed; did you hold the button again; did you understand the cloth without help; did you sit, and for how long; how fast was it on your phone; does anything here offend; does a teacher in Bihar find
an error?

## Changed after review

- **The great temple** has a plinth, ledges, rows of empty niches, towers at the corners, a stupa on top and a court of
  small stupas. That the towers and small stupas were there is from one account (`sastri` in `data/site.json`); every
  shape is ours.
- **The rising** takes what is within about 4.5 m first, so one post grows by itself before the rest; the roof closes
  last.
- **The led walk** shows the drawing once, shows the temple by evening light whatever hour was chosen, and ends by
  sitting the visitor down in the court.
- **Rooms** are dim inside, so that at night a lamp is what lights a cell.
- **Trees, grass and the pond** are scenery: they claim nothing, and trees stand outside the ground that can be walked.
