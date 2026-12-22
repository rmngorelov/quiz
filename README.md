# Hangul Line 한글선

A Korean vocabulary quiz dressed up as a Seoul subway line. There are 100 words
at 10 stops. Learn every word at a stop to earn its stamp.

- **Ride a stop.** Each word is answered three ways: read it (Korean to
  English), find it (English to Korean), then build it from its letters. A right
  answer moves the word up a step and a wrong one moves it back.
- **Lost & Found.** Words missed twice wait here for extra practice.
- **Practice test.** Like the paper version: mixed-up words, typed answers, and a
  score at the end. It has its own Korean keyboard.

Progress is saved in the browser on each device.

## Changing the words

Edit `data/words.json`. Each stop has a list of words, one per line:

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
that word over. A stop can hold any number of words.

## Running it on your computer

```bash
python3 -m http.server
```

Then open http://localhost:8000.
