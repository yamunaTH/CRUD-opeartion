from flask import Flask, request, jsonify, render_template
import requests
import os
from dotenv import load_dotenv
from ai_helper import build_system_prompt, generate_ai_response, ensure_model_exists

load_dotenv()

# Set up paths for templates and static folders
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
app = Flask(__name__, 
            template_folder=os.path.join(BASE_DIR, 'templates'),
            static_folder=os.path.join(BASE_DIR, 'static'))

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("⚠️  WARNING: SUPABASE_URL or SUPABASE_KEY not found in .env file!")
    print("Please create a .env file with your Supabase credentials")

HEADERS = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json"
}

TABLE = "users"

@app.route("/")
def home():
    return render_template("index.html")

# Health Check & AI Initialization
@app.route("/ai-health", methods=["GET"])
def ai_health():
    """Check if Ollama and Mistral model are available"""
    try:
        # Check if Ollama is running
        ollama_res = requests.get("http://127.0.0.1:11434/api/tags", timeout=5)
        
        if ollama_res.status_code != 200:
            return jsonify({
                "status": "error",
                "message": "Ollama is not responding. Please start Ollama with: ollama serve",
                "ollama_running": False
            }), 503
        
        # Check if TinyLlama model is available
        model_ready = ensure_model_exists("tinyllama")
        
        if model_ready:
            return jsonify({
                "status": "ready",
                "message": "AI is ready to chat",
                "ollama_running": True,
                "model": "tinyllama"
            }), 200
        else:
            return jsonify({
                "status": "initializing",
                "message": "Downloading TinyLlama model... This may take a few minutes",
                "ollama_running": True,
                "model": "tinyllama"
            }), 200
            
    except requests.exceptions.ConnectionError:
        return jsonify({
            "status": "error",
            "message": "Cannot connect to Ollama. Start it with: ollama serve",
            "ollama_running": False
        }), 503
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e),
            "ollama_running": False
        }), 500

# CREATE
@app.route("/add", methods=["POST"])
def add_user():
    try:
        data = request.json
        print(f"[ADD USER] Received data: {data}")
        
        res = requests.post(
            f"{SUPABASE_URL}/rest/v1/{TABLE}",
            headers=HEADERS,
            json=data
        )
        
        print(f"[ADD USER] Supabase response status: {res.status_code}")
        print(f"[ADD USER] Supabase response: {res.text}")
        
        if res.status_code not in [200, 201]:
            return jsonify({"error": f"Supabase error: {res.text}"}), res.status_code
        
        return jsonify(res.json()), 201
    
    except Exception as e:
        print(f"[ADD USER] Exception: {str(e)}")
        return jsonify({"error": str(e)}), 500

# READ
@app.route("/users", methods=["GET"])
def get_users():
    try:
        res = requests.get(
            f"{SUPABASE_URL}/rest/v1/{TABLE}",
            headers=HEADERS
        )
        
        print(f"[GET USERS] Supabase response status: {res.status_code}")
        
        if res.status_code != 200:
            print(f"[GET USERS] Error response: {res.text}")
            return jsonify([]), 200
        
        return jsonify(res.json()), 200
    
    except Exception as e:
        print(f"[GET USERS] Exception: {str(e)}")
        return jsonify([]), 200

# UPDATE
@app.route("/update/<id>", methods=["PUT"])
def update_user(id):
    data = request.json
    res = requests.patch(
        f"{SUPABASE_URL}/rest/v1/{TABLE}?id=eq.{id}",
        headers=HEADERS,
        json=data
    )
    return jsonify(res.json())

# DELETE
@app.route("/delete/<id>", methods=["DELETE"])
def delete_user(id):
    res = requests.delete(
        f"{SUPABASE_URL}/rest/v1/{TABLE}?id=eq.{id}",
        headers=HEADERS
    )
    return jsonify({"message": "Deleted"})
# AI CHAT - Using Ollama Mistral
@app.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.json
        user_message = data.get("message", "").strip()
        
        if not user_message:
            return jsonify({"error": "Message is required"}), 400

        if len(user_message) > 500:
            return jsonify({"error": "Message too long. Maximum 500 characters."}), 400

        print(f"[CHAT] User message: {user_message}")

        # Fetch current users from Supabase for context
        try:
            db_res = requests.get(
                f"{SUPABASE_URL}/rest/v1/{TABLE}",
                headers=HEADERS,
                timeout=5
            )
            current_users = db_res.json() if db_res.status_code == 200 else []
            print(f"[CHAT] Current users in DB: {len(current_users)} users")
        except Exception as db_error:
            print(f"[CHAT] Warning: Could not fetch users from DB: {str(db_error)}")
            current_users = []

        # Build system prompt with real-time database context
        system_prompt = build_system_prompt(current_users)

        # Generate AI response using Ollama TinyLlama
        success, response = generate_ai_response(
            user_message=user_message,
            system_prompt=system_prompt,
            model_name="tinyllama",
            temperature=0.5  # Lower temperature for more focused answers
        )

        if success:
            print(f"[CHAT] AI Response generated successfully")
            return jsonify({"response": response}), 200
        else:
            print(f"[CHAT] AI Error: {response}")
            return jsonify({"error": response}), 500

    except Exception as e:
        print(f"[CHAT] Exception: {str(e)}")
        return jsonify({"error": f"Chat error: {str(e)}"}), 500

if __name__ == "__main__":
    app.run(debug=True)