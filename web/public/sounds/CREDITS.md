# Sounds

Downloaded from Pixabay on 2026-11-30 and 2026-12-01, free to use under the
[Pixabay Content License](https://pixabay.com/service/license-summary/). The license does not allow
passing the files on as standalone files, so the `.mp3` files are git-ignored: download them again
from the pages below and save them here under these names. Without them the installation falls back
to fully synthesized sound.

| File | Used for | Sound | By | Page |
|---|---|---|---|---|
| `static.mp3` | the background of every scene; its level follows the data | AM radio static (a 2-minute excerpt, from 1:30 to 3:30 of the 26-minute recording) | freesound_community | https://pixabay.com/sound-effects/technology-am-radio-static-60183/ |
| `children.mp3` | the opening screens about children: a schoolyard, in front of everything, then cut off | Schoolyard, break (the whole file; the fades at both ends are skipped in code) | stek59 | https://pixabay.com/sound-effects/people-schoolyard-break-335638/ |
| `impact.mp3` | the hit that opens a scene or lands a number | Cinematic Impact Boom 03 | Universfield | https://pixabay.com/sound-effects/film-special-effects-cinematic-impact-boom-03-294435/ |

The drone under the opening and closing is synthesized in `web/src/audio/engine.ts`; it is not a recording.
