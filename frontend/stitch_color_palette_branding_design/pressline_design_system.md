---
name: "Pressline"
description: "Editorial-yet-practical design system for Pressline, a university print queue and campus release platform."
---

## Overview

Pressline brings calm editorial clarity to university print queues. Built for students rushing between lectures and campus print-lab staff managing high-volume queues, the interface pairs crisp sage-tinted paper surfaces with deep forest-emerald actions and warm amber status highlights.

The design style blends **Minimalism** with **Editorial Modernism**: generous whitespace, transitional serif headlines (`Gelasio`) with italic emphasis for key moments, clean humanist sans-serif UI (`Lato`), and monospace (`Red Hat Mono`) for queue codes, room numbers, and hex specifications.

## Colors

The palette draws directly from the reference's crisp white-and-sage canvas, deep forest-emerald primary accent, charcoal ink, and warm cream-amber callout pills.

- **Primary (Forest Emerald):** Anchors primary actions, active queue states, and brand marks.
- **Secondary (Warm Amber):** Reserved for status pills, release-ready badges, and priority highlights.
- **Surfaces & Ink:** White (`#FFFFFF`) cards float over a soft sage-white canvas (`#F2FCF5`) with deep charcoal ink (`#151D1A`) for effortless readability.

```yaml
colors:
  brand-emerald: "#1F7A52"
  brand-cream: "#F8E8B8"
  brand-ink: "#1F2421"
  light:
    primary: "#00603D"
    on-primary: "#FFFFFF"
    primary-container: "#1F7A52"
    on-primary-container: "#FFFFFF"
    secondary: "#7B5800"
    on-secondary: "#FFFFFF"
    secondary-container: "#F8E8B8"
    on-secondary-container: "#412D00"
    tertiary: "#893B3E"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDAD9"
    on-tertiary-container: "#3F030B"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#410002"
    background: "#F2FCF5"
    on-background: "#151D1A"
    surface: "#F2FCF5"
    surface-dim: "#D3DCD6"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#EDF6EF"
    surface-container: "#E7F0E9"
    surface-container-high: "#E1EAE4"
    surface-container-highest: "#DBE5DE"
    on-surface: "#151D1A"
    surface-variant: "#DAE5DB"
    on-surface-variant: "#3F4942"
    outline: "#6F7A71"
    outline-variant: "#BEC9C0"
  dark:
    primary: "#82D8A8"
    on-primary: "#003822"
    primary-container: "#1F7A52"
    on-primary-container: "#AEFFD0"
    secondary: "#F6BE4C"
    on-secondary: "#412D00"
    secondary-container: "#5D4200"
    on-secondary-container: "#FFDEA6"
    tertiary: "#FFB3B3"
    on-tertiary: "#5B181E"
    tertiary-container: "#792E32"
    on-tertiary-container: "#FFDAD9"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0D1511"
    on-background: "#DBE5DE"
    surface: "#0D1511"
    surface-dim: "#08100C"
    surface-bright: "#323B37"
    surface-container-lowest: "#08100C"
    surface-container-low: "#151D1A"
    surface-container: "#19211D"
    surface-container-high: "#232C28"
    surface-container-highest: "#2E3732"
    on-surface: "#DBE5DE"
    surface-variant: "#3F4942"
    on-surface-variant: "#BEC9C0"
    outline: "#88938B"
    outline-variant: "#3F4942"
```

## Typography

Pressline pairs **Gelasio** (transitional serif, supporting crisp italics for brand emphasis) with **Lato** for UI clarity and **Red Hat Mono** for queue tokens, release PINs, and color hex codes. Every level above `32px` defines a `-mobile` counterpart.

```yaml
typography:
  display-lg:
    fontFamily: "Gelasio"
    fontSize: 56px
    fontWeight: 600
    lineHeight: 62px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Gelasio"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Gelasio"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Gelasio"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Gelasio"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Lato"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Lato"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Lato"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Lato"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Lato"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Lato"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop views use a centered **1200px max-width grid** (12 columns, `24px` gutters) with generous `48px` section rhythm. Mobile views (`390px`) collapse to a single fluid column with `16px` page margins and `12px` card gaps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Pressline uses **Tonal Layers and Low-Contrast Outlines** rather than heavy drop shadows. Elevated cards sit on `surface-container-lowest` (`#FFFFFF`) with a `1px` `outline-variant` border and a subtle ambient shadow (`0 6px 20px rgba(21, 29, 26, 0.06)`). Glassmorphism and backdrop blurs are avoided so text remains razor-sharp.

## Shapes

Cards and containers use soft, approachable corners (`12px`–`16px`), while primary action buttons and status badges use `8px` (`DEFAULT`) or `9999px` (`full`) pills.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and paper-like. Interactive button states respond in `120ms`, while queue status cards and drawers enter smoothly in `220ms` with a decelerating curve. Nothing loops or bounces.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Calm, helpful, and academic-friendly—never bureaucratic or overly casual.
- **Capitalisation:** Sentence case for all headings, navigation items, and button labels.
- **Terminology:** Use *Print job*, *Release PIN*, *Station*, and *Queue* consistently.
- **Action Labels:** Start with a clear verb (`Release job`, `Add to queue`, `Download brand kit`).
- **Numbers & Codes:** Always format page counts, wait times, and release PINs in `tabular-nums` or `Red Hat Mono`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
