---
name: "TRIAD LAB Studio"
description: "Botanical / Organic Aero design system — Apple iMac G3 translucent industrial design meets classic Frutiger Aero and futuristic botanical laboratory with Porcelain White, Forest Green, Leaf Green, Olive, Amber, Terracotta, and Sky Blue."
---

## Overview

TRIAD LAB is a serious instrument-practice tool for intermediate and advanced guitarists, styled in **Botanical / Organic Aero**: an optimistic technological future where **classic Frutiger Aero (2004–2010)**, **organic botanical imagery**, and **Apple iMac G3 translucent industrial design** coexist.

- **Brand Personality:** Organic, luminous, tactile, optimistic, and refined. Predominantly **Porcelain White** (`#FAFCF6`) and **Pure White** (`#FFFFFF`) glossy plastic surfaces provide generous breathing room so **Forest Green** (`#315E46`), **Leaf Green** (`#78A66A`), **Olive** (`#B7C96C`), **Amber** (`#E5B65D`), **Terracotta** (`#D77F54`), and **Sky Blue** (`#83B9C7`) translucent acrylic panels create a rich, balanced warm-and-cool harmony.
- **Design Style:** Carefully manufactured digital objects — white glossy plastic frames paired with translucent forest-green, leaf-green, olive, amber, and sky-blue acrylic panels, subtle specular highlights, soft internal shadows, and high-contrast fretboard notation.

## Colors

The palette anchors on **Porcelain White** (`#FAFCF6`) and **Pure White** (`#FFFFFF`) with deep botanical charcoal ink (`#192720`). To preserve clear visual hierarchy across all screens:

- **Forest Green** (`#315E46`, `primary` / `accent`) is reserved **exclusively** for primary call-to-action and validation buttons (*Comenzar entrenamiento*, *Comprobar tríada*, *Comprobar respuesta*) and must not be used on parameter selection chips.
- **Amber** (`#E5B65D` with `#192720` ink) marks active **Especie** selections.
- **Terracotta** (`#A84B24` with `#FFFFFF` ink) marks active **Tónica** selections and root notes on the fretboard.
- **Sage / Olive** (`#D8E9DC` → `#C5D9A6` with `#192720` ink) marks active **Inversión** selections.
- **Sky Blue / Botanical Teal** (`#2B6878` with `#FFFFFF` ink) marks active **Juego de cuerdas** selections, active mode cards, and fretboard bass/3rd intervals.

```yaml
colors:
  accent: "#315E46"
  on-accent: "#FFFFFF"
  amber: "#E5B65D"
  on-amber: "#192720"
  olive: "#D8E9DC"
  on-olive: "#192720"
  aqua: "#83B9C7"
  on-aqua: "#143640"
  bondi: "#2B6878"
  tangerine: "#A84B24"
  blueberry: "#2B6878"
  success: "#315E46"
  on-success: "#FFFFFF"
  light:
    primary: "#315E46"
    on-primary: "#FFFFFF"
    primary-container: "#3E7558"
    on-primary-container: "#FFFFFF"
    secondary: "#2B6878"
    on-secondary: "#FFFFFF"
    secondary-container: "#E4F2F5"
    on-secondary-container: "#1A4754"
    tertiary: "#A84B24"
    on-tertiary: "#FFFFFF"
    error: "#B91C1C"
    on-error: "#FFFFFF"
    background: "#FAFCF6"
    on-background: "#192720"
    surface: "#FFFFFF"
    surface-dim: "#EEF4EA"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FAFCF6"
    surface-container: "#F1F6EC"
    surface-container-high: "#E4EDE0"
    surface-container-highest: "#D8E9DC"
    on-surface: "#192720"
    on-surface-variant: "#43574B"
    outline: "#7A9484"
    outline-variant: "#C9DACD"
```

## Typography

A geometric, contemporary, distinctive typographic system using **Space Grotesk** exclusively as the primary typeface (`400` Regular for body, `500` Medium for supporting headings, `600` SemiBold for section headings, buttons, and navigation, `700` Bold for main titles), paired with **Spline Sans Mono** (`500`) exclusively for fret numbers, exercise counters, technical labels, musical notes, string identification, and compact numerical information.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 42px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.6px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.3px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 19px
    fontWeight: 600
    lineHeight: 25px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Space Grotesk"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 21px
    letterSpacing: 0px
  body-md:
    fontFamily: "Space Grotesk"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Space Grotesk"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Space Grotesk"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.2px
  mono-lg:
    fontFamily: "Spline Sans Mono"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 22px
    letterSpacing: 0px
```

## Layout & Spacing

A desktop-first **Fixed-Max-Width Grid** (`max-w-[1240px]`) centered in the viewport, collapsing cleanly to single-column stacks on tablet and mobile. Spacing follows a strict 4px/8px studio grid so parameter matrices, fretboard cells, and mode panels align on shared vertical tracks.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy relies on **glossy white plastic and translucent botanical acrylic panels** (`#FAFCF6` / `#FFFFFF` with subtle `#D8E9DC` sage, `#B7C96C` olive, `#E5B65D` amber, and `#83B9C7` sky-blue light gradients) paired with **crisp white inner top highlights** (`inset 0 1.5px 0 rgba(255,255,255,1)`), **soft forest-tinted outer shadows**, and **dimensional gel gradients** on interactive pills and primary actions.

## Shapes

Smooth, aerodynamic corners that evoke iMac G3 hardware, glossy gel pills, and clean organic geometry.

```yaml
rounded:
  none: 0px
  sm: 6px
  DEFAULT: 10px
  md: 14px
  lg: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are immediate and mechanical, matching the responsiveness of an audio workstation.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Language:** Spanish across all interface labels, navigation, musical theory terms, and feedback.
- **Tone:** Direct, technical, and encouraging without hype. Speak like a conservatory-trained guitarist's practice tool.
- **Terminology:** Use standard Spanish music theory terms consistently: *Tríada*, *Especie*, *Fundamental*, *Primera inversión*, *Segunda inversión*, *Juego de cuerdas*, *Diapasón*, *Traste*.
- **Musical Data:** Always format note names, enharmonics (`C# / Db`), intervals (`1 - 3 - 5`), and fret numbers in monospace with `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
