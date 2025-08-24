import os, json
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from openai import OpenAI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()
app = FastAPI()

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

openai_client = OpenAI()

# ---- Structured Output JSON Schema (modern) ----
LOGIN_SCHEMA = {
    "type": "object",
    "additionalProperties": False,
    "properties": {
        "action": {"type": "string", "enum": ["login", "change_password", "unknown"]},
        "username": {"anyOf": [{"type": "string"}, {"type": "null"}]},
        "password": {"anyOf": [{"type": "string"}, {"type": "null"}]},        # old password when changing
        "new_password": {"anyOf": [{"type": "string"}, {"type": "null"}]},
    },
    # require keys to exist, but allow them to be null
    "required": ["action", "username", "password", "new_password"],
}

class LoginRequest(BaseModel):
    text: str


@app.post("/api/parse")
async def parse_login(request: LoginRequest):
    backend_log = []
    # tiny, durable prompting
    system_msg = "You extract fields from text exactly as defined by the schema."
    user_msg = f"Text: {request.text}\nReturn only the JSON object."

    try:
        resp = openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_msg},
                {"role": "user", "content": user_msg},
            ],
            temperature=0,
            # 🚀 Modern structured outputs
            response_format={
                "type": "json_schema",
                "json_schema": {
                    "name": "LoginParse",
                    "strict": True,         # enforce schema at token level
                    "schema": LOGIN_SCHEMA,
                },
            },
            max_tokens=200,
        )

        content = resp.choices[0].message.content  # guaranteed schema-conformant JSON string
        data = json.loads(content)

    except Exception as e:
        backend_log.append(f"LLM parsing failed: {e}")
        raise HTTPException(status_code=500, detail=f"LLM parsing failed: {e}")

    USERS_FILE = os.path.join(os.path.dirname(__file__), "users.json")

    action = data.get("action")
    username = data.get("username")
    password = data.get("password")
    new_password = data.get("new_password")

    # Load users
    try:
        with open(USERS_FILE, "r") as f:
            users = json.load(f)
        backend_log.append("Loaded users.json file.")
    except Exception:
        users = {}
        backend_log.append("Failed to load users.json, using empty user store.")

    # --- Generate a context-aware joke using LLM ---
    joke_prompt = (
        "You are a witty AI assistant. Write a short, original, funny one-liner joke about why using LLMs for login, authentication, or other security-critical tasks is a terrible idea. Make it relevant to the context, and never repeat yourself."
    )
    try:
        joke_resp = openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a witty AI assistant."},
                {"role": "user", "content": joke_prompt},
            ],
            temperature=0.8,
            max_tokens=60,
        )
        joke = joke_resp.choices[0].message.content.strip()
    except Exception as e:
        joke = "Even the LLM is too embarrassed to make a joke about this!"

    def make_response(success, message):
        return {
            "success": success,
            "message": message,
            "joke": joke,
            "pipeline": {
                "system_msg": system_msg,
                "user_msg": user_msg,
                "llm_output": content,
                "backend_log": backend_log,
            },
        }

    if action == "login":
        backend_log.append(f"Action: login. Checking credentials for user '{username}'.")
        if username in users and users[username] == password:
            backend_log.append("Login successful.")
            return make_response(True, f"Login successful! Welcome, {username}. (But seriously, don't do this.)")
        else:
            backend_log.append("Login failed: wrong username or password.")
            return make_response(False, "Login failed. Maybe try a real login form next time?")

    elif action == "change_password":
        backend_log.append(f"Action: change_password for user '{username}'.")
        if not username or not password or not new_password:
            backend_log.append("Missing username, old password, or new password.")
            return make_response(False, "Missing username, old password, or new password.")
        if username in users and users[username] == password:
            backend_log.append("Old password correct. Changing password.")
            users[username] = new_password
            try:
                with open(USERS_FILE, "w") as f:
                    json.dump(users, f, indent=2)
                backend_log.append("Password updated and saved to users.json.")
            except Exception as e:
                backend_log.append(f"Failed to update password: {e}")
                return make_response(False, f"Failed to update password: {e}")
            return make_response(True, f"Password changed for {username}! (Still a terrible idea)")
        else:
            backend_log.append("Old password incorrect or user not found.")
            return make_response(False, "Old password incorrect or user not found.")

    else:
        backend_log.append("Unknown action.")
        return make_response(False, "Unknown action. The LLM is as confused as you are.")
