# 👾 Code Buddy – LeetCode AI Mentor

Code Buddy is a Chrome extension that acts as a **personal DSA mentor** while you solve LeetCode problems.

Instead of giving full solutions, Code Buddy helps you:
- Understand your mistakes
- Think in the right direction
- Build strong problem-solving habits

---

## ✨ Features

- ✅ Explains mistakes in your code (line-by-line logic, edge cases)
- 🧭 Suggests the *next step* without spoiling the full solution
- 📝 Structured problem-solving flow:
  - Understand the problem
  - Plan the approach
  - Reflect after acceptance
- 💾 Saves notes & progress per problem (persists across refreshes)
- ✅ Automatically marks problems as **Solved** when accepted
- 🤖 Powered by a live AI backend

---

## 🚀 Installation (Free – Developer Mode)

1. Clone or download this repository
2. Open Chrome and go to: `chrome://extensions`
3. Enable **Developer Mode** (top-right)
4. Click **Load unpacked**
5. Select the `code-buddy-extension` folder
6. Open any LeetCode problem (`https://leetcode.com/problems/...`)

✅ Code Buddy will appear on the right side of the editor.

---

## 🧠 How It Works

- Code Buddy injects a mentoring panel into LeetCode problem pages
- Your notes and progress are stored using `chrome.storage`
- When you request help, your code is sent to a secure backend
- The AI responds with **guided explanations**, not full solutions

---

## 🛠 Tech Stack

**Frontend**
- Chrome Extension (Manifest v3)
- Vanilla JavaScript
- Chrome Storage API

**Backend**
- Node.js + Express
- OpenAI API
- Deployed on Render

---

## 🔐 Privacy

- No user accounts
- No tracking
- No personal data collected
- All notes are stored locally in the browser
- Code is only sent to the AI when you click a help button

---

## 🎓 Who Is This For?

- Students preparing for coding interviews
- Beginners learning DSA patterns
- Anyone who wants guided help instead of copy-pasting solutions

---

## 🌱 Future Improvements

- User login & cloud sync
- Multiple language support
- Difficulty-aware hints
- Chrome Web Store publishing

---

## 📄 License

MIT License