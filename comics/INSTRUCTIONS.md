# Case Comics: instructions for your AI

Give this whole file to your AI (ChatGPT, Claude, Gemini and so on) together with a case digest. It explains how to turn the digest into a comic for https://lex-forge.vercel.app/comics/. Where it says "you", it means the AI.

## Your job

You turn one case digest into one JSON file. The Case Comics website draws a comic from that JSON: numbered panels that tell the case's story, a "Remember this" list, then the full digest. You write only the JSON. You never draw anything, never edit the website's code, and never edit the digest.

The comic is a memory aid for a law student. Each panel should make one part of the case easy to picture and remember: who the parties are, what happened and when, what each side argued, how the court answered each issue, and the rule to take away. Picture ideas carry a lot of the memory: a stamp that says ADVISORY ONLY on a letter, a front door and a back door into a company, a crown for control, a split panel showing a party before and after losing.

## What you need

- the case digest: the person you are helping pastes it into the chat or attaches the file
- this file
- a finished example to copy from: https://lex-forge.vercel.app/comics/examples/94-cemco.json (it shows every kind of item in use)

## Steps

1. Read the whole digest. Note the parties, the dated events in order, each numbered issue, each holding, the disposition and the doctrine.
2. Plan 8 to 18 panels using the story frame below, and choose the drawings for each panel from the catalog at the end of this file.
3. Write the JSON. Put the digest's file name in `case.digest`, and leave out `digest_text`: the upload page adds the digest itself. Add `play` lists for the animation, as the Moves section says.
4. Give the person the whole JSON as a file to save (for example `81-imperial-v-armes.json`).
5. They drop it on the upload page, https://lex-forge.vercel.app/comics/?upload=1, and add the digest when the page asks. The page draws the comic and checks it.
6. If the check report lists errors or warnings, they paste the report back to you. Fix every error, and every warning you can, then send the whole JSON again. Repeat until the report says all checks passed.
7. You can't see the drawing, so be careful with positions: follow the layout recipe and the coordinates below, keep text short, and leave room between items.

## The story frame

- **Panel 1 has role `cast`.** Meet the players: the parties and the thing they fight over, with name tags. An ownership or relationship diagram can go here.
- **Then role `story` panels, in date order.** One event per panel: a contract, a sale, a letter, a complaint, a lower-court ruling, the appeal. Put the date in the panel's `date` field (for example `"JULY 28, 2004"`). A "time out" panel that explains a legal idea is also a story panel.
- **One role `issue` panel per numbered issue** in the digest's Issues list, in the same order. Start the caption with `**Issue 1.**` and ask the question in plain words. Show the answer with a `burst` ("YES!", "NO") or a `stamp`. Put the court's key sentence in `quote` (word for word), and start the `note` with `**Held: yes.**` (or no, or a short answer) followed by the reasoning.
- **The last panel has role `ending`.** The outcome and what it means for each party.
- **8 to 18 panels in total.** Half-width panels sit side by side in pairs, so place them in twos (a lone half panel leaves a gap next to it). Use full-width panels for wide scenes, diagrams and the four-argument cards.

## Writing rules

- Plain English and short sentences. Captions say what happens; bubbles are what characters say.
- **No em dashes** (the long dash). Use a comma, a colon or a new sentence.
- **Quotation marks mean word for word.** Anything in "straight" or “curly” quotation marks, in any text field, must appear in the digest exactly, and so must every `quote` field. You may join pieces from the same passage with `...`. Never add your own [brackets]; if the digest itself has the court's brackets (for example "[T]hose who seek ..."), copy them exactly. When you paraphrase, use no quotation marks at all; use **bold** to stress a word. This rule covers every piece of writing in the JSON, including text on drawings (signs, document titles, held papers, chart labels, checklist lines).
- **Every fact comes from the digest.** Bubbles may paraphrase a party's position or the court's ruling, and may add a reaction that states no fact ("?!", "Fine."). Don't invent events, motives, amounts or names.
- **Numbers.** Every number, percentage and date you write must appear in the digest, including those on drawings (timeline dates, chart labels, title numbers) and in `case.cite`. Copy amounts as the digest gives them; P800,000.00, PhP 800,000 and ₱800,000 count as the same amount. If you work a figure out yourself (for example 60% of 60.51% is about 36%), put it in an item of its own with `"computed": true` and `"working": "how you got it"`.
- Use the names the digest uses. If the digest doesn't name a person, use a role ("the buyer", "a minority stockholder").
- `short_version`: one or two sentences, the case in a nutshell.
- `missing_drawings`: list every drawing you wanted and the library lacked, **including the ones you worked around**. Write each as `"wanted: <what>; used: <stand-in>"`, for example `"wanted: a passport; used: document titled PASSPORT"` or `"wanted: separate juridical personality; used: shield"`. An empty list means the library had everything you needed. This list is how the library learns what to add next.
- The title box shows `short_title` as the heading, then `full_title` and `cite`, then a "Full text" link. The link comes from `case.source_url` if you give one, else from the digest's `**Source:** <link>` line. Give `source_url` (a web link to the decision's full text) when the digest names its source some other way.
- `remember`: 4 to 8 lines, each a rule to remember, starting with a bold label (`**Estoppel.** ...`).
- Text uses `**bold**` and `*italic*` only.

## The JSON

```json
{
  "case": {
    "no": 94,
    "short_title": "Cemco v. National Life",
    "full_title": "Cemco Holdings, Inc. v. National Life Insurance Company of the Philippines, Inc.",
    "cite": "G.R. No. 171815 · August 7, 2007 · Third Division, Chico-Nazario, J.",
    "subject": "Securities Regulation Code",
    "topic": "Tender Offers",
    "digest": "Year 2 - 1st Sem (2026)/Corporation Law (Gaviola)/digests/94-cemco-v-national-life.md",
    "source_url": "https://elibrary.judiciary.gov.ph/... (optional: the full text's address)",
    "short_version": "..."
  },
  "cast": [ { "id": "cemco", "name": "Cemco", "asset": "person", "opts": { ... }, "colors": { ... }, "looks": { ... } } ],
  "panels": [ { "role": "cast", "width": "full", "height": 300, "date": "...", "caption": "...", "items": [ ... ], "quote": "...", "quote_label": "...", "note": "..." } ],
  "remember": [ "**Label.** One line." ],
  "missing_drawings": []
}
```

**case**: `no` is the digest number; `digest` names the digest file (agents: its path relative to Working Files); `subject` and `topic` show at the top of the page and group the comic in the library.

**cast**: every recurring character or place.
- `id`: short, lowercase, no spaces.
- `name`: as shown to the reader.
- `asset`: the drawing's name (usually `person`, or a building).
- `opts` and `colors`: the character's fixed look. For a person: body, skin, hair, outfit, headwear, accessories and colors. For a building: its sign and colors.
- A panel can't change a cast member's look. If the look must change over time (a lawyer who later becomes a judge), add a named look and pick it in the panel: `"looks": { "judge": { "opts": { "outfit": "judge" } } }`, then `"look": "judge"` on the panel item.
- Give each party its own clear main color, and use that color for its name tag everywhere.

**panels**:

| field | meaning |
|---|---|
| `role` | `cast`, `story`, `issue` or `ending` |
| `width` | `half` (400 units wide) or `full` (800 units wide) |
| `height` | the drawing area's height in units, 100 to 800 (most panels are 240 to 340) |
| `date` | optional red date tag, in capitals: `"FEBRUARY 14, 2005"` |
| `caption` | the narration at the top |
| `items` | everything drawn in the panel (below) |
| `quote` | optional: the court's words, word for word, shown under the drawing |
| `quote_label` | optional label over the quote (default "In the Court's words") |
| `note` | optional plain-English explanation under the quote |
| `computed`, `working` | optional: set these on the panel if its caption or note holds a figure you worked out |

**items**: every item has a `kind`. Positions are in panel units (see Coordinates).

| kind | fields |
|---|---|
| `asset` | `asset` (drawing name), `x`, `y`, optional `size` (1 = catalog size), `flip`, `rotation` (degrees), `opts`, `colors`, `id` |
| `cast` | `who` (cast id), `x`, `y`, optional `id`, `look`, `size`, `flip`, `rotation`, and `opts` with only `pose`, `face`, `holds`, `holds_text`, `holds_scale` |
| `bubble` | `x`, `y` (top-left corner), `w` (width), `text`, optional `style` (`say`, `shout`, `think`, `box`), `tail` (`{"item": "<id>", "point": "top"}` or `{"to": [x, y]}`), `opts.fs` (font size, default 12.5) |
| `card` | numbered card: `x`, `y`, `w`, `n` (the number), `text`, optional `colors.main` (number badge color) |
| `text` | `x`, `y`, `text` (use `\n` for line breaks), optional `opts.size` (default 14), `opts.anchor` (`start`, `middle`, `end`), `opts.font` (`head` for the comic heading font), `colors.main` |
| `pill` | rounded label centred on `x`, `y`: `text`, optional `opts.size` (default 13), `colors.main` (fill), `colors.text` |
| `stamp` | rubber stamp centred on `x`, `y`: `text`, optional `rotation` (default -12), `opts.size` (default 30), `colors.main` |
| `burst` | starburst centred on `x`, `y`: `text`, optional `opts.r` (radius, default 40), `opts.size` (default 26), `colors.main` |
| `arrow` | `from`, `to` (each `[x, y]` or `{"item": "<id>", "point": "<name>"}`), optional `label`, `opts.width`, `opts.bend` (curve), `opts.dash` (true for dashed), `colors.main` |

Any item can have `"computed": true` with `"working": "..."`. Ids are only needed on items that a tail or arrow points at. Tails and arrows can point at `cast`, `asset`, `text` and `burst` items (not at pills, stamps, bubbles or cards; give those plain `[x, y]` positions instead). A cast item can also be referred to by its cast id when it appears once in the panel.

## Coordinates and drawing order

- A half panel's drawing area is 400 units wide; a full panel's is 800. You choose the height.
- x runs right and y runs down, from the top-left corner of the drawing area.
- Each drawing is placed by its **anchor**:
  - people, buildings, vehicles, animals and objects are anchored at the bottom centre, where the feet, wheels or ground line are;
  - scenery and charts are anchored at their top-left corner;
  - effects are anchored at their centre.
  - The catalog gives each drawing's exact anchor.
- `size` multiplies the drawing. At size 1 a standing adult is about 110 units tall and a typical building is 120 to 200 units tall.
- `flip: true` mirrors a drawing so it faces left. Text on it stays readable.
- **Items are drawn in list order, so later items sit on top.** Put scenery and ground first, then buildings, then people and objects, then labels, stamps and bursts.
- Keep every item at least 8 units inside the panel edge. Bubbles grow downward as their text wraps: at the default font size a line is about 16 units tall and holds about w / 6.5 characters.

## Layout recipe (this is what worked for Cemco)

- **Floor:** add an `asset` `ground` with `x` 0, `y` = the floor line, `opts.width` = the panel width and `opts.height` = panel height minus the floor line. Put it first. In a 280-tall panel the floor line is around y 250.
- **People** stand with their feet on the floor line (`y` = floor). Put a name tag under each one as a `pill` at (x, floor + 15), with `opts.size` 12 and `colors.main` = the character's color. That centers the tag in a 30-tall floor, clear of the floor line and of the panel's bottom edge.
- **Room for name tags.** A size-12 tag is 22 tall. Keep every tag at least 4 units from the panel's top and bottom edges, and at least 2 units from other writing (another tag, a stamp, a burst, a bubble).
  - One row of tags needs a 30-tall floor, with the tags at floor + 15.
  - Two rows need a 54-tall floor, with the rows at floor + 15 and floor + 39.
  - Three rows need a 78-tall floor, with the rows at floor + 15, floor + 39 and floor + 63.
  - A stamp goes on the thing it marks (the paper, the building), never on the tag under it.
  - The page moves a tag off the edge by itself only when nothing is in its way. A tag it cannot move gets a `tag-at-edge` warning.
