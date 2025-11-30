# AI-First CRM: HCP Interaction Module

## 📋 Project Overview
This project is an AI-powered Customer Relationship Management (CRM) module designed for Life Science field representatives. It features a "Log Interaction" screen that allows users to record data either manually or through a conversational AI agent.

## 🚀 Tech Stack
- **Frontend:** React, Redux Toolkit, Tailwind CSS, Lucide Icons.
- **Backend:** Python, FastAPI, SQLite (SQLAlchemy).
- **AI Agent:** LangGraph, LangChain, Groq (Gemma2-9b-it).

## 📂 Architecture
The application is split into two parts:
1.  **Frontend:** A React UI that manages state using Redux and communicates with the backend via Axios.
2.  **Backend:** A FastAPI server that handles database operations and hosts the LangGraph AI agent.

## 🛠️ AI Tools Implemented
The LangGraph agent utilizes the following tools:
1.  **log_interaction:** Captures and saves meeting details to the database.
2.  **edit_interaction:** Modifies existing notes.
3.  **get_hcp_history:** Retrieves past interactions for context.
4.  **analyze_sentiment:** (Simulated) Evaluates HCP sentiment.
5.  **schedule_follow_up:** (Simulated) Bookings next steps.

## ⚙️ Setup Instructions

### Backend
1. Navigate to `backend/`
2. Create virtual environment: `python -m venv venv`
3. Install dependencies: `pip install -r requirements.txt`
4. Run server: `uvicorn main:app --reload`

### Frontend
1. Navigate to `frontend/`
2. Install dependencies: `npm install`
3. Run app: `npm run dev`

---
*Created for Task 1 Assessment.*