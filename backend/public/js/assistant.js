/* Personal Assistant */
const assistantDialog = document.getElementById("assistant-dialog");
const assistantForm = document.getElementById("assistant-form");
const assistantInput = document.getElementById("assistant-input");
const assistantMessages = document.getElementById("assistant-messages");
const assistantSend = document.getElementById("assistant-send");
const assistantStatus = document.getElementById("assistant-status");

document.getElementById("assistant-button").addEventListener("click", function () {
    assistantDialog.showModal();
    assistantInput.focus();
});

document.getElementById("close-assistant").addEventListener("click", function () {
    assistantDialog.close();
});

function addAssistantMessage(message, className) {
    const paragraph = document.createElement("p");

    paragraph.className = className;
    paragraph.textContent = message;
    paragraph.setAttribute("translate", "no");

    assistantMessages.appendChild(paragraph);
    assistantMessages.scrollTop = assistantMessages.scrollHeight;
}

assistantForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const message = assistantInput.value.trim();

    if (message === "" || assistantSend.disabled) {
        return;
    }

    addAssistantMessage(message, "assistant-user");

    assistantInput.value = "";
    assistantSend.disabled = true;
    assistantStatus.textContent = "Thinking...";

    try {
        const response = await fetch("/api/assistant", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message: message,
                language: document.getElementById("language-select").value
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        addAssistantMessage(data.reply, "assistant-reply");
        assistantStatus.textContent = "";
    } catch (error) {
        assistantStatus.textContent = "The assistant is temporarily unavailable.";
    } finally {
        assistantSend.disabled = false;

        if (assistantDialog.open) {
            assistantInput.focus();
        }
    }
});