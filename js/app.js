// app.js – contrôleur de l’interface
import { FILIERES, valider, rechercher, trier } from "./etudiants.js";
import * as stockage from "./stockage.js";
const $ = (selecteur) => document.querySelector(selecteur);
let etudiants = [];
function remplirFilieres(select) {
for (const [code, libelle] of Object.entries(FILIERES)) select.add(new Option(libelle, code));
}
function creerCarte(e) { // aucun innerHTML : protection contre le XSS
const li = document.createElement("li");
li.className = "carte";
li.dataset.matricule = e.matricule;
const nom = document.createElement("strong");
nom.textContent = `${e.nom} ${e.prenom}`;
const infos = document.createElement("small");
infos.textContent = `${e.matricule} · ${FILIERES[e.filiere]}`;
const bouton = document.createElement("button");
bouton.className = "supprimer";
bouton.textContent = "Supprimer";
bouton.setAttribute("aria-label", `Supprimer ${e.nom} ${e.prenom}`);
li.append(nom, infos, bouton);
return li;
}

function afficher() {
const visibles = trier(rechercher(etudiants, $("#recherche").value, $("#filtre-filiere").value));
$("#liste").replaceChildren(...visibles.map(creerCarte));
$("#compteur").textContent = `${visibles.length} étudiant(s)`;
}
async function recharger() {
etudiants = await stockage.tous();
afficher();
}
$("#formulaire").addEventListener("submit", async (ev) => {
ev.preventDefault(); // pas de rechargement de la page
const e = Object.fromEntries(new FormData(ev.target));
e.matricule = e.matricule.trim().toUpperCase();
e.nom = e.nom.trim().toUpperCase();
const erreurs = valider(e);
if (etudiants.some((x) => x.matricule === e.matricule)) erreurs.push("Ce matricule existe déjà");
$("#erreur").textContent = erreurs.join(" · ");
if (erreurs.length) return;
await stockage.enregistrer(e);
ev.target.reset();
await recharger();
});

$("#liste").addEventListener("click", async (ev) => { // délégation d'événements
const bouton = ev.target.closest("button.supprimer");
if (!bouton) return;
const matricule = bouton.closest("li").dataset.matricule;
if (confirm(`Supprimer l'étudiant ${matricule} ?`)) {
await stockage.supprimer(matricule);
await recharger();
}
});
$("#recherche").addEventListener("input", afficher);
$("#filtre-filiere").addEventListener("change", afficher);
remplirFilieres($("#filtre-filiere"));
remplirFilieres($("#formulaire select[name=filiere]"));
await stockage.initialiser(); // await au niveau du module
await recharger();

// --- Étape 3 : installation
let invitation = null;
window.addEventListener("beforeinstallprompt", (ev) => {
ev.preventDefault(); // on garde l'invitation pour plus tard
invitation = ev;
$("#installer").hidden = false;
});
$("#installer").addEventListener("click", async () => {
invitation.prompt();
await invitation.userChoice; // 'accepted' ou 'dismissed'
invitation = null;
$("#installer").hidden = true;
});
window.addEventListener("appinstalled", () => { $("#installer").hidden = true; });
const modeInstalle = matchMedia("(display-mode: standalone)").matches;
document.body.classList.toggle("installee", modeInstalle);

// --- Étape 4 : service worker et mises à jour
if ("serviceWorker" in navigator) {
navigator.serviceWorker.register('sw.js').then((reg) => {
const proposer = (sw) => {
$("#maj").hidden = false;
$("#maj button").onclick = () => sw.postMessage("activer");
};
if (reg.waiting && navigator.serviceWorker.controller) proposer(reg.waiting);
reg.addEventListener("updatefound", () => {
const nouveau = reg.installing;
nouveau.addEventListener("statechange", () => {
if (nouveau.state === "installed" && navigator.serviceWorker.controller) proposer(nouveau);
});
});
});
let dejaRecharge = !navigator.serviceWorker.controller; // 1re visite : pas de rechargement
navigator.serviceWorker.addEventListener("controllerchange", () => {
if (!dejaRecharge) { dejaRecharge = true; location.reload(); }
});
}