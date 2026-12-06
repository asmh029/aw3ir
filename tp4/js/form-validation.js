// Fonction de validation d'email
function validateEmail(email) {
    const re =
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
}

// Protège un texte avant de l'insérer dans du HTML
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// Affiche la modal avec un titre et un contenu HTML
function showModal(title, bodyHtml) {
    document.querySelector(".modal-title").textContent = title;
    document.querySelector(".modal-body").innerHTML = bodyHtml;
    const myModal = new bootstrap.Modal(document.getElementById("myModal"));
    myModal.show();
}

// Marque un champ comme valide / invalide (classes Bootstrap)
function setValidity(selector, isValid) {
    const input = document.querySelector(selector);
    input.classList.toggle("is-invalid", !isValid);
    input.classList.toggle("is-valid", isValid);
}

// Affiche le nombre de caractères saisis à côté du champ (temps réel)
function calcNbChar(id) {
    const input = document.querySelector(`#${id}`);
    const countElement = input.closest(".row").querySelector("[data-count]");
    countElement.textContent = input.value.length + " car.";
}

// Affiche les contacts enregistrés dans le tableau HTML
function displayContactList() {
    const contactListString = localStorage.getItem("contactList");
    const contactList = contactListString ? JSON.parse(contactListString) : [];
    const tbody = document.querySelector("table tbody");
    tbody.innerHTML = "";

    for (const contact of contactList) {
        const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.adress)}`;
        const mailUrl = `mailto:${encodeURIComponent(contact.mail)}`;
        tbody.innerHTML += `<tr>
            <td>${escapeHtml(contact.name)}</td>
            <td>${escapeHtml(contact.firstname)}</td>
            <td>${escapeHtml(contact.date)}</td>
            <td><a href="${mapsUrl}" target="_blank">${escapeHtml(contact.adress)}</a></td>
            <td><a href="${mailUrl}">${escapeHtml(contact.mail)}</a></td>
        </tr>`;
    }
}

// Remet le formulaire à zéro (champs, styles et compteurs)
function clearForm() {
    document.querySelector("form").reset();
    for (const id of ["name", "firstname", "birthday", "address", "email"]) {
        const input = document.querySelector(`#${id}`);
        input.classList.remove("is-valid", "is-invalid");
        calcNbChar(id);
    }
    document.querySelector("#map").innerHTML = "";
}

window.onload = function () {
    // ce code est exécuté une fois que toute la page est téléchargée par le navigateur
    console.log("DOM ready!");
    displayContactList();

    document.querySelector("form").addEventListener("submit", function (event) {
        event.preventDefault();
        console.log("form submitted!");

        const name = document.querySelector("#name").value.trim();
        const firstname = document.querySelector("#firstname").value.trim();
        const birthday = document.querySelector("#birthday").value;
        const address = document.querySelector("#address").value.trim();
        const email = document.querySelector("#email").value.trim();

        const errors = [];

        // Champs texte : 5 caractères minimum
        const nameOk = name.length >= 5;
        const firstnameOk = firstname.length >= 5;
        const addressOk = address.length >= 5;
        if (!nameOk) errors.push("Le nom doit contenir au moins 5 caractères.");
        if (!firstnameOk) errors.push("Le prénom doit contenir au moins 5 caractères.");
        if (!addressOk) errors.push("L'adresse postale doit contenir au moins 5 caractères.");

        // Date de naissance : renseignée et pas dans le futur
        let birthdayOk = false;
        if (birthday === "") {
            errors.push("La date de naissance est obligatoire.");
        } else if (new Date(birthday).getTime() > Date.now()) {
            errors.push("La date de naissance ne peut pas être dans le futur.");
        } else {
            birthdayOk = true;
        }

        // Email bien formaté
        const emailOk = validateEmail(email);
        if (!emailOk) errors.push("L'adresse mail n'est pas valide.");

        // Retour visuel sur chaque champ
        setValidity("#name", nameOk);
        setValidity("#firstname", firstnameOk);
        setValidity("#birthday", birthdayOk);
        setValidity("#address", addressOk);
        setValidity("#email", emailOk);

        if (errors.length > 0) {
            const list = errors.map((e) => `<li>${escapeHtml(e)}</li>`).join("");
            showModal("Formulaire incorrect", `<ul class="mb-0">${list}</ul>`);
            return;
        }

        // Formulaire valide : ajout du contact, mise à jour du tableau, remise à zéro du formulaire
        contactStore.add(name, firstname, birthday, address, email);
        displayContactList();
        clearForm();
    });

    // Bouton GPS : demande la position et affiche la carte
    document.querySelector("#gps").addEventListener("click", function (event) {
        event.preventDefault();
        getLocation();
    });

    // Bouton Reset : vide la liste des contacts
    document.querySelector("#reset").addEventListener("click", function (event) {
        event.preventDefault();
        contactStore.reset();
        displayContactList();
    });
};
