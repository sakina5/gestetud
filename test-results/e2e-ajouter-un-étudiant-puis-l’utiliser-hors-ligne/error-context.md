# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e.spec.js >> ajouter un étudiant puis l’utiliser hors ligne
- Location: tests\e2e.spec.js:3:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.evaluate: Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - banner [ref=e2]:
    - heading "GestÉtu" [level=1] [ref=e3]
    - generic [ref=e4]: 1 étudiant(s)
    - generic [ref=e5]: En ligne
    - button "Exporter" [ref=e6] [cursor=pointer]
    - generic [ref=e7]: Importer
  - status [ref=e8]: Synchronisé à 13:08 (1 envoi(s))
  - navigation "Navigation principale" [ref=e9]:
    - link "Liste" [ref=e10] [cursor=pointer]:
      - /url: /#/liste
    - link "Ajouter" [ref=e11] [cursor=pointer]:
      - /url: /#/ajout
    - link "Statistiques" [ref=e12] [cursor=pointer]:
      - /url: /#/stats
  - main [ref=e13]:
    - generic [ref=e14]:
      - heading "Étudiants" [level=2] [ref=e15]
      - searchbox "Rechercher" [active] [ref=e16]: nkouka
      - combobox "Filtrer par filière" [ref=e17]:
        - option "Toutes les filières" [selected]
        - option "Génie logiciel"
        - option "Réseaux et télécoms"
        - option "Informatique de gestion"
      - list [ref=e18]:
        - listitem [ref=e19] [cursor=pointer]:
          - strong [ref=e20]: NKOUKA Josué
          - generic [ref=e21]: GL3-005 · Génie logiciel
          - button "Supprimer NKOUKA Josué" [ref=e22]: Supprimer
```

# Test source

```ts
  1  | // Test de bout en bout : npm run e2e
  2  | import { test, expect } from "@playwright/test";
  3  | test("ajouter un étudiant puis l’utiliser hors ligne", async ({
  4  |   page,
  5  |   context,
  6  | }) => {
  7  |   await page.goto("./");
  8  |   await expect(page.locator("#liste li")).toHaveCount(8);
  9  |   await page.click('a[href="#/ajout"]');
  10 |   await page.fill("[name=matricule]", "GL3-005");
  11 |   await page.fill("[name=nom]", "Nkouka");
  12 |   await page.fill("[name=prenom]", "Josué");
  13 |   await page.click("#formulaire button[type=submit]");
  14 |   await expect(page.locator("#liste li")).toHaveCount(9);
  15 |   await page.fill("#recherche", "nkouka");
  16 |   await expect(page.locator("#liste li")).toHaveCount(1);
> 17 |   await page.evaluate(() => navigator.serviceWorker.ready); // service worker installé
     |              ^ Error: page.evaluate: Test timeout of 30000ms exceeded.
  18 |   await context.setOffline(true);
  19 |   await page.reload();
  20 |   await expect(page.locator("#liste li")).toHaveCount(9); // données et interface disponibles
  21 |   await expect(page.locator("#reseau")).toHaveText("Hors ligne");
  22 | });
  23 | 
```