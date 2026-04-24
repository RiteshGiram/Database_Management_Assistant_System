# DBMAS Project - Technology Stack & Tools Guide
**Generated:** April 22, 2026

---

## Quick Reference: All Tools & Technologies Used

### Frontend Technologies

#### Framework & Build
| Tool | Version | Purpose | Website |
|------|---------|---------|---------|
| React | 18.3.1 | Component library and UI framework | react.dev |
| TypeScript | 5.8.3 | Type-safe JavaScript | typescriptlang.org |
| Vite | 5.4.19 | Lightning-fast build tool | vitejs.dev |
| React Router | 6.30.1 | Client-side routing | reactrouter.com |

#### UI & Styling
| Tool | Version | Purpose | Website |
|------|---------|---------|---------|
| Tailwind CSS | 3.4.17 | Utility-first CSS framework | tailwindcss.com |
| shadcn-ui | Latest | Pre-built accessible components | shadcn-ui.com |
| Lucide React | 0.462.0 | Icon library (400+ icons) | lucide.dev |
| Framer Motion | 12.34.3 | Animation library | framer.com/motion |
| PostCSS | 8.5.6 | CSS transformation tool | postcss.org |
| Autoprefixer | 10.4.21 | CSS vendor prefixes | autoprefixer.github.io |

#### Form & Validation
| Tool | Version | Purpose | Website |
|------|---------|---------|---------|
| React Hook Form | 7.61.1 | Performant form state | react-hook-form.com |
| Zod | 3.25.76 | TypeScript schema validation | zod.dev |
| @hookform/resolvers | 3.10.0 | Integrates Zod with forms | github.com/react-hook-form |

#### State & Data Management
| Tool | Version | Purpose | Website |
|------|---------|---------|---------|
| Zustand | 5.0.11 | Lightweight state management | github.com/pmndrs/zustand |
| TanStack Query | 5.83.0 | Server state management & caching | tanstack.com/query |
| date-fns | 3.6.0 | Date utilities | date-fns.org |

#### Components & Utilities
| Tool | Version | Purpose | Website |
|------|---------|---------|---------|
| Sonner | 1.7.4 | Toast notifications | sonner.emilkowal.ski |
| Recharts | 2.15.4 | React charting library | recharts.org |
| Embla Carousel | 8.6.0 | Carousel component | embla-carousel.com |
| Radix UI | 1.x | Headless UI primitives | radix-ui.com |
| clsx | 2.1.1 | Conditional classNames | github.com/lukeed/clsx |
| class-variance-authority | 0.7.1 | Component variant system | cva.style |
| tailwind-merge | 2.6.0 | Merge Tailwind classes | github.com/dcastil/tailwind-merge |
| tailwindcss-animate | 1.0.7 | Animation utilities | github.com/jamiebuilds/tailwindcss-animate |

#### Development & Testing
| Tool | Version | Purpose | Website |
|------|---------|---------|---------|
| ESLint | 9.32.0 | Code quality linting | eslint.org |
| Vitest | 3.2.4 | Unit test framework | vitest.dev |
| @testing-library/react | 16.0.0 | React component testing | testing-library.com |
| @testing-library/jest-dom | 6.6.0 | DOM matchers | github.com/testing-library/jest-dom |
| jsdom | 20.0.3 | DOM implementation | github.com/jsdom/jsdom |
| @vitejs/plugin-react-swc | 3.11.0 | Vite React plugin with SWC | github.com/vitejs/vite-plugin-react-swc |

#### Package Management
| Tool | Version | Purpose | Website |
|------|---------|---------|---------|
| Bun | Latest | Fast JavaScript runtime | bun.sh |
| npm | Built-in | Package manager | npmjs.com |

---

### Backend Technologies

#### Framework & Server
| Tool | Version | Purpose | Website |
|------|---------|---------|---------|
| FastAPI | 0.115.6 | Modern Python web framework | fastapi.tiangolo.com |
| Uvicorn | 0.34.0 | ASGI web server | uvicorn.org |
| Python | 3.11+ | Programming language | python.org |

#### Database
| Tool | Version | Purpose | Website |
|------|---------|---------|---------|
| MongoDB | 5.0+ | NoSQL database | mongodb.com |
| PyMongo | 4.10.1 | MongoDB Python driver | github.com/mongodb/mongo-python-driver |

#### LLM & AI
| Tool | Version | Purpose | Website |
|------|---------|---------|---------|
| Ollama | Latest | Local LLM inference engine | ollama.com |
| LangChain | 0.3.14 | LLM framework and orchestration | langchain.com |
| langchain-ollama | 0.2.2 | LangChain Ollama integration | github.com/langchain-ai/langchain |
| langchain-core | 0.3.29 | LangChain core utilities | github.com/langchain-ai/langchain |

