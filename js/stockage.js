// stockage.js – version 2 : IndexedDB (même interface qu’à l’étape 2, plus les notes)
import { ouvrirBase, req, fin, lireTout, ecrire, compter, parIndex, importer } from './db.js';
let db;
export async function initialiser() {
db = await ouvrirBase('gestetu', 2, (db, ancienne) => {
if (ancienne < 1) { // version 1 : les étudiants
const s = db.createObjectStore('etudiants', { keyPath: 'matricule' });
s.createIndex('par_filiere', 'filiere');
s.createIndex('par_nom', 'nom');
}
if (ancienne < 2) { // version 2 : les notes
const n = db.createObjectStore('notes', { keyPath: ['matricule', 'matiere'] });
n.createIndex('par_etudiant', 'matricule');
}
});
if ((await compter(db, 'etudiants')) === 0) { // reprise des données de l’étape 2
const anciens = JSON.parse(localStorage.getItem('gestetu-etudiants') ?? 'null');
await importer(db, 'etudiants', anciens ?? await (await fetch('donnees.json')).json());
localStorage.removeItem('gestetu-etudiants');
}
}

export const tous = () => lireTout(db, 'etudiants');
export const enregistrer = (e) => ecrire(db, 'etudiants', e);
export const notesDe = (matricule) => parIndex(db, 'notes', 'par_etudiant', matricule);
export const toutesLesNotes = () => lireTout(db, 'notes');
export const enregistrerNote = (note) => ecrire(db, 'notes', note);
/** Supprime l’étudiant ET ses notes dans une seule transaction (tout ou rien). */
export async function supprimer(matricule) {
const tx = db.transaction(['etudiants', 'notes'], 'readwrite');
tx.objectStore('etudiants').delete(matricule);
const notes = tx.objectStore('notes');
for (const cle of await req(notes.index('par_etudiant').getAllKeys(matricule))) notes.delete(cle);
await fin(tx);
}
export async function exporter() {
return { version: 1, etudiants: await tous(), notes: await toutesLesNotes() };
}
export async function importerTout(sauvegarde) {
await importer(db, 'etudiants', sauvegarde.etudiants);
await importer(db, 'notes', sauvegarde.notes);
}