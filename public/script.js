const chatArea = document.getElementById("chatArea");

const userInput = document.getElementById("userInput");

const sendBtn = document.getElementById("sendBtn");

const newChatBtn = document.getElementById("newChatBtn");

const clearChatBtn = document.getElementById("clearChatBtn");

const welcomeScreen = document.getElementById("welcomeScreen");

let previousInteractionId = null;


// Add message to chat

function addMessage(text, sender) {

    const messageDiv = document.createElement("div");

    messageDiv.className = "message";

    const avatar = document.createElement("div");

    avatar.className = `message-avatar ${
        sender === "user" ? "user-avatar" : "bot-avatar"
    }`;

    avatar.textContent = sender === "user" ? "P" : "AI";

    const content = document.createElement("div");

    content.className = "message-content";

    const label = document.createElement("div");

    label.className = "message-label";

    label.textContent = sender === "user" ? "You" : "DSA Buddy";

    const messageText = document.createElement("div");

    messageText.className = "message-text";

    // Safe text rendering
    messageText.textContent = text;

    content.appendChild(label);
    content.appendChild(messageText);

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);

    chatArea.appendChild(messageDiv);

    chatArea.scrollTop = chatArea.scrollHeight;

    return messageText;
}


// Show typing indicator

function showTyping() {

    const typingDiv = document.createElement("div");

    typingDiv.className = "message";

    typingDiv.id = "typingIndicator";

    typingDiv.innerHTML = `
        <div class="message-avatar bot-avatar">AI</div>

        <div class="message-content">
            <div class="message-label">DSA Buddy</div>
            <div class="typing">Thinking...</div>
        </div>
    `;

    chatArea.appendChild(typingDiv);

    chatArea.scrollTop = chatArea.scrollHeight;
}


// Remove typing indicator

function removeTyping() {

    const typing = document.getElementById("typingIndicator");

    if (typing) {
        typing.remove();
    }
}


// Send message

async function sendMessage(message = null) {

    const text = (message || userInput.value).trim();

    if (!text || sendBtn.disabled) return;

    welcomeScreen.style.display = "none";

    addMessage(text, "user");

    userInput.value = "";

    userInput.style.height = "auto";

    sendBtn.disabled = true;

    showTyping();

    try {

        const response = await fetch("/api/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                message: text,

                previousInteractionId: previousInteractionId

            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong");
        }

        previousInteractionId = data.interactionId;

        removeTyping();

        addMessage(data.reply || "No response received.", "bot");

    }

    catch (error) {

        removeTyping();

        addMessage(
            "Sorry! " + error.message,
            "bot"
        );

    }

    finally {

        sendBtn.disabled = false;

        userInput.focus();

    }

}


// Send button

sendBtn.addEventListener("click", () => {
    sendMessage();
});


// Enter to send

userInput.addEventListener("keydown", (e) => {

    if (e.key === "Enter" && !e.shiftKey) {

        e.preventDefault();

        sendMessage();

    }

});


// Auto resize textarea

userInput.addEventListener("input", () => {

    userInput.style.height = "auto";

    userInput.style.height =
        Math.min(userInput.scrollHeight, 120) + "px";

});


// Suggested questions

document.querySelectorAll(".suggestion").forEach(button => {

    button.addEventListener("click", () => {

        sendMessage(button.dataset.question);

    });

});


// New Chat

function resetChat() {

    chatArea.innerHTML = "";

    chatArea.appendChild(welcomeScreen);

    welcomeScreen.style.display = "block";

    previousInteractionId = null;

    userInput.value = "";

}

newChatBtn.addEventListener("click", resetChat);

clearChatBtn.addEventListener("click", resetChat);