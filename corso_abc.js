// Persian Together – il corso, livello 0: l'alfabeto
// Ogni testo in persiano si scrive  فارسی~pronuncia  (la pronuncia in lettere italiane compare accanto nell'app)
// U|icona|titolo dell'unità
// L  = lezione di lettere:  - lettera|nome|come suona|nome scritto in persiano (per la voce)|parola di esempio~pronuncia|significato
// W  = lezione di parole:   - parola~pronuncia|italiano|esempio~pronuncia|traduzione dell'esempio
// P|categoria = lezione di frasi:  - frase~pronuncia|italiano
// G|id|icona|titolo = grammatica:  X spiegazione · ! attenzione · T|etichetta|forma|esempio~pronuncia · U|quando|esempio~pronuncia|traduzione · Q|domanda con ___|giusta;sbagliate|perché
// M|id = «Metti insieme»: - frase~pronuncia|italiano  e  A|domanda~pronuncia|compito|parole che servono|risposta d'esempio~pronuncia
// R|id|icona|titolo = lettura:  E frase~pronuncia · I traduzione · ? domanda|giusta|sbagliate · > domanda|compito|esempio
// D|id dialogo · S|id storia (in extra.js) · V|id mini-verifica · Z|id riepilogo
const CORSO = [];
CORSO[0] = `
U|✍️|Si comincia da destra
G|scrittura|✍️|Come funziona la scrittura persiana
X|Il persiano si scrive da destra a sinistra. Le lettere sono 32 e non esistono maiuscole. Dentro una parola le lettere si uniscono, come nel nostro corsivo: per questo la stessa lettera cambia un po' forma se sta all'inizio, in mezzo o alla fine. La parte che non cambia mai sono i puntini: guarda sempre quelli.
T|Da sola|ب|آب~âb
T|All'inizio|بـ|بابا~bâbâ
T|In mezzo|ـبـ|سبز~sabz
T|Alla fine|ـب|شب~shab
!|Sette lettere non si attaccano mai a quella che viene dopo: ا د ذ ر ز ژ و. Dopo di loro la parola «si spezza», ma è sempre la stessa parola.
Q|Il persiano si legge da ___.|destra a sinistra;sinistra a destra;alto in basso|La scrittura parte da destra, come in arabo.
Q|Per riconoscere una lettera guardo soprattutto ___.|i puntini;la lunghezza;l'altezza|La forma cambia, i puntini restano uguali.
Q|Le lettere maiuscole in persiano ___.|non esistono;si usano per i nomi;si usano a inizio frase|In persiano c'è un solo tipo di lettere.
Q|La lettera ا si attacca alla lettera dopo?|no, mai;sì, sempre;solo a fine parola|ا è una delle sette lettere che non si attaccano a quella dopo.
L
- آ|â|una «a» lunga e scura, quasi «o»|آ|آب~âb|acqua
- ا|alef|regge una vocale a inizio parola; dentro la parola vale «â»|الف|بابا~bâbâ|papà
- ب|be|la «b» di barca, un puntino sotto|بِ|بابا~bâbâ|papà
- پ|pe|la «p» di pane, tre puntini sotto|پِ|پا~pâ|piede
- ت|te|la «t» di tavolo, due puntini sopra|تِ|تاب~tâb|altalena
- ث|se|una «s», tre puntini sopra (rara)|ثِ|ثابت~sâbet|fisso
W
- آب~âb|acqua (âb)|آب سرد~âb-e sard|acqua fredda
- بابا~bâbâ|papà (bâbâ)|بابا خوب است.~bâbâ khub ast|Papà sta bene.
- پا~pâ|piede (pâ)|پای من~pâ-ye man|il mio piede
- تاب~tâb|altalena (tâb)|تاب بزرگ~tâb-e bozorg|una grande altalena
- تب~tab|febbre (tab)|من تب دارم.~man tab dâram|Ho la febbre.
V|abc1
U|🌙|Le lettere più usate
L
- ن|nun|la «n» di nave, un puntino sopra|نون|نان~nân|pane
- م|mim|la «m» di mare|میم|ماه~mâh|luna
- ی|ye|«i» lunga, oppure «y» come in ieri|یِ|بینی~bini|naso
- و|vâv|«v», oppure «u» lunga|واو|توت~tut|gelso
- ه|he|una «h» soffiata; a fine parola di solito si legge «e»|هِ|ماه~mâh|luna
G|vocali|🎵|Le vocali: tre si scrivono, tre no
X|Il persiano ha sei vocali. Le tre lunghe si scrivono sempre: â (ا), i (ی), u (و). Le tre brevi, a – e – o, di solito NON si scrivono: si imparano insieme alla parola. Nei libri per bambini compaiono come segnetti: َ (a) sopra, ِ (e) sotto, ُ (o) sopra.
T|a breve|َ|مَن~man
T|e breve|ِ|پِدَر~pedar
T|o breve|ُ|پُل~pol
T|â lunga|ا|نان~nân
T|i lunga|ی|سیب~sib
T|u lunga|و|توت~tut
!|Per questo in quest'app trovi sempre la pronuncia in lettere italiane. Quando ti senti sicuro puoi nasconderla dalle Impostazioni.
Q|Le vocali brevi a, e, o di solito ___.|non si scrivono;si scrivono con una lettera;si scrivono in rosso|Si scrivono solo le vocali lunghe.
Q|In نان la vocale in mezzo è ___.|â;i;u|ا dentro la parola è una «â» lunga: nân.
Q|In توت la lettera و si legge ___.|u;v;a|Tra due consonanti و è quasi sempre «u»: tut.
Q|Il segnetto ِ sotto la lettera vuol dire ___.|e;a;o|Sotto = e. Sopra inclinato = a. Ricciolo sopra = o.
W
- نان~nân|pane (nân)|نان و آب~nân o âb|pane e acqua
- مامان~mâmân|mamma (mâmân)|مامان من~mâmân-e man|la mia mamma
- ماه~mâh|luna, mese (mâh)|ماه زیبا~mâh-e zibâ|bella luna
- توت~tut|gelso (tut)|توت شیرین~tut-e shirin|gelso dolce
- بینی~bini|naso (bini)|بینی من~bini-ye man|il mio naso
- میوه~mive|frutta (mive)|میوه و آب~mive o âb|frutta e acqua
V|abc2
U|🚪|La famiglia con la pancia e quella corta
L
- ج|jim|la «g» di gelato, un puntino in pancia|جیم|پنج~panj|cinque
- چ|che|la «c» di ciao, tre puntini in pancia|چِ|چای~chây|tè
- ح|he (hotti)|una «h» come ه|حِ|حال~hâl|stato, salute
- خ|khe|come la «ch» tedesca di Bach o la «j» spagnola|خِ|خوب~khub|buono
L
- د|dâl|la «d» di dado|دال|در~dar|porta
- ذ|zâl|una «z» dolce, come la «s» di rosa (rara)|ذال|غذا~ghazâ|cibo
- ر|re|la «r» di rosa|رِ|روز~ruz|giorno
- ز|ze|la «s» di rosa, un puntino sopra|زِ|زن~zan|donna
- ژ|zhe|la «j» francese di jour, tre puntini sopra|ژِ|ژاکت~zhâket|maglione
W
- چای~chây|tè (chây)|چای داغ~chây-e dâgh|tè bollente
- خوب~khub|buono, bene (khub)|خیلی خوب~kheyli khub|molto bene
- در~dar|porta (dar)|در باز است.~dar bâz ast|La porta è aperta.
- روز~ruz|giorno (ruz)|روز خوب~ruz-e khub|una buona giornata
- زن~zan|donna, moglie (zan)|آن زن~ân zan|quella donna
- پنج~panj|cinque (panj)|پنج روز~panj ruz|cinque giorni
- درد~dard|dolore (dard)|درد دارم.~dard dâram|Ho dolore.
V|abc3
U|🍎|I dentini e le lettere tonde
L
- س|sin|la «s» di sole, tre dentini|سین|سیب~sib|mela
- ش|shin|«sc» di sciarpa, tre puntini sopra|شین|شب~shab|notte
- ص|sâd|una «s» come س|صاد|صبح~sobh|mattina
- ض|zâd|la «s» di rosa, come ز|ضاد|مریض~mariz|malato
- ط|tâ|una «t» come ت|طا|طلا~talâ|oro
- ظ|zâ|la «s» di rosa, come ز|ظا|ظهر~zohr|mezzogiorno
G|doppioni|👯|Più lettere, lo stesso suono
X|Molte parole persiane vengono dall'arabo e hanno tenuto le lettere originali. In persiano però i suoni si sono uniti: quattro lettere si leggono «z», tre «s», due «t», due «h». Leggere è facile; per scrivere bisogna ricordare la parola.
T|suono s|س ص ث|سیب~sib
T|suono z|ز ذ ض ظ|زن~zan
T|suono t|ت ط|طلا~talâ
T|suono h|ه ح|صبح~sobh
!|Nel dubbio usa س ز ت ه: sono le più comuni nelle parole persiane.
Q|Le lettere س ص ث si leggono tutte ___.|s;z;t|Sono tre modi di scrivere la «s».
Q|ط si legge come ___.|ت;د;ض|Tutte e due sono una «t».
Q|Quale di queste NON si legge «z»?|ش;ز;ض;ظ|ش è «sc» di sciarpa.
Q|ح si legge come ___.|ه;خ;ج|ح e ه sono la stessa «h» soffiata.
W
- سیب~sib|mela (sib)|سیب سبز~sib-e sabz|mela verde
- شب~shab|notte (shab)|شب بخیر~shab bekheyr|buonanotte
- دوست~dust|amico (dust)|دوست من~dust-e man|il mio amico
- صبح~sobh|mattina (sobh)|صبح بخیر~sobh bekheyr|buongiorno
- شیر~shir|latte, leone (shir)|شیر سرد~shir-e sard|latte freddo
- شش~shesh|sei, il numero (shesh)|شش سیب~shesh sib|sei mele
V|abc4
U|🌹|Le ultime lettere
L
- ع|eyn|quasi muta: una piccola pausa in gola|عین|عشق~eshgh|amore
- غ|gheyn|una «g» in fondo alla gola, come la «r» francese|غین|باغ~bâgh|giardino
- ف|fe|la «f» di fiore, un puntino sopra|فِ|برف~barf|neve
- ق|ghâf|come غ, in fondo alla gola; due puntini sopra|قاف|قلب~ghalb|cuore
L
- ک|kâf|la «c» di casa|کاف|کتاب~ketâb|libro
- گ|gâf|la «g» di gatto, due lineette|گاف|گل~gol|fiore
- ل|lâm|la «l» di luna|لام|سلام~salâm|ciao
W
- سلام~salâm|ciao (salâm)|سلام، خوبی؟~salâm, khubi?|Ciao, stai bene?
- کتاب~ketâb|libro (ketâb)|کتاب من~ketâb-e man|il mio libro
- گل~gol|fiore (gol)|گل سرخ~gol-e sorkh|rosa rossa
- عشق~eshgh|amore (eshgh)|عشق من~eshgh-e man|amore mio
- باغ~bâgh|giardino (bâgh)|باغ بزرگ~bâgh-e bozorg|un grande giardino
- قلب~ghalb|cuore (ghalb)|قلب من~ghalb-e man|il mio cuore
- برف~barf|neve (barf)|برف سفید~barf-e sefid|neve bianca
G|trucchi|🔑|Quattro trucchi per leggere
X|1) ه a fine parola di solito si legge «e»: خانه khâne. 2) خوا si legge «khâ», la و non si sente: خواهر khâhar. 3) A inizio parola una vocale ha sempre bisogno di ا: این in, امروز emruz. 4) Alcune parole tengono uno spazio piccolissimo dentro: می‌روم miravam è una parola sola.
T|ه finale|ـه = e|خانه~khâne
T|خوا|khâ|خواهر~khâhar
T|ا iniziale|vocale|این~in
T|mezzo spazio|می + verbo|می‌روم~miravam
Q|خانه si legge ___.|khâne;khânh;khâna|ه a fine parola vale «e».
Q|In خواهر la lettera و ___.|non si legge;si legge v;si legge u|Nel gruppo خوا la و è muta: khâhar.
Q|La parola این si legge ___.|in;âyn;yan|ا regge la vocale, ی è «i» lunga: in.
V|abc5
U|🔢|I numeri persiani
G|cifre|🔢|Le cifre
X|Le cifre persiane hanno una forma diversa dalle nostre, ma i numeri si scrivono da sinistra a destra, come in italiano: ۲۵ è 25. Le trovi sui prezzi, sulle targhe e sugli orologi.
T|1 2 3|۱ ۲ ۳|یک دو سه~yek do se
T|4 5 6|۴ ۵ ۶|چهار پنج شش~chahâr panj shesh
T|7 8 9|۷ ۸ ۹|هفت هشت نُه~haft hasht noh
T|0 10|۰ ۱۰|صفر ده~sefr dah
!|Non confondere ۷ (sette, aperto in alto) e ۸ (otto, a tetto). Lo zero ۰ è un puntino, il cinque ۵ è un cuoricino.
Q|۲۵ è il numero ___.|25;52;35|I numeri si leggono da sinistra a destra.
Q|Il cinque si scrive ___.|۵;۰;۴|Il cinque sembra un cuoricino rovesciato.
Q|۷ è il numero ___.|7;8;4|Aperto in alto = sette.
Q|Il dieci si scrive ___.|۱۰;۰۱;۱۵|Uno e zero, come da noi.
L
- ۱|yek|uno|یک|یک~yek|uno
- ۲|do|due|دو|دو~do|due
- ۳|se|tre|سه|سه~se|tre
- ۴|chahâr|quattro|چهار|چهار~chahâr|quattro
- ۵|panj|cinque|پنج|پنج~panj|cinque
L
- ۶|shesh|sei|شش|شش~shesh|sei
- ۷|haft|sette|هفت|هفت~haft|sette
- ۸|hasht|otto|هشت|هشت~hasht|otto
- ۹|noh|nove|نُه|نُه~noh|nove
- ۰|sefr|zero|صفر|صفر~sefr|zero
V|abc6
`;
