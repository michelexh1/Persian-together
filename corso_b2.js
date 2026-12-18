// Corso, livello 5: si modifica in fonti/b2.txt (il formato è spiegato in corso_abc.js)
CORSO[5] = `
U|⚖️|Giustizia e diritti
W
- دادگاه~dâdgâh|tribunale
- قاضی~ghâzi|giudice
- وکیل~vakil|avvocato
- متهم~mottaham|imputato
- جرم~jorm|reato
- مجازات~mojâzât|pena
- زندان~zendân|prigione
- عدالت~edâlat|giustizia
- مدرک جرم~madrak-e jorm|prova del reato
W
- محکوم کردن~mahkum kardan|condannare
- تبرئه کردن~tabra'e kardan|assolvere
- متهم کردن~mottaham kardan|accusare
- دفاع کردن~defâ' kardan|difendere
- اثبات کردن~esbât kardan|dimostrare
- انکار کردن~enkâr kardan|negare
- تصویب کردن~tasvib kardan|approvare (una legge)
- بی‌گناه~bigonâh|innocente
G|passivo2|⚖️|Il passivo in tutti i tempi
X|Cambia solo شدن: محکوم می‌شود (viene condannato), محکوم شد (fu condannato), محکوم شده است (è stato condannato), محکوم شده بود (era stato condannato), محکوم خواهد شد (sarà condannato), باید محکوم شود (deve essere condannato). L'agente: توسطِ o از سویِ.
T|presente|می‌شود|محکوم می‌شود.~mahkum mishavad
T|prossimo|شده است|محکوم شده است.~mahkum shode ast
T|trapassato|شده بود|محکوم شده بود.~mahkum shode bud
T|futuro|خواهد شد|محکوم خواهد شد.~mahkum khâhad shod
T|dopo «deve»|شود|باید محکوم شود.~bâyad mahkum shavad
!|Il passivo in persiano si usa soprattutto quando chi fa l'azione non conta: se conta, meglio la frase attiva.
Q|متهم دیروز آزاد ___.|شد;می‌شود;شود|Ieri: shod.
Q|این قانون باید تصویب ___.|شود;شد;می‌شود|bâyad + congiuntivo.
Q|قبل از دادگاه، مدارک پیدا ___. (erano state trovate)|شده بود;می‌شود;خواهد شد|Prima di un fatto passato: trapassato.
K|b2legge1|In tribunale
+ {متهم} بی‌گناه شناخته [شد].~mottaham bigonâh shenâkhte shod|L'imputato fu riconosciuto innocente.
+ این {قانون} سال پیش تصویب [شده است].~in ghânun sâl-e pish tasvib shode ast|Questa legge è stata approvata l'anno scorso.
+ {وکیل} از او دفاع [کرد].~vakil az u defâ' kard|L'avvocato lo ha difeso.
+ {جرم} او اثبات [نشده بود].~jorm-e u esbât nashode bud|Il suo reato non era stato dimostrato.
+ دزد به دو سال {زندان} محکوم [خواهد شد].~dozd be do sâl zendân mahkum khâhad shod|Il ladro sarà condannato a due anni di prigione.
+ {قاضی} به حرف هر دو طرف گوش [داد].~ghâzi be harf-e har do taraf gush dâd|Il giudice ha ascoltato entrambe le parti.
G|futuro2|🔮|Il futuro formale: khâham raft
X|Nella lingua scritta e nei discorsi ufficiali il futuro si fa con خواه + desinenza + radice del passato: خواهم رفت, خواهی رفت, خواهد رفت… Il negativo è نخواهم رفت. Nei composti خواه- sta in mezzo: اعلام خواهد شد, «sarà annunciato».
T|io|خواهم رفت|فردا خواهم رفت.~fardâ khâham raft
T|lui / lei|خواهد رفت|او خواهد آمد.~u khâhad âmad
T|noi|خواهیم رفت|موفق خواهیم شد.~movaffagh khâhim shod
T|negativo|نخواهد رفت|هیچ‌کس نخواهد فهمید.~hichkas nakhâhad fahmid
T|composto|اعلام خواهد شد|نتیجه اعلام خواهد شد.~natije e'lâm khâhad shod
!|می‌خواهم بروم = «voglio andare»; خواهم رفت = «andrò».
Q|نتیجه فردا اعلام ___.|خواهد شد;خواهم شد;بشود|Terza persona: khâhad shod.
Q|ما این روز را فراموش ___. (non dimenticheremo)|نخواهیم کرد;نخواهم کرد;نمی‌خواهیم کرد|nakhâhim kard.
Q|«Voglio andare» si dice ___.|می‌خواهم بروم;خواهم رفت;خواهم بروم|Desiderio ≠ futuro.
J|fut
K|b2legge2|Promesse e previsioni
+ حقیقت {اثبات=اثبات کردن} [خواهد شد].~haghighat esbât khâhad shod|La verità sarà dimostrata.
+ او همه چیز را {انکار=انکار کردن} [خواهد کرد].~u hame chiz râ enkâr khâhad kard|Negherà tutto.
+ ما از حق خود {دفاع=دفاع کردن} [خواهیم کرد].~mâ az hagh-e khod defâ' khâhim kard|Difenderemo il nostro diritto.
+ بدون {عدالت} صلح [نخواهد بود].~bedun-e edâlat solh nakhâhad bud|Senza giustizia non ci sarà pace.
+ {مجازات} او سنگین [خواهد بود].~mojâzât-e u sangin khâhad bud|La sua pena sarà pesante.
+ کسی را بدون دلیل {متهم=متهم کردن} [نکن;نمی‌کنی;نکردی].~kasi râ bedun-e dalil mottaham nakon|Non accusare nessuno senza motivo.
R|r_ghazi|🥖|Il prezzo dell'odore
E مردی فقیر کنار یک نانوایی ایستاده بود و بوی نان را حس می‌کرد.~mardi faghir kenâr-e yek nânvâyi istâde bud va bu-ye nân râ hes mikard
E نانوا عصبانی شد و گفت: «باید پول بوی نان را بدهی!»~nânvâ asabâni shod va goft: bâyad pul-e bu-ye nân râ bedahi
E هر دو پیش قاضی رفتند.~har do pish-e ghâzi raftand
E قاضی یک سکه را روی میز انداخت و پرسید: «صدای سکه را شنیدی؟»~ghâzi yek sekke râ ru-ye miz andâkht va porsid: sedâ-ye sekke râ shenidi?
E نانوا گفت: «بله.» قاضی گفت: «پس پولت پرداخت شد: صدای پول برای بوی نان!»~nânvâ goft: bale. ghâzi goft: pas pulat pardâkht shod: sedâ-ye pul barâye bu-ye nân
I Un povero stava vicino a un forno e sentiva il profumo del pane. Il fornaio si arrabbiò e disse: «Devi pagare l'odore del pane!» Andarono tutti e due dal giudice. Il giudice gettò una moneta sul tavolo e chiese: «Hai sentito il suono della moneta?» Il fornaio disse: «Sì». Il giudice disse: «Allora sei stato pagato: il suono dei soldi per l'odore del pane!»
? نانوا چی می‌خواست؟~nânvâ chi mikhâst?|پول بوی نان~pul-e bu-ye nân|یک نان~yek nân|یک وکیل~yek vakil
? قاضی چه کار کرد؟~ghâzi che kâr kard?|سکه را انداخت.~sekke râ andâkht|مرد را زندانی کرد.~mard râ zendâni kard|نان خرید.~nân kharid
> به نظر تو قاضی عادل بود؟~be nazar-e to ghâzi âdel bud?|Di' se il giudice ha ragione e perché.|بله، چون مرد فقیر چیزی نگرفته بود.~bale, chon mard-e faghir chizi nagerefte bud
S|tribunale
V|b2legge
U|💹|Economia e affari
W
- اقتصاد~eghtesâd|economia
- بازار کار~bâzâr-e kâr|mercato del lavoro
- سرمایه~sarmâye|capitale
- سود~sud|profitto
- ضرر~zarar|perdita
- مالیات~mâliyât|tasse
- وام~vâm|mutuo, prestito
- تورم~tavarrom|inflazione
- بودجه~budje|budget
- رقابت~reghâbat|concorrenza
W
- سرمایه‌گذاری کردن~sarmâyegozâri kardan|investire
- تولید کردن~towlid kardan|produrre
- صادر کردن~sâder kardan|esportare
- وارد کردن~vâred kardan|importare
- ورشکست شدن~varshekast shodan|fallire (bancarotta)
- مذاکره کردن~mozâkere kardan|negoziare
- افزایش دادن~afzâyesh dâdan|aumentare
- کاهش دادن~kâhesh dâdan|ridurre
G|agar_tutti|🧮|Le quattro ipotesi con agar
X|Riassunto: 1) possibile: اگر + congiuntivo, presente (اگر بیایی، خوشحال می‌شوم). 2) irreale adesso: imperfetto + imperfetto (اگر داشتم، می‌دادم). 3) irreale nel passato: trapassato + imperfetto (اگر گفته بودی، می‌آمدم). 4) sempre vero: presente + presente (اگر آب صفر درجه شود، یخ می‌زند). «A meno che»: مگر اینکه + congiuntivo; «a condizione che»: به شرط اینکه.
T|possibile|اگر بیایی|اگر بیایی، خوشحال می‌شوم.~agar biyâyi, khoshhâl mishavam
T|irreale|اگر داشتم|اگر داشتم، می‌دادم.~agar dâshtam, midâdam
T|passato irreale|اگر گفته بودی|اگر گفته بودی، می‌آمدم.~agar gofte budi, miyâmadam
T|a meno che|مگر اینکه|مگر اینکه باران بیاید.~magar inke bârân biyâyad
T|a patto che|به شرط اینکه|به شرط اینکه برگردی.~be shart-e inke bargardi
!|«Se no» all'inizio di frase: وگرنه o در غیر این صورت (più formale).
Q|می‌آیم، ___ اینکه باران بیاید. (a meno che)|مگر;به شرط;به خاطر|magar inke.
Q|اگر سرمایه داشتم، شرکت می‌زدم: sto dicendo che ___.|non ho capitale;ho capitale;avrò capitale|Imperfetto: ipotesi irreale.
Q|به شرط اینکه تو هم ___. (venga)|بیایی;می‌آیی;آمدی|be shart-e inke + congiuntivo.
K|b2eco1|Rischi e condizioni
+ اگر {سرمایه} داشتیم، یک مغازه باز [می‌کردیم].~agar sarmâye dâshtim, yek maghâze bâz mikardim|Se avessimo un capitale, apriremmo un negozio.
+ بانک {وام} می‌دهد، به شرط اینکه کار [داشته باشی;داری;داشتی].~bânk vâm midahad, be shart-e inke kâr dâshte bâshi|La banca concede il mutuo a patto che tu abbia un lavoro.
+ شرکت {ورشکست=ورشکست شدن} می‌شود، مگر اینکه کسی کمک [کند;می‌کند;کرد].~sherkat varshekast mishavad, magar inke kasi komak konad|L'azienda fallisce, a meno che qualcuno aiuti.
+ اگر زودتر {سرمایه‌گذاری=سرمایه‌گذاری کردن} کرده بودند، سود [می‌بردند].~agar zudtar sarmâyegozâri karde budand, sud mibordand|Se avessero investito prima, avrebbero guadagnato.
+ {تورم} قیمت‌ها را بالا [می‌برد;می‌برم;ببرد].~tavarrom gheymathâ râ bâlâ mibarad|L'inflazione fa salire i prezzi.
+ ایران فرش {صادر=صادر کردن} [می‌کند].~irân farsh sâder mikonad|L'Iran esporta tappeti.
G|nomi_azione|🧱|Dal verbo al nome: -esh, -i
X|Il persiano formale ama i nomi d'azione. Con ـِش (-esh) sulla radice del presente: کوشیدن → کوشش (sforzo), ورزیدن → ورزش (sport), آموختن → آموزش (istruzione), کاستن → کاهش (riduzione). Con ی sugli aggettivi: آزاد → آزادی (libertà), گران → گرانی (carovita).
T|-esh|دانستن → دانش|دانش~dânesh
T|-esh|خواستن → خواهش|خواهش~khâhesh
T|-esh|افزودن → افزایش|افزایش قیمت~afzâyesh-e gheymat
T|-i|گران → گرانی|گرانی~gerâni
T|-i|بیکار → بیکاری|بیکاری~bikâri
!|-i dopo una e muta diventa -gi: خسته → خستگی (khastegi, stanchezza), زنده → زندگی.
Q|«Stanchezza» (da خسته) è ___.|خستگی;خستی;خسته‌یی|Dopo la -e: -gi.
Q|«Disoccupazione» (da بیکار) è ___.|بیکاری;بیکارش;بیکارگی|Aggettivo + -i.
Q|Da آموختن (âmuz) viene ___, «istruzione».|آموزش;آموزی;آموخت|Radice + -esh.
K|b2eco2|Il linguaggio dell'economia
+ گرانی نفت به {اقتصاد} ضرر [زد].~gerâni-ye naft be eghtesâd zarar zad|Il caro petrolio ha danneggiato l'economia.
+ دولت می‌خواهد {مالیات} را کاهش [بدهد].~dowlat mikhâhad mâliyât râ kâhesh bedahad|Il governo vuole ridurre le tasse.
+ بیکاری در {بازار کار} افزایش [یافته است].~bikâri dar bâzâr-e kâr afzâyesh yâfte ast|La disoccupazione nel mercato del lavoro è aumentata.
+ دو شرکت سه ماه {مذاکره=مذاکره کردن} [کردند].~do sherkat se mâh mozâkere kardand|Le due aziende hanno negoziato per tre mesi.
+ {رقابت} باعث پیشرفت [می‌شود].~reghâbat bâ'es-e pishraft mishavad|La concorrenza è causa di progresso.
+ این کارخانه روزی هزار ماشین {تولید=تولید کردن} [می‌کند].~in kârkhâne ruzi hezâr mâshin towlid mikonad|Questa fabbrica produce mille macchine al giorno.
P|affari
- پیشنهاد شما چیست؟~pishnehâd-e shomâ chist?|Qual è la vostra proposta?
- باید با همکارانم مشورت کنم.~bâyad bâ hamkârânam mashverat konam|Devo consultarmi con i colleghi.
- به توافق رسیدیم.~be tavâfogh residim|Siamo arrivati a un accordo.
- لطفاً شرایط را بنویسید.~lotfan sharâyet râ benevisid|Per favore, scriva le condizioni.
D|affare
V|b2eco
U|🧪|Scienza e salute mentale
W
- دانشمند~dâneshmand|scienziato
- آزمایشگاه~âzmâyeshgâh|laboratorio
- کشف~kashf|scoperta
- اختراع~ekhterâ'|invenzione
- نظریه~nazariye|teoria
- واکسن~vâksan|vaccino
- مغز~maghz|cervello
- حافظه~hâfeze|memoria
- رفتاردرمانی~raftârdarmâni|terapia comportamentale
W
- کشف کردن~kashf kardan|scoprire
- اختراع کردن~ekhterâ' kardan|inventare
- درمان کردن~darmân kardan|curare
- آزمایش کردن~âzmâyesh kardan|sperimentare
- بررسی کردن~barrasi kardan|esaminare
- ثابت شدن~sâbet shodan|essere provato
- افسردگی~afsordegi|depressione
- اضطراب~ezterâb|ansia
- تأثیر~ta'sir|effetto, influenza
G|participi|🧬|Participi: -ande, -ân, -e
X|Dalla radice del presente: ـَنده (-ande) indica chi fa l'azione: نویسنده (chi scrive), راننده (chi guida), خواننده. ـان (-ân) indica «facendo»: خندان (ridente), لرزان (tremante), دوان دوان (di corsa). Dalla radice del passato + ه: il participio passato come aggettivo: درِ بسته (la porta chiusa), آدمِ خسته.
T|chi fa|ـَنده|شنونده~shenavande
T|facendo|ـان|با چشم گریان~bâ cheshm-e geryân
T|di corsa|raddoppiato|دوان دوان آمد.~davân davân âmad
T|fatto|ـه|نامه نوشته‌شده~nâme-ye neveshte-shode
T|scioccante|تکان‌دهنده|خبر تکان‌دهنده~khabar-e tekân-dahande
!|Molti mestieri sono participi: فروشنده (venditore), نماینده (rappresentante).
Q|Chi legge o canta: ___.|خواننده;خوانده;خوانان|-ande = chi fa l'azione.
Q|کودک ___ به خانه آمد. (piangente)|گریان;گرینده;گریسته که|-ân = facendo.
Q|درِ ___ را باز کردم. (chiusa)|بسته;بندنده;بندان|Participio passato.
K|b2sci1|Scoperte
+ {دانشمندان=دانشمند} یک سیاره جدید کشف [کرده‌اند].~dâneshmandân yek sayyâre-ye jadid kashf karde-and|Gli scienziati hanno scoperto un nuovo pianeta.
+ این دارو هنوز در {آزمایشگاه} آزمایش [می‌شود].~in dâru hanuz dar âzmâyeshgâh âzmâyesh mishavad|Questo farmaco viene ancora sperimentato in laboratorio.
+ {واکسن} جان میلیون‌ها نفر را نجات [داد].~vâksan jân-e milyunhâ nafar râ nejât dâd|Il vaccino ha salvato la vita a milioni di persone.
+ چه کسی تلفن را {اختراع=اختراع کردن} [کرد]؟~che kasi telefon râ ekhterâ' kard?|Chi ha inventato il telefono?
+ این {نظریه} هنوز ثابت [نشده است].~in nazariye hanuz sâbet nashode ast|Questa teoria non è ancora stata provata.
+ این {کشف} خبری [تکان‌دهنده;تکان‌خورده;تکان خوردن] بود.~in kashf khabari tekân-dahande bud|Questa scoperta fu una notizia sconvolgente.
G|cause|🧷|Causa ed effetto: bâ'es-e, dar natije
X|Per collegare cause ed effetti: باعثِ … شدن (causare): استرس باعث سردرد می‌شود. باعث شدن که + congiuntivo: باعث شد که بخندم, «mi ha fatto ridere». تأثیر گذاشتن بر (influire su). در نتیجه (di conseguenza), از این رو (per questo, formale), زیرا (poiché, scritto).
T|causare|باعثِ … شدن|باعث ضرر شد.~bâ'es-e zarar shod
T|far sì che|باعث شد که|باعث شد که بمانم.~bâ'es shod ke bemânam
T|influire su|تأثیر گذاشتن بر|بر حافظه تأثیر می‌گذارد.~bar hâfeze ta'sir migozârad
T|di conseguenza|در نتیجه|در نتیجه، شکست خورد.~dar natije, shekast khord
T|poiché|زیرا|زیرا وقت نداشت.~zirâ vaght nadâsht
!|زیرا è lo «چون» della lingua scritta e sta sempre a metà frase.
Q|سیگار ___ بیماری می‌شود.|باعث;نتیجه;تأثیر|bâ'es-e … shodan.
Q|خواب ___ حافظه تأثیر می‌گذارد.|بر;با;از|ta'sir gozâshtan bar.
Q|باعث شد که من زبانم را ادامه ___.|بدهم;می‌دهم;داده‌ام|bâ'es shod ke + congiuntivo.
K|b2sci2|Corpo e mente
+ کم‌خوابی بر {حافظه} تأثیر [می‌گذارد].~kamkhâbi bar hâfeze ta'sir migozârad|Dormire poco influisce sulla memoria.
+ موسیقی می‌تواند {اضطراب} را کم [کند;می‌کند;کرد].~musighi mitavânad ezterâb râ kam konad|La musica può ridurre l'ansia.
+ {افسردگی} یک بیماری است و درمان [می‌شود].~afsordegi yek bimâri ast va darmân mishavad|La depressione è una malattia e si cura.
+ پزشکان {مغز} او را بررسی [کردند].~pezeshkân maghz-e u râ barrasi kardand|I medici hanno esaminato il suo cervello.
+ تنهایی باعث شد که بیشتر [بنویسد] و {تأثیر} خوبی داشت.~tanhâyi bâ'es shod ke bishtar benevisad va ta'sir-e khubi dâsht|La solitudine lo ha portato a scrivere di più e ha avuto un buon effetto.
R|r_ebnesina|🩺|Avicenna
E ابن سینا بیش از هزار سال پیش در نزدیکی بخارا به دنیا آمد.~ebn-e sinâ bish az hezâr sâl pish dar nazdiki-ye bokhârâ be donyâ âmad
E می‌گویند در ده سالگی کتاب‌های زیادی را حفظ کرده بود.~miguyand dar dah sâlegi ketâbhâ-ye ziyâdi râ hefz karde bud
E کتاب معروف او، «قانون»، قرن‌ها در دانشگاه‌های اروپا تدریس می‌شد.~ketâb-e ma'ruf-e u, ghânun, gharnhâ dar dâneshgâhhâ-ye orupâ tadris mishod
E او باور داشت که حال روح بر بدن تأثیر می‌گذارد.~u bâvar dâsht ke hâl-e ruh bar badan ta'sir migozârad
E آرامگاه او امروز در شهر همدان است.~ârâmgâh-e u emruz dar shahr-e hamedân ast
I Avicenna nacque più di mille anni fa vicino a Bukhara. Dicono che a dieci anni avesse imparato a memoria molti libri. Il suo libro famoso, il «Canone», fu insegnato per secoli nelle università d'Europa. Credeva che lo stato dell'anima influisca sul corpo. La sua tomba oggi è nella città di Hamadan.
? کتاب معروف او چه نام دارد؟~ketâb-e ma'ruf-e u che nâm dârad?|قانون~ghânun|بوستان~bustân|شاهنامه~shâhnâme
? آرامگاه او کجاست؟~ârâmgâh-e u kojâst?|همدان~hamedân|شیراز~shirâz|بخارا~bokhârâ
> به نظر تو مهم‌ترین اختراع چیست؟~be nazar-e to mohemtarin ekhterâ' chist?|Di' qual è secondo te l'invenzione più importante e perché.|به نظر من چاپ مهم‌ترین اختراع است، زیرا کتاب را به همه رساند.~be nazar-e man châp mohemtarin ekhterâ' ast, zirâ ketâb râ be hame resând
V|b2sci
Z|b2z1
U|🎬|Arte, cinema, letteratura
W
- کارگردان~kârgardân|regista
- فیلمنامه~filmnâme|sceneggiatura
- صحنه~sahne|scena
- شاعر~shâ'er|poeta
- ادبیات~adabiyât|letteratura
- اثر~asar|opera
- نقد~naghd|critica
- تماشاگر~tamâshâgar|spettatore
- مینیاتور~miniyâtor|miniatura
- خوشنویسی~khoshnevisi|calligrafia
W
- الهام گرفتن~elhâm gereftan|ispirarsi
- خلق کردن~khalgh kardan|creare
- به تصویر کشیدن~be tasvir keshidan|raffigurare
- نقد کردن~naghd kardan|criticare
- تحسین کردن~tahsin kardan|ammirare, lodare
- سانسور~sânsor|censura
- ماندگار~mândegâr|duraturo
- تأثیرگذار~ta'sirgozâr|toccante, che colpisce
G|relative2|🪡|Frasi relative complesse
X|Nello scritto la frase con که può stare lontana dal nome: فیلمی ساخت که همه را تحت تأثیر قرار داد, «fece un film che colpì tutti». Se il nome è oggetto: فیلمی را که ساخت دیدم. Inciso tra virgole senza ی: کیارستمی، که در تهران به دنیا آمد، … «Ciò che» = آنچه (ânche), «colui che» = آنکه, «ogni cosa che» = هر آنچه.
T|un film che|فیلمی … که|فیلمی ساخت که ماندگار شد.~filmi sâkht ke mândegâr shod
T|inciso|، که … ،|حافظ، که شاعر بود، …~hâfez, ke shâ'er bud
T|ciò che|آنچه|آنچه گفتی درست است.~ânche gofti dorost ast
T|alcuni dei quali|که بعضی از آن‌ها|فیلم‌هایی که بعضی از آن‌ها…~filmhâyi ke ba'zi az ânhâ
!|آنچه = چیزی که, ma più elegante.
Q|___ دیدم، باورکردنی نبود. (ciò che)|آنچه;آنکه;اینکه|ânche = ciò che.
Q|حافظ، ___ در شیراز زندگی می‌کرد، شاعر بزرگی است.|که;ی که;آنچه|Inciso: solo ke.
Q|کتابی نوشت ___ هنوز خوانده می‌شود.|که;آنچه;تا|ke può stare lontano dal nome.
K|b2arte1|Parlare di un'opera
+ این {کارگردان} فیلمی ساخت که جایزه [برد].~in kârgardân filmi sâkht ke jâyeze bord|Questo regista ha fatto un film che ha vinto un premio.
+ {شاعری=شاعر} که این را نوشت، در شیراز به دنیا [آمد].~shâ'eri ke in râ nevesht, dar shirâz be donyâ âmad|Il poeta che ha scritto questo è nato a Shiraz.
+ {تماشاگران=تماشاگر} ده دقیقه دست [زدند].~tamâshâgarân dah daghighe dast zadand|Gli spettatori hanno applaudito dieci minuti.
+ او از طبیعت {الهام=الهام گرفتن} [می‌گیرد].~u az tabi'at elhâm migirad|Si ispira alla natura.
+ آنچه این {اثر} را ماندگار می‌کند، سادگی آن [است].~ânche in asar râ mândegâr mikonad, sâdegi-ye ân ast|Ciò che rende duratura quest'opera è la sua semplicità.
+ آخرین {صحنه} فیلم مرا به گریه [انداخت].~âkharin sahne-ye film marâ be gerye andâkht|L'ultima scena del film mi ha fatto piangere.
G|enfasi|🎯|Mettere in evidenza
X|Per dare risalto si sposta una parola all'inizio, o si usa این … است که: این تو بودی که مرا صدا زدی, «sei stato tu a chiamarmi». نه تنها … بلکه (non solo… ma anche). حتی (perfino), فقط / تنها (solo), خودِ (proprio, in persona): خودِ کارگردان آمد.
T|sei tu che|این … که|این تو بودی که رفتی.~in to budi ke rafti
T|perfino|حتی|حتی بچه‌ها فهمیدند.~hattâ bachchehâ fahmidand
T|in persona|خودِ|خود شاعر آنجا بود.~khod-e shâ'er ânjâ bud
T|soltanto|تنها|تنها یک راه هست.~tanhâ yek râh hast
T|mai prima|هرگز|هرگز چنین چیزی ندیده‌ام.~hargez chenin chizi nadide-am
!|هرگز (hargez) è il «mai» elegante: vuole sempre il verbo negativo.
Q|___ پدربزرگم هم خندید! (perfino)|حتی;تنها;هرگز|hattâ.
Q|این تو ___ که در را باز گذاشتی.|بودی;بود;هستم|Accordo con «tu».
Q|هرگز این اثر را فراموش ___.|نمی‌کنم;می‌کنم;بکنم|hargez + negativo.
K|b2arte2|Critiche e lodi
+ {نقد} او حتی از خود فیلم بهتر [بود].~naghd-e u hattâ az khod-e film behtar bud|La sua critica era perfino migliore del film stesso.
+ هرگز چنین {خوشنویسی} زیبایی [ندیده‌ام].~hargez chenin khoshnevisi-ye zibâyi nadide-am|Non ho mai visto una calligrafia così bella.
+ {ادبیات} فارسی پر از عشق [است].~adabiyât-e fârsi por az eshgh ast|La letteratura persiana è piena d'amore.
+ همه بازی او را {تحسین=تحسین کردن} [کردند].~hame bâzi-ye u râ tahsin kardand|Tutti hanno lodato la sua recitazione.
+ {فیلمنامه} را خود بازیگر [نوشته بود].~filmnâme râ khod-e bâzigar neveshte bud|La sceneggiatura l'aveva scritta l'attore stesso.
+ این فیلم زندگی مردم را {به تصویر=به تصویر کشیدن} [می‌کشد].~in film zendegi-ye mardom râ be tasvir mikeshad|Questo film raffigura la vita della gente.
P|cinema
- فیلم درباره چیست؟~film darbâre-ye chist?|Di cosa parla il film?
- خیلی تحت تأثیر قرار گرفتم.~kheyli taht-e ta'sir gharâr gereftam|Mi ha colpito molto.
- به دلم ننشست.~be delam naneshast|Non mi ha conquistato.
- پیشنهاد می‌کنم حتماً ببینی.~pishnehâd mikonam hatman bebini|Ti consiglio assolutamente di vederlo.
D|film
V|b2arte
U|🧳|Migrare e vivere altrove
W
- مهاجرت~mohâjerat|migrazione
- وطن~vatan|patria
- غربت~ghorbat|la vita lontano da casa
- هویت~hoviyat|identità
- فرهنگ~farhang|cultura
- تبعیض~tab'iz|discriminazione
- اقلیت~aghalliyat|minoranza
- تابعیت~tâbe'iyat|cittadinanza
- سفارت~sefârat|ambasciata
- ویزا~vizâ|visto
W
- مهاجرت کردن~mohâjerat kardan|emigrare
- ترک وطن~tark-e vatan|lasciare la patria
- پذیرفتن~paziroftan|accettare, accogliere
- سازگار شدن~sâzgâr shodan|adattarsi
- تمدید کردن~tamdid kardan|rinnovare
- درخواست کردن~darkhâst kardan|fare domanda
- اقامت گرفتن~eghâmat gereftan|ottenere il permesso di soggiorno
- ریشه~rishe|radice
G|riferito2|🗣️|Riferire in modo preciso
X|Oltre a گفتن ci sono verbi più precisi: اعتراف کردن که (ammettere), تأکید کردن که (sottolineare), ادعا کردن که (sostenere), هشدار دادن که (avvertire), پیشنهاد کردن که + congiuntivo (suggerire). Per qualcosa che sai «per sentito dire»: گویا, ظاهراً (a quanto pare) o il passato prossimo: گویا رفته است.
T|ha sottolineato|تأکید کرد که|تأکید کرد که مهم است.~ta'kid kard ke mohem ast
T|sostiene|ادعا می‌کند که|ادعا می‌کند که نمی‌داند.~edde'â mikonad ke nemidânad
T|ha avvertito|هشدار داد که|هشدار داد که خطرناک است.~hoshdâr dâd ke khatarnâk ast
T|ha suggerito|پیشنهاد کرد که بـ|پیشنهاد کرد که بمانیم.~pishnehâd kard ke bemânim
T|a quanto pare|گویا|گویا مهاجرت کرده است.~guyâ mohâjerat karde ast
!|پیشنهاد کردن e خواستن vogliono il congiuntivo; gli altri il verbo normale.
Q|او پیشنهاد کرد که ما ___.|بمانیم;می‌مانیم;ماندیم|Suggerire + congiuntivo.
Q|___ آن‌ها به آلمان رفته‌اند. (a quanto pare)|گویا;هرگز;مگر|guyâ.
Q|وزیر ___ کرد که قانون عوض نمی‌شود. (sottolineato)|تأکید;پیشنهاد;درخواست|ta'kid kardan.
K|b2migra1|Partire
+ گویا او به کانادا {مهاجرت=مهاجرت کردن} [کرده است].~guyâ u be kânâdâ mohâjerat karde ast|A quanto pare è emigrato in Canada.
+ {سفارت} هشدار داد که ویزا تمام [شده است].~sefârat hoshdâr dâd ke vizâ tamâm shode ast|L'ambasciata ha avvertito che il visto è scaduto.
+ پیشنهاد کردند که زودتر {درخواست=درخواست کردن} [بدهیم].~pishnehâd kardand ke zudtar darkhâst bedahim|Hanno suggerito di presentare prima la domanda.
+ مادرم هرگز به {غربت} عادت [نکرد].~mâdaram hargez be ghorbat âdat nakard|Mia madre non si è mai abituata alla vita lontano da casa.
+ باید گذرنامه‌ام را {تمدید=تمدید کردن} [کنم;می‌کنم;کردم].~bâyad gozarnâme-am râ tamdid konam|Devo rinnovare il passaporto.
+ کشور جدید ما را {[پذیرفت]=پذیرفتن}.~keshvar-e jadid mâ râ paziroft|Il nuovo Paese ci ha accolti.
G|tempo_lit|⌛|Da allora, ormai, in procinto di
X|Espressioni di tempo più ricche: از آن زمان (da allora), تا آن زمان (fino ad allora), دیگر (ormai), به محض اینکه (non appena, formale), در حالِ + infinito (in corso di): در حال تغییر است, «sta cambiando». نزدیک بود + congiuntivo: نزدیک بود بیفتم, «per poco non cadevo».
T|da allora|از آن زمان|از آن زمان برنگشته است.~az ân zamân barnagashte ast
T|non appena|به محض اینکه|به محض اینکه رسید، زنگ زد.~be mahz-e inke resid, zang zad
T|in corso|در حالِ|جهان در حال تغییر است.~jahân dar hâl-e taghyir ast
T|per poco non|نزدیک بود|نزدیک بود بیفتم.~nazdik bud biyoftam
T|sul punto di|داشتم می‌…|داشتم می‌رفتم.~dâshtam miraftam
!|نزدیک بود + congiuntivo AFFERMATIVO: in italiano invece diciamo «per poco non…».
Q|نزدیک بود ___! (per poco non cadevo)|بیفتم;نیفتم;افتادم|Congiuntivo affermativo.
Q|زبان همیشه در ___ تغییر است.|حال;زمان;محض|dar hâl-e = in corso di.
Q|به ___ اینکه رسیدیم، باران گرفت.|محض;حال;خاطر|be mahz-e inke.
K|b2migra2|Due culture
+ نزدیک بود {هویت} خودم را فراموش [کنم;نکنم;کردم].~nazdik bud hoviyat-e khodam râ farâmush konam|Per poco non dimenticavo la mia identità.
+ {فرهنگ} ما در حال تغییر [است].~farhang-e mâ dar hâl-e taghyir ast|La nostra cultura sta cambiando.
+ از آن زمان به زندگی جدید {سازگار=سازگار شدن} [شده‌ام].~az ân zamân be zendegi-ye jadid sâzgâr shode-am|Da allora mi sono adattato alla nuova vita.
+ {ریشه‌های=ریشه} من در دو خاک [است].~rishehâ-ye man dar do khâk ast|Le mie radici sono in due terre.
+ {تبعیض} هنوز از بین [نرفته است].~tab'iz hanuz az beyn narafte ast|La discriminazione non è ancora scomparsa.
+ به محض اینکه {وطنم=وطن} را [دیدم]، گریه کردم.~be mahz-e inke vatanam râ didam, gerye kardam|Non appena ho visto la mia patria, ho pianto.
R|r_ghorbat|🧣|La valigia di mia madre
E وقتی مادرم ایران را ترک کرد، فقط یک چمدان داشت.~vaghti mâdaram irân râ tark kard, faghat yek chamedân dâsht
E در آن یک کتاب حافظ، کمی زعفران و عکس خانواده گذاشته بود.~dar ân yek ketâb-e hâfez, kami za'farân va aks-e khânevâde gozâshte bud
E سال‌های اول به غربت عادت نمی‌کرد و شب‌ها گریه می‌کرد.~sâlhâ-ye avval be ghorbat âdat nemikard va shabhâ gerye mikard
E اما کم‌کم دوستان جدید پیدا کرد و زبان را یاد گرفت.~ammâ kamkam dustân-e jadid peydâ kard va zabân râ yâd gereft
E امروز می‌گوید: «وطن جایی است که در آن چای دم می‌کنی و کسی منتظر توست.»~emruz miguyad: vatan jâyi ast ke dar ân chây dam mikoni va kasi montazer-e tost
I Quando mia madre lasciò l'Iran aveva solo una valigia. Dentro aveva messo un libro di Hafez, un po' di zafferano e la foto della famiglia. Nei primi anni non si abituava alla vita lontano e di notte piangeva. Ma a poco a poco trovò nuovi amici e imparò la lingua. Oggi dice: «La patria è un posto dove prepari il tè e qualcuno ti aspetta».
? در چمدان چه بود؟~dar chamedân che bud?|کتاب حافظ~ketâb-e hâfez|پول زیاد~pul-e ziyâd|یک فرش~yek farsh
? مادر چطور عادت کرد؟~mâdar chetor âdat kard?|دوست پیدا کرد.~dust peydâ kard|به ایران برگشت.~be irân bargasht|خانه خرید.~khâne kharid
> وطن برای تو چیست؟~vatan barâye to chist?|Di' cos'è per te «patria» o «casa».|وطن برای من جایی است که خانواده‌ام در آن زندگی می‌کند.~vatan barâye man jâyi ast ke khânevâde-am dar ân zendegi mikonad
V|b2migra
Z|b2z2
`;
