# Nova – Personal AI Assistant

**Nova** is a web-based personal productivity assistant designed to help users manage everyday activities through a simple and modern interface. It combines an interactive chat interface, personal notes, task management, and text summarization in one application.

## Overview

Nova aims to make daily productivity easier by bringing essential assistant features together in a single platform. Users can organize their thoughts, manage tasks, save important notes, and summarize text efficiently.

The application includes a local demo mode, allowing users to explore its core features without configuring an external AI service.

## Features

- **AI Assistant:** Interactive chat interface for communicating with Nova.
- **Chat History:** Stores conversations using a local database.
- **Personal Notes:** Create, save, view, and delete notes.
- **Task Management:** Add tasks, mark them as completed, and delete them.
- **Text Summarizer:** Converts long text into concise bullet-point summaries.
- **Local Demo Mode:** Provides basic functionality without an OpenAI API key.
- **Database Storage:** Uses SQLite to persist notes, tasks, and conversations.
- **Responsive Interface:** Clean and user-friendly dashboard.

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

## Project Structure

- `app.py` – Main Flask application.
- `templates/` – HTML templates.
- `static/css/` – Stylesheets.
- `static/js/` – Frontend JavaScript.
- `static/images/` – Application images and assets.
- `instance/` – Local database storage.
- `requirements.txt` – Python dependencies.
- `.env` – Environment configuration.
- `.gitignore` – Files excluded from version control.

## Installation and Setup

1. Clone or download the project repository.
2. Open the project folder in a terminal.
3. Create and activate a Python virtual environment.
4. Install the dependencies listed in `requirements.txt`.
5. Configure the environment variables in the `.env` file.
6. Start the Flask application.
7. Open the application in your browser at `http://127.0.0.1:5000`.

## Configuration

Nova supports optional OpenAI API integration.

Without an API key, the application operates in local demo mode. Notes, tasks, and local text summarization remain available.

To enable AI-powered chat and summarization, configure a valid OpenAI API key privately in the local environment file.

**Security Note:** Never upload API keys, passwords, or other private credentials to GitHub.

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

## Future Enhancements

- Improved AI-powered conversational capabilities.
- User registration and authentication.
- Voice input and voice responses.
- Advanced note organization and search.
- Task deadlines and reminders.
- Export notes and summaries.
- Cloud database integration.
- Personalized assistant preferences.

## Learning Outcomes

This project demonstrates practical knowledge of:

- Full-stack web application development.
- Python and Flask backend development.
- REST API design and integration.
- Database operations using SQLite.
- Frontend and backend communication.
- Third-party AI API integration.
- Application testing and debugging.

## Author

**Febiya S Anto**

GitHub: [Febiyasanto](https://github.com/Febiyasanto)

## License

This project is developed for educational and portfolio purposes.