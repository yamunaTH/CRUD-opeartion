# 🔧 **Troubleshooting Checklist**

Use this checklist to diagnose and fix issues quickly.

---

## ✓ **Pre-Launch Checklist**

Before starting the app, verify:

- [ ] **Python installed** - `python --version` (should be 3.8+)
- [ ] **Virtual environment created** - `venv` folder exists
- [ ] **Dependencies installed** - `pip list | grep flask`
- [ ] **`.env` file created** - Edit with your Supabase credentials
- [ ] **Supabase credentials correct** - Test in `.env`
- [ ] **Ollama installed** - `ollama --version`
- [ ] **Ollama service running** - `ollama serve` in a terminal

---

## 🔍 **Common Issues & Solutions**

### **1️⃣ App Won't Start**

**Error:** `ModuleNotFoundError: No module named 'flask'`

**Solution:**
```bash
# Activate virtual environment
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

---

### **2️⃣ Cannot Connect to Supabase**

**Error:** `"Supabase error: 404"` or `"Invalid API key"`

**Solution:**
```bash
# Check your .env file has:
1. SUPABASE_URL=https://your-project.supabase.co (correct URL format)
2. SUPABASE_KEY=eyJ0... (correct anon key)

# Verify credentials:
- Go to Supabase Dashboard
- Click Settings > API
- Copy exact URL and anon key
- Restart Flask app
```

**Test connection:**
```bash
# Run this in Python:
import requests
headers = {"apikey": "YOUR_KEY"}
res = requests.get("https://YOUR_URL/rest/v1/users", headers=headers)
print(res.status_code)  # Should be 200
```

---

### **3️⃣ Cannot Connect to Ollama**

**Error:** `"Cannot connect to Ollama"` or `"Connection refused"`

**Solution:**

```bash
# Check if Ollama is running:
curl http://127.0.0.1:11434/api/tags

# If fails: Start Ollama
ollama serve

# Check it responds:
curl http://127.0.0.1:11434/api/tags
# Should return: {"models":[...]}
```

**On Windows:**
```bash
# If ollama command not found, add to PATH:
# 1. Find Ollama installation (usually C:\Users\YourUser\AppData\Local\Programs\Ollama)
# 2. Add to PATH environment variable
# 3. Restart terminal
```

---

### **4️⃣ Mistral Model Not Found**

**Error:** `"Model mistral not found"` or takes forever to download

**Solution:**

```bash
# Check available models
ollama list

# Download Mistral manually
ollama pull mistral

# Wait for completion (first time = 4GB download)
```

**Using alternative model:**
```python
# Edit ai_helper.py:
DEFAULT_MODEL = "llama2"  # Instead of "mistral"

# Download it:
# ollama pull llama2
```

---

### **5️⃣ Chat Widget Not Showing**

**Issue:** Chat widget missing from page

**Solution:**

```bash
# Check browser console (F12 > Console)
# Look for JavaScript errors

# Verify files exist:
# ✓ static/script.js
# ✓ static/style.css
# ✓ templates/index.html

# Check Flask is serving static files:
curl http://127.0.0.1:5000/static/script.js
# Should return JavaScript code
```

---

### **6️⃣ Chat Not Responding**

**Issue:** Typing in chat but no response

**Check:**

```bash
# 1. Is Ollama running?
curl http://127.0.0.1:11434/api/tags

# 2. Is Mistral downloaded?
ollama list

# 3. Check Flask logs for errors
# Look for [CHAT] messages in console

# 4. Try simple request:
curl -X POST http://127.0.0.1:5000/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello"}'

# Should return JSON response
```

---

### **7️⃣ Slow AI Responses**

**Issue:** Takes 30+ seconds to get response

**This is normal first time**, but can optimize:

```python
# In ai_helper.py, reduce context/tokens:
"num_ctx": 1024,      # From 2048
"num_predict": 256,   # From 512
"temperature": 0.3,   # Lower = faster
```

**Or use smaller model:**
```bash
ollama pull neural-chat  # Smaller than Mistral
# Edit ai_helper.py: DEFAULT_MODEL = "neural-chat"
```

---

### **8️⃣ Port Already in Use**

**Error:** `"Address already in use"` on port 5000

**Solution:**

**Option 1: Stop other service**
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill it
taskkill /PID <PID> /F
```

**Option 2: Use different port**
```python
# In app.py, at the bottom:
if __name__ == "__main__":
    app.run(debug=True, port=5001)  # Changed from 5000
```

---

### **9️⃣ AI Answering Off-Topic Questions**

**Issue:** AI talks about non-CRUD topics

**Solution:**

Make system prompt stricter:

```python
# In ai_helper.py, in build_system_prompt():
system_prompt = f"""...existing...

## STRICT RULES:
- ONLY answer about CRUD operations
- If off-topic: Say "I can only help with CRUD operations"
- Do NOT provide other information
"""
```

Or add validation:
```python
# In app.py, after getting response:
crud_keywords = ["user", "database", "add", "delete", "edit"]
if not any(kw in response.lower() for kw in crud_keywords):
    response = "Please ask about CRUD operations."
```

---

### **🔟 Database Empty / Users Not Showing**

**Issue:** Add user works but list is empty

**Solution:**

```bash
# 1. Check users table exists in Supabase
# Dashboard > Tables > users (should exist)

# 2. Check table has correct columns:
# id, name, email (at minimum)

# 3. Try adding via API directly:
curl -X GET "https://YOUR_URL/rest/v1/users" \
  -H "apikey: YOUR_KEY"

# Should return: []  or  [{...user data...}]

# 4. If empty, add test user:
curl -X POST "https://YOUR_URL/rest/v1/users" \
  -H "apikey: YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com"}'
```

---

## 🧪 **Diagnostic Tests**

### **Test 1: CRUD Works**
```bash
# Add user
curl -X POST http://127.0.0.1:5000/add \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com"}'

# Should return user object
```

### **Test 2: AI Health**
```bash
curl http://127.0.0.1:5000/ai-health

# Should return: {"status":"ready",...}
```

### **Test 3: Chat Works**
```bash
curl -X POST http://127.0.0.1:5000/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"How many users?"}'

# Should return: {"response":"..."}
```

---

## 📋 **Debug Checklist**

When something breaks, go through this:

- [ ] Is Python virtual environment activated?
- [ ] Are all dependencies installed?
- [ ] Is `.env` file properly configured?
- [ ] Is Ollama service running? (`ollama serve`)
- [ ] Is Flask app running? (`python app.py`)
- [ ] Check browser console for JavaScript errors (F12)
- [ ] Check Flask console for [CHAT] error messages
- [ ] Try direct API tests with curl
- [ ] Check file permissions (can Flask read files?)
- [ ] Try restarting everything

---

## 💾 **Log Files to Check**

### **Flask Console Output**
```
Look for lines starting with: [CHAT], [ADD USER], [GET USERS]
These show what's happening
```

### **Browser Console**
```
Open: F12 > Console tab
Look for red errors
Check network tab for failed requests
```

### **Ollama Logs**
```
Running in terminal: ollama serve
Shows model loading and API calls
```

---

## 🆘 **Still Stuck?**

1. **Read the docs** - Check `README.md`, `QUICK_START.md`
2. **Check error message** - Read it carefully, often says what's wrong
3. **Restart everything** - Close terminals, apps, restart
4. **Check file syntax** - Look for typos in `.env` or code
5. **Try minimal test** - Use curl to test APIs directly
6. **Check requirements** - Ensure Python 3.8+, Ollama installed

---

**Most issues are configuration-related. Double-check your `.env` and Ollama setup!**
