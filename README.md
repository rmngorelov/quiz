# Hangul Island 한글섬

A cozy island game for learning 100 Korean words. Animal neighbors teach their
words, and every finished lesson earns a piece of clothing for your character.

- **Visit neighbors.** Each of the ten places has one neighbor and ten words.
  Learn them in three steps: read them (Korean to English), find them (English to
  Korean), then build them from their letters.
- **Earn clothes.** Every finished step is a gift: one piece of the outfit that
  neighbor is wearing. Finish the whole island for the golden crown.
- **Go shopping.** Right answers earn coins to spend at the tailor shop.
- **Dress up.** Mix clothes and colours in the closet, change hair and face any
  time, and save pictures at the photo spot.
- **Bottles on the beach.** Words missed twice wash up here for extra practice.
- **Practice test.** Like the paper version: mixed-up words, typed answers, and a
  score at the end. It has its own Korean keyboard, and prizes for high scores.

Everything is saved in the browser on each device. Nothing is sent anywhere.

## Changing the words

Edit `data/words.json`. Each place has a list of words, one per line:

```json
{
  "korean": "풀",
  "english": "glue (also: grass)",
  "alsoAccept": ["glue stick"],
  "note": "A hint"
}
```

- `korean` and `english` are required.
- `alsoAccept` lists more English answers the practice test should count.
- `sameAs` lists other Korean words that mean the same thing.
- `note` is a short hint shown after answering.

Progress is saved under the Korean spelling, so fixing a typo in `korean` starts
that word over. A place can hold any number of words.

The same file holds what each neighbor says (`hello`, `fact`), what they wear
(`outfit`), the three `gifts` they give, and the `prizes` for the practice test.

## Adding clothes

Each piece is one `add(...)` call in `js/clothes.js`: a name in English and
Korean, a list of colours, and a small drawing. Give it a `price` to sell it in
the shop, or put its id in a neighbor's `gifts`.

## Running it on your computer

```bash
python3 -m http.server
```

Then open http://localhost:8000.
