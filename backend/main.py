from fastapi import FastAPI, UploadFile, File
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import fitz

from openai import OpenAI
from dotenv import load_dotenv
import os


# Load variables from .env
load_dotenv()

# Get OpenRouter API key
api_key = os.getenv("OPENROUTER_API_KEY")

# Create OpenRouter client
client = OpenAI(
    api_key=api_key,
    base_url="https://openrouter.ai/api/v1"
)


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Resume2Portfolio backend is running!"}


@app.post("/extract")
async def extract_resume(file: UploadFile = File(...)):

    pdf_data = await file.read()

    pdf = fitz.open(
        stream=pdf_data,
        filetype="pdf"
    )

    text = ""

    for page in pdf:
        text += page.get_text()

    pdf.close()

    return {
        "filename": file.filename,
        "text": text
    }


@app.post("/generate")
async def generate_portfolio(file: UploadFile = File(...)):



    # Read PDF
    pdf_data = await file.read()

    # Open PDF using PyMuPDF
    pdf = fitz.open(
        stream=pdf_data,
        filetype="pdf"
    )

    # Extract text
    resume_text = ""

    for page in pdf:
        resume_text += page.get_text()

    pdf.close()

    # Ask the LLM to generate portfolio code
    prompt = f"""
    You are a professional web developer.

    Create a complete personal portfolio website based on this resume.

    RESUME:
    {resume_text}

    Requirements:
    - Create a complete HTML document.
    - Include all CSS inside a <style> tag in the HTML.
    - Include these sections when information is available:
    Name
    About
    Education
    Skills
    Projects
    Experience
    Achievements or Certifications
    - Use a clean, modern and professional design.
    - Make it visually attractive.
    - Use responsive CSS.

    IMPORTANT:
    - Return ONLY the complete HTML code.
    - Do NOT explain the code.
    - Do NOT use Markdown.
    - Do NOT use ```html or ``` code fences.
    - Do NOT write anything before or after the HTML.
    """




    response = client.chat.completions.create(
        model="openrouter/free",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ]
    )





    generated_content = response.choices[0].message.content

    return {
        "filename": file.filename,
        "portfolio": generated_content
    }

class ModifyRequest(BaseModel):
    html: str
    instruction: str

@app.post("/modify")
async def modify_portfolio(request: ModifyRequest):

    

    html = request.html
    instruction = request.instruction
    
    prompt = f"""
You are a professional web developer.

Here is the current portfolio HTML:

{html}

The user wants to make this change:

{instruction}

Modify the existing portfolio to satisfy the user's request.

IMPORTANT:
- Keep the existing portfolio information.
- Do not remove sections unless the user asks.
- Return ONLY the complete updated HTML.
- Include CSS inside a <style> tag.
- Do NOT use Markdown.
- Do NOT use ```html.
- Do NOT explain anything.
"""
   

    response = client.chat.completions.create(
        model="openrouter/free",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ]
    )
    

    updated_html = response.choices[0].message.content

    return {
        "html": updated_html
    }