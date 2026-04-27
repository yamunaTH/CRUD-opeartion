# 🚀 Quick Start Guide

## 1️⃣ **First-Time Setup** (5 minutes)

### **Option A: Using setup.bat (Windows)**
```bash
setup.bat
```

### **Option B: Manual Setup**
```bash
# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

---

## 2️⃣ **Configuration**

### **Create `.env` file** (in project root):
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key-here
```

**Get your credentials from:**
- Supabase Dashboard > Settings > API > Copy URL and anon key

---

## 3️⃣ **Start Ollama** (in a new terminal)

```bash
ollama serve
```

Wait until you see:
```
Listening on 127.0.0.1:11434
```

**First time?** It will automatically download Mistral (~4GB) on first use.

---

## 4️⃣ **Run the App** (in another terminal)

```bash
# Activate venv first if not already active
venv\Scripts\activate

# Run Flask
python app.py
```

You should see:
```
 * Running on http://127.0.0.1:5000
```

---

## 5️⃣ **Open in Browser**

Visit: **http://127.0.0.1:5000**

---

## 📋 **What You Can Do**

### **Add Users:**
1. Enter name and email in the form
2. Click "Add User"
3. See it appear in the list

### **Chat with AI:**
1. Click the "DB Assistant" widget (bottom right)
2. Ask questions about your users
3. AI responds with relevant info from the database

### **Example Questions:**
- "How many users are in the database?"
- "What is the email of user John?"
- "Tell me about all users"

---

## ⚠️ **Common Issues**

| Issue | Solution |
|-------|----------|
| "Cannot connect to Ollama" | Run `ollama serve` in another terminal |
| "Supabase error" | Check `.env` file has correct URL and key |
| "Module not found" | Run `pip install -r requirements.txt` |
| "Port 5000 in use" | Change in app.py: `app.run(port=5001)` |

---

## 📂 **Project Files**

- **app.py** - Flask backend with all endpoints
- **ai_helper.py** - AI/Ollama utilities
- **static/script.js** - Frontend logic
- **templates/index.html** - HTML interface
- **requirements.txt** - Python dependencies
- **.env** - Your secret credentials

---

## 🎯 **Next: Customize**

Edit these for your needs:

1. **Change AI model** in `ai_helper.py`:
   ```python
   DEFAULT_MODEL = "llama2"  # or "neural-chat"
   ```

2. **Adjust AI response style** in `ai_helper.py`:
   ```python
   "temperature": 0.3,  # Lower = more focused
   ```

3. **Add more database context** in `ai_helper.py`:
   Edit the `build_system_prompt()` function

---

**All set! Start creating and chatting! 🎉**
