# ShopFast — Full-Stack E-Commerce App

A full-stack e-commerce application built with **FastAPI** (Python) on the backend and **React + TypeScript** (Vite) on the frontend.

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| AI / LLM  | Azure OpenAI (GPT chat + embeddings) |
| Agents    | LangChain, LangGraph (supervisor/router multi-agent) |
| Vector DB | ChromaDB (RAG product search)        |
| Observability | LangSmith (tracing & evaluation) |
| Backend   | Python, FastAPI, SQLite, Uvicorn    |
| Frontend  | React 19, TypeScript, Vite, Axios   |
| Routing   | React Router v7                     |
| Styling   | Plain CSS (global stylesheet)       |


---

## Architecture

```mermaid
flowchart LR
    U(["👤 Shopper<br/>(Browser)"])

    subgraph FE["Frontend · React 19 + TypeScript + Vite · :5173"]
        UI["Pages & Components<br/>(React Router v7)"]
        API["Axios API service layer"]
        CW["Chat widget"]
        UI --> API
        UI --> CW
    end

    subgraph SHOP["E-commerce API · FastAPI · :8000"]
        EP["REST endpoints<br/>products · cart · orders"]
        DB[("SQLite<br/>ecommerce.db")]
        EP --> DB
    end

    subgraph BOT["LLM Chatbot Backend · FastAPI + LangGraph · :8002"]
        SUP{{"Supervisor / Router agent"}}
        PA["Product search agent<br/>(RAG)"]
        OA["Order & cart agent<br/>(tools)"]
        GA["General Q&A agent"]
        SUP --> PA
        SUP --> OA
        SUP --> GA
    end

    subgraph AZ["Azure"]
        AOAI["Azure OpenAI<br/>(chat + embeddings)"]
        VDB[("ChromaDB<br/>on Azure Files")]
        KV["Key Vault<br/>(secrets)"]
        LA["Logic Apps<br/>(order confirmation)"]
        ENTRA["Entra ID<br/>(authentication)"]
    end

    LS["LangSmith<br/>(tracing)"]

    U --> UI
    API -- "HTTP/JSON" --> EP
    CW -- "chat messages" --> SUP
    PA -- "similarity search" --> VDB
    PA --> AOAI
    GA --> AOAI
    SUP --> AOAI
    OA -- "tool calls" --> EP
    EP -- "order placed" --> LA
    U -. "sign-in" .-> ENTRA
    BOT -. "secrets" .-> KV
    BOT -. "traces" .-> LS
```

**How it fits together**

- **Frontend (:5173)** — React/TypeScript SPA. Shopping pages call the e-commerce API through an Axios service layer; the chat widget talks to the chatbot backend.
- **E-commerce API (:8000)** — FastAPI service owning products, cart and orders, persisted in SQLite. Placing an order triggers an Azure Logic App (HTTP trigger) for order confirmation.
- **LLM Chatbot Backend (:8002)** — LangGraph supervisor/router that hands each message to a specialist agent: RAG product search over ChromaDB, an order/cart agent that calls the e-commerce API as tools, and a general Q&A agent. All use Azure OpenAI.
- **Azure** — images in ACR, deployed to ACI/App Service; ChromaDB persisted on Azure Files; secrets in Key Vault; Entra ID for authentication.
- **Observability** — LangSmith tracing (`LANGCHAIN_TRACING_V2=true`).

---

## Project Structure Demo

```
LearnClaudeCode/
├── main.py                  # FastAPI application (all API endpoints)
├── requirements.txt         # Python dependencies
├── pytest.ini               # Pytest configuration
├── ecommerce.db             # SQLite database (auto-generated)
├── tests/
│   ├── test_main.py         # General API tests
│   └── test_cart.py         # Cart-specific tests
└── frontend/                # React + TypeScript frontend
    ├── src/
    │   ├── api/             # Axios API service layer
    │   ├── components/      # Reusable UI components
    │   ├── hooks/           # Custom React hooks
    │   ├── pages/           # Page-level components
    │   └── types/           # Shared TypeScript interfaces
    └── vite.config.ts
```

---

## Getting Started

### Prerequisites

- Python 3.9+
- Node.js 18+