- **Speech:** put the bubble above the speaker, with its top-left corner high in the panel and `w` between 150 and 240. Aim the tail at the speaker's head: give the person an `id` and use `"tail": {"item": "<id>", "point": "top"}`. Keep bubbles off faces.
- **Papers:** to make text on a held paper readable, set `holds_scale` to about 1.6.
- **Verdicts:** use a `stamp` (AFFIRMED, REVERSED, VOID, ESTOPPED) placed over the thing it judges. Use a `burst` for YES or NO on an issue panel.
- **Diagrams:** link boxes or buildings with `arrow` items and put the figures in `pill` items. The `meter` chart shows percentages and thresholds; the `timeline` chart shows a run of dated events.
- **Split panels:** to show "before and after" or "A versus B", put a `divider` asset down the middle of a full panel, with a heading `text` (font `head`) over each half.
- **Rooms:** for indoor scenes, put a scenery backdrop such as `courtroom` or `office-room` first, filling the panel (`x` 0, `y` 0, `opts.width`/`opts.height` = the panel's), and stand people on its floor point.

## Checker messages

| code | what it means | how to fix it |
|---|---|---|
| `schema` | a required field is missing or has the wrong type | add or fix the field named in the message |
| `unknown-asset`, `unknown-option`, `unknown-cast`, `unknown-look`, `unknown-ref` | a name that doesn't exist | use a name from the catalog, cast or item ids |
| `look-override` | a panel tried to change a cast member's look | move that look into the cast's `looks` |
| `bad-color`, `bad-number` | a colour or number the page can't use: not a plain colour, not a number, or a number out of range (`size` 0 to 20, `x` and `y` -4000 to 4000, `rotation` -360 to 360, number options 0 to 2000, `holds_scale` 0 to 10, font sizes 0 to 200, bubble `w` 0 to 800) | use `#rrggbb` or a colour name, and a plain number in range |
| `too-many` | more than 40 panels, 200 items in one panel, 60 cast members, 60 entries in a list option, or 300 characters in a drawing's text (a sign, a title, `holds_text`) | cut it down; no comic needs that many |
| `too-big` | the comic draws more than a page can hold (usually a big backdrop repeated many times) | use fewer or smaller drawings |
| `quote-mismatch` | quoted text isn't word for word in the digest | copy the exact words, or drop the quotation marks and paraphrase |
| `quote-bracket` | a quote has [brackets] the digest doesn't have | copy the digest's own wording exactly, or start the quote after the bracketed word |
| `em-dash` | an em dash in the text | rewrite with a comma, colon or new sentence |
| `frame-first`, `frame-last`, `frame-count`, `frame-issues` | the story frame isn't met | fix the roles or the number of panels |
| `text-overflow` | text spills out of its bubble or card, or is too long for a sign or a paper's title | make the bubble wider, or shorten the text (signs and titles have fixed room) |
| `text-overlap` | two labels or bubbles overlap, or one covers a face | move one of them |
| `text-covered` | a drawing listed later covers a label | move one, or list the label after the drawing |
| `outside` | an item sticks out of the panel | move it in, shrink it, or make the panel taller |
| `tag-at-edge` | a name tag sits on the panel's top or bottom edge, and other writing or a face beside it keeps the page from moving it | leave 4 units to the edge and 2 between a tag and other writing: move the tag or its neighbour, or make the floor taller (see Room for name tags) |
| `number-not-in-digest` (warning) | a number or date isn't in the digest | check it; if you worked it out, mark the item computed with working |
| `text-too-small` (warning) | text is too small to read | make it bigger, or raise `holds_scale` for text on a held object |
| `text-hidden` (warning) | writing on a drawing (a paper's title, a sign) is under a later item, often a stamp | move the stamp lower on the paper so the title stays readable |
| `missing-drawings` (warning) | you listed drawings you wanted | fine; it's for the website's maintainer |

## When the comic is ready

When the upload page says all checks passed, tell the person:

1. Your `missing_drawings` list: anything you wanted to show but couldn't, and the drawing you used instead.
2. Anything in the digest that was unclear or that you couldn't fit in the comic.

## Drawing catalog

244 drawings. Size is width x height in panel units at size 1, for the default options. Anchor is the point that sits at the item's x, y, measured from the drawing's top-left corner. Points are named spots (in units from the anchor) you can aim bubble tails and arrows at. Every color slot takes any CSS color, such as "#c62828".

### People

`person` is one drawing built from parts. Put the look (body, skin, hair, outfit, headwear, accessories, colors) in the cast; set pose, face and holds per panel.

- **body**: adult, child, elderly, pregnant
- **skin**: t1, t2, t3, t4, t5, t6
- **hair**: short, long, curly, bun, bald, ponytail, spiky, wavy
- **outfit**: suit, barong, casual, dress, police, military, guard, sheriff, helper, doctor, nurse, chef, construction, farmer, fisher, seafarer, pilot, judge, lawyer, teacher, student, priest, nun, prisoner, mechanic, vendor, rider, bride, cafgu, japanese-ww2, basketball, firefighter, graduation
- **headwear**: none, hardhat, chef-hat, police-cap, nurse-cap, salakot, grad-cap, cap, helmet, hijab, crown, veil, field-cap, turban, fire-helmet
- **accessories**: glasses, tie, stethoscope, badge, lanyard, bag, bandage, sling, eyepatch, sash, rope
- **pose**: stand, point, wave, give, hold, cross, hips, shrug, cheer, sit, walk, kneel, sign, shake, oath, run, punch, cuffed, carry, lie, handhold, reach-up, pull
- **face**: smile, grin, neutral, frown, sad, worried, angry, yell, shock, smug, cry, think, hurt, ko, sleep
- **holds**: the name of any drawing in Objects (or none); holds_text sets its text; holds_scale resizes it
- **colors**: main, accent, legs, hair, skin, hat, sash
- **size**: about 54 x 112 standing, anchor at the feet; points: head, top, mouth, chest, hand_l, hand_r, hold, feet
- Feet at the anchor. The box follows the pose, headwear and held object, so it is lopsided when one arm reaches out. Colors left null use the outfit's own palette and the skin option. 'holds' takes any object name (scaled to fit the hand); 'holds_text' sets that object's text; 'holds_scale' resizes it (about 1.6 makes text on a held paper readable). Pose 'hold' carries the object in front of the face, so above holds_scale 1.1 it covers the face: for a paper, book or bag that must be read, use pose 'give', which holds it out to the side. Point speech tails at 'top'. Poses: 'sign' writes at a desk or table (holds 'pen'); 'shake' reaches out at waist height, so two people facing each other (flip one) whose x are about 80 apart meet hand to hand; 'oath' raises the right hand (holds goes to the left hand, e.g. 'law-book'); 'carry' cradles 'baby' in both arms; 'cuffed' has the hands behind the back (add police beside); 'run' and 'punch' are mid-action; 'lie' lays the person on the ground with the head to the left of x (flip to put the head right), for the injured, the ill, the sleeping or the dead (faces 'hurt', 'ko', 'sleep'). Walking out with one's things: pose 'walk' holding 'box'. A bride: outfit 'bride' with headwear 'veil'. A CAFGU militia member: outfit 'cafgu', usually with headwear 'cap'. A Japanese soldier of the Second World War: outfit 'japanese-ww2' with headwear 'field-cap'. A basketball player: outfit 'basketball' (the main color is the jersey). Holding hands: two adults both take pose 'handhold', one flipped, x about 68 apart; a child takes pose 'reach-up' beside an adult in 'handhold', x about 59 apart (times size). Tug of war: two people in pose 'pull', one flipped, with the 'rope' drawing (kind 'taut') between their hands, or a child between them holding on. A firefighter: outfit 'firefighter' with headwear 'fire-helmet'. A graduate: outfit 'graduation' with headwear 'grad-cap'. A mayor or other official: accessory 'sash' (color 'sash'). A cleric such as an Ayatollah: headwear 'turban' (color 'hat') with outfit 'judge' as a dark robe. Someone tied up: accessory 'rope' with pose 'stand' or 'lie'.

### People: groups (3)

| name | what it is | size | anchor | points | options | colors |
|---|---|---|---|---|---|---|
| `silhouette` | Silhouette (a missing or unknown person). An empty dashed outline of a person: someone who is missing or has disappeared, or whose identity is not known. Same size as a standing person. mark false leaves out the question mark. | 54 x 112 | 27, 112 | head (0,-87), top (0,-112), chest (0,-52), feet (0,0) | mark: True, False | main, line |
| `crowd` | Crowd (a group of people, chest up). Any group: the investing public, employees, residents, protesters, a class suit. count is 2 to 12 people. face sets the whole group's mood (defrauded investors: sad or angry). Feet line at the anchor; give it a label pill or a sign above. | 144 x 78 (varies) | 72, 78 | top (0,-78), center (0,-40) | count: (number); face: smile, neutral, sad, worried, angry, shock | none |
| `troops` | Troops (soldiers on the march). Armed forces on the move: invasion, occupation, armed conflict, a military operation. count is 2 to 10 soldiers, marching right (flip to march left). army japanese-ww2 gives Japanese soldiers of the Second World War (khaki, field caps). For a single soldier use a person with outfit military and headwear helmet. | 146 x 116 (varies) | 73, 116 | top (0,-116), center (0,-60) | count: (number); army: modern, japanese-ww2 | uniform, helmet |

### Buildings (40)

| name | what it is | size | anchor | points | options | colors |
|---|---|---|---|---|---|---|
| `court` | Court (columns and steps). Long sign text shrinks to fit the band. Use for any court: RTC, CA, Supreme Court. | 174 x 150 | 87, 150 | top (0,-150), sign (0,-109), door (0,-16), left (-87,-60), right (87,-60) | sign: (text); columns: 3, 4, 5 | main, shade, band |
| `agency` | Government agency (columns and flag). SEC, BIR, DOLE, any office. Put the agency's short name in sign. | 174 x 190 | 87, 190 | top (0,-150), flag (62,-186), sign (0,-109), door (0,-16), left (-87,-60), right (87,-60) | sign: (text); columns: 3, 4, 5 | main, shade, band, flag |
| `office-tower` | Office tower. Any company office or holding company. Use main for the company color. | 110 x 170 | 55, 170 | top (0,-170), sign (0,-149), door (0,0), left (-55,-85), right (55,-85) | sign: (text); floors: 3, 4, 5 | main, window, door |
| `factory` | Factory or plant (plain, coal power plant or pulp mill). Any plant, mill or factory. kind coal is a coal-fired power plant (coal heap, conveyor, power pylon); kind pulp is a pulp or paper mill (logs and paper rolls). The smoke puffs rise about 30 units above the stack. | 200 x 177 (varies) | 100, 177 | top (0,-135), sign (-40,-54), door (-40,0), left (-100,-40), right (100,-60), stack (-74,-135) | sign: (text); smoke: True, False; kind: plain, coal, pulp | main, roof, silo, stripe, window |
| `bank` | Bank. Any bank. The coin in the gable is a peso sign; for a foreign bank set emblem to none, or to dollar. | 164 x 132 | 82, 132 | top (0,-132), door (0,0), left (-82,-66), right (82,-66) | sign: (text); columns: 3, 4, 5; emblem: peso, dollar, none | main, shade, band |
| `house` | House | 134 x 120 | 67, 120 | top (0,-120), door (0,0), left (-67,-60), right (67,-60) | sign: (text) | main, roof, trim, window, door |
| `family-home` | Family home (a house under the law's protection). The dwelling house where a family lives: the family home that the Family Code keeps safe from execution, forced sale or attachment (Arts. 152 to 162). Same size as house. The heart marks it as the family's home and the shield over the door as protected. shield false draws it unprotected: a home whose exemption was lost, never proved, or does not reach the debt. sign names the family or the place. | 134 x 120 | 67, 120 | top (0,-120), door (0,0), left (-67,-60), right (67,-60), shield (-24,-56) | sign: (text); shield: True, False | main, roof, trim, window, door, shield, heart |
| `nipa-hut` | Nipa hut (bamboo house on stilts) | 126 x 124 | 63, 124 | top (0,-124), door (0,0), left (-63,-62), right (63,-62) | sign: (text) | main, roof, trim |
| `condo` | Condominium tower | 96 x 210 | 48, 210 | top (0,-210), door (0,0), left (-48,-105), right (48,-105) | sign: (text) | main, trim, window, door |
| `hospital` | Hospital | 156 x 142 | 78, 142 | top (0,-142), door (0,0), left (-78,-71), right (78,-71) | sign: (text) | main, trim, window, cross |
| `school` | School (gable, clock and flag) | 172 x 152 | 86, 152 | top (0,-152), door (0,0), left (-86,-76), right (86,-76) | sign: (text) | main, roof, window, door, flag |
| `church` | Church (bell tower and cross) | 124 x 196 | 62, 196 | top (0,-196), door (0,0), left (-62,-98), right (62,-98) | sign: (text) | main, roof, window, door |
| `mosque` | Mosque (dome and minaret) | 150 x 184 | 75, 184 | top (0,-184), door (0,0), left (-75,-92), right (75,-92) | sign: (text) | main, dome, window, door |
| `store` | Store (awning and sign) | 140 x 116 | 70, 116 | top (0,-116), door (0,0), left (-70,-58), right (70,-58) | sign: (text) | main, awning, window, door |
| `sari-sari` | Sari-sari store | 112 x 104 | 56, 104 | top (0,-104), door (0,0), left (-56,-52), right (56,-52) | sign: (text) | main, roof, trim |
| `restaurant` | Restaurant | 148 x 118 | 74, 118 | top (0,-118), door (0,0), left (-74,-59), right (74,-59) | sign: (text) | main, awning, window, door |
| `warehouse` | Warehouse | 186 x 112 | 93, 112 | top (0,-112), door (0,0), left (-93,-56), right (93,-56) | sign: (text) | main, roof, door, trim |
| `farm` | Farm (barn, silo and fence) | 176 x 144 | 88, 144 | top (0,-144), door (0,0), left (-88,-72), right (88,-72) | sign: (text) | main, roof, silo, fence |
| `port` | Port (pier, crane and containers, or a ship alongside). A port, harbor or pier. ship true shows a foreign ship tied up alongside: colour its flag with flag, flag2, flag3 and name it with ship_name. | 212 x 164 | 106, 164 | top (0,-164), door (0,0), left (-106,-82), right (106,-82) | sign: (text); ship: False, True; ship_name: (text) | water, dock, crane, box1, box2, box3, hull, flag, flag2, flag3 |
| `hotel` | Hotel | 132 x 184 | 66, 184 | top (0,-184), door (0,0), left (-66,-92), right (66,-92) | sign: (text) | main, trim, window |
| `clubhouse` | Clubhouse with a golf green | 196 x 90 | 88, 90 | top (0,-90), door (0,0), left (-88,-45), right (108,-45) | sign: (text) | main, roof, window, green, flag |
| `stock-exchange` | Stock exchange (ticker band) | 166 x 148 | 83, 148 | top (0,-148), door (0,0), left (-83,-74), right (83,-74) | sign: (text) | main, window |
| `police-station` | Police station | 156 x 132 | 78, 132 | top (0,-132), door (0,0), left (-78,-66), right (78,-66) | sign: (text) | main, band, door, window |
| `jail` | Jail or military detention camp. kind jail: any prison, including a provincial or city jail (put its name in sign). kind camp: a military camp where people are held, with barracks, a lookout and coiled wire. For the inside of a cell use the prison-cell backdrop. | 184 x 164 | 92, 164 | top (0,-164), door (0,0), left (-92,-82), right (92,-82) | sign: (text); kind: jail, camp | main, trim, bars, gate, camp |
| `mall` | Shopping mall | 208 x 116 | 104, 116 | top (0,-116), door (0,0), left (-104,-58), right (104,-58) | sign: (text) | main, trim, window |
| `gas-station` | Gas station (canopy and pumps) | 196 x 112 | 92, 112 | top (0,-112), door (0,0), left (-92,-56), right (104,-56) | sign: (text) | main, accent |
| `oil-rig` | Oil rig (offshore drilling platform). Offshore oil or gas drilling. Anchor is the waterline; set y to a sea backdrop's water point. sign names the rig or the company. | 142 x 176 | 71, 176 | top (-3,-176), deck (-44,-82), door (0,0), left (-71,-70), right (71,-70) | sign: (text) | main, deck, cabin, water, flame |
| `landfill` | Sanitary landfill (covered cells, liner, gas pipes). A sanitary landfill cut open: garbage in covered layers over a black liner, with gas vent pipes and a garbage truck. Use it for solid waste and the duty to close open dumps. sign names the site. | 204 x 124 | 102, 124 | top (0,-110), door (0,0), left (-100,-40), right (100,-40) | sign: (text) | soil, cover, waste, liner, truck, window |
| `legislature` | Legislature (Senate dome or House). Congress or a parliament. chamber senate has a tall dome, chamber house a wide low one; the band says SENATE or HOUSE unless sign names something else. Same size as agency. | 174 x 190 | 87, 190 | top (0,-189), sign (0,-95), door (0,-16), left (-87,-60), right (87,-60) | sign: (text); chamber: senate, house | main, shade, band, dome |
| `un-headquarters` | United Nations headquarters (no emblem). United Nations headquarters in New York: tall glass tower, low assembly building and a row of flags. Use it for the UN, its Secretary-General or a filing with the UN. sign can write UNITED NATIONS. Inside the General Assembly use the assembly-hall backdrop. | 196 x 190 | 98, 190 | top (-37,-188), door (44,0), sign (44,-100), left (-98,-60), right (98,-60) | sign: (text) | main, trim, hall, roof |
| `gate` | Gate (closed, padlocked or open). The gate of a company, plant, school or compound, with a bit of fence on each side. state closed, padlocked (locked out, barred, shut down) or open. design base is a military or restricted gate of chain link and coiled wire. sign writes the name above it. People drawn after it stand in front. | 184 x 130 | 92, 130 | top (0,-128), sign (0,-115), door (0,0), lock (0,-34), left (-92,-50), right (92,-50) | sign: (text); state: closed, padlocked, open; design: iron, base | main, trim, bars, sign |
| `airport` | Airport (terminal, control tower and plane). An airport: departures, arrivals, air services, a worker leaving for abroad. sign names it or says DEPARTURES. For a flight in the air use plane. | 224 x 156 | 112, 156 | top (-83,-154), sign (8,-68), door (18,0), left (-106,-60), right (112,-40) | sign: (text) | main, roof, window, accent |
| `palace` | Palace (presidential palace or a prince's palace). The seat of a head of state. design presidential is a long official residence, for the President, the Executive or Malacanang; design prince has pointed towers, for a monarch or prince. Recolour flag for the state. | 200 x 160 | 100, 160 | top (0,-160), door (0,0), left (-100,-80), right (100,-80) | sign: (text); design: presidential, prince | main, roof, spire, trim, window, door, flag |
| `checkpoint` | Checkpoint (barrier and barrels, or one barrel). A road checkpoint: a striped boom with barrels. sign names the post. design barrel draws one striped barrel on its own, to mark a road or be hit by a car. | 156 x 100 (varies) | 78, 99 | top (0,-56), door (0,0), left (-76,-40), right (76,-40) | sign: (text); design: barrier, barrel | main, stripe, post |
| `stall` | Stall (vendor's booth at a market or fair). A vendor's stall or a booth at a fair or market: space rented, goods sold, a concession. sign writes the name on top and text writes on the counter. | 136 x 134 | 68, 132 | top (0,-132), sign (0,-119), counter (0,-50), door (0,0), left (-68,-50), right (68,-50) | sign: (text); text: (text) | main, awning, trim, sign |
| `oil-tank` | Oil storage tanks and pipeline. An oil depot or terminal: two storage tanks and a pipeline. pipeline false draws the tanks alone. Add an explosion or fire for an attack. | 204 x 122 | 102, 122 | top (-51,-102), door (0,0), pipe (100,-14), left (-92,-45), right (101,-14) | sign: (text); pipeline: True, False | main, roof, pipe, valve |
| `gas-pipes` | Gas pipes (oxygen and other lines with valves). Gas lines on a wall, as in a hospital or plant: two labelled pipes with valves. upper and lower name the gases. leak true shows gas escaping, a safety defect or hazard. | 112 x 104 | 56, 102 | top (0,-101), door (0,0), leak (36,-52), left (-55,-50), right (55,-50) | upper: (text); lower: (text); leak: False, True | main, upper, lower, valve, gas |
| `signpost` | Signpost at a fork (two ways to go). A choice between two ways: extradite or prosecute, one remedy or another. left and right write the two boards, one or two short words each. | 204 x 152 | 102, 151 | top (0,-150), left (-100,-126), right (100,-86), door (0,0) | left: (text); right: (text) | main, other, post, road |
| `glass-booth` | Glass booth (protective dock in court). The bulletproof glass booth for an accused at trial. Draw the person first, then the booth at the same x and y, so the glass is in front. sign writes a label on its base. | 108 x 152 | 54, 151 | top (0,-150), inside (0,0), door (0,0), left (-53,-70), right (53,-70) | sign: (text) | main, base, glass |
| `embassy` | Embassy (gate, flag, crest). A foreign state's embassy or consulate: diplomatic premises, asylum, immunity. sign: the country or EMBASSY. Recolour flag and flag2 for the sending state. | 196 x 176 | 98, 176 | top (0,-124), flag (76,-172), sign (0,-100), door (0,-30), gate (0,0), left (-98,-60), right (98,-60) | sign: (text) | main, roof, window, flag, flag2, fence |

### Scenery (33)

| name | what it is | size | anchor | points | options | colors |
|---|---|---|---|---|---|---|
| `ground` | Ground strip. Place at x=0 with y = where feet stand; width = panel width; height = panel height minus y. | 800 x 40 (varies) | 0, 0 | top_left (0,0) | width: (number); height: (number) | main, line |
| `courtroom` | Courtroom (judge's bench, seal, witness stand). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 264 when the panel is 300 tall). Set bench to false and add a judge-bench object after the judge to seat a judge behind the bench. | 800 x 300 (varies) | 0, 0 | floor (400,264), bench (400,164), witness (120,202), seal (400,114) | width: (number); height: (number); bench: True, False | wall, panel, wood, floor, seal |
| `office-room` | Office (window, clock, cabinet). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 270 when the panel is 300 tall). | 800 x 300 (varies) | 0, 0 | floor (400,270) | width: (number); height: (number) | wall, floor, window, cabinet |
| `home-room` | Living room (window, sofa, picture). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 270 when the panel is 300 tall). | 800 x 300 (varies) | 0, 0 | floor (400,270) | width: (number); height: (number) | wall, floor, sofa, window, curtain |
| `classroom` | Classroom (blackboard and clock). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 270 when the panel is 300 tall). | 800 x 300 (varies) | 0, 0 | floor (400,270) | width: (number); height: (number) | wall, floor, board |
| `hospital-room` | Hospital room (window, IV stand, curtain). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 270 when the panel is 300 tall). | 800 x 300 (varies) | 0, 0 | floor (400,270) | width: (number); height: (number) | wall, floor, window, curtain |
| `street` | Street (sidewalk, road, lamp posts). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 254 when the panel is 300 tall). People walk on the sidewalk (the floor point); cars sit on the road point. | 800 x 300 (varies) | 0, 0 | floor (400,254), road (400,292) | width: (number); height: (number) | sky, walk, road, lamp |
| `sea` | Sea and sky (horizon, waves). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 186 when the panel is 300 tall). Boats and ships sit on the water point; the floor point is the waterline. | 800 x 300 (varies) | 0, 0 | floor (400,186), horizon (400,165), water (400,216) | width: (number); height: (number) | sky, sea, foam |
| `rice-field` | Rice field (paddies, far mountains). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 270 when the panel is 300 tall). | 800 x 300 (varies) | 0, 0 | floor (400,270) | width: (number); height: (number) | sky, hills, rice, rows, dike |
| `mountains` | Mountains (layered peaks, grass). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 270 when the panel is 300 tall). | 800 x 300 (varies) | 0, 0 | floor (400,270) | width: (number); height: (number) | sky, far, near, grass |
| `skyline` | City skyline. Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 270 when the panel is 300 tall). | 800 x 300 (varies) | 0, 0 | floor (400,270) | width: (number); height: (number) | sky, city, window, ground |
| `sky` | Open sky (sun and clouds). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 300 when the panel is 300 tall). For planes, birds or anything in the air. | 800 x 300 (varies) | 0, 0 | floor (400,300), sun (680,50) | width: (number); height: (number) | sky, sun |
| `assembly-hall` | Assembly hall (UN General Assembly, Security Council, a conference). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 270 when the panel is 300 tall). layout: assembly (rows of desks) or council (a horseshoe table, for the Security Council). For a speech, put a person at the podium point and the podium drawing after them at the same point, so they stand behind it; delegates can be people or a crowd in front. | 800 x 300 (varies) | 0, 0 | floor (400,270), podium (400,186), emblem (400,56) | width: (number); height: (number); layout: assembly, council | wall, floor, desk, emblem |
| `tribunal-hall` | International court or tribunal (a bench of robed judges). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 274 when the panel is 300 tall). judges: how many sit on the bench (3 to 21, default 15). The ICJ, ITLOS, an arbitral tribunal, any international court. Parties and their agents stand at the floor point in front. | 800 x 300 (varies) | 0, 0 | floor (400,274), bench (400,188), emblem (400,56) | width: (number); height: (number); judges: (number) | wall, panel, bench, robe, emblem |
| `island` | Island, rock, reef or atoll (sits on the water). Anchor is the waterline; put it on a sea backdrop's water point or a maritime-zones zone point. kind: island (sand and a palm tree), rock (bare rock above water), reef (mostly under water), atoll (a ring of sand around a lagoon). design (replaces the kind): artificial (a platform built on a reef, with buildings and a crane), low-tide (a low-tide elevation: dry at the LOW TIDE line, covered at the HIGH TIDE line; use size 1.2 or more) or rising (the sea swallowing an inhabited island). For territory, maritime features and features in dispute. | 150 x 90 | 75, 76 | top (0,-76), center (0,-10), water (0,0) | kind: island, rock, reef, atoll; design: natural, artificial, low-tide, rising; high_text: (text); low_text: (text) | sand, grass, rock, water, reef |
| `land-lot` | Land lot (a parcel with a fence, boundary markers and a sign). A parcel of land seen from the front: ownership, a sale, a mortgage, a title, a boundary or easement dispute. fence: full (back and sides), partial (back only) or none. markers: boundary monuments at the four corners. split: true draws a dashed line across the middle (partition, co-ownership, encroachment, a sold portion); the two halves are points half_left and half_right. sign writes the lot's name on a board (e.g. Lot 15-C). Stand people, houses or a for-sale sign on its points. kind fishpond (water inside earth dikes, with fish) or riverbed (a river bed that has dried up) takes the same place and points; fence and markers are only for kind land. | 258 x 106 | 126, 102 | front_left (-110,0), front_right (100,0), back_left (-86,-58), back_right (124,-58), center (7,-29), half_left (-45.5,-29), half_right (59.5,-29), sign (-60,-78), top (7,-96) | kind: land, fishpond, riverbed; fence: full, partial, none; markers: True, False; split: False, True; sign: (text) | grass, half, fence, marker, dike, water, sand |
| `boardroom` | Boardroom (a board meeting around a long table). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 270 when the panel is 300 tall). directors: how many sit at the table (3 to 12, default 7). A board meeting, a stockholders' meeting, a vote. The chairperson or a speaker stands at the head point at the right end of the table. The screen is blank: put a bars or pie chart there (its top-left at the screen point). | 800 x 300 (varies) | 0, 0 | floor (400,270), head (682,270), table (352,200), screen (392,22) | width: (number); height: (number); directors: (number) | wall, floor, table, chair, screen |
| `prison-cell` | Prison cell (inside: wall, cot, small barred window). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 270 when the panel is 300 tall). Inside a cell: detention, imprisonment, habeas corpus, a detainee. For the bars in front of the prisoner, add cell-bars after them. | 800 x 300 (varies) | 0, 0 | floor (400,270), cot (168,226), window (531,80) | width: (number); height: (number) | wall, floor, cot, sheet |
| `forest` | Forest or rainforest (standing or logged). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 270 when the panel is 300 tall). state: standing (a dense forest) or logged (stumps and felled logs): timber licences, deforestation, the right to a balanced ecology. | 800 x 300 (varies) | 0, 0 | floor (400,270) | width: (number); height: (number); state: standing, logged | sky, far, leaf, leaf2, trunk, wood, ground, soil |
| `logs` | Cut logs or stumps (logging). Feet-level like a person. kind pile (a stack of cut logs, seen from the sawn ends) or stumps (tree stumps with an axe): logging, timber, a logging licence, illegal cutting. | 112 x 66 | 56, 64 | top (0,-62), center (0,-30) | kind: pile, stumps | trunk, wood, steel |
| `crop-field` | Crop field (damaged or healthy). Farmland with rows of crops, anchored like a farm. state damaged (withered crops and a bare tree: fumes, drought, pollution) or healthy. sign writes a place on a board. | 176 x 100 | 88, 96 | top (0,-96), center (0,-30), sign (56,-56) | state: damaged, healthy; sign: (text) | soil, green, dead, wood |
| `river` | River (winding between two banks). A named river (label it with a pill). Same size as pollution. state polluted turns the water brown with litter and a dead fish. A river as the border of two States is the map drawing with river true. | 154 x 112 | 77, 106 | top (0,-106), center (0,-44), left_bank (-52,-30), right_bank (52,-30) | state: clean, polluted | bank, water, sludge, hills |
| `wasteland` | Empty land with a mushroom cloud far off. Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 270 when the panel is 300 tall). A nuclear weapon or its effects, shown far off. cloud false leaves the land empty. | 800 x 300 (varies) | 0, 0 | floor (400,270), cloud (400,87.6), horizon (400,198) | width: (number); height: (number); cloud: True, False | sky, land, crack, cloud, stem |
| `shipboard` | Aboard a ship (deck, engine room, galley, laundry). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 262 when the panel is 300 tall). area: deck (rail, lifebuoy, sea), engine-room, galley (stove with a casserole, sink with a disposer) or laundry (washing machines): seafarers' cases, work and accidents on board. Use ship or the sea backdrop to show the vessel from outside. | 800 x 300 (varies) | 0, 0 | floor (400,262) | width: (number); height: (number); area: deck, engine-room, galley, laundry | sky, sea, plank, cabin, rail, funnel, steel, engine, wall, tile, pot, washer |
| `night` | Night (moon and stars over a city or open ground). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 262 when the panel is 300 tall). For something that happens at night: a curfew, a raid, a shooting at a checkpoint. scene: city (lit windows) or open (dark hills). The sky is dark, so write on it only with bubbles, pills, stamps and bursts, never plain text. | 800 x 300 (varies) | 0, 0 | floor (400,262), moon (672,50) | width: (number); height: (number); scene: city, open | sky, city, window, moon, ground |
| `laboratory` | Laboratory (bench, microscope, flasks, DNA chart). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 262 when the panel is 300 tall). A laboratory: a DNA or drug test, a chemist's or expert's work, evidence being examined. Hand a person the test-tube or dna-test drawing. | 800 x 300 (varies) | 0, 0 | floor (400,262), bench (400,202) | width: (number); height: (number) | wall, floor, bench, wood, liquid, liquid2 |
| `airplane-cabin` | Inside an airliner (seats, windows, open cockpit). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 262 when the panel is 300 tall). Inside a plane: a hijacking, hostages, an in-flight incident, air carriage. cockpit true opens the flight deck at the right end (the cockpit point). Stand passengers or a crowd in front of the seats. | 800 x 300 (varies) | 0, 0 | floor (400,262), cockpit (720,262), aisle (304,262) | width: (number); height: (number); cockpit: True, False | wall, bin, window, seat, carpet, cockpit |
| `banana-plantation` | Banana plantation (rows of banana plants). Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 262 when the panel is 300 tall). A banana plantation or export farm: agricultural workers, harvesters and sprayers, an agrarian or labor dispute over a plantation. | 800 x 300 (varies) | 0, 0 | floor (400,262) | width: (number); height: (number) | sky, hills, leaf, trunk, fruit, ground, grass |
| `park` | Park, public plaza or cemetery. Fills a whole panel: x=0, y=0, width and height = the panel's. Feet go at the floor point (y = 262 when the panel is 300 tall). kind: park (trees, a bench, a lamp: a public park, a rally ground), monument (a plaza with an obelisk and lamps, such as the Luneta) or cemetery (a memorial park: burial, remains, funerals; add grave or coffin). | 800 x 300 (varies) | 0, 0 | floor (400,262) | width: (number); height: (number); kind: park, monument, cemetery | sky, grass, path, stone, city |
| `grave` | Grave (mausoleum or headstone). A tomb: burial, remains, who may bury the dead. kind mausoleum (a family mausoleum) or headstone (a single grave). sign writes a name or word on it. Same size as house. | 134 x 120 | 67, 120 | top (0,-120), door (0,0), left (-67,-60), right (67,-60) | kind: mausoleum, headstone; sign: (text) | main, roof, door, grass, soil |
| `well` | Well (artesian pump or stone well). A source of water: a water right, an easement, something built on land. kind artesian (a hand pump pouring into a basin) or dug (a round stone well with a roof and a pail). | 90 x 104 | 45, 102 | top (0,-102), center (0,-44), water (22,-20) | kind: artesian, dug | main, stone, water, roof, wood |
| `barrier-wall` | Barrier wall (concrete slabs, wire, watchtower). A wall built across land: a separation barrier, a border wall, a wall that shuts people in or out. x = its middle, y = the ground. width stretches it; tower adds a watchtower; sign writes on it. For a plain wall between two halves of a panel use iron-curtain. | 240 x 120 (varies) | 120, 120 | top (0,-120), center (0,-44), left (-120,-44), right (120,-44) | width: (number); tower: True, False; sign: (text) | main, tower, window |
| `dam` | Dam (front view, power dam, or a dammed river seen from above). A dam or barrage, a diversion of a river, a hydroelectric project. kind dam (front view), power (with a powerhouse and power lines) or river (seen from above: a river between two States, a dam across it, and, when canal is true, a canal leading most of the water away so little flows on; left_text and right_text name the banks). sign names the work. | 180 x 116 (varies) | 90, 114 | top (0,-114), center (0,-50), water (0,-86) | kind: dam, power, river; canal: True, False; sign: (text); left_text: (text); right_text: (text) | wall, water, land, right_land, rock, canal |

