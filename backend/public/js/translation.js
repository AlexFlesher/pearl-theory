/* Machine Translation */
const languageSelect = document.getElementById("language-select");
const translationStatus = document.getElementById("translation-status");
const originalTexts = new WeakMap();
const translationCache = new Map();

let translationTimer;
let translating = false;
let translationPending = false;

function getTranslatableNodes() {
    const nodes = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

    while (walker.nextNode()) {
        const node = walker.currentNode;
        const parent = node.parentElement;

        if (!parent || parent.closest("script, style, svg, .profile-menu, [translate='no']")) {
            continue;
        }

        if (node.nodeValue.trim() !== "") {
            nodes.push(node);
        }
    }

    for (const element of document.querySelectorAll("[aria-label], [placeholder]")) {
        if (element.closest(".profile-menu, [translate='no']")) {
            continue;
        }

        for (const attribute of ["aria-label", "placeholder"]) {
            if (element.hasAttribute(attribute)) {
                nodes.push(element.getAttributeNode(attribute));
            }
        }
    }

    return nodes;
}

async function translatePage() {
    if (translating) {
        translationPending = true;
        return;
    }

    translating = true;
    const language = languageSelect.value;

    try {
        const nodes = getTranslatableNodes();
        const missing = new Set();

        for (const node of nodes) {
            let saved = originalTexts.get(node);

            if (!saved || node.nodeValue !== saved.displayed) {
                saved = {
                    original: node.nodeValue,
                    displayed: node.nodeValue
                };
                originalTexts.set(node, saved);
            }

            const text = saved.original.trim();

            if (language !== "EN" && /\p{L}/u.test(text)) {
                const key = language + ":" + text;

                if (!translationCache.has(key)) {
                    missing.add(text);
                }
            }
        }

        const texts = Array.from(missing);

        if (texts.length > 0) {
            translationStatus.textContent = "Translating...";
        }

        // Translate up to 50 strings per request.
        for (let i = 0; i < texts.length; i += 50) {
            const batch = texts.slice(i, i + 50);

            const response = await fetch("/api/translate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    texts: batch,
                    language: language
                })
            });

            if (!response.ok) {
                throw new Error("Translation request failed.");
            }

            const translations = await response.json();

            for (let j = 0; j < batch.length; j++) {
                translationCache.set(language + ":" + batch[j], translations[j]);
            }
        }

        // Do not apply an outdated translation after switching languages.
        if (language !== languageSelect.value) {
            return;
        }

        for (const node of nodes) {
            const saved = originalTexts.get(node);

            if (node.nodeValue !== saved.displayed) {
                continue;
            }

            let text = saved.original;
            const key = language + ":" + text.trim();

            if (language !== "EN" && translationCache.has(key)) {
                text = text.replace(text.trim(), () => translationCache.get(key));
            }

            saved.displayed = text;

            if (node.nodeValue !== text) {
                node.nodeValue = text;
            }
        }

        document.documentElement.lang = language.toLowerCase();
        translationStatus.textContent = "";
    } catch (error) {
        translationStatus.textContent = "Translation is temporarily unavailable.";
        console.error(error);
    } finally {
        translating = false;

        if (translationPending) {
            translationPending = false;
            scheduleTranslation();
        }
    }
}

function scheduleTranslation() {
    clearTimeout(translationTimer);
    translationTimer = setTimeout(translatePage, 200);
}

languageSelect.addEventListener("change", function () {
    localStorage.setItem("kiosk-language", languageSelect.value);
    scheduleTranslation();
});

document.getElementById("reset-accessibility").addEventListener("click", function () {
    languageSelect.value = "EN";
    localStorage.removeItem("kiosk-language");
    scheduleTranslation();
});

// Translate new content created by the cart, quiz and other features.
const translationObserver = new MutationObserver(function (changes) {
    if (languageSelect.value === "EN" && document.documentElement.lang === "en") {
        return;
    }

    for (const change of changes) {
        let element = change.target;

        if (element.nodeType === Node.TEXT_NODE) {
            element = element.parentElement;
        }

        if (element && !element.closest("[translate='no'], .profile-menu")) {
            scheduleTranslation();
            break;
        }
    }
});

translationObserver.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["aria-label", "placeholder"]
});

languageSelect.value = localStorage.getItem("kiosk-language") || "EN";
scheduleTranslation();