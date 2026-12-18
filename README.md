
# IncidentDNA
### Intelligence That Remembers

An AI-powered incident response agent that learns from historical incidents, identifies probable root causes, avoids previously unsuccessful solutions, and recommends safer recovery strategies.

Built for **Hack With Hyderabad 4.0**.

## Problem Statement

Traditional incident response systems often treat every incident as a new problem. Engineers repeatedly investigate similar failures, increasing troubleshooting effort and recovery time.

IncidentDNA addresses this problem by combining AI reasoning with persistent organizational memory.

## Our Solution

IncidentDNA helps engineers:

- Analyze simulated infrastructure incidents.
- Retrieve relevant historical incidents.
- Identify probable root causes.
- Learn from previously failed solutions.
- Recommend evidence-informed recovery strategies.
- Store resolution feedback for future investigations.
- Collaborate through Band AI.

## Key Features

- AI Incident Analyzer
- Persistent Memory with Hindsight
- Historical Memory Explorer
- Memory Reflection
- Resolution Feedback
- Band AI Agent Integration
- Interactive React Dashboard
- Human-in-the-loop recovery recommendations

## System Architecture

```mermaid
flowchart TD
    A[Engineer] --> B[React Dashboard]
    A --> C[Band Desktop / Web]
    B --> D[FastAPI Backend]
    C --> E[IncidentDNA Band Agent]
    D --> F[Incident Analysis Engine]
    E --> F
    F --> G[Hindsight Memory]
    G -->|Historical Context| F
    F --> H[Groq LLM]
    H --> F
    F --> I[Incident Analysis and Recommendations]
    I --> A
    A --> J[Resolution Feedback]
    J --> D
    D -->|Retain Lessons| G
```

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Interactive frontend |
| Vite | Frontend development |
| Python | Backend programming |
| FastAPI | REST API |
| Hindsight | Persistent AI memory |
| Groq | AI reasoning |
| GPT-OSS-120B | Language model |
| Band SDK | Agent communication |
| Band Desktop | Human-agent collaboration |

## How Hindsight Memory Works

### 1. Retain

Stores incident information, confirmed root causes, unsuccessful attempts, and successful resolutions.

### 2. Recall

Retrieves relevant historical knowledge when a similar incident occurs.

### 3. Reflect

Synthesizes stored knowledge to answer questions and discover lessons from previous incidents.

This allows IncidentDNA to use historical experience rather than treating every incident independently.

## Demonstration Scenarios

### Scenario 1: Database Connection Leak

- Service: Order Service
- Incident ID: INC-001
- Problem: Database connection exhaustion
- Temporary solution: Restarting the server
- Root cause: Database connection leak
- Successful simulated resolution: Properly closing connections using context managers

### Scenario 2: Redis Memory Exhaustion

- Service: Inventory Service
- Incident ID: INC-002
- Problem: Redis memory exhaustion
- Temporary solution: Restarting Redis
- Root cause: Temporary cache keys without TTL
- Successful simulated resolution: Adding a 600-second TTL to appropriate temporary keys and removing obsolete keys

### Scenario 3: Cross-Service Knowledge Reuse

When a similar database incident occurs in the Payment Service, IncidentDNA can retrieve historical knowledge from the Order Service and recommend investigation steps.

When Redis memory exhaustion occurs in the Checkout Service, IncidentDNA can use lessons from the Inventory Service.

All demonstration incidents are simulated.

## Band AI Integration

IncidentDNA operates as a custom Band agent.

Engineers can mention the agent inside a Band room, describe an incident, and receive AI-generated analysis supported by historical memory.

The agent has been tested through both Band Web and Band Desktop.

## Project Structure

```text
IncidentDNA/
├── backend/
│   ├── __init__.py
│   ├── agent.py
│   ├── band_agent.py
│   ├── main.py
│   └── memory.py
├── frontend/
│   ├── src/
│   └── package.json
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

## Installation

### Clone the Repository

```bash
git clone https://github.com/kusuma337/IncidentDNA.git
cd IncidentDNA
```

### Backend Setup (Windows)

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Configure your Hindsight, Groq and Band credentials inside `.env`.

Never commit actual API keys.

### Run Backend

```bash
python -m uvicorn backend.main:app --reload
```

### Run Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

### Run Band Agent

From the project root, with the virtual environment activated:

```bash
python -m backend.band_agent
```

## Responsible AI and Safety

- AI-generated root causes are hypotheses until verified.
- Production changes require human approval.
- Historical solutions may not apply to every incident.
- The system recommends actions rather than automatically executing infrastructure changes.
- API credentials are stored in environment variables.

## Future Enhancements

- Real-time infrastructure monitoring
- Automated log ingestion
- Incident similarity scoring
- Slack and Microsoft Teams integration
- Multi-agent incident collaboration
- Incident analytics and recovery-time evaluation

## Developer

**Ketha Kusuma**

GitHub: https://github.com/kusuma337

## Acknowledgements

- Hindsight
- Band AI
- Groq
- Hack With Hyderabad 4.0

---

**IncidentDNA — Investigate. Remember. Improve.**

## Project Screenshots

### IncidentDNA Demonstration 1

![IncidentDNA Demo 1](screenshots/Screenshot%202026-12-18%20191710.png)

### IncidentDNA Demonstration 2

![IncidentDNA Demo 2](screenshots/Screenshot%202026-12-18%20192008.png)

### IncidentDNA Demonstration 3

![IncidentDNA Demo 3](screenshots/Screenshot%202026-12-18%20195838.png)

### IncidentDNA Demonstration 4

![IncidentDNA Demo 4](screenshots/Screenshot%202026-12-18%20195938.png)

### IncidentDNA Demonstration 5

![IncidentDNA Demo 5](screenshots/image6.png)