### Vehicles (17)

| name | what it is | size | anchor | points | options | colors |
|---|---|---|---|---|---|---|
| `car` | Car. Faces right; flip the item to face left. | 124 x 58 | 62, 58 | top (0,-56), driver (18.6,-34.8) | sign: (text) | main, window |
| `jeepney` | Jeepney. Faces right; flip the item to face left. Use sign for the route board on the roof. | 176 x 86 | 88, 86 | top (0,-84), driver (52,-50), door (-84,-30) | sign: (text) | main, accent, roof, window |
| `tricycle` | Tricycle (motorcycle with sidecar). Faces right; flip the item to face left. | 118 x 78 | 59, 78 | top (-20,-76), driver (22,-50), seat (-36,-42) | sign: (text) | main, accent, seat |
| `bus` | Bus. Faces right; flip the item to face left. | 206 x 96 | 103, 96 | top (0,-94), door (87,-14), driver (80,-60) | sign: (text) | main, stripe, window |
| `truck` | Truck (cab and cargo box). Faces right; flip the item to face left. | 186 x 96 | 93, 96 | top (-28,-94), driver (70,-50), cargo (-28,-52) | sign: (text) | main, cargo, window |
| `motorcycle` | Motorcycle. Faces right; flip the item to face left. | 94 x 62 | 47, 62 | top (0,-60), seat (-10,-44) | none | main, seat |
| `ship` | Ship (cargo, seismic survey, dredger or pirate). Faces right; flip the item to face left. Anchor is the waterline at the middle of the hull; set y to the sea backdrop's water point. sign writes the ship's name on the hull. design: survey trails cables that send sound into the sea (oil and gas exploration), dredger digs the seabed and sprays sand (island building, reclamation), pirate is for piracy or the piracy analogy. | 244 x 140 (varies) | 122, 140 | top (41,-128), deck (-80,-48), bow (120,-48) | sign: (text); design: cargo, survey, dredger, pirate | main, hull, cabin, window, funnel |
| `power-barge` | Power barge (floating power plant). Faces right; flip the item to face left. A barge that generates electricity, or a company that owns one. Anchor is the waterline; it can also sit on a ground line. sign writes its name on the hull. | 244 x 140 | 122, 140 | top (-65,-133), deck (-100,-48), bow (120,-48) | sign: (text) | main, hull, cabin, funnel |
| `boat` | Boat (banca with outriggers). Faces right; flip the item to face left. Anchor is the waterline. | 126 x 70 | 63, 70 | top (0,-68), seat (-14,-20) | sign: (text) | main, trim, sail |
| `plane` | Plane. Faces right; flip the item to face left. Anchored at its centre, for the sky. | 206 x 74 | 103, 37 | nose (98,0), tail (-96,-30), center (0,0) | sign: (text) | main, accent, window |
| `warship` | Warship (navy or coast guard). Faces right; flip the item to face left. A navy ship or coast guard cutter. Anchor is the waterline; set y to a sea backdrop's water point or a maritime-zones zone point. sign writes its name or number on the hull. | 200 x 78 | 100, 78 | top (-30,-76), deck (0,-28), bow (100,-28), gun (82,-36) | sign: (text) | main, deck, stripe, window |
| `tank` | Tank (armed forces, occupation). Faces right; flip the item to face left. Armed forces, invasion, occupation, use of force. Pair with troops and an explosion for armed conflict. | 150 x 74 | 75, 74 | top (-3,-60), gun (74,-52) | sign: (text) | main, track |
| `bicycle` | Bicycle. Faces right; flip the item to face left. | 92 x 60 | 46, 60 | top (0,-58), seat (-12,-52), handle (24,-57) | none | main, seat |
| `shared-road` | Road split between bicycles and motor vehicles. A road seen from the side, half for motor vehicles (top, grey) and half for bicycles (bottom, green). Use it for road sharing, bike lanes or a demand to give up road space. | 240 x 140 | 120, 140 | top (0,-140), bikes (-70,-34), cars (-80,-102), center (0,-68) | none | road, lane, car, window |
| `train` | Train (or railway track). Faces right; flip the item to face left. A railway or train project. sign names the line. design track is only the rails and sleepers, for a track or right of way. | 224 x 92 (varies) | 112, 92 | top (17,-76), driver (17,-59), front (106,-30) | sign: (text); design: train, track | main, coach, stripe, window |
| `bulldozer` | Bulldozer. Faces right; flip the item to face left. Demolition, clearing or bulldozing of land, earthmoving. rubble false leaves out the pushed earth. | 164 x 94 | 82, 93 | top (-40,-90), driver (-40,-52), blade (60,-28) | rubble: True, False | main, blade, soil, window |
| `steering-wheel` | Steering wheel (whole or come off). Faces right; flip the item to face left. A vehicle's steering: a driver's control, or with state detached a steering defect or a part that came off. | 88 x 100 | 44, 100 | top (0,-96), center (0,-58) | state: whole, detached | main, hub |

