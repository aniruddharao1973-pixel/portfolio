# Design System Specification: Luminous Product Showcase

## 1. Selected Design Direction

**Direction:** *Luminous Product Showcase — Inspired by `apple.in` & Google Product Pages*

This visual identity pairs pure white editorial breathing room, soft silver-gray Bento tiles (`#F5F5F7`), ultra-crisp charcoal ink (`#1D1D1F`), signature Apple Blue (`#0071E3`) interactions, frosted translucent navigation chrome, and tactile pill controls with an interactive light-studio Three.js topology centerpiece.

---

## 2. Color Palette

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--bg-canvas` | `#FFFFFF` | Pure luminous primary page canvas |
| `--bg-surface` | `#FFFFFF` | Crisp elevated card surface |
| `--bg-structural` | `#F5F5F7` | Soft silver-gray Bento tile & footer surface (Apple.in) |
| `--bg-cloud` | `#F8F9FA` | Secondary subtle surface (Google Products) |
| `--ink-primary` | `#1D1D1F` | Primary headings & high-contrast charcoal body text |
| `--ink-muted` | `#6E6E73` | Secondary descriptions, captions, metadata |
| `--border-hairline` | `#E5E5EA` | Whisper-thin 1px dividers |
| `--accent-cobalt` | `#0071E3` | Signature primary CTAs, active highlights, inline edit cues |
| `--accent-ochre` | `#D97706` | Draft badges and amber accents |
| `--status-emerald` | `#188038` | Availability indicator, published badges |
| `--status-crimson` | `#D93025` | Validation errors & destructive actions |

---

## 3. Typography

- **Display / Headings:** `Plus Jakarta Sans` + `Inter`, tight product-headline tracking (`-0.035em`).
- **Body / Editorial Copy:** `Inter` (weights 400, 500, 600), clean `1.65` line-height.
- **Technical / Metadata / Mono:** `JetBrains Mono` (weights 400, 500) for dates, schema badges, and developer specs.

---

## 4. Layout System & Geometry

- **Container:** `max-w-[1200px]` centered showcase grid with generous vertical rhythm.
- **Bento Cards:** `rounded-[24px]` to `rounded-[32px]` soft-edged surfaces with subtle 1px `rgba(0,0,0,0.05)` borders and gentle hover elevation (`0 18px 45px rgba(0,0,0,0.06)`).
- **Buttons:** Clean pill buttons (`rounded-full`) for primary actions and secondary soft-gray pills.
- **Navigation:** Frosted glass sticky header (`bg-white/80 backdrop-blur-xl`) and clean light-gray `#F5F5F7` footer.
