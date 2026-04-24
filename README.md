# DBMAS

DBMAS is a React + FastAPI natural-language MongoDB assistant. The frontend connects to MongoDB with a connection string, discovers collection schemas, asks Ollama through LangChain to generate MongoDB queries, previews the generated MQL, and shows direct execution results in the chat.

## Stack

- Frontend: Vite, React, TypeScript, shadcn-ui, Tailwind CSS
- Backend: FastAPI, PyMongo, LangChain, LangChain Ollama
- Local LLM: Ollama
- Database: MongoDB via connection string

## Backend Setup

Use Python 3.11 or 3.12 with `pip`.

```powershell
cd backend
copy .env.example .env
python -m pip install --target .python_packages -r requirements.txt
python run_api.py
```

Make sure Ollama is running and at least one chat model is available:

```powershell
ollama pull llama3.2
```

Set `OLLAMA_MODEL` in `backend/.env` if you want another local model.

## Frontend Setup

In a second terminal:

```powershell
npm install
npm run dev
```

Open:

```text
http://localhost:8080
```

Vite proxies `/api` requests to FastAPI at `http://127.0.0.1:8000`.

## Flow

1. Enter a MongoDB connection string and database name.
2. DBMAS connects through FastAPI and loads collection names, document counts, and sampled field types.
3. Ask a natural-language question.
4. The backend uses LangChain + Ollama with the sampled schema to generate a structured MongoDB query.
5. Read queries execute immediately and show results directly in chat.
6. Insert, update, and delete queries are validated against the sampled schema and require confirmation before execution.

## Safety Notes

- Broad `updateMany` and `deleteMany` operations require a non-empty filter.
- `$where`, `$function`, `$accumulator`, `$out`, `$merge`, and `$rename` are blocked.
- Insert and update values are checked against sampled field names and field types before execution.
- Connection strings are sent only to the local FastAPI backend for the current request.
