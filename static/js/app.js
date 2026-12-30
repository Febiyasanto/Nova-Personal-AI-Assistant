
const $ = (id) => document.getElementById(id);

const sections = {
    chat: {
        title: "AI Assistant",
        subtitle: "Your personal AI companion, ready to help."
    },
    notes: {
        title: "My Notes",
        subtitle: "Capture your thoughts and ideas."
    },
    tasks: {
        title: "My Tasks",
        subtitle: "Organize your day and stay productive."
    },
    summarizer: {
        title: "Text Summarizer",
        subtitle: "Turn long text into clear summaries."
    }
};

function showMessage(message) {
    alert(message);
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        headers: { "Content-Type": "application/json" },
        ...options
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
    }

    return data;
}

/* Navigation */
document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => {
        const section = button.dataset.section;

        document.querySelectorAll(".nav-item").forEach((item) => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        document.querySelectorAll(".content-section").forEach((item) => {
            item.classList.remove("active");
        });

        const target = $(`${section}-section`);
        if (target) target.classList.add("active");

        $("page-title").textContent = sections[section]?.title || "Nova";
        $("page-subtitle").textContent = sections[section]?.subtitle || "";

        if (section === "notes") loadNotes();
        if (section === "tasks") loadTasks();
    });
});

/* Chat */
function addChatMessage(role, message) {
    const container = $("chat-messages");

    const welcome = container.querySelector(".welcome-message");
    if (welcome) welcome.remove();

    const wrapper = document.createElement("div");
    wrapper.className = `message ${role === "user" ? "user" : "assistant"}`;

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = role === "user" ? "ðŸ‘¤" : "âœ¨";

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.textContent = message;

    wrapper.append(avatar, bubble);
    container.appendChild(wrapper);
    container.scrollTop = container.scrollHeight;
}

async function loadChat() {
    try {
        const data = await apiRequest("/api/chat");

        $("chat-messages").replaceChildren();

        if (!data.messages || data.messages.length === 0) {
            const welcome = document.createElement("div");
            welcome.className = "welcome-message";

            const emoji = document.createElement("div");
            emoji.className = "welcome-emoji";
            emoji.textContent = "âœ¨";

            const heading = document.createElement("h2");
            heading.textContent = "Hello! I'm Nova.";

            const description = document.createElement("p");
            description.textContent =
                "Your personal AI assistant. Ask me questions, brainstorm ideas, or get help with your work.";

            welcome.append(emoji, heading, description);
            $("chat-messages").appendChild(welcome);
            return;
        }

        data.messages.forEach((message) => {
            addChatMessage(message.role, message.message);
        });
    } catch (error) {
        showMessage("Unable to load chat: " + error.message);
    }
}

async function sendChatMessage(message) {
    const text = message.trim();
    if (!text) return;

    addChatMessage("user", text);
    $("chat-input").value = "";
    $("send-button").disabled = true;

    const typing = document.createElement("div");
    typing.className = "typing-indicator";
    typing.textContent = "Nova is thinking...";
    $("chat-messages").appendChild(typing);

    try {
        const data = await apiRequest("/api/chat", {
            method: "POST",
            body: JSON.stringify({ message: text })
        });

        typing.remove();
        addChatMessage("assistant", data.response);

        if ($("voice-response")?.checked) {
            speak(data.response);
        }
    } catch (error) {
        typing.remove();
        addChatMessage(
            "assistant",
            "Sorry, I couldn't process that. " + error.message
        );
    } finally {
        $("send-button").disabled = false;
        $("chat-input").focus();
    }
}

$("chat-form").addEventListener("submit", (event) => {
    event.preventDefault();
    sendChatMessage($("chat-input").value);
});

$("clear-chat").addEventListener("click", async () => {
    if (!confirm("Clear your entire chat history?")) return;

    try {
        await apiRequest("/api/chat", { method: "DELETE" });
        await loadChat();
    } catch (error) {
        showMessage(error.message);
    }
});

