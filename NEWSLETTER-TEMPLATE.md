# Template Newsletter K-Claims

Modello per le prossime newsletter. L'ultima inviata (v6) è in fondo come esempio.

## Dove si modifica

- `public/news.js` → voce nell'array `window.KC_NEWS`.
- `public/i18n.js` → `news.updateTitle` (titolo della modale, es. `✧ K-Claims Update ♡`).
- Il titolo **non** va nel `body`: la modale usa `news.updateTitle`.
- La firma **non** va nel `body`: usa il campo `signature`, viene mostrata a destra in corsivo.

## Struttura voce

```js
{
  version: 7,
  date: "YYYY-MM-DD",
  body: {
    it: `...`,
    en: `...`,
  },
  signature: {
    it: "With love, Satu ☆",
    en: "With love, Satu ☆",
  },
}
```

## Markdown supportato

- `**grassetto**`, `*corsivo*`, `~~barrato~~`
- `[testo](https://link)` (solo link `http(s)`/`mailto`)
- liste con `-` o `1.`
- titoli con `##` / `###`
- citazioni con `>`
- codice inline con `` `codice` ``
- separatore `---` (dentro il body; **non** prima della firma)
- paragrafi separati da riga vuota

## Struttura consigliata del body

```markdown
Grazie a ...

**☆ Titolo sezione**

Testo della sezione.

**☆ Altro titolo**

Altro testo.

Grazie ancora ...
```

Poi la firma va nel campo `signature`, non nel body.

---

## Ultima newsletter inviata (v6)

### IT

```markdown
Grazie a tuttə quellə che stanno provando K-Claims in questi giorni! Anche solo dare un'occhiata è già di grande aiuto. Questo aggiornamento nasce anche dai vostri test, quindi un piccolo grazie a voi (｡•̀ᴗ-)✧

**☆ Cataloghi con un nuovo look**

Tabelle più comode con ricerca e ordinamento, modifica tramite finestra dedicata e un bel pulsante **+ Aggiungi** in alto. I pulsanti Salva/Elimina su ogni riga sono ufficialmente andati in pensione. Rest in peace.

**☆ Form claim più smart**

Gruppo, Comeback e GOM ora si selezionano da un menu a tendina. Manca qualcosa? Un link ti porta direttamente ai Cataloghi per aggiungerlo. Niente più campi da compilare a mano e piccoli drammi esistenziali.

**☆ GOM più accessibili**

L'handle Instagram è ora un link diretto nella tabella. Il mercato parallelo ringrazia ♡

**☆ Form claim riordinato**

Claimed e Batch filled sono ora in cima, mentre ogni pagamento mostra importo e data sulla stessa riga. Finalmente un po' di ordine nel caos (´｡• ᵕ •｡`)

**☆ Gruppi e follow**

Nella finestra di modifica dei gruppi nei Cataloghi trovi ora una spiegazione: senza follow, il gruppo non comparirà nei menu a tendina dei claim. Meno sorprese, più chiarezza!

**☆ Modale claim riorganizzata**

Ora è divisa in sezioni: Dettagli, Stato, Membri e quantità, Pagamenti e Altro. Meno scroll infinito, più chiarezza. We love to see it.

**☆ Sezione Supporto aggiornata**

Ora su desktop trovi le istruzioni e gli oggetti da usare, mentre su mobile resta il form compilabile. Bug, idee e suggerimenti sono sempre benvenuti, anche quelli scritti alle 3 di notte.

**☆ Cataloghi più comodi da mobile**

Meno colonne e una visualizzazione più leggibile. Finalmente il pollice può rilassarsi ♡

Grazie ancora per essere qui e per aiutarmi a rendere K-Claims sempre più comodo da usare!
```

Firma: `With love, Satu ☆`

### EN

```markdown
Thanks to everyone who's been trying out K-Claims lately! Even just taking a quick look helps a lot. This update is also the result of your testing, so a little thank-you goes to all of you (｡•̀ᴗ-)✧

**☆ Catalogs got a glow-up**

More convenient tables with search and sorting, editing through a dedicated modal, and a shiny new **+ Add** button at the top. The Save/Delete buttons on every row have officially retired. Rest in peace.

**☆ Smarter claim forms**

Group, Comeback and GOM are now dropdown menus. Missing something? A link takes you straight to Catalogs so you can add it. No more typing everything manually or having tiny existential crises.

**☆ GOMs made easier to reach**

Instagram handles are now direct links in the table. The parallel market says thank you ♡

**☆ Claim form makeover**

Claimed and Batch filled have moved to the top, and each payment now shows its amount and date on the same row. Finally, some order in the chaos (´｡• ᵕ •｡`)

**☆ Groups and follows**

The group editing modal in Catalogs now explains that unfollowed groups won't appear in the claim dropdown menus. Fewer surprises, more clarity!

**☆ Claim modal reorganized**

Now split into sections: Details, Status, Members & quantities, Payments and Other. Less endless scrolling, more clarity. We love to see it.

**☆ Support section updated**

On desktop you'll now find the instructions and the subjects to use, while on mobile the form is still available. Bugs, ideas and suggestions are always welcome, even the ones submitted at 3am.

**☆ Catalogs are now more mobile-friendly**

Fewer columns and an easier-to-read layout. Your thumb can finally take a break ♡

Thanks again for being here and helping me make K-Claims better and easier to use!
```

Firma: `With love, Satu ☆`

> Nota: nella versione personale la sezione Supporto può essere “Nuova sezione Supporto” con il testo relativo; per il pubblico usare “Sezione Supporto aggiornata”.
