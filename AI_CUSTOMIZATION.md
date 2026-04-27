# 🤖 **AI Customization Guide**

## **Understanding the AI System Prompt**

The AI behavior is controlled by the **system prompt** which is generated in `ai_helper.py`.

### **Current System Prompt** (simplified):
```
You are an assistant for a CRUD User Management application.
Your ONLY purpose is to answer questions about this specific CRUD operation project.
If a user asks about anything else, politely decline.

Current users in database: [user data here]

Answer the user's question based on these guidelines.
```

---

## 🎯 **Customization Options**

### **1. Change AI Personality**

Edit `ai_helper.py` in the `build_system_prompt()` function:

**Before:**
```python
system_prompt = f"""You are an intelligent assistant for a CRUD..."""
```

**After (e.g., Friendly tone):**
```python
system_prompt = f"""You are a helpful and friendly assistant for a CRUD..."""
```

---

### **2. Add More Context Information**

Modify `generate_ai_response()` to include additional context:

```python
# In app.py chat() function, before calling generate_ai_response():

# Get database statistics
db_stats = {
    "total_users": len(current_users),
    "emails": [user.get("email") for user in current_users],
}

# Pass to prompt
system_prompt = build_system_prompt(current_users)
system_prompt += f"\nDatabase Statistics: {db_stats}"
```

---

### **3. Restrict AI Responses to CRUD Topics Only**

The system already has domain restriction. To make it **stricter**:

**Option A: In `ai_helper.py`**
```python
def build_system_prompt(current_users_data):
    system_prompt = f"""CRITICAL: You MUST ONLY answer questions about:
    1. User management (adding, viewing, editing, deleting)
    2. Database queries about users
    3. Help using the CRUD interface
    
    ANYTHING ELSE: Respond with "I can only help with CRUD operations."
    ..."""
```

**Option B: Add stricter validation**
```python
# In app.py, after getting AI response:
if not validate_crud_context(response):
    response = "Please ask me about CRUD operations instead."
```

---

### **4. Change Temperature (Response Style)**

In `app.py` chat() function:

```python
# Lower = more focused & deterministic
success, response = generate_ai_response(
    user_message=user_message,
    system_prompt=system_prompt,
    temperature=0.3  # More focused
)
```

**Temperature Guide:**
- **0.1-0.3**: Very focused, factual
- **0.5**: Balanced
- **0.7-1.0**: Creative, varied

---

### **5. Change Maximum Response Length**

In `ai_helper.py`, modify `generate_ai_response()`:

```python
response = requests.post(
    f"{OLLAMA_API_URL}/api/generate",
    json={
        "model": model_name,
        "prompt": full_prompt,
        "num_predict": 256,  # Maximum tokens (change from 512)
    }
)
```

---

### **6. Add Custom Instructions for Specific Scenarios**

Edit `build_system_prompt()`:

```python
system_prompt = f"""...existing prompt...

## SPECIAL INSTRUCTIONS:
- If user asks to delete all users: Decline and explain they must delete one by one
- If user asks for passwords: Explain this system doesn't store passwords
- If user asks to export data: Explain they can view it in the interface
"""
```

---

### **7. Change Model**

In `ai_helper.py`:

```python
DEFAULT_MODEL = "mistral"  # Change to:
# "llama2"         - Good general purpose
# "neural-chat"    - Optimized for chat
# "orca-mini"      - Smaller, faster
# "starling-lm"    - High quality
```

Then run:
```bash
ollama pull neural-chat
```

---

## 📊 **Monitor AI Responses**

### **Enable Detailed Logging**

In `app.py`:

```python
@app.route("/chat", methods=["POST"])
def chat():
    # ... existing code ...
    
    # Log the response
    print(f"[CHAT] User: {user_message}")
    print(f"[CHAT] Response: {response}")
    print(f"[CHAT] Length: {len(response)} chars")
```

### **Check Logs for Quality**

```bash
# Run Flask with verbose output
python app.py 2>&1 | tee chat.log
```

---

## 🔒 **Prevent Off-Topic Responses**

### **Method 1: System Prompt Enforcement**
Already implemented - model is instructed to decline off-topic questions.

### **Method 2: Response Validation**
Add in `app.py`:

```python
def is_crud_related(response):
    """Check if response is about CRUD operations"""
    crud_keywords = [
        "user", "database", "add", "delete", "edit",
        "crud", "form", "button", "supabase"
    ]
    return any(kw in response.lower() for kw in crud_keywords)

# In chat() endpoint:
success, response = generate_ai_response(...)
if success and not is_crud_related(response):
    response = "Please ask about CRUD operations instead."
```

### **Method 3: Manual Override**
```python
# If AI gives wrong answer, hardcode response:
if "weather" in user_message.lower():
    return jsonify({"response": "I can only help with CRUD operations."}), 200
```

---

## 🧪 **Test Your Customizations**

### **Test Case 1: On-Topic**
```
Q: "How many users exist?"
Expected: Answer with number
```

### **Test Case 2: Off-Topic**
```
Q: "What's the capital of France?"
Expected: Polite decline
```

### **Test Case 3: Mixed**
```
Q: "Create a user named John and tell me about Python"
Expected: Create user info, decline Python question
```

---

## ⚡ **Performance Tuning**

### **Faster Responses:**
```python
# Reduce context window and prediction length
"num_ctx": 1024,      # From 2048
"num_predict": 256,   # From 512
"temperature": 0.3,   # Lower = faster
```

### **Better Responses:**
```python
# Increase context and prediction length
"num_ctx": 4096,      # Larger context
"num_predict": 1024,  # Longer responses
"temperature": 0.7,   # More creative
```

---

## 📝 **Example Customization: Product Support**

If you want AI to answer product questions instead:

```python
def build_system_prompt(current_users_data):
    system_prompt = f"""You are a customer support AI for our product.
    
    You can help with:
    - User account issues
    - Product features
    - Billing questions
    - Technical support
    
    You cannot help with:
    - General knowledge questions
    - Unrelated topics
    - Competitor products
    
    Current user information: {json.dumps(current_users_data)}
    """
    return system_prompt
```

---

## 🚀 **Advanced: Multi-Model Setup**

Use different models for different types of questions:

```python
def get_best_model_for_query(user_message):
    if "technical" in user_message.lower():
        return "llama2"  # Better for technical
    elif "help" in user_message.lower():
        return "neural-chat"  # Better for support
    else:
        return "mistral"  # Default
```

---

**Happy customizing! 🎉**
