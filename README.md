# TRIAD LAB — Guitar Triad Trainer

Interactive guitar triad trainer built from the supplied Google Stitch design
(**Botanical / Organic Aero**). The application reproduces the three Stitch
screens — configuration, Modo 01 Recognition and Modo 02 Construction — and adds
a complete, UI-independent music theory engine, exercise generation, answer
validation, SVG fretboards, persistence and automated tests.

All interface copy is in Spanish, matching the design.

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS v3.4 with the **exact** Stitch theme configuration
  (colors, typography scale, spacing, radii, motion tokens) and the original
  custom `.aero-*` CSS
- SVG fretboard diagrams (no canvas, no image assets)
- Google Fonts: Space Grotesk, Spline Sans Mono, Material Symbols Outlined
- Vitest for unit tests
- `localStorage` for persistence, no backend
- Vercel SPA rewrite configuration (`vercel.json`)

## Getting started

```bash
npm install
npm run dev        # local development server
npm test           # Vitest unit tests
npm run typecheck  # TypeScript check
npm run build      # production build → dist/
npm run preview    # serve the production build locally
```

## Routes

| Route | Screen | Stitch reference |
| --- | --- | --- |
| `/` | Configuration / dashboard (`Domina las tríadas.`) | `stitch_triad_lab_guitar_trainer/triad_lab_entrenar/` |
| `/reconocimiento` | Modo 01 — Recognition | `stitch_triad_lab_guitar_trainer/triad_lab_modo_01_reconocimiento/` |
| `/construccion` | Modo 02 — Construction | `stitch_triad_lab_guitar_trainer/triad_lab_modo_02_construcci_n/` |

The configuration screen passes the exercise filter to the training screens via
query parameters (`quality`, `root`, `inversion`, `stringset`) and
`localStorage`. A `seed` query parameter is supported on training pages for
deterministic exercise generation (useful for QA and tests).

## Architecture

```
src/
  app/                 App router (React Router)
  components/
    layout/            AppBackdrop, DashboardHeader, TrainingHeader
    navigation/        NotationMenu (Notación dropdown)
    ui/                Logo, PianoKeyboard (12-note chromatic keyboard)
    fretboard/         RecognitionFretboard, BuilderFretboard (SVG)
    feedback/          FeedbackBanner, SessionModal
  features/
    configuration/     ConfigurationPage
    recognition/       RecognitionPage
    construction/      ConstructionPage
    statistics/        statsStorage (localStorage statistics)
    settings/          NotationContext
  engine/              Pure TypeScript music theory (no React)
    notes.ts           Pitch classes, MIDI, notation, enharmonic parsing, spelling
    intervals.ts       Five triad qualities, intervals, formulas, labels
    chords.ts          Triad generation, chord spelling, chord identification
    inversions.ts      Inversion order, names, bass detection from actual MIDI pitch
    fretboard.ts       Standard tuning, strings, string groups, fret calculations
    voicings.ts        Mathematical voicing generation, validity, compactness
    exerciseGenerator.ts  Seeded deterministic generator
    answerValidation.ts   Recognition, construction and note-name validation
  hooks/               useDocumentTitle
  services/            storage, notationStorage, trainingConfig
  styles/              tokens.css (design variables), global.css (Aero CSS + Tailwind)
  tests/               Vitest suites (78 tests)
  types/               Shared domain types
```

### Music theory engine

- 12 chromatic pitch classes (0–11), consistent American/Latin naming and
  enharmonic parsing (`C#`/`Db`, `Do#`/`Reb`, `Cb`/`B`, …).
- Standard tuning: string 6 E2 (40), 5 A2 (45), 4 D3 (50), 3 G3 (55),
  2 B3 (59), 1 E4 (64); every note is computed as `openStringMidi + fret`.
- Triad qualities: Mayor `[0,4,7]`, Menor `[0,3,7]`, Sus4 `[0,5,7]`,
  Disminuido `[0,3,6]`, Aumentado `[0,4,8]`, all in root position, first and
  second inversion.
- Grupos de cuerdas (string sets): 6–5–4, 5–4–3, 4–3–2, 3–2–1.
- Inversion is always derived from the **actual lowest sounding pitch (MIDI)**,
  never from visual order or string order.
- Voicings are generated mathematically for each exercise (no hardcoded
  diagrams). The recognizer and construction modes share the exact same
  generator, so the answer is consistent across both.
- Chord spellings are theoretically correct: e.g. G minor → `G Bb D`,
  Db major → `Db F Ab`, C diminished → `C Eb Gb`.

### Modes

- **Modo 01 — Reconocimiento:** displays a fretboard diagram with hidden note
  names (`?`). The user selects root (fundamental), quality (especie) and inversion.
  On check, the diagram reveals notes and the feedback distinguishes:
  correct answer; correct chord but wrong inversion; incorrect chord (with the
  correct answer shown).
- **Modo 02 — Construcción:** presents the target triad (root, quality,
  inversion, grupo de cuerdas) and an interactive 0–24 fret fretboard with a
  movable 12-fret window (frets 1–12 by default, shiftable to 13–24 with the
  visible «Desplazar diapasón» controls). The user places one note on each
  active string. Validation checks that the notes form the requested triad and
  that the actual lowest note produces the requested inversion. `Ver solución`
  automatically moves the window to show high-position solutions.
- Both modes support `Comprobar` / `Ver solución` / `Terminar ejercicio`
  (session summary modal) / `Siguiente ejercicio`.
