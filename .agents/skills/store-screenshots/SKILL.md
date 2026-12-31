---
name: store-screenshots
description: >-
  Use this skill when capturing, regenerating, converting, or checking store
  listing screenshots, logos, and promo tiles for Chrome Web Store, Microsoft
  Edge Add-ons, or Mozilla Firefox AMO.
---

# Store Screenshots & Listing Assets

## Required Sizes

| Asset | Dimensions | Format | Notes |
| --- | --- | --- | --- |
| Chrome screenshots | `1280x800` (5 max) | JPG or PNG | Stored in `docs/store/` |
| Chrome small promo tile | `440x280` | JPG or PNG | `docs/store/promo.jpg` |
| Chrome marquee | `1400x560` | JPG or PNG | `docs/store/marquee.jpg` |
| Edge logo | `300x300` | PNG | `docs/store/edge-logo-300.png` (transparent corners) |
| Edge screenshots & tiles | `1280x800`, `440x280`, `1400x560` | **PNG required** | Edge file picker rejects `.jpg` |
| Firefox AMO screenshots | `1280x800` (1.6:1 ratio) | PNG or JPG | Same 5 images work directly |

## Steps

1. Read the current UI features in `extension/` before editing captions or slides so screenshots reflect actual shipped behavior.
2. Use `STORE_CAPTURE_DIR=<dir> node tests/keyboard.test.cjs` or `PREVIEW=1 npm run test:polish` to capture live screenshots from the real extension UI with fictional demo content (never real user chats or API keys).
3. Convert JPG assets to exact-dimension PNG when updating Microsoft Edge Add-ons listings (verify dimensions match `1280x800`, `440x280`, or `1400x560`).
4. **Visually inspect every image** before handing off or committing: no clipped text, overflow, broken icons, blank tooltips, or leftover browser tabs/UI.
5. Do not commit duplicate generated PNG sets unnecessarily; keep `docs/store/` tidy.
