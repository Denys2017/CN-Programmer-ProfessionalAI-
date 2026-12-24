# CN Programmer Professional AI — pacchetto sorgenti v1.0

## Cosa contiene
- App web/PWA responsive per Android e PC.
- Chat AI con modalità tecnico esperto + insegnante.
- Invio di immagini e PDF al modello per analisi visiva.
- Dettatura e lettura vocale tramite funzioni del browser/telefono.
- Profilo X/Z e generazione ISO lineare dimostrativa, esportazione `.NC`.
- Scheda macchina Doosan PUMA 3100LM / FANUC 0i-TF / X-Z-C / torretta 12 stazioni.
- Backend Node.js che custodisce la chiave API.
- Configurazione Capacitor e workflow GitHub Actions per compilare APK senza PC.

## Importante: stato del progetto
Questo è un **prototipo integrato e sorgente di partenza**, non un software CNC industriale validato.
La generazione ISO incorporata è volutamente limitata a un profilo lineare dimostrativo. Non implementa ancora cicli G71/G70 completi, gole, filettature, compensazione utensile completa o simulazione collisioni. Questi moduli richiedono sviluppo e test specifici sulla configurazione reale della macchina.
L'AI non certifica il codice e non può comandare la macchina. Ogni programma deve essere verificato da un programmatore qualificato, simulato e provato con le procedure di sicurezza dell'officina.

## 1) Installare l'app come PWA senza PC
Pubblica la cartella `web` su un hosting HTTPS (ad esempio GitHub Pages o un hosting statico). Apri l'indirizzo con Chrome su Android, menu ⋮ → **Installa app** / **Aggiungi a schermata Home**.
La PWA funziona offline per l'interfaccia, ma le funzioni AI richiedono rete e server AI configurato.

## 2) Attivare l'AI
1. Crea un progetto server con la cartella `server`.
2. Installa le dipendenze con `npm install` nella cartella `server`.
3. Configura sul provider di hosting le variabili:
   - `OPENAI_API_KEY` = chiave API OpenAI (mai inserirla nell'app Android o nel repository)
   - `OPENAI_MODEL_ECONOMY` = modello economico disponibile nel tuo progetto API
   - `OPENAI_MODEL_VISION` = modello con supporto immagini/file disponibile
   - `OPENAI_MODEL_PREMIUM` = modello più capace disponibile
4. Avvia con `npm start`; il server espone `/health` e `/api/chat`.
5. Nell'app → Impostazioni, inserisci l'URL HTTPS del server AI e salva.

**Costi:** l'uso API è fatturato separatamente dall'abbonamento ChatGPT. Imposta limiti di spesa/uso nella piattaforma API. I nomi dei modelli di esempio in `.env.example` vanno verificati e modificati secondo quelli effettivamente abilitati nel tuo account.

## 3) Creare APK usando solo il telefono Android
La compilazione avviene sui server GitHub Actions, non sul telefono. Occorre un account GitHub e connessione Internet.

1. Accedi a GitHub e crea un repository vuoto, ad esempio `cn-programmer-ai`.
2. Nel repository usa **Add file → Upload files** e carica `CN_Programmer_Professional_AI.zip` (il pacchetto sorgenti scaricato).
3. Crea il file `.github/workflows/build-apk.yml` nel repository e incolla il contenuto del file `build-apk.yml` incluso nel pacchetto. Se la cartella `.github/workflows` non esiste, scrivi il percorso completo nel nome del nuovo file.
4. Vai in **Actions**, seleziona **Build Android APK**, premi **Run workflow**.
5. Quando il workflow termina con successo, apri la relativa esecuzione e scarica l'artifact `CN-Programmer-Professional-AI-debug-apk`.
6. Estrai lo ZIP dell'artifact sul telefono e installa `app-debug.apk`. Android potrebbe chiedere di autorizzare l'installazione da quella sorgente.

Se GitHub non mostra Actions, abilita Actions nelle impostazioni del repository. Il primo build può richiedere alcuni minuti.

## 4) Collegamenti utili
- OpenAI API quickstart: https://developers.openai.com/api/docs/quickstart
- GitHub Actions: https://docs.github.com/actions
- Capacitor Android: https://capacitorjs.com/docs/android

## 5) Note di sicurezza e privacy
- Non committare `.env`, chiavi API o dati cliente.
- Il backend di esempio applica rate limiting e limiti di payload, ma per uso reale multiutente va aggiunta autenticazione, quote per utente, log minimizzati e policy di conservazione.
- Disegni e conversazioni inviati al provider AI vengono trasmessi online; non caricare disegni riservati senza autorizzazione aziendale.
- Le funzioni vocali dipendono dal browser e dal supporto del dispositivo.
- La PWA e l'APK condividono la stessa interfaccia web. Il backend AI resta un servizio separato online.
