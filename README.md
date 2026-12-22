# Resume2Portfolio

### AI-Powered Portfolio Website Builder

Transform your resume into a personalized portfolio website using AI.

Resume2Portfolio is an AI-powered web application that converts PDF resumes into standalone portfolio websites. It extracts information from uploaded resumes and uses a Large Language Model (LLM) to generate HTML and CSS. Users can preview the generated website, edit its code, and customize it using natural-language instructions.

## Features

- **PDF Resume Upload:** Upload resumes in PDF format, with a maximum file size of 10 MB.
- **Resume Text Extraction:** Extract resume content using PyMuPDF.
- **AI-Powered Website Generation:** Generate personalized portfolio websites using an LLM accessed through OpenRouter.
- **Live Preview:** View the generated website directly within the application using a sandboxed iframe.
- **HTML Code Editor:** View and edit generated HTML using Monaco Editor.
- **Natural-Language Customization:** Request changes to the existing portfolio using plain-English instructions.
- **HTML Download:** Download the generated portfolio as a standalone HTML file.
- **Responsive Interface:** A user-friendly interface for managing the generation and customization process.

## Tech Stack

|       Category     |                  Technologies               |
|--------------------|---------------------------------------------|
| Frontend           | React, JavaScript, Vite                     |
| Backend            | Python, FastAPI                             |
| PDF Processing     | PyMuPDF                                     |
| AI Integration     | OpenRouter API, OpenAI Python SDK           |
| Code Editor        | Monaco Editor                               |
| Live Preview       | HTML iframe                                 |
| Styling            | CSS                                         |

## Application Workflow

1. The user uploads a PDF resume.
2. The backend extracts text from the PDF using PyMuPDF.
3. The extracted resume content is passed to an LLM through OpenRouter.
4. The LLM generates a personalized portfolio as a complete HTML document with embedded CSS.
5. The frontend displays the generated website through a live preview.
6. Users can inspect and directly edit the generated HTML using Monaco Editor.
7. Users can provide natural-language instructions to customize the existing portfolio.
8. The updated portfolio can be downloaded as an HTML file.

## Project Structure

```text
Resume2Portfolio/
│
├── backend/
│   ├── main.py
│   └── test_llm.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── .env
├── .gitignore
├── requirements.txt
└── README.md
```

## Installation and Setup

### Prerequisites

- Python 3.14 or a compatible Python version
- Node.js and npm
- An OpenRouter API key

### 1. Clone the repository

```bash
git clone https://github.com/LiaTheresaBinoy/Resume2Portfolio.git
cd Resume2Portfolio
```

### 2. Set up the backend

Create a Python virtual environment:

```powershell
python -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the dependencies:

```powershell
python -m pip install -r requirements.txt
```

### 3. Configure the API key

Create a `.env` file in the root directory:

```env
OPENROUTER_API_KEY=your_openrouter_api_key
```

Replace the placeholder with your own API key.

**Keep your API key private. Never commit your `.env` file to GitHub.**

### 4. Run the backend

From the project root:

```powershell
python -m uvicorn backend.main:app --reload
```

The backend runs at:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 5. Set up and run the frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite, usually:

`http://localhost:5173`

## API Endpoints

|    HTTP Method    |   Endpoint  |        Description        |
|-------------------|-------------|---------------------------|
| GET               | `/`         | Check backend status      |
| POST              | `/extract`  | Extract text from an uploaded PDF resume |
| POST              | `/generate` | Generate a portfolio website from a resume |
| POST              | `/modify`   | Modify an existing portfolio using      natural-language instructions |

## Future Improvements

- More interactive portfolio layouts and animations.
- Improved AI generation speed and reliability.
- Stronger validation to ensure generated content stays faithful to the original resume.
- Additional customization options and portfolio themes.
- A more conversational AI customization experience.

## Author

**Lia Theresa Binoy**

CSE Student | NIT Calicut

GitHub: [LiaTheresaBinoy](https://github.com/LiaTheresaBinoy)

---

*Resume2Portfolio — Turning resumes into personal websites with AI.*