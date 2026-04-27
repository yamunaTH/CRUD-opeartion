const API = "";

// AI Status tracking
let aiStatus = "checking";
let aiInitialized = false;

// Check AI health on page load
document.addEventListener('DOMContentLoaded', function() {
    fetchUsers();
    checkAIHealth();
});

// Check if Ollama and Mistral are running
async function checkAIHealth() {
    try {
        const res = await fetch(`${API}/ai-health`);
        const data = await res.json();
        
        aiStatus = data.status;
        
        if (data.status === "ready") {
            aiInitialized = true;
            console.log("✅ AI is ready to chat");
            updateAIChatMessage("Ready! I'm your TinyLlama-powered DB assistant. Ask me anything about the users!");
        } else if (data.status === "initializing") {
            console.log("⏳ AI is initializing - downloading TinyLlama model...");
            updateAIChatMessage("⏳ Downloading TinyLlama model... This may take a few minutes. Please wait.");
            // Retry in 10 seconds
            setTimeout(checkAIHealth, 10000);
        } else {
            console.error("❌ AI Error:", data.message);
            updateAIChatMessage(`❌ Error: ${data.message}. Make sure Ollama is running.`);
        }
    } catch (error) {
        aiStatus = "error";
        console.error("❌ Cannot reach AI service:", error);
        updateAIChatMessage("❌ Cannot connect to AI service. Is Ollama running?");
    }
}

function updateAIChatMessage(message) {
    const chatMessages = document.getElementById('chat-messages');
    // Remove existing status messages
    const existingMessages = chatMessages.querySelectorAll('.ai-message');
    if (existingMessages.length === 0) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message ai-message';
        msgDiv.textContent = message;
        chatMessages.appendChild(msgDiv);
    } else {
        existingMessages[0].textContent = message;
    }
}
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Fetch and display all users
async function fetchUsers() {
    try {
        const res = await fetch(`${API}/users`);
        const data = await res.json();

        let container = document.getElementById("userList");
        let count = document.getElementById("userCount");

        if (!Array.isArray(data) || data.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <p>No users found. Add one to get started!</p>
                </div>
            `;
            count.textContent = "0 users";
            return;
        }

        container.innerHTML = "";
        data.forEach(user => {
            const userItem = document.createElement('div');
            userItem.className = 'user-item';
            userItem.innerHTML = `
                <div class="user-info">
                    <div class="user-name"><i class="fas fa-user-circle"></i> ${escapeHtml(user.name)}</div>
                    <div class="user-email"><i class="fas fa-envelope"></i> ${escapeHtml(user.email)}</div>
                </div>
                <div class="user-actions">
                    <button class="btn btn-edit" onclick="editUser(${user.id}, '${escapeHtml(user.name)}', '${escapeHtml(user.email)}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-delete" onclick="deleteUser(${user.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            `;
            container.appendChild(userItem);
        });

        count.textContent = `${data.length} user${data.length !== 1 ? 's' : ''}`;
    } catch (error) {
        showToast('Error loading users', 'error');
        console.error('Error:', error);
    }
}

// Add new user
async function addUser() {
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();

    if (!name || !email) {
        showToast('Please fill in all fields', 'error');
        return;
    }

    if (!isValidEmail(email)) {
        showToast('Please enter a valid email', 'error');
        return;
    }

    try {
        const res = await fetch(`${API}/add`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email })
        });

        console.log('Response status:', res.status);
        
        const text = await res.text();
        console.log('Raw response:', text);
        
        let responseData;
        try {
            responseData = JSON.parse(text);
        } catch (e) {
            console.error('JSON parse error:', e);
            console.error('Failed to parse response:', text);
            showToast(`Backend error: ${text || 'No response data'}`, 'error');
            return;
        }

        if (res.ok || res.status === 201) {
            document.getElementById("name").value = '';
            document.getElementById("email").value = '';
            showToast('User added successfully!', 'success');
            fetchUsers();
        } else {
            const errorMsg = responseData.error || 'Error adding user';
            showToast(errorMsg, 'error');
            console.error('Error response:', responseData);
        }
    } catch (error) {
        showToast('Network error: ' + error.message, 'error');
        console.error('Fetch error:', error);
    }
}

// Delete user
async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user?')) {
        return;
    }

    try {
        const res = await fetch(`${API}/delete/${id}`, {
            method: "DELETE"
        });

        if (res.ok) {
            showToast('User deleted successfully!', 'success');
            fetchUsers();
        } else {
            showToast('Error deleting user', 'error');
        }
    } catch (error) {
        showToast('Error deleting user', 'error');
        console.error('Error:', error);
    }
}

// Edit user (populate form)
function editUser(id, name, email) {
    document.getElementById("name").value = name;
    document.getElementById("email").value = email;
    document.getElementById("name").focus();
    showToast('Update the details and click Add to save changes', 'success');
}

// Email validation
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// --- AI Chatbot Logic ---

function toggleChat() {
    const chatBody = document.getElementById('chat-body');
    const icon = document.getElementById('chat-toggle-icon');
    
    if (chatBody.classList.contains('show')) {
        chatBody.classList.remove('show');
        icon.className = 'fas fa-chevron-up';
    } else {
        chatBody.classList.add('show');
        icon.className = 'fas fa-chevron-down';
    }
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

async function sendChatMessage() {
    const inputField = document.getElementById('chat-input');
    const message = inputField.value.trim();
    if (!message) return;

    // Check if AI is initialized
    if (aiStatus !== "ready") {
        showToast(`AI is not ready yet. Status: ${aiStatus}`, 'error');
        return;
    }

    // Clear input
    inputField.value = '';

    const chatMessages = document.getElementById('chat-messages');

    // Add user message to UI
    const userMsgDiv = document.createElement('div');
    userMsgDiv.className = 'message user-message';
    userMsgDiv.textContent = message;
    chatMessages.appendChild(userMsgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Add typing indicator
    const typingDiv = document.createElement('div');
    typingDiv.className = 'typing-indicator';
    typingDiv.id = 'typing-indicator';
    typingDiv.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> TinyLlama is thinking...';
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    try {
        const res = await fetch(`${API}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });

        const data = await res.json();
        
        // Remove typing indicator
        const typingEl = document.getElementById('typing-indicator');
        if (typingEl) typingEl.remove();

        // Add AI response to UI
        const aiMsgDiv = document.createElement('div');
        aiMsgDiv.className = 'message ai-message';
        
        if (res.ok) {
            // Format basic markdown-like text if any (bold, newlines)
            let formattedText = escapeHtml(data.response)
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\n/g, '<br>');
            aiMsgDiv.innerHTML = formattedText;
        } else {
            aiMsgDiv.textContent = data.error || 'Sorry, I encountered an error.';
            aiMsgDiv.style.color = '#e74c3c';
        }
        
        chatMessages.appendChild(aiMsgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;

    } catch (error) {
        console.error('Chat error:', error);
        const typingEl = document.getElementById('typing-indicator');
        if (typingEl) typingEl.remove();
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'message ai-message';
        errorDiv.textContent = 'Network error communicating with AI.';
        errorDiv.style.color = '#e74c3c';
        chatMessages.appendChild(errorDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

// Load users on page load
document.addEventListener('DOMContentLoaded', fetchUsers);