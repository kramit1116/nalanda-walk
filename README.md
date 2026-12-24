# नालंदा: एक सैर · Nalanda Walk

Stand in a ruined court at Nalanda at dawn and hold one button: the walls, the cells and the red posts rise out of the
ruin around you. Let go and they sink again. Then walk, sit, listen, and ask of anything: **how sure are you?**

For a child in Bihar whose school trip showed only knee-high brick, and for anyone who will never get there.
Hindi and English. A web page: no account, no tracking, nothing sent anywhere, works offline after the first visit.

![The court half risen](docs/pictures/rising.jpg)

**Walk it here: <https://nalanda-walk.vercel.app>**

## Run it

```
npm install && npm start
```

Then open http://localhost:4173. Needs Node 22 or newer.

| | Touch | Keyboard |
|---|---|---|
| Raise the walls | hold the button, or tap it once | hold Space, or press it once |
| Look | drag | ← → turn, P and L up and down |
| Walk | touch the ground | ↑ ↓ or W S, A D sideways, Q E turn |
| Ask about a thing (with "How sure?" on) | touch it | Enter asks about what is in the middle |
| Need no steering | "Lead me": it goes dark, you are elsewhere, the light returns | the same |

Twelve stops: the court, a cell with its shelf and lamp, the upper floor, the gate, the great temple at evening, the
empty field where people ask about the library, one look at the drawing, and then you are sat down in the court.

![The great temple at evening, its small stupas before it](docs/pictures/temple.jpg)

## How sure are we

![What stands today in red brick, the rest drawn](docs/pictures/how-sure.jpg)

What still stands in the ground is drawn in solid red brick; where it stands but the shape we give it is our own (the
great temple), only as an open red web. How high any of it stands today is our guess. Everything above it is drawn by how we know it: ink
lines (someone who saw it wrote so), dots (like other places of the time) or an empty outline (our guess). Every part
has three answers, *was it there, how big, how did it look*, each with a source, and is drawn by the weakest of them.
A test fails if a part lacks one.

## Please correct us

The books and official pages could not be opened by the machine that built this. **Every number and source is in one
file, [`data/site.json`](data/site.json), and every source says `checked: false`.** They come from search results.
The plan follows a description of 34 cells, a shrine in the east and a stair in the south-west. **The accounts do not
agree which monastery that is**: we take it as Monastery 1, but the same 34 cells are also given to Monastery 9, and one
account gives a later building of Monastery 1 fewer. The great
temple's shape and height, the other buildings, and how high each wall stands today are our own guesses. So are the
shapes of its corner towers and of the small stupas round it: an account of the dig says they were there, and no more
is taken from it. The niches are empty because we invent no statues. The lamps, mat and book, the trees and the pond
are ours. Please treat
the walk as a careful picture, not as evidence.

## How it works

`src/core/` is the world with no screen in it: the parts and what we know of each, the rising, walking, the stones.
`src/view/` draws it with three.js in one mesh and one material; the rising happens in the shader. Sound is made with
Web Audio. `npm run check` runs lint, types and tests; `npm run measure` writes `results/`.

Measured on the build machine: everything 782 KB (304 KB compressed); at most 148,000 triangles (of a budget of
150,000) and 14 draw calls from fifty places; first picture after 2.3 s on a 1.6 Mbit/s link.

## Limits

- Never tried on a real phone. Frame rates are unknown: the build machine draws in software.
- Never tried with real people. The sound has not been heard by ears.
- One monastery is detailed. The rest of the site is simple masses, and much of the site is not shown at all.
- Reading aloud uses the phone's own voice; a phone without a Hindi voice shows the words only.
