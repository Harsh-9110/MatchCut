# Matchcut

[Try Matchcut on Cloudflare Pages](https://matchcut-by-harsh.pages.dev/) · [Read the Comsync submission note](dist/note.txt)

Matchcut helps people filming alone spot continuity errors between takes. It compares two frames on your device and exports a PNG you can share with an editor.

The sample frames match by **98.9%**, yet a whole suitcase disappears. Drag the split, then select **Center** and **Center right** to inspect the missing bag and the reversed sign. The birds generate two more regions because they moved.

![Sample report showing both takes and an orange map of the four changed areas](docs/sample-report.png)

## Run and test

Use Node 18 or newer. No install or API keys are needed.

```sh
node serve.cjs
# Open http://127.0.0.1:8452/ and leave the server running.
# In another terminal, run the unit tests
node --test compare.test.cjs
```

Use localhost or HTTPS for camera access. The app fetches the two bundled clips as blobs so it can seek even if the server ignores byte ranges.

## Deployment

Cloudflare Pages serves `dist/` directly. This release was uploaded manually. After signing into the project owner's Cloudflare account with Wrangler, publish from the repository root with the following command.

```sh
wrangler pages deploy dist --project-name matchcut-by-harsh --branch main
```

The source download in `dist/matchcut-source.zip` is a snapshot. When changing the app, refresh that archive before deploying. Include the scripts, README and static files, excluding the ZIP itself.

## Reproduce a check

1. Use the sample, or record two short clips with the phone propped up. Move a cup between them. Keep framing and exposure steady.
2. Import A and B separately or drag each file onto its row. A starts near the end and B at the beginning. Scrub to comparable moments. Time is minutes, seconds and hundredths. The 40 ms keyboard step is approximate, not frame accurate.
3. Use Split to wipe across the scene, Overlay for alignment and Difference for the orange mask. For a reshoot, choose Camera in Import and line up the translucent other take before capturing a still.
4. Select a region to see both crops. Export saves a local PNG including filenames and timestamps. Check the image before sharing.

## Walkthrough

- dist/index.html and style.css define the interface. dist/app.js owns two media slots and their object URLs. It keeps two 1280 × 720 canvases for the selected frames and uses separate decoders for thumbnails. Serial numbers guard against slow loads replacing newer selections.
- dist/compare.js is a pure function. Downsample to 320 × 180, then mark a pixel if any RGB channel changes by more than 100 minus 0.86 times the sensitivity. At 50 the threshold is 57. Matching pixels divided by all pixels gives the score.
- Count changes in 5 × 5 tiles. Flood fill tiles with at least two changed pixels within two tile steps of each other. Skip groups smaller than six changed pixels and sort the rest by area. To tune grouping during a live demo, change the minimum count and rerun the tests.
- dist/capture.js handles the camera and PNG report. Closing the camera stops the stream. No app server receives the media. Reloading discards selections.
- scene.cjs draws the original sample. To regenerate it, install @resvg/resvg-js@2.6.2, point FFMPEG to an FFmpeg executable or install @ffmpeg-installer/win32-x64@4.1.0 on Windows, then run node scene.cjs. Copy take-a.mp4 and take-b.mp4 into dist. These tools are only for regenerating assets.

## Limits and next steps

The score measures pixel agreement. Camera movement, lighting and animated backgrounds cause false positives. Letterboxing can inflate the score on vertical video. Tiny objects can disappear during downsampling. There is no optical alignment, audio comparison, timeline persistence or cloud storage. Large videos depend on device memory and codec support.

For 1,000 users I'd keep processing on each device, cache the static demo clips at the edge, move comparison into a worker and reduce preview resolution on slow phones. I would measure seek latency and dropped frames without collecting footage.

## AI and configuration

Codex helped design, implement and test Matchcut. The brief was an open Comsync internship assignment, followed by a preference for free usage and a personal design. The runtime uses no AI prompts, providers, secrets, telemetry or environment configuration. Tunable values live in compare.js and app.js. The short submission note is in dist/note.txt.
