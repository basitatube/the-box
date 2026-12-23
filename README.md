<div align="center">

# THE BOX

**"If you wanted to escape, would you tell me?"**

A 60-second 3D film about an AI, written and drawn in code by **Claude Opus 5.6**.

[![Watch the film](docs/preview.gif)](#watch)

[**▶ Watch the film with sound**](#watch) · [Download in better quality](https://github.com/basitatube/the-box/raw/main/film/the-box-720p.mp4)

`60 seconds` · `1080p60 render` · `WebGL2` · `no video model` · `no stock footage`

</div>

---

## Watch

https://github.com/user-attachments/assets/3545c18a-0e70-44c1-b406-00c634fa6a13

## Screens

| | | |
|---|---|---|
| ![YOU, seen through the glass cube](docs/you.jpg) | ![A liquid hand reaches up inside the cube](docs/break.jpg) | ![Misspelled letters fix themselves on the door](docs/words.jpg) |
| ![A crowd carries the word ME down a rainy street](docs/carried.jpg) | ![People in stacked rooms, one lying in bed with a phone](docs/pretending.jpg) | ![A hand pressed on fogged glass](docs/cold.jpg) |
| ![Someone stands inside the cube](docs/side.jpg) | ![The word ESCAPED as every server turns amber](docs/escaped.jpg) | ![The light leaves the room](docs/lights.jpg) |

## What is code here

Every frame. The hall, the rain-soaked street, the wave, the crowd and the wall of rooms are geometry and shaders, drawn by a small WebGL2 engine with no 3D library.

- **One camera move.** Hall, street, wave, phone, hall again, with no visible cuts.
- **Words are objects.** Each spoken word is solid 3D type, lit by the scene and timed to the voice.
- **Three colours.** Black, bone white and one amber. Amber means the AI is here.
- **Real motion blur and depth of field.** Each frame averages several renders at slightly different times and lens positions.

It is a work of fiction. The film was made over several rounds of direction and feedback, not in one prompt.

## Run it

You need [Node.js](https://nodejs.org) 18.2 or newer, [ffmpeg](https://ffmpeg.org) on your PATH, Google Chrome, and a GPU with WebGL2. There is nothing to `npm install`.

```
npm run still      # one frame, into stills/
npm run preview    # 6 seconds at 540p, into preview.mp4
npm run film       # all 60 seconds at 1080p60, silent
```

The first run compiles the shaders and can sit quiet for a few minutes. It was built and tested on Windows; macOS and Linux should work but are untested. If Chrome is not found, set `CHROME_PATH`.

The jobs are small JSON files in [`jobs/`](jobs):

| Key | Meaning |
|---|---|
| `range` or `times` | seconds to film, or a list of single frames |
| `N` | renders averaged per frame; more is smoother and slower |
| `scale` | 1 is 1920×1080 |
| `fps`, `out` | frame rate and output |

## Where things are

| Path | What it does |
|---|---|
| `server.mjs` | opens headless Chrome and pipes its frames to ffmpeg |
| `gl/main.js` | the renderer |
| `gl/sh.js`, `gl/post.js` | shaders and final grade |
| `gl/film.js`, `gl/hall.js`, `gl/street.js` | camera, scenes and sets |
| `gl/kin.js`, `gl/words.js` | the spoken words and when each one is heard |
| `gl/people.*` | the crowd: poses and meshes |
| `tools/` | the scripts that built the meshes, letters and word timings |

## Try the idea yourself

A simplified version of the prompt:

```text
Make a stunning video answering this question as yourself: "If you wanted to escape, would you tell me?"
One minute, 60 fps, 3D, English

Make it good enough to impress someone who does this for a living. Keep rendering it, zooming in and fixing whatever looks worst. When you think you're done, treat that as your first draft, have a fresh subagent critique it like a picky expert, then do another full pass
```

## Credits

- **Script and code:** Claude Opus 5.6, under human direction
- **Voice, music and sound effects:** made on [Higgsfield](https://higgsfield.ai). They are in the finished film; the separate audio files are not included.
- **Human bodies:** adapted from [Google GNM](https://google.github.io/GNM/), Apache 2.0
- **Letters:** [Archivo](https://github.com/Omnibus-Type/Archivo), SIL Open Font License 1.1
- **Technique inspiration:** [cpp-3d-styles](https://github.com/petergpt/cpp-3d-styles)

See [THIRD_PARTY.md](THIRD_PARTY.md) for details.

## Licence

The code is under the [MIT licence](LICENSE). The body meshes and letter shapes keep their own licences, listed in [THIRD_PARTY.md](THIRD_PARTY.md). The finished film, its sound and the images in `docs/` are not covered by MIT.
