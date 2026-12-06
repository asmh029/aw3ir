/*
store.js
Script pour gérer la liste de contacts en JSON

Pour ajouter un contact : contactStore.add(_name, _firsname, _date, _adress, _mail);
Pour récupérer la liste : contactStore.getList();
Pour tout effacer       : contactStore.reset();
*/
var contactStore = (function () {
    // variable privée
    let contactListString = localStorage.getItem("contactList");
    var contactList = contactListString ? JSON.parse(contactListString) : [];

    // On expose ces fonctions via une interface, en cachant l'implémentation du module
    return {
        add: function (_name, _firsname, _date, _adress, _mail) {
            var contact = {
                name: _name,
                firstname: _firsname,
                date: _date,
                adress: _adress,
                mail: _mail,
            };
            // ajout du contact à la liste
            contactList.push(contact);

            // persistance de la liste dans la base de données locale du navigateur
            localStorage.setItem("contactList", JSON.stringify(contactList));

            return contactList;
        },

        reset: function () {
            localStorage.removeItem("contactList");
            // on vide aussi la liste en mémoire, sinon elle serait réécrite au prochain ajout
            contactList = [];

            return contactList;
        },

        getList: function () {
            return contactList;
        },
    };
})();
