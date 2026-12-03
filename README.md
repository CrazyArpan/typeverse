# Typeverse

A minimal typing trainer built with React, TypeScript and Vite.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check and production build into dist/
npm run preview  # preview the production build
```

## Features

- Timed tests (15s to 5 min) and sentence-based paragraphs (3 sentences, paragraph) plus custom text
- Live WPM, accuracy and progress
- Results with net/raw WPM, accuracy, consistency and a speed chart
- Personal bests and recent history (saved in localStorage)
- Font, size, caret, accent color, punctuation, strict mode, keystroke sound and themes
- Wind effect: when a timed test ends, the text blows away

## Keys

- Tab or Esc: restart
- Enter: next test (after finishing)
- Backspace: correct a character (disabled in strict mode)
