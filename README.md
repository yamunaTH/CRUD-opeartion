## 🚀 CRUD App with AI Chat (Ollama Mistral Integration)

A full-stack CRUD application with an intelligent AI chatbot powered by **Ollama** and **Mistral** that only answers questions about your user management system.

---

## 📋 **Project Structure**

```
.
├── app.py                    # Flask backend with CRUD & AI chat endpoints
├── ai_helper.py             # AI utilities for Ollama Mistral integration
├── requirements.txt         # Python dependencies
├── setup.bat                # Windows setup script
├── .env                     # Environment variables (create this)
├── database/
│   └── schema.sql          # Database schema
├── static/
│   ├── script.js           # Frontend JavaScript
│   └── style.css           # Frontend styling
└── templates/
    └── index.html          # HTML interface
```

---

## 🛠️ **Prerequisites**

### 1. **Python 3.8+**
```bash
python --version
```

### 2. **Ollama** (for local AI)
- **Download**: https://ollama.ai
- **Install and run**:
  ```bash
  ollama serve
  ```
  This starts the Ollama service on `http://127.0.0.1:11434`

### 3. **Supabase Account**
- Create an account at https://supabase.io
- Create a project and a `users` table with columns:
  - `id` (integer, primary key)
  - `name` (text)
  - `email` (text)

---

## ⚙️ **Setup Instructions**

### **Step 1: Clone/Navigate to Project**
```bash
cd "path/to/your/project"
```

### **Step 2: Create Python Virtual Environment**
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### **Step 3: Install Dependencies**
```bash
pip install -r requirements.txt
```

### **Step 4: Create `.env` File**
Create a `.env` file in the project root:

```env
# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key

# Optional: Flask Configuration
FLASK_ENV=development
```

Get your Supabase credentials from:
- **SUPABASE_URL**: Dashboard > Settings > API > URL
- **SUPABASE_KEY**: Dashboard > Settings > API > anon public

### **Step 5: Ensure Ollama is Running**
```bash
# In a new terminal, start Ollama (if not already running)
ollama serve
```

The service should be accessible at `http://127.0.0.1:11434`

### **Step 6: Run Flask App**
```bash
python app.py
```

The app will be available at `http://127.0.0.1:5000`

---

## 💬 **Using the AI Chatbot**

### **Features:**
✅ **Domain-Specific**: Only answers questions about your CRUD app and users  
✅ **Real-Time Data**: Has access to current users in the database  
✅ **Mistral-Powered**: Uses Mistral 7B model for intelligent responses  
✅ **Auto-Download**: Automatically downloads the model on first use  

### **Example Questions:**
```
"How many users are in the database?"
"What is the email of the first user?"
"How do I add a new user?"
"Can you list all user names?"
"What does CRUD mean?"
```

### **Restricted Topics** (will be declined):
```
"Tell me a joke"
"What's the weather?"
"How does Python work?" (general Python, not CRUD-related)
"Write me a poem"
```

---

## 🔧 **How It Works**

### **Architecture Flow:**

```
User Types Question
    ↓
Frontend (JS) sends to /chat endpoint
    ↓
Flask Backend:
  1. Fetches current users from Supabase
  2. Builds system prompt with database context
  3. Sends to Ollama Mistral model
    ↓
Ollama Mistral:
  - Receives prompt with domain restrictions
  - Generates contextual response
  - Returns to backend
    ↓
Backend returns response to frontend
    ↓
Response displayed in chat widget
```

### **Key Components:**

1. **`ai_helper.py`** - AI utilities:
   - `build_system_prompt()` - Creates context-aware prompts
   - `generate_ai_response()` - Calls Ollama API
   - `ensure_model_exists()` - Auto-downloads Mistral

2. **`app.py` - Flask endpoints**:
   - `/` - Home page
   - `/add` - Create user (POST)
   - `/users` - Read all users (GET)
   - `/update/<id>` - Update user (PUT)
   - `/delete/<id>` - Delete user (DELETE)
   - `/chat` - AI chat (POST)
   - `/ai-health` - Check AI status (GET)

3. **Frontend** - Chat widget for user interaction

---

## 📊 **Ollama Model Information**