### Animals (12)

| name | what it is | size | anchor | points | options | colors |
|---|---|---|---|---|---|---|
| `dog` | Dog. Faces right; flip the item to face left. | 86 x 56 | 43, 56 | head (26,-40), top (26,-54), tail (-32,-50) | none | main, spot |
| `cat` | Cat. Faces right; flip the item to face left. | 62 x 50 | 31, 50 | head (16,-30), top (16,-48) | none | main, stripe |
| `carabao` | Carabao (water buffalo). Faces right; flip the item to face left. | 144 x 90 | 72, 90 | head (48,-48), top (48,-86), back (-6,-70) | none | main, horn |
| `cow` | Cow. Faces right; flip the item to face left. | 128 x 84 | 64, 84 | head (46,-58), top (46,-78), back (-6,-64) | none | main, spot, nose |
| `horse` | Horse. Faces right; flip the item to face left. | 132 x 106 | 66, 106 | head (50,-90), top (40,-104), back (-8,-76) | none | main, mane |
| `pig` | Pig. Faces right; flip the item to face left. | 88 x 54 | 44, 54 | head (28,-32), top (20,-50) | none | main, snout |
| `goat` | Goat. Faces right; flip the item to face left. | 78 x 72 | 39, 72 | head (28,-50), top (30,-68) | none | main, horn |
| `chicken` | Chicken (hen or rooster). Faces right; flip to face left. kind rooster gives a fighting cock (sabong). | 50 x 58 | 25, 58 | head (10,-34), top (10,-44) | kind: hen, rooster | main, comb, tail, beak |
| `giant-clam` | Giant clam. A giant clam, for endangered marine life, poaching and harm to the reef. A person can hold it (holds: giant-clam). | 92 x 62 | 46, 62 | head (0,-30), top (0,-60) | none | main, ridge, mantle, spot |
| `coral` | Coral. Coral on a rock. state damaged draws it broken and bleached: a destroyed reef, dredging, blast or cyanide fishing. Put several for a reef. | 96 x 84 | 48, 84 | top (0,-80), center (0,-40) | state: alive, damaged | main, second, bleached, rock |
| `sea-turtle` | Sea turtle. A sea turtle seen from above, for endangered species, poaching and marine life. Faces right; flip to face left. A person can hold it. | 108 x 80 | 54, 80 | head (38,-40), top (0,-76), center (-6,-40) | none | main, shell, plate |
| `dolphin` | Dolphin or whale (in the water). A dolphin leaping, or a whale with a spout: marine mammals, their protection or standing to sue for them. Faces right; flip to face left. | 124 x 84 | 62, 84 | head (36,-46), top (6,-80), center (0,-40) | kind: dolphin, whale | main, belly, water |

