# Bad LLM Login Demo

This project demonstrates why using LLMs for authentication is a terrible idea, with a bit of humor.

## Structure
- `backend/`: Python API using uv, OpenAI for parsing, and joke responses.
- `frontend/`: React app with a modern, fun UI for free-form login.

## How it works
- User types something like: "my username is VeryAIEnthusiasticPerson my password is 1234 and I want to login".
- Backend sends this to OpenAI, gets a JSON with username, password, and action.
- Backend performs the action and responds, with jokes and warnings.

## Warning
**Never use LLMs for authentication in real applications! This is for educational and comedic purposes only.**
