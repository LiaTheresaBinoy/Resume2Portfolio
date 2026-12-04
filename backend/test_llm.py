from openai import OpenAI
from dotenv import load_dotenv
import os

# Load the API key from .env
load_dotenv()

api_key = os.getenv("OPENROUTER_API_KEY")

client = OpenAI(
    api_key=api_key,
    base_url="https://openrouter.ai/api/v1"
)

response = client.chat.completions.create(
    model="openrouter/free",
    messages=[
        {
            "role": "user",
            "content": "Say hello and tell me that you are working."
        }
    ]
)

print(response.choices[0].message.content)