#### Data & Validation
| Tool | Version | Purpose | Website |
|------|---------|---------|---------|
| Pydantic | 2.10.4 | Python data validation | pydantic-docs.helpmanual.io |
| python-dotenv | 1.0.1 | Environment variable loader | github.com/theskumar/python-dotenv |
| BSON | (pymongo) | MongoDB document format | github.com/mongodb/specifications/tree/master/source/extended-json |

---

### Configuration & Build Tools

| Tool | Version | Purpose | File |
|------|---------|---------|------|
| TypeScript Config | 5.8.3 | Compiler settings | tsconfig.json |
| Vite Config | 5.4.19 | Build configuration | vite.config.ts |
| Tailwind Config | 3.4.17 | CSS customization | tailwind.config.ts |
| ESLint Config | 9.32.0 | Linting rules | eslint.config.js |
| PostCSS Config | 8.5.6 | PostCSS plugins | postcss.config.js |
| Vitest Config | 3.2.4 | Test configuration | vitest.config.ts |
| shadcn Config | Latest | Component registry | components.json |
| Package Config | - | NPM scripts & deps | package.json |

---

## Development Environment Setup

### Requirements
```
Frontend:
- Node.js 18+ OR Bun 1.0+
- npm/yarn/pnpm or bun

Backend:
- Python 3.11 or 3.12
- pip package manager
- MongoDB connection (Atlas or self-hosted)
- Ollama with llama3.2 model loaded
```

### Environment Variables

**Frontend (.env.local or vite.config.ts)**
```env
VITE_API_URL=http://localhost:8000
```

**Backend (.env)**
```env
API_HOST=127.0.0.1
API_PORT=8000
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2
MONGO_SAMPLE_SIZE=20
```

---

## Key Tools by Category

### By Use Case

#### **When to use each tool:**

| Scenario | Tools |
|----------|-------|
| **Building UI** | React + TypeScript + Tailwind + shadcn-ui |
| **Form Handling** | React Hook Form + Zod |
| **State Management** | Zustand (global) + TanStack Query (server) |
| **API Communication** | Fetch API (built-in) + TanStack Query |
| **Animations** | Framer Motion |
| **Icons** | Lucide React |
| **Notifications** | Sonner |
| **Charts** | Recharts |
| **Backend API** | FastAPI |
| **Database Operations** | PyMongo |
| **Query Generation** | LangChain + Ollama |
| **Data Validation** | Pydantic (backend) + Zod (frontend) |
| **Testing** | Vitest + Testing Library |
| **Code Quality** | ESLint + TypeScript |

---

## Tool Integration Map

```
┌─────────────────────────────────────────────────────────────┐
│                     DBMAS Architecture                       │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         Frontend (React + TypeScript)                │   │
│  │                                                        │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │ Components & Pages                              │  │   │
│  │  │ - React 18.3.1                                 │  │   │
│  │  │ - TypeScript 5.8.3                             │  │   │
│  │  │ - React Router 6.30.1                          │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │                                                        │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │ UI & Styling                                    │  │   │
│  │  │ - Tailwind CSS 3.4.17                          │  │   │
│  │  │ - shadcn-ui (40+ components)                   │  │   │
│  │  │ - Framer Motion 12.34.3                        │  │   │
│  │  │ - Lucide React 0.462.0                         │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │                                                        │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │ State & Data                                    │  │   │
│  │  │ - Zustand 5.0.11 (global state)               │  │   │
│  │  │ - TanStack Query 5.83.0 (server state)        │  │   │
│  │  │ - React Hook Form 7.61.1 (forms)             │  │   │
│  │  │ - Zod 3.25.76 (validation)                    │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │                                                        │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │ Build Tools                                     │  │   │
│  │  │ - Vite 5.4.19                                  │  │   │
│  │  │ - SWC (fast compiler)                          │  │   │
│  │  │ - ESLint 9.32.0                                │  │   │
│  │  │ - Vitest 3.2.4                                 │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
│                            │                                 │
│                      REST API (/api)                         │
│                     HTTP on Port 8000                        │
│                            │                                 │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         Backend (Python + FastAPI)                  │   │
│  │                                                        │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │ Web Framework                                   │  │   │
│  │  │ - FastAPI 0.115.6                              │  │   │
│  │  │ - Uvicorn 0.34.0 (ASGI server)               │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │                                                        │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │ Data Processing                                 │  │   │
│  │  │ - Pydantic 2.10.4 (validation)                │  │   │
│  │  │ - PyMongo 4.10.1 (MongoDB driver)            │  │   │
│  │  │ - python-dotenv 1.0.1 (config)               │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │                                                        │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │ LLM Integration                                 │  │   │
│  │  │ - LangChain 0.3.14 (orchestration)           │  │   │
│  │  │ - langchain-ollama 0.2.2 (integration)       │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
│                            │                                 │
└─────────────────────────────┼─────────────────────────────────┘
                              │
                ┌─────────────┬─────────────┐
                │             │             │
          ┌─────▼──────┐  ┌──▼────────┐  ┌─▼──────────┐
          │  MongoDB   │  │  Ollama   │  │ LLM Models │
          │ (Database) │  │(Local LLM)│  │(llama3.2)  │
          └────────────┘  └───────────┘  └────────────┘
```

