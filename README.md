# ⌨️ Typeverse

> **Type fast. Watch it blow away.**

A minimal, keyboard-first typing trainer built with **React 19**, **TypeScript** and **Vite**. Practice with timed sprints, sentence paragraphs or your own text, then review your speed, consistency and personal bests. When a timed test ends, your words blow away in the wind.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)

---

## ✨ Features

| | Feature | Description |
|---|---|---|
| ⏱️ | **Timed tests** | 15s, 30s, 60s, 2 min, 3 min and 5 min sprints |
| 📝 | **Paragraphs** | Build-your-own paragraphs from curated sentences (3 sentences or a full paragraph) |
| ✏️ | **Custom text** | Paste any passage and type it |
| 📊 | **Live stats** | WPM, accuracy and progress update with every keystroke |
| 📈 | **Results** | Net and raw WPM, accuracy, consistency score and a speed chart |
| 🏆 | **Personal bests** | Best score per mode, saved on your device |
| 🕘 | **History** | Your last 10 results at a glance |
| 🌬️ | **Wind effect** | Timed tests end with the text blowing away |
| 🔒 | **Strict mode** | Disables backspace for a harder run |
| 🎨 | **Themes** | Dark, light, sepia and ocean |
| 🔤 | **Typography** | Mono, serif or sans fonts, with adjustable size |
| 🔊 | **Sound** | Optional soft keystroke click |

## 🚀 Quick start

**Requirements:** [Node.js](https://nodejs.org/) 18.18 or newer and npm.

```bash
# 1. Enter the project folder
cd typeverse-app

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`) and start typing.

## 🛠️ Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the local dev server with hot reload |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run TypeScript without emitting files |

## ⌨️ Keyboard shortcuts

| Key | Action |
|---|---|
| `Tab` / `Esc` | Restart the test |
| `Enter` | Start the next test (after finishing) |
| `Backspace` | Correct the last character (disabled in strict mode) |

## 🧭 How it works

- **Scoring:** net WPM counts only correctly typed characters, divided by five and scaled to a minute. Raw WPM counts every keystroke.
- **Accuracy:** the share of keystrokes that matched the target character on their first press.
- **Consistency:** 100 minus the coefficient of variation of per-second speed. Steadier typing scores higher.
- **Storage:** history and personal bests live in `localStorage` under the key `typeverse:v3`. Clearing site data resets them.

## 🗂️ Project structure

```
typeverse-app/
├── index.html                  # App shell
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx                # Entry point
    ├── App.tsx                 # Layout, options and keyboard wiring
    ├── styles.css              # Themes, animations and components
    ├── components/
    │   ├── TypingArea.tsx      # Text, caret, line scrolling and wind effect
    │   └── Chart.tsx           # Speed chart (SVG)
    ├── hooks/
    │   └── useTypingTest.ts    # All test state and logic
    └── lib/
        ├── content.ts          # Modes, themes, fonts and sentences
        └── stats.ts            # WPM, accuracy, consistency and storage
```

**Design choice:** the test logic lives in `useTypingTest`, so the UI only renders state and forwards key presses. This keeps the components small and makes the logic easy to test.

## 🧩 Tech stack

- **React 19** with function components and hooks
- **TypeScript 5.7** in strict mode
- **Vite 6** for dev server and bundling
- **Plain CSS** with custom properties for theming
- **No runtime dependencies** beyond React

## 🗺️ Roadmap

- [ ] Finger guide with live hand illustration
- [ ] Unit tests for `stats.ts` and `useTypingTest`
- [ ] Shareable result cards
- [ ] Custom sentence packs

## 🤝 Contributing

Pull requests are welcome. For larger changes, open an issue first to discuss the idea.

1. Fork the repo and create a feature branch
2. Run `npm run typecheck` and `npm run build` before committing
3. Open a pull request with a short description of the change

---

Made with ⌨️ and a lot of wind.
