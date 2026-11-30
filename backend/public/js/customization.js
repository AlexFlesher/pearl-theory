/* Shared drink customization */
function displayCustomizationOptions(button, form) {
    const modifiers = button.dataset.modifiers.split(",");

    for (const group of form.querySelectorAll(".modifier-options")) {
        const modifier = group.dataset.modifier;
        let levels = ["None", "Add"];
        let defaultLevel = "None";

        if (modifiers.includes(modifier)) {
            levels = ["Light", "Regular", "Extra"];
            defaultLevel = "Regular";
        }

        group.innerHTML = "";

        for (const level of levels) {
            const label = document.createElement("label");
            const input = document.createElement("input");
            const span = document.createElement("span");

            input.type = "radio";
            input.name = modifier;
            input.value = level;
            input.checked = level === defaultLevel;
            span.textContent = level;

            label.appendChild(input);
            label.appendChild(span);
            group.appendChild(label);
        }
    }
}

function getCustomizationChoice(form) {
    const changes = [];

    for (const input of form.querySelectorAll("input:checked")) {
        if (input.value !== "Regular" && input.value !== "None") {
            changes.push(`${input.value} ${input.name}`);
        }
    }

    return changes.join(", ");
}