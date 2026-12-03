<div align="center">

# 🚀 Bhushan Baviskar | Developer Portfolio (v2)

**A neon, animation-driven personal portfolio where scrolling walks you through my story.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_Site-FF2D95?style=for-the-badge&logo=githubpages&logoColor=white)](https://bhushancodes07.github.io/bhushanbaviskar-portfolio-v2/)
[![HTML5](https://img.shields.io/badge/HTML5-0A0A0A?style=for-the-badge&logo=html5&logoColor=FF2D95)](#-tech-stack)
[![CSS3](https://img.shields.io/badge/CSS3-0A0A0A?style=for-the-badge&logo=css3&logoColor=007BA7)](#-tech-stack)
[![JavaScript](https://img.shields.io/badge/JavaScript-0A0A0A?style=for-the-badge&logo=javascript&logoColor=3DB9E6)](#-tech-stack)

</div>




<p align="center">
  <img src="docs/preview.png" alt="Portfolio preview" width="900">
</p>


---

## 📖 About

This is the second version of my personal developer portfolio. It introduces a **scroll-driven background animation** in which a pixel-art character walks from section to section as you scroll, a built-in **portfolio assistant** that answers questions about me, and a dark **jet black, cerulean and neon rose** theme over an animated grid.

It is built with plain HTML, CSS and JavaScript. There is no framework and no build step, so it deploys anywhere static files can be hosted.

---

## ✨ Features

### Experience
- 🎞️ **Scroll-driven background**: 150 frames drawn on a `<canvas>`, synced to each section (About, Skills, Projects, Education, Contact). Scrolling back up plays the animation in reverse.
- 🤖 **Portfolio assistant**: a floating robot button opens a chat-style panel with suggested questions about my skills, projects, education and contact details. Answers type out word by word, with quick action buttons (GitHub, email, resume and more). Questions can be asked as many times as you like.
- ⌨️ **Typing intro** that cycles through roles (Python Developer, Web Developer and more).
- 📨 **Working contact form** powered by Formspree, with an in-page success message.
- 📄 **One-click resume download.**

### Interface
- 🪟 Glass navbar that stays on top, highlights the section you are viewing, and collapses into a **hamburger menu** on mobile.
- 📊 Scroll progress bar, scroll-reveal animations and a soft cursor glow on desktop.
- 🌐 Animated background grid with ambient cerulean and rose glows.
- 🔄 Animated gradient border on project cards, plus a pulsing glow on the profile photo.
- 📱 **Fully responsive** from small phones to large desktops, with no horizontal scrolling.

### Performance and accessibility
- ⚡ Frames load coarse-to-fine, so the background appears quickly and sharpens as the rest arrive.
- 📶 Phones and Data Saver users get a lighter 720p frame set.
- ♿ Respects **reduced motion**: animations stop and a single still frame is shown.
- ⌨️ Keyboard friendly (Esc closes the menu and assistant) with ARIA labels on interactive controls.

---

## 🛠️ Tech Stack

| Area | Technology |
|---|---|
| Markup | HTML5 |
| Styling | CSS3: custom properties, Grid, Flexbox, `backdrop-filter`, `conic-gradient` with `@property` |
| Scripting | Vanilla JavaScript: Canvas API, IntersectionObserver, `requestAnimationFrame` |
| Libraries | [Typed.js](https://github.com/mattboldt/typed.js) (typing effect), [Font Awesome 6](https://fontawesome.com/) (icons) |
| Fonts | [Poppins](https://fonts.google.com/specimen/Poppins) via Google Fonts |
| Forms | [Formspree](https://formspree.io/) |
| Hosting | GitHub Pages |

---

## 🎨 Color Palette

| Role | Color | HEX |
|---|---|---|
| Background | Jet Black | `#0A0A0A` |
| Cool accent | Cerulean Blue | `#007BA7` |
| Hot accent | Neon Rose | `#FF2D95` |
| Readable blue (text) | Bright Cerulean | `#3DB9E6` |
| Soft highlight | Soft Rose | `#FF6FB5` |

All colors live in the `:root` block at the top of `style.css`, so the whole theme can be changed in one place.

---

## 📁 Project Structure

```
bhushanbaviskar-portfolio-v2/
├── index.html              # Page structure and all scripts
├── style.css               # Theme, layout, animations, responsive rules
├── Bhushan_resume.pdf      # Downloadable resume
├── logo.png                # Favicon
├── about.png               # About section photo
├── chatur.png              # Chatur project screenshot
├── skymanage.png           # SkyManage 2.0 project screenshot
├── frames/                 # 150 background frames, 1080p (desktop)
│   ├── f001.webp
│   └── ... f150.webp
└── frames-sm/              # 150 background frames, 720p (phones / Data Saver)
    ├── f001.webp
    └── ... f150.webp
```

---

## 🚀 Getting Started

No installation is required.

```bash
# 1. Clone the repository
git clone https://github.com/bhushancodes07/bhushanbaviskar-portfolio-v2.git

# 2. Open the folder
cd bhushanbaviskar-portfolio-v2
```

Then open `index.html` in your browser. For the best experience, use a local server such as the **Live Server** extension in VS Code, or:

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

---

## ⚙️ Customization

**Change the theme colors**: edit the variables at the top of `style.css`:
```css
:root {
    --bg: #0A0A0A;
    --blue: #007BA7;
    --accent: #FF2D95;
}
```

**Edit the assistant's questions and answers**: in `index.html`, find the comment `EDIT YOUR QUESTIONS & ANSWERS HERE`. Each entry has a question (`q`), an answer (`a`) and optional action buttons (`actions`).

**Change which frame appears for each section**: in `index.html`, find the `KEYS` array:
```js
const KEYS = [
    ['home', 1],
    ['about', 20],
    ['skills', 61],
    ['projects', 91],
    ['education', 121],
    ['contact', 150]
];
```

**Use your own contact form**: replace the Formspree URL in the `<form id="contactForm" action="...">` tag with your own endpoint.

**Replace the background animation**: export your own frames as `f001.webp`, `f002.webp` and so on into `frames/` (1080p) and `frames-sm/` (720p), then update `TOTAL` and `KEYS` in `index.html`.

---

## 🌍 Deployment (GitHub Pages)

1. Push the project to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose branch `main` and folder `/ (root)`, then click **Save**.
5. Your site goes live at `https://<username>.github.io/<repository-name>/` within a couple of minutes.

---

## 📈 Performance Notes

| Asset | Approx. size |
|---|---|
| Desktop frames (`frames/`, 150 images) | ~13 MB |
| Phone frames (`frames-sm/`, 150 images) | ~6 MB |

A visitor downloads only one set. Frames are fetched in the background, so the page is usable immediately.

---

## 🧩 Featured Projects

| Project | Description | Links |
|---|---|---|
| **SkyManage 2.0** | Full-stack airport management and flight booking system with Passenger and Admin portals. Built with Python, Flask, MySQL, Jinja2 and Chart.js. | [GitHub](https://github.com/bhushancodes07/SkyManage2.0) |
| **Chatur Chatbot** | AI-powered chatbot with an interactive chat interface. Built with Python and Tkinter. | [GitHub](https://github.com/bhushancodes07/chatur_chatbot) |

---

## 📬 Contact

- 📧 **Email:** [bhushanbaviskar663@gmail.com](mailto:bhushanbaviskar663@gmail.com)
- 💼 **LinkedIn:** [Bhushan Baviskar](https://www.linkedin.com/in/bhushan-baviskar-4156163ba)
- 🐙 **GitHub:** [@bhushancodes07](https://github.com/bhushancodes07)

---

<div align="center">

© 2026 Bhushan Baviskar. All Rights Reserved.

If you like this project, consider giving it a ⭐

</div>