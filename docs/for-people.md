# What only a person can judge

Nothing here has been tried with real people yet.

## Try it (15 minutes, on a phone, sound on)

1. `npm install && npm start`, open the printed address.
2. Hold the button. Do not read anything first. Let go half way once, then hold to the end.
   Once, with TalkBack or VoiceOver on, double-tap it instead, and try "Lead me" from the first screen.
3. Turn on "कितना पक्का?" and touch a red post, a wall, the floor.
4. "मुझे ले चलिए", then "बैठें" and stay as long as you like.
5. Then give it to a child and say nothing.

## Questions

- What did you feel when the roof closed over you? Did you hold the button again?
- Did you understand the drawing view without help?
- Did you sit? For how long? Was being sat down at the end welcome, or a surprise?
- Does the great temple feel large? Is the cell at night a place someone could have lived?
- Do the small stupas or the empty niches read as anything you would object to?
- How fast was it on your phone? Did the phone grow warm?
- Does anything here offend? It is a sacred place.
- Does a teacher in Bihar find an error?

## Hindi to check

Written by a machine, to be spoken to a twelve-year-old. All of it is in `src/strings.ts`, `src/cards.ts` and
`src/core/stones.ts` (newest: the place names, the last two sentences of the led walk and the cards for the tower,
the small stupa, the shelf, the book and the mat). Least sure of: "कितना पक्का?" (how sure?), "मेड़" for the verandah kerb, "खपरैल" for the tiled
roof, "आसन" for the empty base.

## Facts to check

Open each link in `data/site.json`, then set `checked: true` or correct the number. Also these, which are our own
words on the listening stones: that the library's place has not been found by digging.