/* Voice */
function speak(text) {
    if (!("speechSynthesis" in window)) {
        showMessage("Speech output is not supported in this browser.");
        return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
}

$("voice-input").addEventListener("click", () => {
    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        showMessage("Voice input is not supported. Try Google Chrome.");
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;

    recognition.onresult = (event) => {
        $("chat-input").value = event.results[0][0].transcript;
        $("chat-input").focus();
    };

    recognition.onerror = () => {
        showMessage("Voice recognition failed. Please try again.");
    };

    recognition.start();
});

/* Notes */
function renderNotes(notes) {
    const container = $("notes-list");
    container.replaceChildren();

    if (!notes.length) {
        container.innerHTML =
            '<div class="empty-state">No notes yet. Create your first note!</div>';
        return;
    }

    notes.forEach((note) => {
        const card = document.createElement("article");
        card.className = "item-card";

        const title = document.createElement("h3");
        title.textContent = note.title;

        const content = document.createElement("p");
        content.textContent = note.content;

        const actions = document.createElement("div");
        actions.className = "item-actions";

        const date = document.createElement("small");
        date.textContent = new Date(note.created_at).toLocaleDateString();

        const remove = document.createElement("button");
        remove.className = "delete-button";
        remove.textContent = "Delete";
        remove.addEventListener("click", () => deleteNote(note.id));

        actions.append(date, remove);
        card.append(title, content, actions);
        container.appendChild(card);
    });
}

async function loadNotes() {
    try {
        const data = await apiRequest("/api/notes");
        renderNotes(Array.isArray(data) ? data : (data.notes || []));
    } catch (error) {
        showMessage(error.message);
    }
}

$("note-form").addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = $("note-title").value.trim();
    const content = $("note-content").value.trim();

    if (!title || !content) return;

    try {
        await apiRequest("/api/notes", {
            method: "POST",
            body: JSON.stringify({ title, content })
        });

        $("note-form").reset();
        loadNotes();
    } catch (error) {
        showMessage(error.message);
    }
});

async function deleteNote(id) {
    if (!confirm("Delete this note?")) return;

    try {
        await apiRequest(`/api/notes/${id}`, { method: "DELETE" });
        loadNotes();
    } catch (error) {
        showMessage(error.message);
    }
}

/* Tasks */
function renderTasks(tasks) {
    const container = $("tasks-list");
    container.replaceChildren();

    if (!tasks.length) {
        container.innerHTML =
            '<div class="empty-state">No tasks yet. Add a task to get started!</div>';
        return;
    }

    tasks.forEach((task) => {
        const card = document.createElement("article");
        card.className = "item-card";

        const heading = document.createElement("h3");
        heading.className = task.completed ? "task-completed" : "";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = Boolean(task.completed);
        checkbox.addEventListener("change", () => {
            toggleTask(task.id, checkbox.checked);
        });

        heading.append(checkbox, document.createTextNode(task.title));

        const actions = document.createElement("div");
        actions.className = "item-actions";

        const status = document.createElement("small");
        status.textContent = task.completed ? "Completed" : "Pending";

        const remove = document.createElement("button");
        remove.className = "delete-button";
        remove.textContent = "Delete";
        remove.addEventListener("click", () => deleteTask(task.id));

        actions.append(status, remove);
        card.append(heading, actions);
        container.appendChild(card);
    });
}

async function loadTasks() {
    try {
        const data = await apiRequest("/api/tasks");
        renderTasks(Array.isArray(data) ? data : (data.tasks || []));
    } catch (error) {
        showMessage(error.message);
    }
}

$("task-form").addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = $("task-title").value.trim();
    if (!title) return;

    try {
        await apiRequest("/api/tasks", {
            method: "POST",
            body: JSON.stringify({ title })
        });

        $("task-form").reset();
        loadTasks();
    } catch (error) {
        showMessage(error.message);
    }
});

async function toggleTask(id, completed) {
    try {
        await apiRequest(`/api/tasks/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ completed })
        });

        loadTasks();
    } catch (error) {
        showMessage(error.message);
    }
}

async function deleteTask(id) {
    if (!confirm("Delete this task?")) return;

    try {
        await apiRequest(`/api/tasks/${id}`, { method: "DELETE" });
        loadTasks();
    } catch (error) {
        showMessage(error.message);
    }
}

/* Text Summarizer */
$("summary-form").addEventListener("submit", async (event) => {
    event.preventDefault();

    const text = $("summary-input").value.trim();

    if (!text) {
        showMessage("Please enter some text to summarize.");
        return;
    }

    const button = $("summary-button");
    const result = $("summary-result");

    button.disabled = true;
    button.textContent = "Summarizing...";
    result.hidden = false;
    result.style.display = "block";
    result.textContent = "Nova is preparing your summary...";

    try {
        const data = await apiRequest("/api/summary", {
            method: "POST",
            body: JSON.stringify({ text })
        });

        result.textContent = data.summary;
    } catch (error) {
        result.textContent = "Unable to summarize: " + error.message;
    } finally {
        button.disabled = false;
        button.textContent = "âœ¦ Summarize Text";
    }
});

/* Start Application */
document.addEventListener("DOMContentLoaded", () => {
    loadChat();
});


