# Intelligent Tutoring System Like Synthesis (ITS)

A web-based C++ tutoring system with a Gemini-backed AI Tutor, adaptive quizzes, and
quiz-performance-based topic guidance.

## 🎓 Project Overview

This project is a final year BSc Computer Science project at COMSATS University Islamabad,
Vehari Campus (Session 2023-2027).

## 🚀 Features

- User Registration & Authentication
- Adaptive C++ Quizzes (Beginner, Intermediate, Advanced)
- Gemini AI Tutor and on-demand quiz explanations using recent quiz-topic results
- Topic-based LearnCpp/YouTube searches and sandbox practice selected from quiz results
- Student Progress Tracking
- Quiz-based achievements
- Admin Dashboard & Reports

Achievement unlocks are calculated from saved quiz attempts, including first quiz,
five completed quizzes, and perfect quiz scores. The current proficiency badge is
based on the rounded average of the latest five quiz scores (or all scores if fewer).

The AI Tutor and AI explanations send prompts to Google Gemini. Tutor context is limited
to aggregate topic accuracy from up to five recent quiz attempts; it does not infer
learning style or use a profile level. Topic resources are selected deterministically
from quiz performance and link to external searches or the in-app sandbox.

Configure `GEMINI_API_KEY` in the backend environment to enable Gemini features.
`GEMINI_MODEL` is optional and defaults to `gemini-3.5-flash`.

For registration and password-reset emails, copy `backend/.env.example` to
`backend/.env` and set valid mail credentials. Gmail requires a Google App Password
with 2-Step Verification enabled; a regular Google account password will be rejected.
Alternatively, configure the `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS`
variables for another SMTP provider. Restart the backend after changing environment
variables.

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 |
| Backend | Node.js + Express |
| Database | MongoDB Atlas |
| AI provider | Google Gemini through the Node.js backend |
| Auth | JWT + bcrypt |

## 📂 Project Structure

- `backend/` - Node.js server (APIs, business logic)
- `frontend/` - React application (user interface)
- `ml-service/` - Placeholder Flask service; not used by the current AI flows
- `Figures/` - Project diagrams

## 👨‍💻 Author

- **Umar Abdullah** (SP23-BCS-095)
- Supervisor: Sir Muhammad Abdullah
- Year: 2026