### Backend Setup with UV 
```
 uv --version
 uv init - this create .toml project file
 uv venv - this will create.env project
 .venv/Scripts/activate - activate enviornment
 now add file requirement.txt and update the package
 uv add -r requirements.txt
 uv add <<library-name>>
```


### Backend Setup with PIP

```bash
# Install Python dependencies
pip install fastapi uvicorn

# 1. Activate the virtual environment
source .venv/Scripts/activate        # Git Bash
# OR
.venv\Scripts\activate               # PowerShell / CMD

# 2. Install dependencies (first time only)
pip install -r requirements.txt

# 3. Start the server
uvicorn main:app --reload

If you get the "port already in use" error, port 8000 has a stale process. Fix it with one of these:

Option A — use a different port:
uvicorn main:app --reload --port 8080

Option B — kill whatever is on 8000 (run in PowerShell as Admin):
# Find the PID
netstat -ano | findstr :8000

# Kill it (replace 12345 with the actual PID)
Stop-Process -Id 12345 -Force

Option C — one-liner to free port 8000 (PowerShell):
Get-NetTCPConnection -LocalPort 8000 | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

 - API runs at: **http://127.0.0.1:8000**
 - Interactive docs: **http://127.0.0.1:8000/docs**

## Run Curls/runbackend
```
curl -s -X POST http://localhost:8002/api/v1/index -H 'Content-Type: application/json' -d '{"directory": "./data/sample_docs"}' 2>&1

cd llm-chatbot-backend/  && venv/Scripts/python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8002 --reload

cd llm-chatbot-backend/ && venv/Scripts/python.exe -c "from app.models import UploadResponse; print('OK')"
````

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Frontend runs at: **http://localhost:5173**

### Run Both Servers Together

```bash
# cd frontend
# npm run dev:all
npm run dev
# uvicorn app.main:app --reload
# npm run de
```

---

# Backend API

```
app/
├── __init__.py
├── main.py              ← FastAPI app factory, middleware, router registration
├── core/
│   ├── config.py        ← env var settings (DB_PATH, CHAT_DEPLOYMENT)
│   └── database.py      ← get_connection(), init_db(), CartShim
├── models/
│   ├── product.py       ← Product
│   ├── cart.py          ← CartItem
│   ├── user.py          ← UserRegister, UserUpdate
│   └── chat.py          ← ChatRequest
├── routers/
│   ├── products.py      ← GET/POST /products
│   ├── cart.py          ← GET/POST/DELETE /cart
│   ├── users.py         ← /register, /users CRUD
│   └── chat.py          ← /chat, /chat/session, /chat/history
└── services/
    └── ai.py            ← get_ai_client() (Azure / OpenAI factory)

main.py  ← thin root shim: re-exports `app` and `cart` for backward compat
```

## API Endpoints

| Method   | Endpoint                  | Description                        |
|----------|---------------------------|------------------------------------|
| `GET`    | `/`                       | Welcome message                    |
| `GET`    | `/health`                 | Health check                       |
| `GET`    | `/products`               | List all products                  |
| `GET`    | `/products/search?q=`     | Search products by name            |
| `GET`    | `/products/{id}`          | Get a single product               |
| `POST`   | `/products`               | Create a new product               |
| `GET`    | `/cart`                   | Get cart items and total           |
| `POST`   | `/cart`                   | Add item to cart                   |
| `DELETE` | `/cart/{product_id}`      | Remove item from cart              |

---

## Frontend Pages

| Route      | Page           | Description                                  |
|------------|----------------|----------------------------------------------|
| `/login`   | Login          | Stylish sign-in form with email & password   |
| `/`        | Products       | Product grid with live search (300ms debounce)|
| `/cart`    | Cart           | Cart items, line totals, and order total     |

---

## Running Tests

```bash
# Run all backend tests
pytest

# Run a specific test
pytest tests/test_main.py::test_name -v
```

---

## Default Seed Data

The database is seeded automatically on first run:

| Product             | Price   | Stock |
|---------------------|---------|-------|
| Wireless Mouse      | $29.99  | 50    |
| Mechanical Keyboard | $89.99  | 30    |
| USB-C Hub           | $49.99  | 100   |


# ShopFast — Chat Feature Documentation

A RAG-powered (Retrieval-Augmented Generation) AI shopping assistant built with FastAPI (SSE streaming) on the backend and React + TypeScript on the frontend.