---

## Recommended Tools for Extension

### For Testing (Expand Coverage)
- **pytest** - Backend unit testing
- **pytest-asyncio** - Async test support
- **pytest-cov** - Coverage reporting
- **Factory Boy** - Test fixtures

### For Monitoring & Logging
- **structlog** - Structured logging
- **Prometheus** - Metrics collection
- **Sentry** - Error tracking
- **Datadog** - APM monitoring

### For Database Optimization
- **redis** - Caching layer
- **SQLAlchemy** - ORM (if expanding database support)
- **alembic** - Database migrations

### For API Documentation
- **FastAPI OpenAPI** - Built-in Swagger/ReDoc
- **Pydantic-docs** - Schema documentation

### For DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Kubernetes** - Orchestration (if scaling)
- **GitHub Actions** - CI/CD pipeline

---

## Performance Comparison: Tools Used

| Tool | Performance Rating | Memory Usage | Bundle Impact |
|------|-------------------|--------------|----------------|
| React | High | Medium | +140KB |
| Vite | Very High | Low | - |
| Tailwind | High | Low | +40KB (gzipped) |
| Zustand | Very High | Very Low | +2.5KB |
| TanStack Query | High | Medium | +35KB |
| Framer Motion | Good | Medium | +40KB |
| FastAPI | Very High | Low | - |
| PyMongo | High | Medium | - |
| LangChain | Good | High | - |

---

## Upgrade Path & Future Considerations

### Frontend
- **React 19** - Coming soon
- **Vite 6** - Better optimizations
- **TypeScript 5.9** - New features
- **shadcn-ui v2** - Enhanced components

### Backend
- **FastAPI 0.120+** - Performance improvements
- **Pydantic v3** - Major release
- **PyMongo 5.0** - New features
- **LangChain 1.0** - Stable API

### LLM Space
- **Local models** - Mixtral, Phi, etc.
- **Model quantization** - Smaller, faster models
- **Specialized LLMs** - Code-specific, SQL-specific models

---

## Cost Analysis (for reference)

| Tool | License | Cost | Notes |
|------|---------|------|-------|
| All Frontend Tools | OSS | Free | All open source |
| All Backend Tools | OSS | Free | All open source |
| MongoDB | Freemium | Free-$$ | Free tier: 512MB storage |
| Ollama | OSS | Free | Self-hosted |
| Deployment | Variable | $$-$$$ | Depends on hosting choice |

**Total Cost for Development: $0 (all open source)**

---

## Tool Versions & Update Cycle

| Tool | Version | Update Frequency | Status |
|------|---------|-------------------|--------|
| React | 18.3.1 | Monthly | Stable (v19 coming) |
| TypeScript | 5.8.3 | Monthly | Stable |
| FastAPI | 0.115.6 | Weekly | Very Active |
| Tailwind | 3.4.17 | Monthly | Stable |
| Zustand | 5.0.11 | Monthly | Stable |
| Python | 3.11+ | Yearly | Stable |

---

## Documentation Resources

| Tool | Documentation | Community |
|------|---------------|-----------|
| React | react.dev | discord.gg/react |
| FastAPI | fastapi.tiangolo.com | github discussions |
| Tailwind | tailwindcss.com | discord.gg/tailwindcss |
| MongoDB | docs.mongodb.com | stackoverflow |
| TypeScript | typescriptlang.org | stackoverflow |
| Zustand | github.com/pmndrs/zustand | github issues |
| LangChain | langchain.com | github discussions |

---

## Quick Command Reference

### Frontend Commands
```bash
npm run dev              # Start dev server
npm run build            # Production build
npm run lint             # Run ESLint
npm run test             # Run tests
npm run test:watch       # Watch tests
npm run preview          # Preview production build
```

### Backend Commands
```bash
python run_api.py                    # Start server
uvicorn main:app --reload            # Dev with reload
python -m pytest                      # Run tests (when added)
python -c "import app"               # Test imports
```

---

**Last Updated:** April 22, 2026  
**Tool Count:** 50+ technologies  
**Categories:** 9 (Framework, UI, State, Database, LLM, Build, Testing, Config, DevOps)  
**Total Dependencies:** 60+ (Frontend: 52, Backend: 8)
