# LearnMate — AI Learning Resource Assistant

LearnMate is a learning resource assistant built with Django, Node.js, MCP and [TensorPass AI Connect](https://github.com/tensorpass/aiconnect).

Users can ask the AI assistant to find learning materials. The assistant searches resources stored in Django and explains relevant results.

## Features

- Browse learning resources.
- Search resources by topic, category and difficulty level.
- AI-powered conversational interface.
- MCP tool integration through TensorPass AI Connect.
- Manage learning resources through Django Admin.

## Technology Stack

- **Backend:** Python, Django
- **MCP Server:** Node.js, Model Context Protocol SDK
- **AI Integration:** TensorPass AI Connect
- **Frontend:** HTML, CSS
- **Database:** SQLite

## How It Works

1. A user asks LearnMate a question.
2. TensorPass AI Connect makes the `search_resources` MCP tool available to the AI.
3. The AI calls the tool with relevant search parameters.
4. The Node.js MCP server sends an HTTP request to the Django API.
5. Django searches the resource database and returns matching results.
6. The MCP server returns the results to the AI.
7. The AI formulates a response using the retrieved resources.

## Project Structure

```text
learning_assistant/
├── config/
├── resources/
├── mcp-server/
├── static/
├── templates/
├── manage.py
├── requirements.txt
└── README.md
```

## Setup

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd learning_assistant
```

### 2. Set up Python

```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 3. Configure environment variables

Create a `.env` file:

```env
DJANGO_SECRET_KEY=your-secret-key
```

### 4. Set up Django

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 127.0.0.1:8000
```

Add learning resources through Django Admin at `/admin/`.

### 5. Set up the MCP server

Open another terminal:

```bash
cd mcp-server
npm install
npm start
```

The MCP server runs on port `7108`.

Configure the `mcp` attribute in `templates/home.html` to point to the address where your MCP server is reachable from the browser.

## MCP Tool

The project exposes one MCP tool:

**`search_resources`**

It accepts:
- `query`
- `category`
- `level`

The tool communicates with the Django API and returns matching learning resources.

## Purpose

This project demonstrates how an existing Django application can expose backend functionality to an AI assistant through MCP and TensorPass AI Connect.