- Configuration defaults to **Todos** in every parameter (especie, fundamental,
  inversión and grupo de cuerdas). Inversion ciphers are shown as rotated
  numeric degrees (`1 · 3 · 5`, `3 · 5 · 1`, `5 · 1 · 3`; `4` appears for Sus4)
  both in configuration and in Modo 02. The header shows the note set of the
  selected notation below «Notación», with the control position fixed when the
  notation changes. Empty construction boards show `Notas colocadas: -`; when
  notes are placed only their string/fret/note details are listed (no counter).

### Persistence (`localStorage`)

| Key | Content |
| --- | --- |
| `triadlab_notation` | `american` or `latin` |
| `triadlab_config` | Training mode and exercise filter |
| `triadlab_stats` | Cumulative attempts, correct/incorrect and accuracy per mode |

All access is wrapped in safe helpers so unavailable or corrupted storage never
breaks the application.

## Design fidelity

The Stitch exports are treated as the visual specification:

- Tailwind configuration copied from the Stitch export (tokens, type scale,
  radii, spacing, motion).
- Markup, utility classes, inline SVG fretboards, gradients, shadows, orbs,
  icons and typography reproduce the exported screens.
- Custom CSS is ordered so Tailwind utilities win over component shells exactly
  as in the Stitch pages (e.g. CTA wrapper shadow).
- Verified with headless Chrome against the supplied Stitch HTML at:
  - desktop 1280×1024 (full page heights 1251 / 1272 / 1024),
  - tablet 768×1024,
  - mobile 390×844.
  Dashboard, recognition and construction screens match the reference at pixel
  level (0 significant pixel differences; tiny sub-pixel text anti-aliasing
  only). Interactive states (checked feedback, placed fretboard notes, solution
  reveal, modal) were also compared. The explicitly requested changes (Todos
  defaults, notation note line, numeric inversion ciphers, movable fretboard
  controls and 0–24 range) intentionally extend the original layout while
  preserving its visual language.

### Reference issues corrected in the implementation

The supplied Stitch HTML was used as visual reference, not as functional source.
Where its prototype logic conflicted with the music-theory requirements, the
implementation corrects it:

1. **Single source of truth for voicings.** The two Stitch pages used slightly
   different voicing scoring algorithms (which could pick different positions
   for the same exercise). `src/engine/voicings.ts` is now shared by both modes.
2. **Correct enharmonic spelling.** The prototype generically used the sharp
   table for some exercises (e.g. G minor as `G A# D`). The engine spells chord
   tones by letter and accidental (`G Bb D`, `Db F Ab`, `C Eb Gb`). The root
   keyboard still displays enharmonic pairs (`C#/Db`), and validation accepts
   enharmonic equivalents.
3. **Inversion from actual MIDI pitch.** Inversion is computed from the lowest
   sounding note across octaves, not from the order of the strings/notes.
4. **Exercise generator playability.** The fret range is configurable and now
   spans 0–24. All 720 root/quality/inversion/grupo-de-cuerdas combinations
   have a compact playable voicing (≤ 4-fret span); 110 of them use positions
   above fret 12 (up to fret 16), which is why Modo 02 offers the movable
   12-fret window and auto-shifts on «Ver solución». Example: F Sus4 root
   position on strings 6–5–4 is voiced at frets 13–13–10, and C diminished
   second inversion on strings 3–2–1 at 11–13–11.
5. **Modo 02 interaction follows Stitch.** The screen gives the target chord and
   asks the user to build it on the fretboard. The engine also exposes
   `validateTriadNoteNames` / `validateChordAnswer` for note-name based answers
   (order-insensitive and enharmonic-aware).
6. **Feedback states.** The prototype only marked answers correct/incorrect. The
   implementation adds the requested distinction "correct chord, wrong
   inversion" using the existing feedback banner visual language.
7. **Persistence.** The prototype had no cumulative statistics or restored
   configuration; both are persisted locally.

## Testing

`npm test` runs 9 Vitest suites (78 tests):

- `notes.test.ts` — 12 pitch classes, MIDI/octave conversion, naming, enharmonic parsing
- `chords.test.ts` — five triad qualities/interval structures, pitch classes, note generation/spelling, chord identification
- `inversions.test.ts` — inversion orders, names, bass detection with octave distribution
- `fretboard.test.ts` — standard tuning, open strings, fret calculations, grupos de cuerdas, 0–24 range
- `voicings.test.ts` — G major/G minor reference voicings, high-position F Sus4, exhaustive 720-combination coverage
- `answerValidation.test.ts` — recognition, construction, alternative octaves, note names
- `exerciseGenerator.test.ts` — determinism, filters, repetition avoidance, playability, high-fret exercises
- `trainingConfig.test.ts` / `statsStorage.test.ts` — parameter parsing and statistics safety

## Vercel deployment

The repository is ready to deploy as a static Vite SPA:

1. Import the repository into Vercel (or run `vercel` from the project root).
2. Framework preset: **Vite** (already encoded in `vercel.json`).
3. Build command: `npm run build`
4. Output directory: `dist`
5. No environment variables, backend or database are required.
6. `vercel.json` rewrites all routes to `/index.html`, so direct visits or
   refreshes on `/reconocimiento` and `/construccion` work correctly.

Fonts and icons are loaded from Google Fonts at runtime; no other external
services are used.

## Reference assets

The original Stitch export remains in `stitch_triad_lab_guitar_trainer/`
(HTML, design-system notes and `screen.png` references) for traceability and
visual review. It is not part of the production bundle.
