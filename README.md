# Project: Minimalist LMS (Learning Management System) for a Single User

## Overview
I need to build a simple, responsive, and direct web-based study platform. This is a single-user system designed specifically for watching video lessons, reading PDF materials, and taking quizzes. 

## Core Tech Stack
- **Frontend:** React with Vite (TypeScript) or Next.js.
- **Styling:** Tailwind CSS (for a clean, modern UI).
- **Database:** Firebase Firestore (to store modules, lessons, quizzes, and user progress).
- **Storage:** Firebase Storage (to host and serve `.mp4` video files and `.pdf` documents).
- **Hosting:** Vercel or Firebase Hosting (the app needs to run on a free subdomain).

## Core Features to Build

### 1. Dashboard & Progress Tracking (Home)
- A main dashboard listing all available modules/subjects.
- **Progress Tracking System:** - Each module should display a progress bar or percentage indicating how many lessons have been completed versus the total number of lessons.
  - Show a clear counter (e.g., "3/10 lessons completed").
  - The dashboard should highlight the "Continue Studying" lesson (the next unwatched lesson).

### 2. Lesson Player (Video + PDF)
- A lesson page where the user consumes the content.
- If it's a video: Render a native video player fetching the URL from Firebase Storage.
- If it's a PDF: Provide an embedded PDF viewer or a clear download/view button.
- **Completion Toggle:** A clear "Mark as Completed" button (or a checkbox) at the end of the lesson to update the progress in Firestore. 

### 3. Quiz System
- An interface for multiple-choice questions fetched from Firestore.
- Next/Previous question navigation.
- A final "Results" screen showing the total score (correct/incorrect) after submission.

## Suggested Data Structure (Firestore)
Please configure the frontend logic to consume and update this basic structure:

- **Collection `modules`**: `{ id, title, description, totalLessons }`
- **Collection `lessons`**: `{ id, moduleId, title, type: 'video' | 'pdf', mediaUrl, orderIndex }`
- **Collection `quizzes`**: `{ id, moduleId, question, options: ['A', 'B', 'C', 'D'], correctAnswerIndex }`
- **Collection `userProgress`**: (Since it's a single-user app, a single document or simple structure works) 
  - `{ completedLessons: ['lessonId_1', 'lessonId_2'], lastAccessedLesson: 'lessonId_2' }`

## Setup Instructions

### 1. Install dependencies
```bash
npm install
```

### 2. Configure Firebase
1. Create a project at [Firebase Console](https://console.firebase.google.com/)
2. Enable **Firestore Database** and **Storage**
3. Copy `.env.example` to `.env` and fill in your Firebase config:
   - Project Settings → General → Your apps → Firebase SDK snippet → Config
4. Deploy Firestore rules: `firebase deploy --only firestore:rules`
5. Create the composite index for lessons (Firestore will prompt you when needed, or deploy `firestore.indexes.json`)

### 3. Add your content to Firestore
- **modules**: `{ title, description, totalLessons }`
- **lessons**: `{ moduleId, title, type: 'video'|'pdf', mediaUrl, orderIndex }`
- **quizzes**: `{ moduleId, question, options: ['A','B','C','D'], correctAnswerIndex }`

Upload `.mp4` and `.pdf` files to Firebase Storage and use their download URLs as `mediaUrl` in lessons.

### 4. Run the app
```bash
npm run dev
```

### 5. Deploy (Vercel or Firebase Hosting)
- **Vercel**: Connect your repo and add the same env vars
- **Firebase**: `npm run build` then `firebase deploy --only hosting`

---

## Project Structure
```
src/
├── components/   # Layout, shared UI
├── hooks/        # useFirestore (modules, lessons, quizzes, userProgress)
├── lib/          # Firebase config
├── pages/        # Dashboard, LessonPlayer, Quiz
└── types/        # TypeScript interfaces
```