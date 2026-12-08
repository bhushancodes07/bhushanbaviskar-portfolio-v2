<div align="center">

# Bhushan Baviskar | Portfolio

**An interactive 3D galaxy portfolio, with a fast, lightweight version for everyone else.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-open-4da6ff?style=for-the-badge)](https://bhushancodes07.github.io/bhushanbaviskar-portfolio/)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=three.js&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-88CE02?style=flat-square&logo=greensock&logoColor=black)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Deployment](#deployment)
- [Customisation](#customisation)
- [Performance and Accessibility](#performance-and-accessibility)
- [Browser Support](#browser-support)
- [Contact](#contact)
- [License](#license)

---

## Overview

This repository contains two versions of my developer portfolio:

| Version | Path | Best for |
| --- | --- | --- |
| **3D experience** | `/` | Desktop and modern phones. Scroll to fly through a galaxy, visit a planet for each section and dive in to read its content. |
| **Simple version** | `/simple` | Slow connections, older devices, and anyone who prefers a classic scrolling page. |

The 3D page has a **Simple view** button that opens the simple version in the same tab, and the simple page has a **Back to 3D** button. Devices that cannot run WebGL are sent to the simple version automatically.

<!--
Add screenshots to a docs/ folder and uncomment:

![3D hero](docs/hero.png)
![Projects planet](docs/projects.png)
![Simple version](docs/simple.png)
-->

---

## Features

### 3D experience

- **Scroll-driven journey.** The camera flies from the hero to each planet. The planet's name appears on arrival, and as you keep scrolling the camera dives into the planet and the content fades in.
- **A planet per section.** Projects, My Skills, Education and Connect each have their own planet, plus an astronaut for the About section.
- **My Skills planet.** Six satellites orbit it, one per skill group. Hovering a satellite or a skill chip shows which project used that skill.
- **Living scene.** Decorative planets revolve around the galaxy, shooting stars cross the background, and planets glow when the cursor gets close.
- **Animated astronaut.** Smooth lathe-built body with a reflective visor. It breathes, sways, and turns its head to follow the cursor.
- **OLED-black theme.** True black space with colour only in the planets and glows, which looks sharp and saves battery on OLED screens.
- **Project cards, resume buttons and a contact form** that sends messages straight to my inbox.

### Simple version

- Dark glassmorphism design with a typing animation
- Categorised skills, project showcase with GitHub links, and an education timeline
- Built-in assistant that answers common questions about me
- Contact form, resume download, scroll progress bar and a cursor glow effect
- Fully responsive

---

## Tech Stack

| Area | Technology |
| --- | --- |
| Markup and styling | HTML5, CSS3 (custom properties, Grid, Flexbox, `backdrop-filter`) |
| Logic | Vanilla JavaScript (no build step) |
| 3D | [Three.js](https://threejs.org/) r128 |
| Animation | [GSAP](https://gsap.com/) 3.12.5 and a custom scroll timeline |
| Simple version extras | [Typed.js](https://github.com/mattboldt/typed.js/) 3.0.0, [Font Awesome](https://fontawesome.com/) 6.7.2 |
| Fonts | Syne and Manrope (3D), Poppins (simple) |
| Contact form | [Formspree](https://formspree.io/) |
| Hosting | GitHub Pages (any static host works) |

---

## Project Structure

```text
portfolio/
├── index.html              # 3D portfolio: markup and content
├── style.css               # 3D portfolio: layout, panels, themes
├── main.js                 # 3D scene, scroll timeline, interactions, contact form
├── assets/
│   ├── Bhushan_resume.pdf  # Shared by both versions
│   ├── skymanage.webp      # Project images for the 3D cards
│   └── chatur.webp
├── simple/                 # Self-contained simple portfolio
│   ├── index.html
│   ├── style.css
│   ├── *.webp, logo.png
├── LICENSE.md              # Educational Use License
└── README.md
```

Nothing inside `simple/` is loaded by the 3D page unless a visitor opens it, so the two versions do not slow each other down.

---

## Getting Started

No installation or build step is required.

```bash
# 1. Clone the repository
git clone https://github.com/bhushancodes07/bhushanbaviskar-portfolio.git
cd bhushanbaviskar-portfolio

# 2. Serve the folder (any static server works)
python -m http.server 8000
```

Open <http://localhost:8000> for the 3D version, or <http://localhost:8000/simple/> for the simple one.

> Opening `index.html` directly from the file system also works, but a local server is recommended so the resume download and images behave exactly as they do online.

---

## Deployment

**GitHub Pages**

1. Push the project to a GitHub repository.
2. Go to **Settings, then Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Your site goes live at `https://<username>.github.io/<repository>/`.

Netlify, Vercel and Cloudflare Pages also work. Point them at the project root with no build command.

---

## Customisation

| I want to change | Where |
| --- | --- |
| Name, about text, projects, skills, education, contact details | `index.html` |
| Colours, glow, spacing, card styles | `style.css` (accent colours are set per section in `main.js`) |
| Fly-in and dive timing | The scroll timeline constants (`START`, `LEN`, `TRAV`) in `main.js` |
| Which project used which skill | `data-used` attributes on the skill chips in `index.html` |
| Project pictures | Replace `assets/skymanage.webp` and `assets/chatur.webp` |
| Resume | Replace `assets/Bhushan_resume.pdf` and keep the same file name |
| Contact form destination | The Formspree URL in `main.js` and `simple/index.html` |

---

## Performance and Accessibility

- **Lightweight assets.** Images are WebP, and the favicon is a small PNG.
- **Adaptive quality.** Fewer stars, lower geometry detail and a capped pixel ratio on phones.
- **No wasted downloads.** The simple version is only fetched on request.
- **Keyboard friendly.** Skip link, visible focus outlines and left and right arrow keys to jump between planets.
- **Screen readers.** Labelled sections and landmarks, with the decorative canvas hidden from assistive technology.
- **Reduced motion.** Planet motion, shooting stars and head tracking are switched off when the visitor has reduced motion enabled.
- **Graceful fallback.** If WebGL is unavailable, visitors get the simple version automatically.

---

## Browser Support

Latest versions of Chrome, Edge, Firefox and Safari, on desktop and mobile. The 3D version requires WebGL.

---

## Contact

- **Email:** [bhushanbaviskar663@gmail.com](mailto:bhushanbaviskar663@gmail.com)
- **LinkedIn:** [bhushan-baviskar](https://www.linkedin.com/in/bhushan-baviskar-4156163ba)
- **GitHub:** [@bhushancodes07](https://github.com/bhushancodes07)

---

## License

This project is released under a custom **Educational Use License**. The code is published so you can study and learn from it. Copying it, republishing it, using it commercially or presenting it as your own work is **not permitted**, and violations may lead to takedown notices and legal action.

Read the full terms in [LICENSE.md](LICENSE.md). To ask for permission to use anything, email [bhushanbaviskar663@gmail.com](mailto:bhushanbaviskar663@gmail.com).

---

<div align="center">

Built by **Bhushan Baviskar**

</div>