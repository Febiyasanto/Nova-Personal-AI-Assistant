# Nova – Personal AI Assistant

<p align="center">
  <strong>Your Personal Productivity Companion</strong>
</p>

Nova is a web-based personal AI assistant designed to simplify everyday activities through an intuitive and modern interface. It brings chat assistance, personal notes, task management, and text summarization together in one application.

---

## Overview

Nova helps users organize their daily activities, manage important information, and improve productivity. It combines a Flask backend, an interactive frontend, and SQLite database storage.

The application also supports a local demo mode, allowing users to explore its core functionality without configuring an external AI service.

## Features

- **AI Assistant:** Interactive chat interface for communicating with Nova.
- **Chat History:** Stores conversations using a local database.
- **Personal Notes:** Create, save, view, and delete notes.
- **Task Management:** Add tasks, mark them as completed, and delete them.
- **Text Summarizer:** Converts longer text into concise bullet-point summaries.
- **Local Demo Mode:** Provides basic functionality without an OpenAI API key.
- **Database Storage:** Uses SQLite to persist notes, tasks, and conversations.
- **Responsive Interface:** Clean and user-friendly dashboard.

---

## Screenshots

### 1. AI Assistant

![Nova AI Assistant](screenshots/ai-assistant.png)

### 2. Notes Management

![Nova Notes](screenshots/Notes.png)

### 3. Task Management

![Nova Tasks](screenshots/task.png)

### 4. Text Summarizer

![Nova Text Summarizer](screenshots/summarizer.png)

---

## Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web application framework |
| SQLite | Database |
| Flask-SQLAlchemy | Database management |
| HTML5 | Web page structure |
| CSS3 | Styling and layout |
| JavaScript | Frontend interactions |
| OpenAI API | AI-powered responses and summaries |
| python-dotenv | Environment configuration |

---

## Project Structure

```text
AI_Assistant/
│
├── app.py
├── requirements.txt
├── README.md
├── .gitignore
│
├── screenshots/
│   ├── ai-assistant.png
│   ├── Notes.png
│   ├── task.png
│   └── summarizer.png
│
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
│
└── templates/
    └── index.html
```

---

## Installation and Setup

1. Clone or download this repository.
2. Open the project folder in a terminal.
3. Create a Python virtual environment.
4. Activate the virtual environment.
5. Install the dependencies from `requirements.txt`.
6. Configure environment variables in a local `.env` file if AI integration is required.
7. Start the Flask application.
8. Open the application in your browser.

**Local application URL:** `http://127.0.0.1:5000`

## Configuration

Nova supports optional OpenAI API integration.

Without an API key, the application operates in local demo mode. Notes, tasks, and local text summarization remain available.

To enable AI-powered chat and summarization, configure a valid OpenAI API key privately in your local environment file.

**Security:** Never upload API keys, passwords, or private credentials to GitHub.

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check application status |
| GET | `/api/chat` | Retrieve chat history |
| POST | `/api/chat` | Send a chat message |
| DELETE | `/api/chat` | Clear chat history |
| GET | `/api/notes` | Retrieve saved notes |
| POST | `/api/notes` | Create a note |
| DELETE | `/api/notes/<note_id>` | Delete a note |
| GET | `/api/tasks` | Retrieve tasks |
| POST | `/api/tasks` | Create a task |
| PATCH | `/api/tasks/<task_id>` | Update task completion |
| DELETE | `/api/tasks/<task_id>` | Delete a task |
| POST | `/api/summary` | Generate a text summary |

---

## Future Enhancements

- User registration and authentication.
- Voice input and voice responses.
- Advanced note organization and search.
- Task deadlines and reminders.
- Export notes and summaries.
- Cloud database integration.
- Personalized assistant preferences.
- Enhanced AI-powered conversational capabilities.

---

## Learning Outcomes

This project demonstrates practical knowledge of:

- Full-stack web application development.
- Python and Flask backend development.
- REST API development and integration.
- Database operations using SQLite.
- Frontend and backend communication.
- Third-party AI API integration.
- Application testing and debugging.

---

## Author

**Febiya S Anto**

GitHub: [@Febiyasanto](https://github.com/Febiyasanto)

Project Repository: [Nova – Personal AI Assistant](https://github.com/Febiyasanto/Nova-Personal-AI-Assistant)

---

## License

This project is developed for educational and portfolio purposes.