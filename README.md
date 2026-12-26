# Bum a ťap

A small drum game in Czech for preschoolers, played on a real hand drum or on the screen.
Spoken instructions and pictures, so no reading is needed. It is a static page with no
accounts and no tracking, and it works offline once opened.

- Game: https://salascz.github.io/bum-a-tap/

Nine games: two sounds (middle and edge), start and stop, steady beat, free play that the frog
repeats, echo (where to hit, or rhythm only), loud and quiet, syllables, nursery rhymes, and a
band for ukulele and drum. Every finished game adds a sticker to the child's meadow.

## Use it on the iPhone

1. Open the game in Safari, then Share, Add to Home Screen.
2. Open it once from the new icon while online.
3. In "Pro rodiče", turn on the microphone and tune the drum: six hits in the middle, six on the edge.

The microphone is processed only on the phone. Nothing is recorded or sent. The tuning, the
stickers and the chosen voice are stored only in that browser.

## Development

```
just serve   # http://localhost:8000, add ?sw to test offline mode
just stamp   # before every push: marks the release so phones download it
just test    # checks recordings, rhythm scoring, hit detection and the offline files
```

| File | What it is |
| --- | --- |
| `index.html` | The whole game |
| `sw.js` | Saves the game to the phone |
| `hlas-*.json` | Recordings in three voices, MP3 in base64 |
| `icons/icon.svg` | Source of the PNG icons |
| `tools/hlas.py` | Makes the recordings from `hlasy.json`; `vyslovnost.json` respells words the voice gets wrong |

## Credits

- Voices: [Supertonic 3](https://huggingface.co/Supertone/supertonic-3), F2, F5 and M2, OpenRAIL-M
- Font: Baloo 2, SIL Open Font License (text in `fonts/`)
