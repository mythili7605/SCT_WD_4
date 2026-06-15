# 📋 Pro To-Do Dashboard

A dynamic, premium **To-Do Dashboard** built with vanilla HTML, CSS, and JavaScript — featuring glassmorphism design, subtask management, confetti rewards, and real-time progress tracking.

## 🚀 Live Preview

[![Live Demo](https://img.shields.io/badge/▲%20Vercel-Live%20Demo-black?style=for-the-badge&logo=vercel)](https://sct-wd-4-inky.vercel.app)

🔗 **[https://sct-wd-4-inky.vercel.app](https://sct-wd-4-inky.vercel.app)**

---

## ✨ Features

- **🎨 Glassmorphism Design** — Dark/light theme with frosted glass panels, translucent backgrounds, and glowing accents
- **📊 Circular SVG Progress Ring** — Animated ring tracker that fills dynamically as tasks are completed
- **✅ Task Management** — Add, edit inline, complete, and delete tasks with smooth animations
- **📂 Categories** — Organize tasks by 💼 Work, 👤 Personal, 🛒 Shopping, or 💡 Idea
- **🎯 Priority Levels** — Color-coded priority badges: 🔴 High, 🟡 Medium, 🟢 Low
- **📅 Relative Due Dates** — Intelligent labels like "⌛ Today", "⌛ Tomorrow", "⚠️ Overdue (2d ago)"
- **🔀 Subtasks** — Expand any task to add, check off, and delete sub-items with live progress counts
- **🎊 Confetti Rewards** — Canvas confetti burst fires every time you complete a task
- **🔍 Search & Filter** — Live search + filter by All / Completed / Pending
- **🔃 Sort Options** — Sort by Created Date, Priority, Due Date, or Alphabetically
- **💾 Persistent Storage** — All tasks and theme preference saved to `localStorage`

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Markup | HTML5 |
| Styling | Vanilla CSS (Glassmorphism + CSS Variables) |
| Logic | Vanilla JavaScript (ES6+) |
| Fonts | Google Fonts — Outfit + Inter |
| Animations | CSS Keyframes + `canvas-confetti` |
| Hosting | Vercel |

---

## 📁 Project Structure

```
SCT_WD_4/
├── index.html      # App structure, layout, and semantic HTML
├── style.css       # Full design system (tokens, glassmorphism, animations)
├── script.js       # All app logic — tasks, subtasks, confetti, sorting
└── README.md       # This file
```

---

## 🚀 Run Locally

No build step required — just open the file or serve it:

```bash
# Using Python's built-in server
python -m http.server 8000

# Then visit
http://localhost:8000
```

---

## 📸 Screenshots

> Dark Mode — Glassmorphic dashboard with circular progress ring and priority task cards
> <img width="1907" height="902" alt="image" src="https://github.com/user-attachments/assets/f0895068-ce1b-4279-8ae0-c8c01a35d4b3" />


---

## 🙏 Acknowledgements

- [canvas-confetti](https://github.com/catdad/canvas-confetti) — For the satisfying task completion burst
- [Google Fonts](https://fonts.google.com/) — Outfit & Inter typography
- Built as part of **SkillCraft Technology Web Development Internship — Task 4**
