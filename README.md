# Pérdida

A free, private support app for anyone grieving someone they love.

**iPhone:** [Pérdida: Grief Support on the App Store](https://apps.apple.com/app/p%C3%A9rdida-grief-support/id6849599558) (version 1.1.0)  
**Web:** https://chubaogugua.github.io/perdida/

Pérdida means "loss". It was founded by Chuba Ogugua and is made by the Kambili team, so that no one has to carry grief alone.

## What it does

- **Remembrance:** a place for the names, photos, dates and letters of the people you miss
- **Help by country:** emergency numbers, crisis lines and grief support
- **Guide:** plain answers about grief and what happens after a death
- **Companion:** gentle replies written in advance, with crisis numbers if someone may be at risk
- **Journal, video diary and breathing exercise**

## Private by design

There are no accounts, adverts, tracking or analytics. What people write, record and save stays on their own phone.

## How it's built

One HTML file with plain CSS and JavaScript, and no outside libraries. It installs to a phone's home screen and works offline.

| File | What it does |
| --- | --- |
| `index.html` | The whole app |
| `i18n-core.js`, `lang/` | Languages: Igbo, Yorùbá, Hausa, Spanish, French, Portuguese, Dutch, German, Italian and Arabic |
| `stories.json`, `videos.json` | Stories and videos approved for the app (none yet) |
| `sw.js`, `manifest.webmanifest` | Offline use and installing |
| `privacy.html`, `support.html` | Privacy policy and support page |

To run it on a computer, open this folder in a terminal, run `python3 -m http.server`, then visit `http://localhost:8000`.

## If you need help now

Pérdida is not a medical or emergency service. If you might hurt yourself, call your local emergency number. In the UK, call 999, or call Samaritans free on 116 123 at any time.

Fonts: Fraunces and Manrope, used under the SIL Open Font License. The licences are in `fonts/`.

© 2026 Chuba Ogugua. All rights reserved, except the fonts.