### **Using Mistral (Recommended)**
- **Size**: ~4.1 GB
- **Speed**: Fast responses (10-30 seconds typical)
- **Quality**: High-quality, domain-aware responses
- **Installation**: Automatic on first use

### **Alternative Models:**
If you want to use different models, modify `ai_helper.py`:

```python
DEFAULT_MODEL = "mistral"  # Change this to:
# "llama2"      # 7B, good general-purpose
# "neural-chat"  # 7B, optimized for chat
# "orca-mini"   # 3B, faster but less capable
```

**Download a model manually:**
```bash
ollama pull mistral
ollama pull llama2
```

---

## 🐛 **Troubleshooting**

### **"Cannot connect to Ollama"**
- Ensure Ollama is running: `ollama serve`
- Check it's accessible: `curl http://127.0.0.1:11434/api/tags`

### **"Model not found"**
- The app auto-downloads Mistral on first /chat request
- Manual download: `ollama pull mistral`
- Check available: `ollama list`

### **"Supabase connection failed"**
- Verify `.env` file has correct credentials
- Check your project is active in Supabase dashboard
- Ensure your IP isn't blocked

### **Slow responses**
- First response takes longer (model loading)
- Subsequent responses are faster
- Lower temperature for faster, focused responses

### **AI answering off-topic questions**
- The system prompt prevents this, but it's not 100% foolproof
- You can enhance domain restriction in `ai_helper.py`
- Add more specific keywords to `validate_crud_context()`

---

## 📝 **API Endpoints Reference**

### **CRUD Operations**
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/` | Serve HTML interface |
| GET | `/users` | Get all users |
| POST | `/add` | Create new user |
| PUT | `/update/<id>` | Update user |
| DELETE | `/delete/<id>` | Delete user |

### **AI & Health**
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/chat` | Chat with Mistral AI |
| GET | `/ai-health` | Check Ollama & model status |

---

## 🚀 **Performance Tips**

1. **Use Mistral** - It's optimized for speed vs. quality
2. **Lower temperature** - Set to 0.3-0.5 for focused answers
3. **Keep context small** - Limit user list to reasonable size
4. **Batch requests** - Don't spam the /chat endpoint
5. **Monitor Ollama** - Check available system RAM (Mistral needs ~8GB)

---

## 📚 **Example Usage Scenarios**

### **Scenario 1: User wants to add a user**
```
User: "How do I add a new user?"
AI: "You can add a new user by:
    1. Entering the full name in the 'Full Name' field
    2. Entering the email address in the 'Email Address' field
    3. Clicking the 'Add User' button
    The user will be saved to the database immediately."
```

### **Scenario 2: User asks about database**
```
User: "How many users are currently in the system?"
AI: "Based on the current database, there are 3 users:
    1. John Doe (john@example.com)
    2. Jane Smith (jane@example.com)
    3. Bob Wilson (bob@example.com)"
```

### **Scenario 3: Off-topic question**
```
User: "Tell me about quantum physics"
AI: "I'm specifically designed to help with CRUD operations on this user management system. 
    I can't help with that topic. Feel free to ask about managing users!"
```

---

## 🔐 **Security Notes**

1. **Never commit `.env`** to version control
2. **Use Supabase Row-Level Security** (RLS) for production
3. **Validate all user inputs** on the backend
4. **Limit AI context** to prevent information leakage
5. **Use HTTPS** in production
6. **Implement rate limiting** for the `/chat` endpoint

---

## 📞 **Support & Resources**

- **Ollama**: https://ollama.ai
- **Mistral Model**: https://mistral.ai
- **Flask**: https://flask.palletsprojects.com
- **Supabase**: https://supabase.io/docs
- **Troubleshooting**: Check console logs in Flask (`[CHAT]` prefix)

---

## ✨ **Future Enhancements**

- [ ] Add conversation history/memory
- [ ] Implement user authentication
- [ ] Add more database tables and queries
- [ ] Create custom AI personality
- [ ] Implement chat persistence
- [ ] Add analytics/logging
- [ ] Deploy to cloud (Vercel, Railway, etc.)
- [ ] Add voice input for chat
- [ ] Implement AI response caching

---

**Happy coding! 🎉**
