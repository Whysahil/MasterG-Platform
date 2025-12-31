<<<<<<< HEAD
# MasterG-Platform
======

## 🚀 Features

- **Offline-First Architecture**: Core features work without internet connectivity.
- **Smart Whiteboard**: Educational drawing tool with simulated AI analysis.
- **AI Tutor Chat**: Interactive doubt clearing with difficulty adjustment.
- **Frontend**: React 19 (via ESM)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
This project uses ES Modules directly in the browser. No complex build step is required.

🛠️ Tech Stack
Frontend

React + TypeScript

Vite

Tailwind CSS

React Router

Mobile

React Native (Expo)

Storage (Offline)

IndexedDB (Web)

SQLite (Mobile)

AI (Optional / Local)

Local LLM (offline)

AI-generated notes & questions

 
1. **Clone the repository**
   ```bash
   git clone https://github.com/Whysahil/MasterG-Platform.git
   cd MasterG-Platform
   ```

2. **Run a local server**
   You can use any static file server.
   
   Using Python:
   ```bash
   python3 -m http.server 8000
   # Open http://localhost:8000
   ```

   Using Node (serve):
   ```bash
   npx serve .
   # Open the URL provided
   ```

   Using VS Code:
   Install the "Live Server" extension and click "Go Live".
## 📂 Project Structure

- `/components`: UI components (Chat, Whiteboard, ExamPrep, etc.)
- `/services`: Logic layers (Offline DB, Exam Engine, Gemini/AI Service)
- `/data`: Static data banks (Syllabus, Exam Patterns, Offline Questions)
- `/hooks`: Custom React hooks (useSpeech)

## 🤝 Contributing

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

🙌 Author

Sahil Kumar
💻 Developer | 📚 Ed-Tech Builder
