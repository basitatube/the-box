# Third-party material

| Files | Source | Licence | Changes |
|---|---|---|---|
| `gl/people.bin`, `gl/people.idx`, `gl/people.json` | [Google GNM](https://google.github.io/GNM/) body model | [Apache 2.0](licenses/Apache-2.0-GNM.txt) | Body variants generated from the model, then dressed, simplified and packed by `tools/people.py` |
| `gl/glyphs.json` | [Archivo](https://github.com/Omnibus-Type/Archivo) font | [SIL OFL 1.1](licenses/OFL-Archivo.txt) | Letter outlines at two weights, triangulated by `tools/bake.py` |

The original GNM model and font files are not included. To rebuild from them, put `gnm_body.npz` and `Archivo.ttf` in `tools/` and run the scripts from there. They need Python with numpy, scipy, fonttools, mapbox_earcut and fast_simplification.

The voice, music and sound effects in the two videos in `film/` were made on Higgsfield. They are included only as part of the finished film.
