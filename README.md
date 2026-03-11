# Tasks — macOS To-Do App

A native macOS To-Do app built with Electron. Todos are **persisted to disk** across launches.

---

## Prerequisites

- macOS 11+ 
- [Node.js](https://nodejs.org) v18+
- Xcode Command Line Tools: `xcode-select --install`

---

## Build the .pkg in 3 steps

```bash
# 1. Install dependencies
npm install

# 2. Run the app locally (optional preview)
npm start

# 3. Build the .pkg installer
npm run build
```

The `.pkg` file will appear in `dist/Tasks-1.0.0.pkg`.

---

## Install

Double-click `Tasks-1.0.0.pkg` and follow the installer wizard.  
The app installs to `/Applications/Tasks.app`.

---

## Features

- 4 lists: Today, Work, Personal, Ideas
- Priority levels (red / orange / green)
- Progress bar per list
- Tasks persist to disk automatically
- Search across tasks
- Double-click to edit any task
- Clear completed button

---

## Notes

- For **code signing** (to avoid Gatekeeper warnings), set your Apple Developer credentials in `package.json` under `"mac": { "identity": "Developer ID Application: Your Name (XXXXXXXX)" }`.
- To build a **universal binary** (Intel + Apple Silicon), the default config already uses `"arch": ["universal"]`.
