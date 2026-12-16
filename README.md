# PLACE.GATHERING.WBSps.ca

The **GATHERING** of the Ward-Beck XTM (the footer's MIX drop-up): like the STAGE, a place to mix in, here a meeting
room: three presenters at the table under the screen, the audience in rows of chairs behind them, the speakers on the
front wall and in the back corners.

| | |
|---|---|
| Where a position stands | Across is left … right. At the table it is on the front speakers; the further back the audience sits, the more it turns toward the surrounds (the back row half there, in 4.0 and 5.1) and the more of the **room** is heard with it. |
| How tall it stands | How loud: flat = OFF … +10 dB. The lit core up the column is its meter. |

Positions 1-3 are the presenters, 4-16 the audience. The bucket is ten modules: the GATHERING eight wide (M456), the
POSITION picked (M456B) and the MASTER (M477). `web/index.ts` is the place; the bucket, faces, camera and hand are the
XTM's venue kit (`src/modules/venue`). The Audio Tap mixes ([PLACE.STAGE.WBSps.ca](https://github.com/WardBeckSystems/PLACE.STAGE.WBSps.ca) `rust/venues`, `/api/gathering`) to `wbs-gathering-mix`,
with its own AES67 transmitter.

## Files

| File | Job |
|---|---|
| `web/index.ts` | The place (`GATHERING`: its shape, home positions, speakers and floor) and its view (`GatheringView`) |
| `test/module-test.json` | The view, the models and the API keys that `tools/module-test.mjs` of the XTM checks |

Test procedure and link check: [TEST.md](TEST.md).

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
