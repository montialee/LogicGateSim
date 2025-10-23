# Simulatore di Circuiti Logici

Un simulatore interattivo di circuiti logici basato su web, che permette di creare, connettere e simulare porte logiche in tempo reale.

## Caratteristiche

### Porte Logiche Supportate
- **AND** - Output vero solo se entrambi gli input sono veri
- **OR** - Output vero se almeno un input è vero
- **NOT** - Inverte l'input
- **NAND** - NOT AND (output falso solo se entrambi gli input sono veri)
- **NOR** - NOT OR (output vero solo se entrambi gli input sono falsi)
- **XOR** - OR Esclusivo (output vero se gli input sono diversi)
- **XNOR** - NOT XOR (output vero se gli input sono uguali)

### Input/Output
- **INPUT** - Interruttore cliccabile per impostare valori di input (0/1)
- **OUTPUT** - LED che visualizza il risultato del circuito

## Come Usare

### Aggiungere Porte
1. Clicca su una delle porte logiche nella barra laterale
2. La porta apparirà al centro del canvas
3. Ripeti per aggiungere più porte

### Posizionare le Porte
1. Clicca e trascina una porta per spostarla
2. Posiziona le porte dove desideri sul canvas

### Connettere le Porte
1. Clicca sul pin di output (cerchio a destra) di una porta
2. Poi clicca sul pin di input (cerchio a sinistra) della porta destinazione
3. Apparirà un filo che connette le due porte

### Impostare i Valori di Input
1. Aggiungi una o più porte INPUT al canvas
2. Clicca sugli INPUT per alternare tra 0 (rosso) e 1 (verde)

### Simulare il Circuito
1. Costruisci il tuo circuito connettendo porte INPUT, porte logiche e OUTPUT
2. Imposta i valori degli INPUT
3. Clicca sul pulsante **"Simula Circuito"**
4. Il simulatore propaga i segnali attraverso il circuito
5. I fili cambiano colore:
   - **Verde** per valore 1 (vero)
   - **Rosso** per valore 0 (falso)
   - **Grigio** per valore non definito

### Eliminare Elementi
1. Clicca sul pulsante **"Modalità Elimina"** (diventa rosso)
2. Clicca su qualsiasi porta o filo per eliminarlo
3. Clicca di nuovo sul pulsante per uscire dalla modalità elimina

### Cancellare Tutto
1. Clicca sul pulsante **"Cancella Tutto"**
2. Conferma l'operazione
3. Il canvas verrà completamente pulito

## Esempi di Circuiti

### Circuito AND Semplice
1. Aggiungi 2 INPUT
2. Aggiungi 1 porta AND
3. Aggiungi 1 OUTPUT
4. Connetti entrambi gli INPUT ai due ingressi della porta AND
5. Connetti l'output della porta AND all'OUTPUT
6. Simula con diverse combinazioni di input

### Half Adder (Semisommatore)
1. Aggiungi 2 INPUT (A e B)
2. Aggiungi 1 porta XOR per la somma (S)
3. Aggiungi 1 porta AND per il riporto (C)
4. Aggiungi 2 OUTPUT
5. Connetti A e B a entrambe le porte
6. Connetti XOR al primo OUTPUT (somma)
7. Connetti AND al secondo OUTPUT (riporto)

### Full Adder (Sommatore Completo)
Combina due half adder con una porta OR per creare un sommatore completo a 3 input.

## Tecnologie Utilizzate

- **HTML5** - Struttura della pagina
- **CSS3** - Styling e layout responsivo
- **JavaScript (ES6+)** - Logica del simulatore
- **Canvas API** - Rendering grafico dei circuiti

## Struttura del Progetto

```
LogicGateSim/
├── index.html          # Pagina principale
├── style.css           # Fogli di stile
├── simulator.js        # Logica del simulatore
└── README.md          # Documentazione
```

## Architettura del Codice

### Classi Principali

#### `LogicGateSimulator`
Classe principale che gestisce:
- Inizializzazione del canvas
- Gestione degli eventi mouse
- Rendering del circuito
- Simulazione della propagazione dei segnali

#### `LogicGate`
Classe base per tutte le porte logiche con:
- Proprietà: posizione, tipo, dimensioni, numero di input/output
- Metodi: disegno, calcolo output, gestione pin

#### `NotGate`
Estende `LogicGate` per la porta NOT (1 input)

#### `InputGate`
Interruttore interattivo per impostare valori di input

#### `OutputGate`
Display LED per visualizzare i risultati

### Algoritmo di Simulazione

1. **Reset**: Tutti gli output (eccetto INPUT) vengono resettati a `null`
2. **Propagazione Iterativa**:
   - Per ogni porta, raccoglie i valori dagli input connessi
   - Calcola l'output basandosi sulla logica della porta
   - Se l'output cambia, marca che è necessaria un'altra iterazione
3. **Convergenza**: Continua fino a quando non ci sono più cambiamenti o raggiunge il limite di iterazioni (100)

Questo algoritmo gestisce circuiti complessi con feedback e propagazione multi-livello.

## Browser Supportati

- Chrome/Edge (versione recente)
- Firefox (versione recente)
- Safari (versione recente)
- Opera (versione recente)

## Limitazioni Note

- Il simulatore non gestisce cicli con feedback perpetui
- Massimo 100 iterazioni per la simulazione
- Non supporta ritardi temporali (simulazione istantanea)

## Sviluppi Futuri

Possibili miglioramenti:
- [ ] Salvataggio/caricamento di circuiti (JSON export/import)
- [ ] Porte logiche personalizzate
- [ ] Circuiti integrati (IC) predefiniti
- [ ] Modalità step-by-step per la simulazione
- [ ] Tabelle di verità automatiche
- [ ] Ottimizzazione booleana
- [ ] Temi di colore personalizzabili
- [ ] Tutorial interattivi

## Licenza

Questo progetto è open source e disponibile sotto licenza MIT.

## Contribuire

Contributi, issues e feature requests sono benvenuti!

## Autore

Creato con Claude Code - Simulatore di Circuiti Logici