### Objects (108)

| name | what it is | size | anchor | points | options | colors |
|---|---|---|---|---|---|---|
| `document` | Document (paper with title). A letter, order, rule or any paper. title may use \n for two lines. Put a stamp item on top for ADVISORY, VOID and the like. | 70 x 90 | 35, 90 | top (0,-90), center (0,-45) | title: (text); lines: (number) | main, fold |
| `share-certificates` | Stack of share certificates | 64 x 48 | 32, 48 | top (0,-48), center (0,-24) | text: (text) | main, seal |
| `briefcase` | Briefcase | 46 x 38 | 23, 38 | top (0,-38), center (0,-17) | none | main |
| `megaphone` | Megaphone (points right) | 54 x 34 | 27, 34 | mouth (10,-17), handle (-18,-10) | none | main |
| `cash` | Cash (bills) | 56 x 30 | 28, 30 | top (0,-30), center (0,-15) | text: (text) | main |
| `price-tag` | Price tag (title and text). text may use \n line breaks; keep each line under about 22 characters. | 170 x 104 | 85, 104 | hole (-70,-52), center (5,-52), top (0,-104) | title: (text); text: (text) | main, string |
| `crown` | Crown (control, power) | 76 x 44 | 38, 44 | top (0,-44), center (0,-20) | none | main, gem |
| `door` | Door (optional sign above) | 40 x 70 (varies) | 20, 70 | top (0,-70), knob (12,-35), center (0,-35) | sign: (text) | main, sign |
| `podium` | Podium or lectern (optional front text). Draw the person first, then the podium, so the podium hides the legs. | 76 x 70 | 38, 70 | top (0,-70), center (0,-35) | text: (text) | main, top |
| `crate` | Crate or platform (optional front text). A person can stand on it: put the person's feet at the crate's top point. | 86 x 36 | 43, 36 | top (0,-36), center (0,-18) | text: (text) | main |
| `checklist` | Checklist (each line starts with + or x). Anchor is the top-left corner. Lines starting with + get a green check, lines starting with x a red cross. | 120 x 66 (varies) | 0, 0 | top_left (0,0) | items: (list) | main, yes, no |
| `contract` | Contract (title, text, two signatures) | 70 x 90 | 35, 90 | top (0,-90), center (0,-45) | title: (text) | main, fold, ink |
| `deed` | Deed (rolled paper with ribbon) | 74 x 92 | 37, 92 | top (0,-92), center (0,-46) | title: (text) | main, ribbon |
| `land-title` | Land title (framed certificate with seal) | 74 x 94 | 37, 94 | top (0,-94), center (0,-47) | title: (text) | main, frame, seal |
| `certificate` | Certificate (bordered paper with a ribbon seal). An official record or certificate: birth, baptismal, marriage or death certificate, a civil registry record, a decree of adoption, a stock or gift certificate. title may use \n for two lines (BIRTH\nCERTIFICATE reads better than one long line). Same size as document, so a person can hold it the same way. Put a stamp on top for VOID, SIMULATED, CANCELLED and the like. | 70 x 90 | 35, 90 | top (0,-90), center (0,-45) | title: (text) | main, frame, seal |
| `writ` | Writ or court order (legal paper with a wax seal). A paper that comes from a court: a writ of execution, attachment, habeas corpus, amparo or injunction, a temporary restraining order, a summons, a subpoena, a hold departure order. title may use \n for two lines (WRIT OF\nEXECUTION). Same size as document. For a pleading a party files (petition, complaint, motion) use document. | 70 x 90 | 35, 90 | top (0,-90), center (0,-45) | title: (text) | main, fold, margin, seal |
| `telegram` | Telegram (a form with pasted tape strips). A telegram, cable, telex or wireless message: an urgent message sent by wire. text is the heading (TELEGRAM, CABLE, TELEX, WIRELESS, WIRE). Put its words in a box bubble. Same size as letter; a person can hold it (holds_scale about 1.5). | 72 x 50 | 36, 50 | top (0,-50), center (0,-25) | text: (text) | main, band, tape |
| `payslip` | Payslip or pay envelope. Wages: a payslip or payroll entry, backwages, salary, a missing wage. kind envelope is a pay envelope with cash (title PAY or SWELDO reads well). deductions true shows red minus lines: check-off, union dues, charges taken from pay. Same size as document. | 70 x 90 | 35, 90 | top (0,-90), center (0,-45) | kind: slip, envelope; deductions: False, True; title: (text) | main, band, edge, envelope, minus |
| `notary-seal` | Notarized document or notary's seal. Notarization: a notarized or public document (kind document, same size as document; title names it) or the notary's seal by itself (kind seal). Put a stamp on top for FAKE or NOT NOTARIZED. | 70 x 90 (varies) | 35, 90 | top (0,-90), center (0,-45) | kind: document, seal; title: (text) | main, fold, seal, ink |
| `case-folder` | Case folder (a docket or case file). A case, a docket or a case record: the file of a suit, a case number, evidence dossiers, a decision cited as a file. title goes on the label (a G.R. number or a case name, \n for two lines). Same size as document. | 70 x 90 | 35, 90 | top (0,-90), center (0,-45) | title: (text) | main, back, label |
| `signature` | Signature (a scribble over a line). A signature, on its own or laid over any paper: signing, consent, authority, a signature specimen. forged true is a shaky red copy with a question mark: forgery, a disputed signature. text prints a name under the line; leave it empty for no name. | 76 x 34 | 38, 34 | top (0,-34), center (0,-17) | forged: False, True; text: (text) | ink, forged, line |
| `ticket` | Ticket (airline or admission stub). A ticket. kind airline is a plane ticket: a flight, carriage of passengers, a travel agency. kind admission is a cinema or show stub: admission fees, amusement tax, a lottery or raffle. A person can hold it (holds_scale about 1.6). | 84 x 46 | 42, 46 | top (0,-46), center (0,-23) | kind: airline, admission; title: (text) | main, band, admit |
| `receipt` | Receipt (a torn-off till strip). Proof of payment or of money received: a receipt, an official receipt, a loan or claim receipt, a voucher. title is the heading (RECEIPT, O.R.). A person can hold it (holds_scale about 1.5). | 50 x 90 | 25, 90 | top (0,-90), center (0,-45) | title: (text) | main, total |
| `thumbprint` | Thumbmark (by itself or on a paper). A thumbmark used as a signature, often by a person who cannot write. kind mark is the print alone, to lay on a deed or other paper. kind paper is a thumbmarked paper a person can hold (title names it), same size as document. | 40 x 50 (varies) | 20, 50 | top (0,-50), center (0,-25) | kind: mark, paper; title: (text) | ink, main, fold |
| `torn-paper` | Torn paper (ripped in two). A paper torn in two: a contract torn up, a repudiated or revoked agreement, a destroyed will or deed. title is split across the two halves; keep it to one word. | 92 x 90 | 46, 90 | top (0,-90), center (0,-45) | title: (text) | main |
| `credit-card` | Credit card. A credit card: card charges, support or expenses paid by card, a card debt. text is printed along the top. Same size as id-card; a person can hold it (holds_scale about 1.3). | 66 x 44 | 33, 44 | top (0,-44), center (0,-22) | text: (text) | main, chip, ink |
| `x-ray` | X-ray or scan film. A medical film: an x-ray (part chest or spine) or an MRI or CT scan (part scan). Injury, illness, a seafarer's disability claim, a medical finding. title is printed at the bottom (X-RAY, MRI, a date). Same size as document. | 70 x 90 | 35, 90 | top (0,-90), center (0,-45) | part: chest, spine, scan; title: (text) | main, bone, clip |
| `eye-chart` | Eye chart. An eye chart: eyesight, an eye disease such as glaucoma, loss of vision, an optometrist or eye examination. | 62 x 90 | 31, 90 | top (0,-90), center (0,-45) | none | main, frame |
| `film-reel` | Film reel (a movie). Movies and the film industry: a film, a producer, a cinema, film grading or classification, broadcast or copyright in a motion picture. | 90 x 70 | 45, 70 | top (0,-70), center (0,-35) | none | main, film, frame |
| `dna-test` | DNA test result (paper with a double helix). A DNA paternity test or its result: proof of filiation, a court-ordered DNA test, a probability of paternity. result is printed under the helix (for example 99.9997%); leave it empty for a test not yet taken. Same size as document. Put a stamp on top for ORDERED, ADMISSIBLE and the like. | 70 x 90 | 35, 90 | top (0,-90), center (0,-45) | title: (text); result: (text) | main, fold, strand, strand2, result |
| `ledger` | Ledger (book of accounts). A book of accounts: a ledger, books of account, an audit trail, a customer's charge account, records that do not add up. title is written on the cover label. Put a magnifying-glass beside it for an audit and a stamp on top for DISCREPANCIES. | 70 x 90 | 35, 90 | top (0,-90), center (0,-45) | title: (text) | main, spine, page, rule |
| `passbook` | Bank passbook. A bank passbook: a savings or joint account, a deposit, money one person put in another's name. text is printed on the cover. frozen true encases it in ice with a snowflake: a frozen account, a freeze order. Small enough to hold; set holds_scale to about 1.4 so the word can be read. | 58 x 42 | 29, 42 | top (0,-42), center (0,-21) | text: (text); frozen: False, True | main, band |
| `safe` | Safe or safety deposit box. A safe or a bank's safety deposit box: papers and valuables kept under lock, a box opened after a death. state: closed (with a dial) or open (empty inside; put a document beside it for what was taken out). text labels the door of a closed safe. | 72 x 80 | 36, 80 | top (0,-80), center (0,-40) | state: closed, open; text: (text) | main, door, dial |
| `pill-bottle` | Pill bottle (medicine). A bottle of medicine: a prescription, a drug or a dose in dispute, an overdose, treatment. text is printed on the label; keep it to one short word. A person can hold it. | 34 x 58 | 17, 58 | top (0,-58), center (0,-29) | text: (text) | main, cap, label |
| `heart` | Heart (whole or broken). Love, a marriage, a couple, a parent's affection. state broken: a separation in fact, an estrangement, infidelity, a marriage that has failed. Put it between or above two people; rings stay the drawing for the marriage bond itself. | 48 x 44 | 24, 44 | top (0,-44), center (0,-22) | state: whole, broken | main |
| `sewing-machine` | Sewing machine. A sewing machine: a dressmaker or tailor, a home business, work a person did to earn and contribute, piece-rate work. | 84 x 66 | 42, 66 | top (0,-66), center (0,-33) | none | main, base, wheel, thread |
| `magic-wand` | Magic wand (a quick fix that does not exist). A magic wand: a claim, a label or a formula a party hopes will make a problem vanish at a touch, when the law asks for proof. Courts use the phrase for a defense that does not work by merely being invoked. | 56 x 58 | 28, 58 | top (0,-58), center (0,-29) | none | main |
| `test-tube` | Test tube (a chemical or a lab sample). A test tube: a school science experiment, a chemical, a laboratory sample (blood, a swab) for a test. state fuming adds fumes, for a compound that is being heated or is about to burst. contents empty draws a clean tube, for a test that was not taken. A person can hold it. | 34 x 74 | 17, 74 | top (0,-74), center (0,-37) | state: calm, fuming; contents: liquid, empty | glass, liquid, fumes |
| `goggles` | Safety goggles. Protective goggles or other safety gear: a precaution that was required, or one that nobody provided. Put a stamp or a red cross beside it for gear that was missing. | 52 x 26 | 26, 26 | top (0,-26), center (0,-13) | none | lens, strap |
| `witness-stand` | Witness stand (front panel, draw after the witness). The box a witness testifies from: testimony, cross-examination, a witness the court believed or did not. Put the witness (pose stand or oath) with feet at witness_feet, then this stand later in the items list so it hides the legs. text is the plate on the front. | 100 x 64 | 50, 64 | top (0,-62), witness_feet (0,-20) | text: (text) | main, top, plate |
| `placard` | Placard (a protest sign on a stick). A sign on a stick: a protest, a rally, a strike or picket, a youth or labor group, a demand made in public. text may use \n for two lines; keep it to a few short words. A person can hold it (pose give, holds_scale about 1.8). | 64 x 88 | 32, 88 | top (0,-88), center (0,-44) | text: (text) | main, stick |
| `cctv` | CCTV camera (on a wall bracket). A security camera: someone watching from afar, a parent checking on children by camera, recorded evidence, surveillance. It hangs from a wall on its left; flip the item to hang it from the right. Put it high in the panel. | 56 x 46 | 28, 46 | top (0,-46), center (0,-23) | none | main, arm, lens |
| `sofa` | Sofa or long bench (bamboo). A long seat for a home or a waiting room: a bamboo sofa, a bench. A person with pose sit or lie rests on it: put the person's feet at the seat point (pose lie puts the head to the left), and list the sofa first so the person is drawn on top. | 124 x 66 | 62, 66 | top (0,-64), center (0,-32), seat (0,-28) | none | main, slat |
| `check` | Check (amount and signature) | 112 x 48 | 56, 48 | top (0,-48), center (0,-24) | text: (text) | main, line, ink |
| `letter` | Letter in an envelope | 72 x 50 | 36, 50 | top (0,-50), center (0,-25) | text: (text) | main, stamp |
| `id-card` | ID card (photo and name) | 66 x 44 | 33, 44 | top (0,-44), center (0,-22) | text: (text) | main, band, photo |
| `money-bag` | Money bag | 58 x 66 | 29, 66 | top (0,-66), center (0,-33) | text: (text) | main, tie |
| `milk-can` | Milk or infant formula tin. A tin of powdered milk or infant formula: breastmilk substitutes, a milk code, a food product in dispute. text is on the label; keep it to one short word. A person can hold it. | 48 x 64 | 24, 64 | top (0,-64), center (0,-32) | text: (text) | main, label, lid, skin |
| `thermometer` | Thermometer with a figure. A temperature or a warming limit: climate change, a fever, a heat standard. text is the figure beside the reading (the red column does not change with it). | 100 x 112 | 50, 112 | top (0,-112), center (0,-56) | text: (text) | main, glass, tag |
| `weather-station` | Weather instruments (wind gauge, vane, recorder). Weather and monitoring instruments: wind direction and speed, recorders, air quality monitoring, a technical study or a regime of measurements. | 84 x 108 | 42, 108 | top (0,-108), center (0,-54) | none | main, cup, box |
| `gavel` | Gavel and sound block | 78 x 59 | 33, 59 | head (-8,-30), handle (30,-36), top (0,-46) | none | main, block |
| `pen` | Pen (for signing) | 40 x 14 | 20, 14 | tip (17,-10), top (0,-14) | none | main |
| `baby` | Baby (swaddled infant). Cradled in arms: a person with pose 'carry' and holds 'baby'. Also for birth, filiation and custody stories. | 48 x 30 | 24, 30 | head (15,-16), top (0,-30) | none | blanket, skin |
| `box` | Cardboard box with papers (packing up). An employee's things in a box: walking out after dismissal or resignation (a person with pose 'walk' holding 'box'). | 56 x 44 | 28, 44 | top (0,-44), center (0,-22) | none | main, papers |
| `scales` | Scales of justice. Justice, weighing two sides. tip left or right drops that pan (with a weight in it): one side outweighs the other. level is balanced. | 86 x 78 | 43, 78 | top (0,-78), center (0,-39) | tip: level, left, right | main |
| `law-book` | Law book (spine label). A code or statute, with a short label in text. design constitution is the Constitution: a sealed cover lettered CONSTITUTION (text replaces the word). | 50 x 66 | 25, 66 | top (0,-66), center (0,-33) | text: (text); design: code, constitution | main, band, pages |
| `handcuffs` | Handcuffs | 80 x 34 | 40, 34 | top (0,-34), center (0,-17) | none | main |
| `laptop` | Laptop | 84 x 54 | 42, 54 | top (0,-54), center (0,-27) | none | main, screen |
| `phone` | Phone | 26 x 46 | 13, 46 | top (0,-46), center (0,-23) | none | main, screen |
| `calendar` | Calendar page. text: the month on the first line, the day on the second ("JUL\n28"). | 62 x 68 | 31, 68 | top (0,-68), center (0,-34) | text: (text) | main, band |
| `clock` | Wall clock | 58 x 58 | 29, 58 | top (0,-58), center (0,-29) | hour: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12; minute: 0, 15, 30, 45 | main, rim |
| `desk` | Office desk | 146 x 64 | 73, 64 | top (0,-64), top_left (-50,-64), top_right (50,-64) | none | main, top |
| `chair` | Chair (seat faces right). A person with pose sit sits on it: put the person's feet near x+12, at the chair's own y. absent true is an empty seat with a dashed outline: a party that did not appear or was left out. | 58 x 86 | 29, 86 | seat (2,-40), top (-20,-84) | absent: False, True | main |
| `table` | Table | 124 x 58 | 62, 58 | top (0,-58) | none | main |
| `bed` | Bed. To show someone lying in bed, draw the person after the bed with rotation -90. | 156 x 70 | 78, 70 | pillow (-48,-48), top (0,-46) | none | main, sheet, blanket |
| `hammer` | Hammer | 54 x 64 | 27, 64 | top (0,-64), center (0,-32) | none | main, head |
| `wrench` | Wrench | 54 x 64 | 27, 64 | top (0,-64), center (0,-32) | none | main |
| `plate` | Plate of food (rice and viand) | 66 x 28 | 33, 28 | top (0,-28), center (0,-14) | none | main, rice, food |
| `gun` | Gun (cartoon pistol, points right) | 60 x 38 | 30, 38 | top (0,-38), center (0,-19) | none | main, grip |
| `knife` | Knife (points right) | 64 x 18 | 32, 18 | top (0,-18), center (0,-9) | none | main, handle |
| `bolo` | Bolo (long blade, points right) | 88 x 24 | 44, 24 | top (0,-24), center (0,-12) | none | main, handle |
| `key` | Key | 64 x 28 | 32, 28 | top (0,-28), center (0,-14) | none | main |
| `lock` | Padlock | 44 x 56 | 22, 56 | top (0,-56), center (0,-28) | none | main |
| `shield` | Shield (protection), optional text | 54 x 64 | 27, 64 | top (0,-64), center (0,-32) | text: (text) | main, rim |
| `trophy` | Trophy | 54 x 68 | 27, 68 | top (0,-68), center (0,-34) | none | main, base |
| `judge-bench` | Judge's bench (front panel, draw after the judge). Put the judge (pose stand) with feet at judge_feet, then this bench later in the items list so it hides the judge's legs. For a court of several members set judges (2 to 7): they are drawn behind the bench, so add no judge of your own. For a large court use tribunal-hall. | 224 x 96 (varies) | 112, 96 | top (0,-96), judge_feet (0,-40) | text: (text); judges: (number) | main, top, seal |
| `flag` | Flag on a pole (10 designs in any colours, plus 30 national flags). A state, a ship's flag state, a party's nationality. Pick a design and set colors field, second, third and emblem to suggest the country (for the Philippines: design philippines, never triangle; for Spain: design spain; for the United States: design stripes, field #b22234, second #ffffff, third #3c3b6e, emblem #ffffff; for the United Kingdom: design union, field #012169, second #ffffff, third #c8102e). Red, white and blue bands (tricolor-h) are the Netherlands, never the United States. The designs israel, mexico and hong-kong are those flags, drawn in their own colours (the colour settings other than pole are ignored). So are saudi-arabia (never flip this flag: its sword would point the wrong way), kuwait, sudan, jordan, california (the US state), canada, north-korea (the DPRK), un (the United Nations), dr-congo (the Democratic Republic of the Congo since 2006) and dr-congo-1997 (its flag from 1997 to 2006, for events in those years). Also in their own colours: chile, greece, honduras (the blue flown until 2022), new-zealand and hong-kong-1959 (the British colonial flag, for Hong Kong from 1959 until the handover in July 1997; hong-kong is the flag since then). Also china, ghana, senegal, djibouti, iran (since 1980), liechtenstein, bosnia (Bosnia and Herzegovina since 1998, not for the 1992 to 1995 war years), venezuela-1863 (Venezuela from 1863 to 1905), argentina and nicaragua. mound: true plants it in a mound of earth, for occupation or a claim of sovereignty over land or an island. The pole stands at x; the cloth flies to the right (flip to fly left). | 96 x 110 | 30, 110 | top (0,-108), cloth (33,-80), base (0,0) | design: plain, bicolor, tricolor-h, tricolor-v, cross, disc, triangle, star, stripes, union, israel, mexico, hong-kong, saudi-arabia, kuwait, sudan, jordan, california, canada, dr-congo, dr-congo-1997, north-korea, un, chile, greece, honduras, new-zealand, hong-kong-1959, china, ghana, senegal, djibouti, iran, liechtenstein, bosnia, venezuela-1863, argentina, nicaragua, philippines, spain; mound: False, True | field, second, third, emblem, pole |
| `treaty` | Treaty (an agreement between states, one seal per party). A treaty, convention or international agreement. parties: how many states signed (2 to 8 seals). title: its name (keep it short, e.g. UNCLOS). | 84 x 102 | 42, 102 | top (0,-102), seals (0,-24) | title: (text); parties: (number) | paper, seal, ribbon |
| `globe` | Globe (the world, the international community). The world, the international community, customary law, a state's place among nations. | 72 x 96 | 36, 96 | top (0,-90), center (0,-58) | none | sea, land, stand |
| `passport` | Passport (with an optional visa stamp). Nationality, citizenship, travel, deportation, a foreign spouse. stamped: true adds a visa stamp. A person can hold it (holds: passport, holds_scale about 1.4). | 50 x 64 | 25, 64 | top (0,-64), center (0,-34) | stamped: False, True | cover, gold, stamp |
| `cell-bars` | Prison bars (the front of a cell, drawn over whoever is inside). The front of a cell. Put the prisoner first, then this later in the items list (x, y = its top-left corner) so the bars cover them. Use the prison-cell backdrop behind, or any wall. width and height in panel units. | 300 x 240 (varies) | 0, 0 | top (150,0), lock (216,132) | width: (number); height: (number) | bar, lock |
| `corporate-veil` | Corporate veil (closed, pierced or lifted). The corporation's separate personality, hiding the owners behind it. Put the owners (people, a crowd) first, then the veil later in the items list so it covers them. state: closed (the veil holds), pierced (a tear shows who is behind: piercing the veil, alter ego, fraud) or lifted (drawn aside). text is written on the cloth. | 204 x 166 | 102, 162 | top (0,-160), center (0,-80), label (0,-128) | state: closed, pierced, lifted; text: (text) | veil, rod |
| `wedding-arch` | Wedding arch (flowers over the couple). A wedding. Put the couple (outfit bride, a groom in barong or suit) under it, at its anchor; a priest or judge can stand between them. | 164 x 182 | 82, 182 | top (0,-176), under (0,0) | none | frame, flower, flower2, leaf |
| `rings` | Wedding rings. Marriage, a proposal, an engagement, bigamy (two pairs). | 56 x 42 | 28, 42 | top (0,-42), center (0,-21) | none | metal, stone |
| `coffin` | Coffin at a wake (candles and flowers). A death and a wake: succession, a death claim, an insurance or labour case. Mourners (faces sad or cry) stand beside it. | 184 x 106 | 92, 106 | top (0,-88), foot (0,0) | none | wood, drape, candle, flower |
| `ballot-box` | Ballot box (voting, an election). Voting: a stockholders' or members' meeting, an election, a board vote. text labels the box (e.g. VOTES, PROXIES). | 80 x 88 | 40, 88 | top (0,-88), slot (0,-70) | text: (text) | box, lid, ballot |
| `newspaper` | Newspaper (or the Official Gazette). Publication: notice by publication, the Official Gazette (title OFFICIAL GAZETTE), libel, a news report, an announcement. title is the masthead; headline goes under it. Keep both short; a person can hold it. | 100 x 82 | 50, 82 | top (0,-82), center (0,-40) | title: (text); headline: (text) | paper |
| `magnifying-glass` | Magnifying glass (examining, interpreting, investigating). Examining evidence, reading a contract or statute closely, interpretation, investigation, due diligence. Point the lens at a document or a person. | 68 x 68 | 34, 68 | top (-8,-68), lens (-8,-42) | none | rim, lens, handle |
| `fax-machine` | Fax machine. Something sent by fax: a faxed notice, request, order or trade instruction. Put an arrow from it to whoever received the message. | 70 x 58 | 35, 58 | top (0,-58), center (0,-29) | none | main, panel |
| `rifle` | Rifle (assault rifle, points right). A soldier's, rebel's or hijacker's assault rifle: armed force, a hijacking, a shooting in an armed conflict. It points right (flip to point left). For a handgun use gun. A person holding it: holds_scale about 1.8. | 92 x 40 | 46, 40 | muzzle (45,-26), handle (-15,-12), center (0,-20) | none | main, wood |
| `rice-sack` | Sack of rice. A sack of rice or other grain or produce: palay, a harvest, a sale or delivery of rice, sugar, fertilizer. text is printed on the sack; keep it to one short word. | 56 x 66 | 28, 66 | top (0,-66), center (0,-33) | text: (text) | main, tie |
| `cut-flowers` | Cut flowers (a bunch in a pail). Cut flowers: a backyard flower business, flowers sold on commission, a gift of flowers, a garden crop. A person can hold it. | 56 x 72 | 28, 72 | top (0,-72), center (0,-36) | none | main, flower, flower2, leaf |
| `jewelry` | Jewelry (ring, necklace or a tray of pieces). Jewelry given to be sold, pledged or delivered: design tray (several pieces), ring or necklace. For a marriage bond use rings. A person can hold it. | 60 x 56 | 30, 56 | top (0,-56), center (0,-28) | design: tray, ring, necklace | main, gem, tray |
| `gift-box` | Gift box (wrapped with a ribbon). A gift or donation: a present to a child, a donation, a benefit given freely. text puts a short tag on the front. A person can hold it. | 56 x 60 | 28, 60 | top (0,-60), center (0,-30) | text: (text) | main, ribbon |
| `raffle-drum` | Raffle drum (drawing of lots). A raffle or drawing of lots: the raffle of a case to a branch or a division, a lottery, a random selection. | 78 x 74 | 39, 74 | top (0,-74), center (0,-37) | none | main, stand |
| `wheelchair` | Wheelchair (empty, or with a seated person). A wheelchair: paralysis, disability, a grave injury or illness. To seat someone, draw it first and then the person in pose 'sit' at the same y and 12 to the right, as with chair. | 76 x 66 | 28, 66 | seat (12,-18), top (10,-66), center (10,-33) | none | main, wheel |
| `paint-cans` | Paint cans and solvent drum. Paint, thinner and solvents: exposure to chemicals at work, painting duties, hazardous substances. text is on the can label. | 70 x 62 | 35, 62 | top (0,-62), center (0,-31) | text: (text) | main, paint, drum |
| `ear` | Ear (hearing, or hearing loss). An ear: hearing, something overheard, a hearing test. state lost (red slash) for hearing loss or deafness. | 56 x 64 | 30, 64 | top (0,-64), center (0,-32) | state: hearing, lost | main, mark |
| `gold-bars` | Gold bars (a stack). Gold bars or bullion: gold bought, sold or invested in, a gold trading scheme, buried treasure, great wealth. | 70 x 46 | 35, 46 | top (0,-46), center (0,-23) | none | main, shine |
| `news-camera` | News camera with microphone. The press or a TV station: a news bureau, a reporter's work, media coverage, a broadcast. text is the label on the camera. | 80 x 66 | 40, 66 | top (0,-66), center (0,-33) | text: (text) | main, flag |
| `birthday-cake` | Birthday cake (with an age on top). A birthday: reaching the retirement age, the age of majority, a minor turning 18. text puts that age on a topper (for example 60); leave it empty for plain candles. | 70 x 66 | 35, 66 | top (0,-66), center (0,-33) | text: (text) | main, icing, candle |
| `gold-watch` | Gold watch (retirement gift). A watch given at retirement: retirement, long service, a farewell. Also a watch as a valuable item. A person can hold it. | 44 x 70 | 22, 70 | top (0,-70), center (0,-35) | none | main, face |
| `rope` | Rope (a coil, or pulled tight). Rope. kind taut is a tug of war (a fight over a child or property): length is 60 to 500; set its y about 34 above the people's feet so it runs through the hands of two people in pose 'pull'. kind coil is a rope lying ready: restraint, tying up. To tie a person up use the person accessory 'rope'. | 62 x 40 (varies) | 31, 40 | top (0,-40), center (0,-18) | kind: coil, taut; length: (number) | main, ribbon |
| `ice-pack` | Ice pack (cooling off). Cooling off: a cooling-off period before a case goes on, calming a quarrel. Also first aid for an injury. | 58 x 58 | 29, 58 | top (0,-58), center (0,-29) | none | main, cap |
| `school-bag` | School bag (backpack). A child's school bag: schooling, school needs, a child's support and education, a pupil. A person can hold it. | 52 x 62 | 26, 62 | top (0,-62), center (0,-31) | none | main, pocket |
| `sea-mine` | Sea mine (naval mine). A naval mine: mining of ports or waters, a minefield in a strait, a blockade. Put it on or just below the sea. | 76 x 96 | 38, 96 | top (0,-96), center (0,-48) | none | main, water |
| `wine-bottles` | Wine and liquor bottles. Wine or liquor: imported bottles, a shipment of alcoholic drinks, a customs or tax case on liquor, drinking. | 62 x 72 | 31, 72 | top (0,-72), center (0,-36) | none | main, second, third, label |
| `baptism-font` | Baptism font. A baptism: a christening, a baptismal record or certificate, a child's recognition. Stand a priest beside it and a parent carrying the baby. | 56 x 70 | 28, 70 | top (0,-70), center (0,-35) | none | main, water |

### Effects (18)

| name | what it is | size | anchor | points | options | colors |
|---|---|---|---|---|---|---|
| `bracket` | Bracket with a label (groups things below it). x, y = the left end of the bar; the legs hang 8 units down and the label sits above the bar. | 180 x 30 (varies) | 0, 22 | left (0,8), right (180,8), label (90,-10) | width: (number); label: (text) | main |
| `question` | Question mark. Anchored at its centre. Put it over a confused person's head. | 34 x 52 | 17, 26 | center (0,0) | none | main |
| `motion-lines` | Motion lines (something moving left to right). Anchored at its centre. Place behind whatever is moving; flip for leftward motion. | 44 x 30 | 22, 15 | center (0,0) | none | main |
| `sparkle` | Sparkle. Anchored at its centre. For something new, shiny or important. | 30 x 30 | 15, 15 | center (0,0) | none | main |
| `divider` | Panel divider (splits a panel in two). A vertical gutter like the gap between two panels. Place x at the split, y=0, height = panel height. | 10 x 300 (varies) | 5, 0 | top (0,0) | height: (number) | main |
| `iron-curtain` | Iron curtain (a metal wall between two sides). A riveted metal wall from top to bottom of a panel: a bar the law puts between two groups of people (the iron curtain rule of Article 992 between legitimate and illegitimate relatives), a wall of separation, a rule that lets nothing pass. Place x at the split, y=0, height = the panel's drawing height, the way a divider is placed. Put a stamp or burst on it when the Court lifts or keeps the bar. | 36 x 300 (varies) | 18, 0 | top (0,0), center (0,150) | height: (number) | main, rib, rivet |
| `explosion` | Explosion (a blast with smoke). Anchored at its centre. Armed conflict, bombing, an attack, an accident or a fire. Keep it about events, not injuries. | 124 x 114 | 62, 57 | center (0,0) | none | main, core, smoke |
| `crash` | Crash (a collision, an impact). Anchored at its centre. Between two vehicles (or a vehicle and a wall) at the point of impact: a collision, a quasi-delict, a common carrier's liability. | 112 x 92 | 56, 46 | center (0,0) | none | main, edge |
| `fire` | Fire (flames rising from a spot). Anchor is where the fire starts (a building's door or roof, a car): arson, fire insurance, a fortuitous event. Scale it with size; put several for a big fire. | 100 x 124 | 50, 120 | top (0,-120), base (0,0) | none | outer, inner, core |
| `flood` | Flood water (drawn over what it covers). x, y = the top-left of the water surface; it is semi-transparent and drawn over houses, cars and people listed before it (they look half under water). A flood, a typhoon, force majeure, a fortuitous event. | 400 x 90 (varies) | 0, 0 | surface (200,6) | width: (number); height: (number) | water |
| `storm` | Storm (cloud, rain and lightning). Anchored at its centre. A typhoon, a storm or a calamity: force majeure, a fortuitous event, insurance against loss. | 140 x 156 | 70, 78 | center (0,0) | none | cloud, rain, bolt |
| `pollution` | Pollution (into water, into the air, an oil spill). Environmental harm: kind water (a pipe pouring waste into water), air (dark smoke; put it over a factory's stack) or spill (an oil slick on water). For environmental cases, nuisance and the right to a healthful ecology. | 154 x 112 | 77, 106 | top (0,-106), center (0,-40) | kind: water, air, spill | sludge, smoke, water, pipe |
| `fumes` | Fumes drifting (across a border). Anchored at its centre. Smoke drifting left to right (flip for leftward), from a stack to the harm it does. border draws a dashed boundary it crosses; false when the panel already has a border or divider. | 240 x 90 (varies) | 120, 45 | center (0,0), start (-120,8), end (120,0) | width: (number); border: True, False | smoke, line |
| `warming` | Warming globe (a hot Earth with a thermometer). Global warming, climate change, greenhouse gas emissions. Anchored at the bottom like the globe, so it can take its place. text writes a short figure under it, such as 1.5°C. | 80 x 100 | 40, 100 | top (0,-96), center (-7,-50) | text: (text) | sea, land, heat |
| `rubble` | Rubble (a bombed or collapsed building). Anchor is the ground. kind building (a broken wall with smoke over a heap of debris) or heap (debris only): a bombing, a demolition, an earthquake or collapse. For the blast itself use explosion. | 150 x 110 | 75, 108 | top (0,-108), center (0,-40) | kind: building, heap | main, concrete, window, smoke |
| `rocks` | Rocks and stones (a pile, or stones being thrown). kind pile (stones lying on the ground, x y = the ground) or thrown (stones flying left to right, anchored at its centre; flip for leftward): stoning, violence on a picket line, a quarry. | 90 x 52 (varies) | 45, 50 | center (0,-20) | kind: pile, thrown | main, second |
| `broken-chain` | Broken chain (a tie that is cut). Anchored at its centre, between two parties. state broken (snapped in the middle: an agency ended, an adoption or other legal tie rescinded, a causal link broken) or whole (the tie still holds). | 140 x 68 | 70, 34 | center (0,0), left (-70,0), right (70,0) | state: broken, whole | main, spark |
| `puppet-strings` | Puppet strings (someone controls this one). Control, direction, a State or company acting through another. Put it after the puppet in the list; x = the puppet's middle, y = its top (a person's point top). height is how far above the hand is, width the spread, drop how far below y the two side strings reach (about 60 for a person's hands, 0 for a building). hand false leaves only the control bar. | 76 x 146 (varies) | 38, 90 | hand (0,-90), end (0,0), left_end (-30,56), right_end (30,56) | width: (number); height: (number); drop: (number); hand: True, False | wood, string, skin, sleeve |

### Charts (12)

| name | what it is | size | anchor | points | options | colors |
|---|---|---|---|---|---|---|
| `meter` | Percentage bar (segments and threshold lines). segments: [{value, label, color, legend}] stacked left to right (values are percentages). thresholds: [{value, label}] drawn as dashed red lines. total_label is written under a bracket spanning all segments. A segment's legend and threshold_legend add legend rows under the chart. | 320 x 86 (varies) | 0, 0 | bar_left (0,38), bar_right (320,38) | width: (number); title: (text); segments: (list); thresholds: (list); total_label: (text); threshold_legend: (text) | track, threshold |
| `timeline` | Timeline strip (dated stops). stops: [{date, label}]. Points stop1, stop2... sit on the dots, so drawings above can point at them. Labels go under the dates; keep them short. | 640 x 74 (varies) | 0, 0 | stop1 (106.667,34), stop2 (320,34), stop3 (533.333,34) | width: (number); stops: (list) | line, dot |
| `family-tree` | Family tree (generations, marriages, children, shares). people: [{id, name, gen, spouse, spouse_kind, parents, note, dead, highlight}]. gen is the generation (0 at the top, down to 5). spouse (another person's id, same gen) draws a double marriage line; spouse_kind 'separated', 'annulled', 'void' or 'cohabiting' makes it dashed. parents: [id] or [id, id]; a child of a married couple hangs from the middle of their line. note goes under the name (a share such as 1/4, 'legitimate', 'died 2001'). dead: true greys the box; highlight: true marks the decedent or the claimant. List spouses next to each other; a person married twice goes between both spouses (first spouse, the person, second spouse), so each child's line comes from the right couple. Points: each person's id is the top of their box, for arrows and speech tails. | 266 x 158 (varies) | 0, 0 | top (133,0), father (64,8), mother (202,8), child1 (64,104), child2 (202,104) | people: (list); title: (text) | box, highlight, dead, line |
| `org-chart` | Corporate structure (owners, companies, percentages). nodes: [{id, name, level, kind, note, highlight}]; level 0 is the top row (owners), down to 5. kind: company (default), person, people (a group or the public), government or bank, each with its own icon. links: [{from, to, label, dashed}] draw an arrow from one node to another with the label (a percentage, 'owns', 'controls', 'agent of') on it; dashed for control without ownership, nominees, or a relation in dispute. Use it for parent and subsidiary, nationality splits, interlocking directors, a principal and agent, partners and the partnership. Points: each node's id is the top of its box. | 302 x 174 (varies) | 0, 0 | top (151,0), parent (72,8), public (230,8), sub (151,120) | nodes: (list); links: (list); title: (text) | line, label, highlight |
| `pie` | Pie chart (shares of a whole). slices: [{value, label, color}]; each slice is its value's share of the total (percentages or plain counts both work). Every labelled slice gets a legend row under the circle; a big enough slice also shows its label inside. diameter 60 to 400 (default 150). For nationality splits, shareholdings, partners' shares, heirs' shares. | 162 x 212 (varies) | 0, 0 | center (81,81), top (81,6) | slices: (list); title: (text); diameter: (number) | none |
| `flow` | Flow of money, goods or papers between parties. parties: [{id, name, kind}] in a row, left to right (up to 8; kind as in org-chart). moves: [{from, to, label, what}] in the order they happened (up to 12); each is a numbered arrow, curving above when it goes right and below when it goes left. what: money (green), goods (brown), paper (blue) or service (purple). For sales, loans, assignments, kickbacks, layered transactions, a chain of title. Points: each party's id is the top of its box. | 640 x 190 (varies) | 0, 0 | buyer (106.67,56), seller (320,56), bank (533.33,56) | parties: (list); moves: (list); title: (text); width: (number) | box |
| `bars` | Bar chart (votes, amounts or holdings compared). bars: [{label, value, note, color}] drawn left to right from the same start (up to 20). The scale runs to max (default: the biggest value). note is printed after the bar (else the value). No threshold line is drawn unless you set threshold: then a dashed line is drawn at that value, with threshold_label above it if you give one (a quorum, a 2/3 vote, a legal cap). For votes, quorum counts, amounts claimed versus awarded, holdings compared. value, max and threshold go up to 2000, so give big amounts in a unit that fits (e.g. millions: 51.78 and 1) and print the real amounts in note. | 380 x 98 (varies) | 0, 0 | top (190,0), bars_left (56.2,26) | bars: (list); max: (number); threshold: (number); threshold_label: (text); title: (text); width: (number) | threshold |
| `trend` | Line chart that falls or rises. points: [{value, label, note}] left to right (2 to 12), scaled from zero to the biggest value. label goes under the axis (a year), note above the dot (a figure from the digest). The line is green when it ends higher than it starts and red otherwise. For pollution levels, prices, counts over time. | 200 x 130 (varies) | 0, 0 | top (100,0), start (26,28), end (176,80.56) | points: (list); title: (text); width: (number); height: (number) | line, paper |
| `stairs` | Stairs or ladder (ranked steps, such as standards of proof). steps: [{label, highlight, mark}] listed from the LOWEST step to the highest (up to 8). highlight true colors the step that applies; mark yes or no adds a check or a cross. For standards of proof, levels of scrutiny, a hierarchy of laws. | 280 x 136 (varies) | 0, 0 | top (140,0), step1 (140,100), step2 (153,68), step3 (166,36), step4 (179,4) | steps: (list); title: (text); width: (number) | step, highlight |
| `tally` | Vote tally board. columns: [{label, value, color}] (up to 5), each a big number with its label: a vote of a court, assembly or board. result is a line under the numbers. Use bars to compare sizes, tally to show a count. | 192 x 116 (varies) | 0, 0 | top (96,0), bottom (96,116) | columns: (list); title: (text); result: (text) | board |
| `map` | Map of territories (borders, a disputed zone, a river, the sea). regions: [{label, note, color}] side by side, left to right (1 to 5): states, provinces, or the lots of a land dispute. Borders between them are dashed. disputed: a label for a shaded zone on the first border (between regions 1 and 2). river: true makes the first border a river. sea: water on the left, right or both sides. Points: region1, region2... (centres), border1..., disputed, sea_left, sea_right, for flags, troops, ships and arrows. width and height default 420 x 220. | 420 x 220 (varies) | 0, 0 | top (210,0), region1 (110,113), region2 (310,113), border1 (220,113.09) | regions: (list); disputed: (text); river: False, True; sea: none, left, right, both; title: (text); width: (number); height: (number) | sea, line, dispute, river |
| `maritime-zones` | Maritime zones (baseline, territorial sea, EEZ, high seas). Land on the left, then the sea in bands: by default internal waters, territorial sea (12 nm), contiguous zone (24 nm), EEZ (200 nm) and high seas, with the baseline marked. zones: [{label, note, width, color}] replaces the bands (up to 8; width is a relative share, e.g. archipelagic waters). shelf: true draws the continental shelf under the sea. Not to scale. Points: land, baseline, zone1, zone2... (at the bottom of each band, under its label, where a ship or island sits; keep ships and islands under about 45 units tall, e.g. size 0.5). | 640 x 130 (varies) | 0, 0 | top (320,0), land (36,58), baseline (155.56,108), zone1 (113.78,102), zone2 (207.78,102), zone3 (312.22,102), zone4 (442.78,102), zone5 (578.56,102) | zones: (list); shelf: False, True; title: (text); width: (number) | land, seabed, line |

## Moves (Play mode)

Every comic has a ▶ Play button that plays it one panel per page, like a motion comic. A panel plays by itself: people come in, their name pills and arrows follow, bubbles appear in order and the speaker bounces. To act out a key moment, give that panel a `"play"` list of steps using the moves below.

**Which panels to direct:** the intro (the cast panel), every issue panel, the ending panel, and 3 to 5 key story moments (the turning point, the decisive act, the reversal). Leave the other panels to play by themselves. In an issue panel the answer comes first and dramatically: its first step shows the YES/NO burst (`pop`) or the stamp (`slam`), right after the caption poses the question; then bring in what explains it. The checker warns (`play-missing`) when a cast, issue or ending panel has no play list.

- **The finished page is always the panel as you drew it.** Put everything in its final place, pose and face as usual; moves only say where things come **from** (where a person walks in from, the pose they held before, the face they had).
- **A step** is `{ "do": "<move>", "who": "<cast id>" }` or `{ "do": "<move>", "id": "<item id>" }`. `who` means that cast member's first item in this panel. Any item, bubbles and cards too, may carry an `"id"`; ids in a panel must differ.
- **Steps run one after another.** `"with": "prev"` runs a step alongside the one before; `"seconds"` sets a step's length (0.1 to 5).
- **Items the list never mentions** are there from the start, except: name pills and arrows tied to someone who walks or enters come with them, and bubbles and cards appear after the list, in order. List a bubble with `appear` to time it.
- During `focus`, bubbles fade out until the camera pulls back to the whole panel.
- At most 30 steps per panel; a page plays for at most 15 seconds. The checker reports a bad step as `play-...`.

Example (Cemco, panel 6: National Life walks in waving its demand and shouting; Cemco folds its arms and shakes its head at "No."; the two bubbles carry the ids `demand` and `no`):

```json
"play": [
  { "do": "walk", "who": "natlife", "from_x": -40 },
  { "do": "pose", "who": "natlife", "from": "stand" },
  { "do": "face", "who": "natlife", "from": "neutral", "with": "prev" },
  { "do": "appear", "id": "demand" },
  { "do": "pose", "who": "cemco", "from": "stand" },
  { "do": "appear", "id": "no" },
  { "do": "shake", "who": "cemco", "with": "prev" }
]
```

| move | works on | settings | what it does |
|---|---|---|---|
| `enter` | any drawing | from: left, right, top, bottom | Slides in from off the panel to its place. from: the side it comes from (default: the nearer side). |
| `walk` | a person | from_x (-4000 to 4000) | The person walks to its place, legs stepping. from_x: the x it starts from (default: just off the nearer side). |
| `appear` | any item | style: fade, pop, draw, slam, slide | Shows the item at this point in the story. style: fade, pop, draw (arrows draw themselves), slam (stamps) or slide; the default suits the item. Use it on a bubble or card to time it. |
| `pose` | a person | from: stand, point, wave, give, hold, cross, hips, shrug, cheer, sit, walk, kneel, sign, shake, oath, run, punch, cuffed, carry, lie, handhold, reach-up, pull | The person starts in pose 'from' and moves into the pose the panel gives it (arms swing; sitting, kneeling or lying fades across). |
| `face` | a person | from: smile, grin, neutral, frown, sad, worried, angry, yell, shock, smug, cry, think, hurt, ko, sleep | The person starts with face 'from' and changes to the face the panel gives it. |
| `nod` | any drawing | times (1 to 5) | A small dip, like a nod (times: how many, default 1). Ends where it started. |
| `shake` | any drawing | times (1 to 5) | A side-to-side wobble, like shaking the head no. Ends where it started. |
| `jump` | any drawing | times (1 to 5) | A jump in surprise or joy. Ends where it started. |
| `tremble` | any drawing | times (1 to 5) | A fast tremble, for fear or cold. Ends where it started. |
| `talk` | any drawing | times (1 to 5) | A small bounce, as when speaking. Ends where it started. |
| `look` | a person | none | The person turns to face the other way, then back. |
| `focus` | any drawing | zoom (1.2 to 3); hold (0 to 5) | The camera zooms in on the target (zoom 1.2 to 3, default 1.8), holds for hold seconds (default 1.2), then pulls back to the whole panel. Bubbles fade out while it is zoomed in. |
| `wait` | nothing | none | A pause (seconds, default 0.5). |

