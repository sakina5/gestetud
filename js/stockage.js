// stockage.js – version 1 : localStorage (remplacée par IndexedDB à l’étape 6)
const CLE = 'gestetu-etudiants';
const lireTout = () => JSON.parse(localStorage.getItem(CLE) ?? '[]');
const ecrireTout = (liste) => localStorage.setItem(CLE, JSON.stringify(liste));
/** Premier lancement : on charge le jeu de données de départ. */
export async function initialiser() {
if (localStorage.getItem(CLE) === null) ecrireTout(await (await fetch('donnees.json')).json());
}
export async function tous() { return lireTout(); }
export async function enregistrer(e) {
ecrireTout([...lireTout().filter((x) => x.matricule !== e.matricule), e]);
}
export async function supprimer(matricule) {
ecrireTout(lireTout().filter((x) => x.matricule !== matricule))};