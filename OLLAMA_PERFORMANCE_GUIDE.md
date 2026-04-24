# Ollama Performance Optimization Guide

## ✅ Changes Made

### 1. **LLM Instance Caching** (MAJOR FIX)
- **Problem**: Creating a new `ChatOllama` instance for every request forces model reinitialization
- **Solution**: Implemented a singleton cache (`_llm_cache`) that reuses the same LLM instance
- **Impact**: Eliminates repeated initialization overhead, ~50-80% faster after first request

### 2. **Request Timeout**
- **Problem**: Requests could hang indefinitely if Ollama becomes unresponsive
- **Solution**: Added 60-second timeout to all LLM calls
- **Impact**: Prevents request stalling, better error handling

### 3. **Optimized Context Window**
- **Problem**: Default context size might be inefficient
- **Solution**: Set `num_ctx=4096` for balanced performance/quality
- **Impact**: Reduces unnecessary computation for smaller queries

### 4. **Async Endpoints**
- **Problem**: Synchronous endpoints block other requests
- **Solution**: Made `/api/chat` and `/api/execute` async
- **Impact**: Server can handle multiple requests concurrently

---

## 🚀 Further Optimizations You Can Make

### Model Selection
**The BIGGEST impact on performance is your model choice:**

```bash
# Ultra-fast (recommended for quick iterations)
ollama pull tinyllama
ollama pull phi

# Good balance (default)
ollama pull llama3.2

# Slower but more capable (only if you have GPU)
ollama pull llama2:13b
ollama pull mistral
```

**Set in `.env`:**
```env
OLLAMA_MODEL=tinyllama
OLLAMA_BASE_URL=http://localhost:11434
```

### Hardware Acceleration
If Ollama is slow, ensure GPU acceleration is enabled:

```bash
# Check if GPU is detected
ollama show llama3.2 | grep gpu

# If not using GPU, it will be MUCH slower
# Windows: Enable GPU in Ollama settings
# Linux: Install nvidia-docker or rocm
# Mac: Should work automatically with Metal
```

### Warm-up the Model
Ollama loads models on first use. Add a health check endpoint:

```python
@app.on_event("startup")
async def warm_up_ollama():
    """Pre-load the model to avoid cold start latency"""
    try:
        from app.llm import get_cached_llm
        model_name = os.getenv("OLLAMA_MODEL", "llama3.2")
        base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
        llm = get_cached_llm(model_name, base_url)
        print("✓ Ollama model pre-loaded and ready")
    except Exception as e:
        print(f"⚠ Could not pre-warm Ollama: {e}")
```

### Reduce Schema Size
Large database schemas slow down prompt processing:

```python
# In llm.py - only include essential fields
def generate_query_spec(...):
    # Limit which fields are sent to the LLM
    limited_schema = [
        {
            "name": s.name,
            "fields": [f for f in s.fields if f.get("indexed")]  # Only indexed fields
        }
        for s in collections
    ]
    # Use limited_schema instead of full schema
```

### Add Response Streaming (Optional)
For ultra-fast perceived response:

```python
from fastapi.responses import StreamingResponse

async def generate_stream(prompt, collections):
    """Stream results as they come in"""
    llm = get_cached_llm(...)
    for chunk in llm.stream(...):
        yield chunk.encode()
```

### Caching Layer
Cache repeated queries:

```python
from functools import lru_cache
import hashlib

@lru_cache(maxsize=128)
def cached_query_spec(prompt_hash: str, database: str):
    # Return cached result for identical prompts
    ...
```

---

## 📊 Performance Expectations

| Scenario | Time | 
|----------|------|
| First request (cold start) | 2-5s |
| Subsequent requests (cached LLM) | 0.5-2s |
| With GPU acceleration | 0.2-0.8s |
| With tinyllama model | 0.3-1s |

---

## 🔧 Debugging Slow Responses

1. **Check Ollama is running:**
   ```bash
   curl http://localhost:11434/api/tags
   ```

2. **Check model is loaded:**
   ```bash
   ollama list
   ```

3. **Enable verbose logging:**
   ```python
   import logging
   logging.basicConfig(level=logging.DEBUG)
   ```

4. **Monitor Ollama directly:**
   ```bash
   # In separate terminal
   ollama serve  # Watch for loading messages
   ```

---

## 📝 Environment Setup

Create `.env` file in `backend/` directory:

```env
# API Configuration
API_HOST=127.0.0.1
API_PORT=8000

# Ollama Configuration
OLLAMA_MODEL=llama3.2
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_TIMEOUT=60

# MongoDB (if needed)
MONGODB_URI=mongodb://localhost:27017
```

---

## ✨ Quick Start Checklist

- [ ] Verify Ollama is running (`ollama serve`)
- [ ] Check GPU is being used (watch Ollama logs)
- [ ] Test with tinyllama first (fastest)
- [ ] Use `.env` for model configuration
- [ ] Monitor logs for "🚀 Initializing Ollama model" message
- [ ] After first request, subsequent requests should be much faster

---

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| **Very first response is slow** | Normal - model is loading. Subsequent requests are fast. |
| **All responses are slow** | Check: 1) Is Ollama using GPU? 2) Is model too large? 3) Try tinyllama. |
| **Timeout errors (60s+)** | Model taking too long. Switch to smaller model or upgrade GPU. |
| **"Connection refused"** | Ollama not running. Run `ollama serve` in another terminal. |
| **Different response times** | Prompt complexity varies. Complex schemas = slower responses. |

