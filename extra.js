// Persian Together – verbi, errori tipici, coppie di suoni, dialoghi, storie, frasi dolci, test d'ingresso
// testi in persiano:  فارسی~pronuncia

// categorie delle frasi:  id|livello|icona|nome
const CATEGORIE = `
saluti|1|👋|Saluti
ora|1|⏰|Ore e numeri
ristorante|1|🍽️|Al ristorante
capirsi|1|🧩|Capirsi
bazar|1|🛍️|Al bazar
strada|2|🗺️|Per strada
salute|2|🩺|Salute
amici|2|💬|Tra amici
ospiti|2|🎉|Ospiti e feste
amore|2|❤️|Amore
paesi|1|🌍|Paesi e lingue
tavola|1|🍲|A tavola
negozio|2|👗|Nel negozio
viaggi_b1|3|🧭|Esperienze di viaggio
soldi|3|💳|Soldi e acquisti
consigli|3|🩹|Consigli
scuse|3|🕊️|Scuse e chiarimenti
opinioni|3|💡|Opinioni
telefono|4|☎️|Al telefono
sentimenti|4|💛|Sentimenti
servizi|4|🧰|Servizi e riparazioni
affari|5|💹|Affari
cinema|5|🎬|Cinema e libri
dibattito|6|🎙️|Dibattito
alto|7|🧠|Discorsi alti
fluente|7|🕊️|Come un iraniano
`;
// frasi in più, non presenti nelle lezioni:  categoria|frase|italiano
const FRASI_PIU = `
amore|دوستت دارم.~dustet dâram|Ti amo.
amore|دلم برات تنگ شده.~delam barât tang shode|Mi manchi.
amore|عاشقتم.~âsheghetam|Sono innamorato di te.
amore|تو خیلی زیبایی.~to kheyli zibâyi|Sei bellissima / bellissimo.
amore|با من ازدواج می‌کنی؟~bâ man ezdevâj mikoni?|Mi vuoi sposare?
amore|عزیزم، چطوری؟~azizam, chetori?|Tesoro, come stai?
amore|به تو فکر می‌کنم.~be to fekr mikonam|Penso a te.
amore|همیشه با تو هستم.~hamishe bâ to hastam|Sono sempre con te.
saluti|خوشبختم.~khoshbakhtam|Piacere di conoscerti.
saluti|تا فردا!~tâ fardâ|A domani!
saluti|سلام، اسم من مارکو است.~salâm, esm-e man mârko ast|Ciao, mi chiamo Marco.
ristorante|صورت‌حساب، لطفاً.~surat-hesâb, lotfan|Il conto, per favore.
ristorante|من گوشت نمی‌خورم.~man gusht nemikhoram|Non mangio carne.
ristorante|یک میز برای دو نفر، لطفاً.~yek miz barâye do nafar, lotfan|Un tavolo per due, per favore.
strada|دستشویی کجاست؟~dastshuyi kojâst?|Dov'è il bagno?
strada|تاکسی می‌خواهم.~tâksi mikhâham|Vorrei un taxi.
ora|فردا ساعت چند؟~fardâ sâ'at-e chand?|Domani a che ora?
viaggi_b1|سفر به خیر!~safar be kheyr|Buon viaggio!
viaggi_b1|جای شما خالی!~jâ-ye shomâ khâli|Peccato che non c'eravate!
soldi|پول خرد ندارم.~pul-e khord nadâram|Non ho spiccioli.
soldi|خیلی گران شد!~kheyli gerân shod|È venuto a costare molto!
consigli|عجله نکن!~ajale nakon|Non avere fretta!
consigli|نگران نباش.~negarân nabâsh|Non preoccuparti.
scuse|ببخشید که دیر کردم.~bebakhshid ke dir kardam|Scusa se ho fatto tardi.
opinioni|نظر شما چیست؟~nazar-e shomâ chist?|Che ne pensa?
opinioni|راست می‌گویی.~râst miguyi|Hai ragione, dici il vero.
telefono|صدایتان را نمی‌شنوم.~sedâyetân râ nemishenavam|Non La sento.
telefono|بعداً تماس می‌گیرم.~ba'dan tamâs migiram|Richiamo più tardi.
sentimenti|به تو افتخار می‌کنم.~be to eftekhâr mikonam|Sono orgoglioso di te.
sentimenti|جایت خالی بود.~jâyat khâli bud|Mancavi solo tu.
servizi|این خراب شده است.~in kharâb shode ast|Questo si è rotto.
servizi|چقدر طول می‌کشد؟~cheghadr tul mikeshad?|Quanto tempo ci vuole?
affari|قرارداد را امضا کردیم.~gharârdâd râ emzâ kardim|Abbiamo firmato il contratto.
cinema|بازیگرانش عالی بودند.~bâzigarânash âli budand|I suoi attori erano bravissimi.
dibattito|با احترام، مخالفم.~bâ ehterâm, mokhâlefam|Con rispetto, non sono d'accordo.
alto|تا جایی که یادم می‌آید…~tâ jâyi ke yâdam miyâyad|Per quanto ricordo…
fluente|چشمت روشن!~cheshmet rowshan|Che gioia per te! (quando torna qualcuno)
`;

// verbi: livello|infinito|radice del presente|io, al presente|italiano
const VERBI = `
1|رفتن~raftan|رو~rav|می‌روم~miravam|andare
1|آمدن~âmadan|آ~â|می‌آیم~miyâyam|venire
1|خوردن~khordan|خور~khor|می‌خورم~mikhoram|mangiare, bere
1|کردن~kardan|کن~kon|می‌کنم~mikonam|fare
1|دیدن~didan|بین~bin|می‌بینم~mibinam|vedere
1|گفتن~goftan|گو~gu|می‌گویم~miguyam|dire
1|دانستن~dânestan|دان~dân|می‌دانم~midânam|sapere
1|خواندن~khândan|خوان~khân|می‌خوانم~mikhânam|leggere
1|نوشتن~neveshtan|نویس~nevis|می‌نویسم~minevisam|scrivere
1|خوابیدن~khâbidan|خواب~khâb|می‌خوابم~mikhâbam|dormire
1|زدن~zadan|زن~zan|می‌زنم~mizanam|colpire
1|خواستن~khâstan|خواه~khâh|می‌خواهم~mikhâham|volere
1|خریدن~kharidan|خر~khar|می‌خرم~mikharam|comprare
1|دادن~dâdan|ده~dah|می‌دهم~midaham|dare
2|توانستن~tavânestan|توان~tavân|می‌توانم~mitavânam|potere
2|گرفتن~gereftan|گیر~gir|می‌گیرم~migiram|prendere
2|شدن~shodan|شو~shav|می‌شوم~mishavam|diventare
2|پوشیدن~pushidan|پوش~push|می‌پوشم~mipusham|indossare
2|شنیدن~shenidan|شنو~shenav|می‌شنوم~mishenavam|sentire
2|فهمیدن~fahmidan|فهم~fahm|می‌فهمم~mifahmam|capire
2|گذاشتن~gozâshtan|گذار~gozâr|می‌گذارم~migozâram|mettere
2|نشستن~neshastan|نشین~neshin|می‌نشینم~mineshinam|sedersi
2|فروختن~forukhtan|فروش~forush|می‌فروشم~miforusham|vendere
2|پختن~pokhtan|پز~paz|می‌پزم~mipazam|cucinare
2|شناختن~shenâkhtan|شناس~shenâs|می‌شناسم~mishenâsam|conoscere
2|آوردن~âvardan|آور~âvar|می‌آورم~miyâvaram|portare
2|رسیدن~residan|رس~res|می‌رسم~miresam|arrivare
2|ماندن~mândan|مان~mân|می‌مانم~mimânam|restare
2|فرستادن~ferestâdan|فرست~ferest|می‌فرستم~miferestam|mandare
2|پرسیدن~porsidan|پرس~pors|می‌پرسم~miporsam|chiedere
2|بردن~bordan|بر~bar|می‌برم~mibaram|portare via
2|شستن~shostan|شو~shu|می‌شویم~mishuyam|lavare
2|شکستن~shekastan|شکن~shekan|می‌شکنم~mishekanam|rompere
2|خندیدن~khandidan|خند~khand|می‌خندم~mikhandam|ridere
2|بستن~bastan|بند~band|می‌بندم~mibandam|chiudere
3|ساختن~sâkhtan|ساز~sâz|می‌سازم~misâzam|costruire
3|افتادن~oftâdan|افت~oft|می‌افتم~miyoftam|cadere
3|انداختن~andâkhtan|انداز~andâz|می‌اندازم~miyandâzam|gettare
3|ترسیدن~tarsidan|ترس~tars|می‌ترسم~mitarsam|avere paura
3|کشیدن~keshidan|کش~kesh|می‌کشم~mikesham|tirare, disegnare
3|دویدن~davidan|دو~dav|می‌دوم~midavam|correre
3|بخشیدن~bakhshidan|بخش~bakhsh|می‌بخشم~mibakhsham|perdonare
4|ایستادن~istâdan|ایست~ist|می‌ایستم~miistam|stare in piedi, fermarsi
4|گذشتن~gozashtan|گذر~gozar|می‌گذرم~migozaram|passare
4|سوختن~sukhtan|سوز~suz|می‌سوزم~misuzam|bruciare
4|مردن~mordan|میر~mir|می‌میرم~mimiram|morire
4|باختن~bâkhtan|باز~bâz|می‌بازم~mibâzam|perdere (una partita)
4|گشتن~gashtan|گرد~gard|می‌گردم~migardam|girare, cercare
5|پذیرفتن~paziroftan|پذیر~pazir|می‌پذیرم~mipaziram|accettare
5|یافتن~yâftan|یاب~yâb|می‌یابم~miyâbam|trovare (formale)
5|کاشتن~kâshtan|کار~kâr|می‌کارم~mikâram|piantare
6|آموختن~âmukhtan|آموز~âmuz|می‌آموزم~miyâmuzam|imparare, insegnare (formale)
6|پرداختن~pardâkhtan|پرداز~pardâz|می‌پردازم~mipardâzam|pagare, dedicarsi a
7|سرودن~sorudan|سرا~sorâ|می‌سرایم~misorâyam|comporre poesie
`;

// errori tipici di chi parla italiano:  giusta|sbagliata|perché
const ERRORI = `
من ایتالیایی هستم.~man itâliyâyi hastam|من هستم ایتالیایی.~man hastam itâliyâyi|Il verbo va sempre alla fine.
من نان می‌خورم.~man nân mikhoram|من می‌خورم نان.~man mikhoram nân|Prima quello che mangi, poi il verbo.
خانه بزرگ~khâne-ye bozorg|بزرگ خانه~bozorg khâne|L'aggettivo va dopo il nome, unito dall'ezâfe.
کتاب من~ketâb-e man|من کتاب~man ketâb|Prima la cosa, poi la persona: ketâb-e man.
دو کتاب~do ketâb|دو کتاب‌ها~do ketâbhâ|Dopo un numero il nome resta al singolare.
من پول ندارم.~man pul nadâram|من پول نمی‌دارم.~man pul nemidâram|«Avere» al presente non prende می.
من به خانه می‌روم.~man be khâne miravam|من به خانه رفتم فردا.~man be khâne raftam fardâ|Raftam è passato: con «domani» serve il presente.
من این کتاب را می‌خواهم.~man in ketâb râ mikhâham|من این کتاب می‌خواهم.~man in ketâb mikhâham|Con «questo libro» (oggetto preciso) ci vuole را.
می‌خواهم بروم.~mikhâham beravam|می‌خواهم رفتن.~mikhâham raftan|Dopo «voglio» si usa il congiuntivo, non l'infinito.
باید بخوابم.~bâyad bekhâbam|باید می‌خوابم.~bâyad mikhâbam|Dopo bâyad: be- al posto di mi-.
او معلم است.~u mo'allem ast|او یک معلم هست.~u yek mo'allem hast|Per dire il mestiere non serve «un», e «è» è است.
تو کجا می‌روی؟~to kojâ miravi?|کجا می‌روی تو؟~kojâ miravi to?|La parola domanda sta prima del verbo, il verbo in fondo.
من از تو بزرگ‌تر هستم.~man az to bozorgtar hastam|من بزرگ‌تر با تو هستم.~man bozorgtar bâ to hastam|Nel confronto «di» è از e viene prima.
دیروز خسته بودم.~diruz khaste budam|دیروز خسته هستم.~diruz khaste hastam|Con «ieri» serve il passato: budam.
بزرگ‌ترین شهر~bozorgtarin shahr|شهر بزرگ‌ترین~shahr bozorgtarin|Il superlativo -tarin va prima del nome.
من چای می‌خورم.~man chây mikhoram|من چای هستم.~man chây hastam|Hai detto «io sono un tè»! Bere è mikhoram.
سه سال است که اینجا زندگی می‌کنم.~se sâl ast ke injâ zendegi mikonam|سه سال است که اینجا زندگی کردم.~se sâl ast ke injâ zendegi kardam|Vivi ancora qui: presente, come in italiano.
دارم غذا می‌خورم.~dâram ghazâ mikhoram|دارم غذا خوردن.~dâram ghazâ khordan|Nel progressivo si coniugano tutti e due i verbi.
نه پول دارم نه وقت.~na pul dâram na vaght|نه پول ندارم نه وقت.~na pul nadâram na vaght|Con «né… né» il verbo persiano è affermativo.
از دیدن شما خوشحالم.~az didan-e shomâ khoshhâlam|از می‌بینم شما خوشحالم.~az mibinam shomâ khoshhâlam|Dopo una preposizione serve l'infinito.
دوستی که با او آمدم~dusti ke bâ u âmadam|دوستی با که آمدم~dusti bâ ke âmadam|La preposizione va dopo «ke», con u: ke bâ u.
اگر باران بیاید، نمی‌روم.~agar bârân biyâyad, nemiravam|اگر باران خواهد آمد، نمی‌روم.~agar bârân khâhad âmad, nemiravam|Dopo agar niente futuro: congiuntivo.
اگر پول داشتم، می‌خریدم.~agar pul dâshtam, mikharidam|اگر پول داشته باشم، می‌خریدم.~agar pul dâshte bâsham, mikharidam|Ipotesi irreale: imperfetto in tutte e due le parti.
سارا گفت که خسته است.~sârâ goft ke khaste ast|سارا گفت که خسته بودم.~sârâ goft ke khaste budam|Nel discorso riferito il tempo resta, cambia la persona.
با اینکه خسته بودم، رفتم.~bâ inke khaste budam, raftam|با اینکه خسته باشم، رفتم.~bâ inke khaste bâsham, raftam|Dopo «anche se» il persiano usa il verbo normale.
یکی از دوستانم آمد.~yeki az dustânam âmad|یکی از دوستم آمد.~yeki az dustam âmad|«Uno dei»: yeki az + plurale.
هیچ‌کس نیامد.~hichkas nayâmad|هیچ‌کس آمد.~hichkas âmad|Con «nessuno» il verbo è sempre negativo.
در باز شد.~dar bâz shod|در را باز شد.~dar râ bâz shod|Con shodan la porta è il soggetto: niente râ.
نزدیک بود بیفتم.~nazdik bud biyoftam|نزدیک بود نیفتم.~nazdik bud nayoftam|«Per poco non cadevo»: in persiano il congiuntivo è affermativo.
فردا خواهم رفت.~fardâ khâham raft|فردا خواهم بروم.~fardâ khâham beravam|Futuro formale: khâham + radice del passato.
شما چه فرمودید؟~shomâ che farmudid?|من چه فرمودم؟~man che farmudam?|Farmudan si usa solo per gli altri: per te, arz kardam.
دلت می‌خواهد برویم؟~delat mikhâhad beravim?|دلت می‌خواهی برویم؟~delat mikhâhi beravim?|Il verbo resta alla terza persona: chi vuole è nel possessivo.
بعید است بیاید.~ba'id ast biyâyad|بعید است می‌آید.~ba'id ast miyâyad|Dopo «è improbabile» serve il congiuntivo.
هرگز او را ندیده‌ام.~hargez u râ nadide-am|هرگز او را دیده‌ام.~hargez u râ dide-am|Con hargez il verbo è negativo.
`;

// coppie di suoni:  parola|parola|suono
const COPPIE = `
باد~bâd|بد~bad|a
کار~kâr|کر~kar|a
بام~bâm|بم~bam|a
دار~dâr|در~dar|a
خار~khâr|هار~hâr|kh
خیس~khis|هیس~his|kh
خال~khâl|هال~hâl|kh
قند~ghand|کند~kand|gh
غاز~ghâz|گاز~gâz|gh
باغ~bâgh|باک~bâk|gh
شیر~shir|سیر~sir|sh
شب~shab|سبد~sabad|sh
چای~chây|جای~jây|ch
چشم~cheshm|جشن~jashn|ch
`;
const SUONI = {
  a: { it: 'La «â» lunga è scura, quasi una «o» aperta (bâd, vento). La «a» breve è chiara, tra «a» ed «e» (bad, cattivo).' },
  kh: { it: 'خ (kh) gratta in gola, come la «j» spagnola di jamón. ه (h) è solo un soffio d\'aria.' },
  gh: { it: 'ق e غ si fanno in fondo alla gola, dove si fanno i gargarismi. گ è la nostra «g» di gatto, ک la «c» di casa.' },
  sh: { it: 'ش è «sc» di sciarpa, س è la «s» di sole: attento ai puntini.' },
  ch: { it: 'چ è la «c» di ciao, ج è la «g» di gelato.' },
};

// dialoghi: rispondi tu.  #id|livello|icona|titolo, poi  battuta|cosa devi dire|risposta d'esempio|parole che servono (gruppi con ; alternative con /)
const DIALOGHI = `
#bar|1|☕|In una casa da tè
سلام! بفرمایید.~salâm! befarmâyid|Saluta e chiedi un tè, per favore.|سلام! یک چای، لطفاً.~salâm! yek chây, lotfan|چای/chay
چیز دیگری می‌خواهید؟~chiz-e digari mikhâhid?|Di' che vuoi anche del pane e formaggio.|بله، نان و پنیر می‌خواهم.~bale, nân o panir mikhâham|نان/nan/نون/nun;پنیر/panir
نوش جان! خوشمزه است؟~nush-e jân! khoshmaze ast?|Di' che è molto buono.|بله، خیلی خوشمزه است!~bale, kheyli khoshmaze ast|خوشمزه/خوب/khoshmaze/khub
قابلی ندارد.~ghâbeli nadârad|È cortesia! Chiedi quanto costa.|خیلی ممنون. چقدر است؟~kheyli mamnun. cheghadr ast?|چقدر/چند/cheghadr/cheqadr/chand
ده هزار تومان. خداحافظ!~dah hezâr tomân. khodâhâfez|Ringrazia e saluta.|ممنون، خداحافظ!~mamnun, khodâhâfez|ممنون/مرسی/mamnun/mersi;خداحافظ/khodahafez
#bazar|1|🛍️|Contrattare al bazar
سلام! چی می‌خواهید؟~salâm! chi mikhâhid?|Di' che vuoi un tappeto piccolo.|یک فرش کوچک می‌خواهم.~yek farsh-e kuchak mikhâham|فرش/farsh
این فرش خیلی زیباست!~in farsh kheyli zibâst|Chiedi quanto costa.|چقدر است؟~cheghadr ast?|چقدر/چند/cheghadr/cheqadr/chand
پنج میلیون تومان.~panj milyun tomân|Di' che è molto caro.|خیلی گران است!~kheyli gerân ast|گران/گرون/geran/gerun
خب، چهار میلیون.~khob, chahâr milyun|Chiedi se fa uno sconto.|تخفیف می‌دهید؟~takhfif midahid?|تخفیف/takhfif
سه میلیون، فقط برای شما!~se milyun, faghat barâye shomâ|Accetta: di' che vuoi questo.|باشه، این را می‌خواهم.~bâshe, in râ mikhâham|می‌خواهم/می‌خوام/باشه/mikhaham/mikham/bashe
#taxi|2|🚕|In taxi
سلام، کجا می‌روید؟~salâm, kojâ miravid?|Di' che vai all'albergo, in piazza Azadi.|سلام، به هتل می‌روم، میدان آزادی.~salâm, be hotel miravam, meydân-e âzâdi|هتل/hotel/آزادی/azadi
اهل کجا هستید؟~ahl-e kojâ hastid?|Di' che vieni dall'Italia.|من از ایتالیا هستم.~man az itâliyâ hastam|ایتالیا/ایتالیایی/italiya/italiyayi/italia
چه خوب! فارسی را کجا یاد گرفتید؟~che khub! fârsi râ kojâ yâd gereftid?|Di' che l'hai imparato con un amico iraniano.|با یک دوست ایرانی یاد گرفتم.~bâ yek dust-e irâni yâd gereftam|دوست/دوستم/dust/dustam
رسیدیم. اینجاست؟~residim. injâst?|Di' di sì, e chiedi che si fermi qui.|بله، لطفاً اینجا نگه دارید.~bale, lotfan injâ negah dârid|اینجا/inja/بله/bale
قابلی ندارد!~ghâbeli nadârad|Ringrazia e chiedi quanto costa.|ممنون، چقدر شد؟~mamnun, cheghadr shod?|چقدر/چند/cheghadr/cheqadr/chand
#medico|2|🩺|Dal medico
سلام، بفرمایید. مشکل چیست؟~salâm, befarmâyid. moshkel chist?|Di' che ti fa male la testa.|سرم درد می‌کند.~saram dard mikonad|سر/سرم/سردرد/sar/saram;درد/dard
از کِی؟~az key?|Di' da ieri.|از دیروز.~az diruz|دیروز/diruz
تب دارید؟~tab dârid?|Di' che ieri sera avevi la febbre.|بله، دیشب تب داشتم.~bale, dishab tab dâshtam|تب/tab
این دارو را بخورید.~in dâru râ bokhorid|Chiedi dov'è la farmacia.|داروخانه کجاست؟~dârukhâne kojâst?|داروخانه/darukhane;کجا/کجاست/koja/kojast
کنار بیمارستان. زود خوب شوید!~kenâr-e bimârestân. zud khub shavid|Ringrazia e saluta.|خیلی ممنون، خداحافظ.~kheyli mamnun, khodâhâfez|ممنون/مرسی/mamnun/mersi
#suoceri|2|🏡|A casa dei suoceri
سلام! خوش آمدید! بفرمایید تو.~salâm! khosh âmadid! befarmâyid tu|Saluta e ringrazia.|سلام! خیلی ممنون.~salâm! kheyli mamnun|سلام/salam;ممنون/مرسی/mamnun/mersi
چای می‌خورید؟~chây mikhorid?|Accetta: sì, grazie.|بله، ممنون.~bale, mamnun|بله/آره/bale/are
غذا چطور است؟~ghazâ chetor ast?|Di' che è buonissimo.|خیلی خوشمزه است!~kheyli khoshmaze ast|خوشمزه/عالی/khoshmaze/ali
ایران را دوست دارید؟~irân râ dust dârid?|Di' che ti piace molto l'Iran.|بله، ایران را خیلی دوست دارم.~bale, irân râ kheyli dust dâram|دوست/dust;دارم/daram
باز هم بیایید!~bâz ham biyâyid|Ringrazia per la loro fatica (la formula di cortesia).|دست شما درد نکند!~dast-e shomâ dard nakonad|دست/ممنون/dast/mamnun
#famiglia|1|👪|Parlare della famiglia
خانواده تو بزرگ است؟~khânevâde-ye to bozorg ast?|Di' che hai un fratello e una sorella.|من یک برادر و یک خواهر دارم.~man yek barâdar va yek khâhar dâram|برادر/baradar;خواهر/khahar
برادرت چند ساله است؟~barâdarat chand sâle ast?|Di' che ha vent'anni.|او بیست ساله است.~u bist sâle ast|بیست/bist
شغلش چیست؟~shoghlash chist?|Di' che è studente.|او دانشجو است.~u dâneshju ast|دانشجو/daneshju
پدر و مادرت کجا زندگی می‌کنند؟~pedar o mâdarat kojâ zendegi mikonand?|Di' che vivono in Italia.|در ایتالیا زندگی می‌کنند.~dar itâliyâ zendegi mikonand|ایتالیا/italiya/italia
#citta|1|🗺️|Dove si trova?
ببخشید، چیزی می‌خواهید؟~bebakhshid, chizi mikhâhid?|Chiedi dov'è il museo.|موزه کجاست؟~muze kojâst?|موزه/muze;کجا/کجاست/koja/kojast
کنار پارک است. می‌دانید پارک کجاست؟~kenâr-e pârk ast. midânid pârk kojâst?|Di' di no, non lo sai.|نه، نمی‌دانم.~na, nemidânam|نمی‌دانم/نه/nemidanam/na
نزدیک است. با اتوبوس می‌روید؟~nazdik ast. bâ otobus miravid?|Di' che vai a piedi o in macchina.|نه، با ماشین می‌روم.~na, bâ mâshin miravam|ماشین/پیاده/mashin/piyade
موزه امروز باز است.~muze emruz bâz ast|Ringrazia.|خیلی ممنون!~kheyli mamnun|ممنون/مرسی/mamnun/mersi
#vestiti|2|👕|Comprare una camicia
سلام، چه کمکی می‌توانم بکنم؟~salâm, che komaki mitavânam bokonam?|Di' che vuoi una camicia blu.|یک پیراهن آبی می‌خواهم.~yek pirâhan-e âbi mikhâham|پیراهن/pirahan;آبی/abi
این چطور است؟~in chetor ast?|Di' che è troppo stretta.|زیادی تنگ است.~ziyâdi tang ast|تنگ/tang
این یکی بزرگ‌تر است.~in yeki bozorgtar ast|Chiedi quanto costa.|چقدر است؟~cheghadr ast?|چقدر/چند/cheghadr/cheqadr/chand
پانصد هزار تومان.~pânsad hezâr tomân|Accetta: di' che la prendi.|باشه، همین را می‌خواهم.~bâshe, hamin râ mikhâham|می‌خواهم/باشه/می‌خرم/mikhaham/bashe/mikharam
#invito|2|💌|Un invito
جمعه تولد من است. می‌آیی؟~jom'e tavallod-e man ast. miyâyi?|Accetta e chiedi a che ora.|بله، حتماً! ساعت چند؟~bale, hatman! sâ'at-e chand?|ساعت/saat/sa'at;چند/chand
ساعت هشت شب.~sâ'at-e hasht-e shab|Chiedi dov'è la festa.|مهمانی کجاست؟~mehmâni kojâst?|کجا/کجاست/koja/kojast
در خانه مادرم.~dar khâne-ye mâdaram|Di' che porti un dolce.|من شیرینی می‌آورم.~man shirini miyâvaram|شیرینی/کیک/shirini/keyk
عالی! منتظرم.~âli! montazeram|Saluta: ci vediamo venerdì.|جمعه می‌بینمت!~jom'e mibinamat|جمعه/jome/jom'e
#esperienze|3|🧭|Sei mai stato in Iran?
تا حالا به ایران رفته‌ای؟~tâ hâlâ be irân rafte-i?|Di' che ci sei andato una volta.|بله، یک بار رفته‌ام.~bale, yek bâr rafte-am|رفته‌ام/رفته/رفتم/rafteam/raftam/rafte
کجاها را دیده‌ای؟~kojâhâ râ dide-i?|Di' che hai visto Isfahan e Shiraz.|اصفهان و شیراز را دیده‌ام.~esfahân va shirâz râ dide-am|اصفهان/esfahan;شیراز/shiraz
سفر چطور بود؟~safar chetor bud?|Di' che è stata l'esperienza più bella della tua vita.|بهترین تجربه زندگی‌ام بود.~behtarin tajrobe-ye zendegi-am bud|تجربه/سفر/tajrobe/safar;بهترین/behtarin
دوباره می‌روی؟~dobâre miravi?|Di' che se hai tempo ci vai d'estate.|اگر وقت داشته باشم، تابستان می‌روم.~agar vaght dâshte bâsham, tâbestân miravam|اگر/اگه/agar/age;تابستان/tabestan
#colloquio|3|👔|Un colloquio di lavoro
بفرمایید، خودتان را معرفی کنید.~befarmâyid, khodetân râ mo'arrefi konid|Di' il tuo nome e che lavoro fai.|من مارکو هستم و مهندس هستم.~man mârko hastam va mohandes hastam|هستم/hastam/اسم/esm
چند سال است که کار می‌کنید؟~chand sâl ast ke kâr mikonid?|Di' che lavori da cinque anni.|پنج سال است که کار می‌کنم.~panj sâl ast ke kâr mikonam|سال/sal
چرا می‌خواهید اینجا کار کنید؟~cherâ mikhâhid injâ kâr konid?|Di' che vuoi imparare cose nuove.|برای اینکه می‌خواهم چیزهای جدید یاد بگیرم.~barâye inke mikhâham chizhâ-ye jadid yâd begiram|یاد/yad
کِی می‌توانید شروع کنید؟~key mitavânid shoru' konid?|Di' il mese prossimo.|ماه آینده.~mâh-e âyande|ماه/mah
با شما تماس می‌گیریم.~bâ shomâ tamâs migirim|Ringrazia e saluta.|خیلی ممنون، روز خوبی داشته باشید.~kheyli mamnun, ruz-e khubi dâshte bâshid|ممنون/متشکرم/mamnun/moteshakkeram
#opinione|3|💡|Di che parere sei?
به نظر تو زندگی در شهر بهتر است؟~be nazar-e to zendegi dar shahr behtar ast?|Di' la tua opinione con «secondo me».|به نظر من زندگی در روستا بهتر است.~be nazar-e man zendegi dar rustâ behtar ast|نظر/نظرم/nazar/nazaram
چرا؟~cherâ?|Di' che l'aria è più pulita.|چون هوا تمیزتر است.~chon havâ tamiztar ast|هوا/hava
ولی در روستا کار نیست!~vali dar rustâ kâr nist|Di' che hai ragione, ma che c'è internet.|حق با توست، ولی اینترنت هست.~hagh bâ tost, vali internet hast|اینترنت/internet
پس موافقیم!~pas movâfeghim|Di' che dipende.|بستگی دارد!~bastegi dârad|بستگی/bastegi
#telefono|4|☎️|Una telefonata in ufficio
الو، شرکت پارس، بفرمایید.~alo, sherkat-e pârs, befarmâyid|Chiedi di parlare con la signora Rezai.|سلام، می‌توانم با خانم رضایی صحبت کنم؟~salâm, mitavânam bâ khânom-e rezâyi sohbat konam?|رضایی/rezayi/rezai
ایشان در جلسه هستند.~ishân dar jalase hastand|Chiedi se può dirti quando finisce la riunione.|می‌توانید بگویید جلسه کِی تمام می‌شود؟~mitavânid beguyid jalase key tamâm mishavad?|کِی/کی/key/ساعت/saat;جلسه/jalase
نمی‌دانم. پیغامی دارید؟~nemidânam. peyghâmi dârid?|Di' di dirle che hai telefonato.|لطفاً بگویید که من زنگ زدم.~lotfan beguyid ke man zang zadam|زنگ/تماس/zang/tamas
شماره‌تان را دارند؟~shomâretân râ dârand?|Di' che gliel'avevi dato ieri.|بله، دیروز داده بودم.~bale, diruz dâde budam|دیروز/diruz;داده/دادم/dade/dadam
حتماً می‌گویم.~hatman miguyam|Ringrazia e saluta.|خیلی ممنون، خداحافظ.~kheyli mamnun, khodâhâfez|ممنون/مرسی/mamnun/mersi
#se_fossi|4|🌈|Se vincessi alla lotteria
اگر برنده می‌شدی، چه کار می‌کردی؟~agar barande mishodi, che kâr mikardi?|Di' che compreresti una casa vicino al mare.|یک خانه کنار دریا می‌خریدم.~yek khâne kenâr-e daryâ mikharidam|خانه/khane;می‌خریدم/mikharidam
کار را رها می‌کردی؟~kâr râ rahâ mikardi?|Di' di no, continueresti a lavorare.|نه، به کارم ادامه می‌دادم.~na, be kâram edâme midâdam|کار/کارم/kar/karam
به من هم چیزی می‌دادی؟~be man ham chizi midâdi?|Di' che lo porteresti in viaggio.|تو را به سفر می‌بردم!~to râ be safar mibordam|سفر/safar
چه دوست خوبی!~che dust-e khubi|Di': magari vincessi!|کاش برنده می‌شدم!~kâsh barande mishodam|کاش/kash/کاشکی
#officina|4|🧰|La macchina rotta
سلام، ماشینتان چه شده؟~salâm, mâshinetân che shode?|Di' che si è guastata mentre andavi al lavoro.|وقتی به سر کار می‌رفتم، خراب شد.~vaghti be sar-e kâr miraftam, kharâb shod|خراب/kharab
باید آن را بررسی کنیم.~bâyad ân râ barrasi konim|Chiedi quanto tempo ci vuole.|چقدر طول می‌کشد؟~cheghadr tul mikeshad?|چقدر/cheghadr/cheqadr/کی/key
تا پس‌فردا.~tâ pasfardâ|Di' che devi andare in viaggio domani.|باید فردا به سفر بروم!~bâyad fardâ be safar beravam|فردا/farda;سفر/safar
سعی می‌کنم زودتر آماده شود.~sa'y mikonam zudtar âmâde shavad|Ringrazia e di' che aspetti la telefonata.|ممنون، منتظر تماس شما هستم.~mamnun, montazer-e tamâs-e shomâ hastam|ممنون/مرسی/mamnun/mersi;منتظر/montazer
#affare|5|💹|Trattare un affare
پیشنهاد شما چیست؟~pishnehâd-e shomâ chist?|Di' che vuoi comprare cento tappeti.|می‌خواهیم صد فرش بخریم.~mikhâhim sad farsh bekharim|صد/sad;فرش/farsh
قیمت هر کدام ده میلیون است.~gheymat-e har kodâm dah milyun ast|Di' che accetti a patto che facciano uno sconto.|قبول می‌کنم، به شرط اینکه تخفیف بدهید.~ghabul mikonam, be shart-e inke takhfif bedahid|شرط/اگر/shart/agar;تخفیف/takhfif
پنج درصد تخفیف می‌دهیم.~panj darsad takhfif midahim|Di' che devi consultarti con i colleghi.|باید با همکارانم مشورت کنم.~bâyad bâ hamkârânam mashverat konam|همکارانم/همکار/hamkaranam/hamkar
کِی خبر می‌دهید؟~key khabar midahid?|Di' che la risposta sarà annunciata domani.|جواب فردا اعلام خواهد شد.~javâb fardâ e'lâm khâhad shod|فردا/farda
#film|5|🎬|Dopo il film
به نظرت فیلم چطور بود؟~be nazarat film chetor bud?|Di' che ti ha colpito molto.|خیلی تحت تأثیر قرار گرفتم.~kheyli taht-e ta'sir gharâr gereftam|تأثیر/تاثیر/tasir/ta'sir
من از آخرش خوشم نیامد.~man az âkharash khosham nayâmad|Di' che l'ultima scena era la migliore.|به نظر من آخرین صحنه بهترین بود.~be nazar-e man âkharin sahne behtarin bud|صحنه/آخرین/sahne/akharin
کارگردانش را می‌شناسی؟~kârgardânash râ mishenâsi?|Di' che ha vinto un premio l'anno scorso.|بله، سال پیش جایزه برد.~bale, sâl-e pish jâyeze bord|جایزه/jayeze
پس باید فیلم‌های دیگرش را ببینم.~pas bâyad filmhâ-ye digarash râ bebinam|Consigliaglielo caldamente.|پیشنهاد می‌کنم حتماً ببینی.~pishnehâd mikonam hatman bebini|حتماً/حتما/پیشنهاد/hatman/pishnehad
#notizia|6|📲|Vera o falsa?
شنیده‌ای؟ مدرسه‌ها یک ماه بسته می‌شوند!~shenide-i? madresehâ yek mâh baste mishavand|Di' che è solo una diceria.|این فقط یک شایعه است.~in faghat yek shâye'e ast|شایعه/shayee/shaye'e
ولی همه می‌گویند!~vali hame miguyand|Chiedi qual è la fonte della notizia.|منبع خبر چیست؟~manba'-e khabar chist?|منبع/manba
نمی‌دانم، در اینترنت خواندم.~nemidânam, dar internet khândam|Di' che i media non l'hanno confermata.|رسانه‌ها آن را تأیید نکرده‌اند.~resânehâ ân râ ta'yid nakarde-and|رسانه‌ها/رسانه/resaneha/resane
شاید حق با تو باشد.~shâyad hagh bâ to bâshad|Di' che è meglio aspettare fino a domani.|بهتر است تا فردا صبر کنیم.~behtar ast tâ fardâ sabr konim|فردا/farda;صبر/sabr
#giu|6|🫀|Un amico giù di morale
چی شده؟ دلگیر به نظر می‌رسی.~chi shode? delgir be nazar miresi|Di' che hai nostalgia di casa.|دلم برای خانه تنگ شده است.~delam barâye khâne tang shode ast|دلم/delam;تنگ/tang
می‌خواهی حرف بزنیم؟~mikhâhi harf bezanim?|Di' di sì, e che ti sei stufato di stare solo.|بله، حوصله‌ام از تنهایی سر رفته است.~bale, howsele-am az tanhâyi sar rafte ast|حوصله‌ام/حوصله/تنهایی/hosele/howsele/tanhayi
بیا برویم بیرون دیگه!~biyâ beravim birun dige|Di' che però hai sonno.|آخه خوابم می‌آید.~âkhe khâbam miyâyad|خوابم/khabam
مگه ساعت چند است؟ بلند شو!~mage sâ'at chand ast? boland show|Accetta e ringrazia l'amico.|باشه، برویم. ممنون که هستی!~bâshe, beravim. mamnun ke hasti|باشه/برویم/ممنون/bashe/beravim/mamnun
#professore|7|👑|Dal professore
بفرمایید، چه امری دارید؟~befarmâyid, che amri dârid?|Chiedi con rispetto se ti permette di dire una cosa.|جناب استاد، اجازه می‌دهید عرض کنم؟~jenâb-e ostâd, ejâze midahid arz konam?|اجازه/ejaze;عرض/arz
خواهش می‌کنم، بفرمایید.~khâhesh mikonam, befarmâyid|Di' che la tua ricerca è sulla poesia di Hafez.|تحقیق من درباره شعر حافظ است.~tahghigh-e man darbâre-ye she'r-e hâfez ast|تحقیق/tahghigh/tahqiq;حافظ/hafez
چه موضوع خوبی! چه کمکی از من برمی‌آید؟~che mowzu'-e khubi! che komaki az man barmiyâyad?|Chiedi di poter venire da lui la settimana prossima.|اگر ممکن است، هفته آینده خدمت برسم.~agar momken ast, hafte-ye âyande khedmat beresam|خدمت/khedmat;هفته/hafte
سه‌شنبه تشریف بیاورید.~seshanbe tashrif biyâvarid|Ringrazia in modo formale.|خیلی لطف فرمودید، ممنونم.~kheyli lotf farmudid, mamnunam|لطف/ممنونم/ممنون/lotf/mamnunam/mamnun
#hafez|7|🌹|Il responso di Hafez
نیت کن و دیوان را باز کن.~niyat kon va divân râ bâz kon|Di' che hai espresso un desiderio.|آرزو کردم.~ârezu kardam|آرزو/نیت/arezu/niyat
چه غزل زیبایی آمد!~che ghazal-e zibâyi âmad|Chiedi che cosa significa questo distico.|معنای این بیت چیست؟~ma'nâ-ye in beyt chist?|معنای/معنی/یعنی/mana/ma'na/mani/yani;بیت/beyt
می‌گوید که جدایی تمام خواهد شد.~miguyad ke jodâyi tamâm khâhad shod|Chiedi se l'usignolo è una metafora.|بلبل اینجا استعاره است؟~bolbol injâ este'âre ast?|بلبل/bolbol;استعاره/esteare/este'are
بله، بلبل همان عاشق است.~bale, bolbol hamân âshegh ast|Di' che ti sei inebriato della bellezza di questa poesia.|از زیبایی این شعر مست شدم.~az zibâyi-ye in she'r mast shodam|مست/زیبایی/mast/zibayi;شعر/sher/she'r
`;

// storie: scegli la risposta.  #id|livello|icona|titolo, poi  battuta|italiano|giusta|sbagliata|sbagliata
const STORIE = `
#conoscersi|1|👋|Fare conoscenza
سلام! اسم شما چیست؟~salâm! esm-e shomâ chist?|Ciao! Come si chiama?|اسم من آنا است.~esm-e man ânâ ast|ساعت سه است.~sâ'at se ast|من گرسنه هستم.~man gorosne hastam
خوشبختم. اهل کجا هستید؟~khoshbakhtam. ahl-e kojâ hastid?|Piacere. Di dov'è?|من از ایتالیا هستم.~man az itâliyâ hastam|من معلم هستم.~man mo'allem hastam|به خانه می‌روم.~be khâne miravam
فارسی حرف می‌زنید؟~fârsi harf mizanid?|Parla persiano?|کمی، هنوز یاد می‌گیرم.~kami, hanuz yâd migiram|نه، قهوه نمی‌خورم.~na, ghahve nemikhoram|بله، فرش می‌خواهم.~bale, farsh mikhâham
خیلی خوب حرف می‌زنید!~kheyli khub harf mizanid|Parla molto bene!|خیلی ممنون!~kheyli mamnun|خیلی گران است.~kheyli gerân ast|شب بخیر.~shab bekheyr
#chai|1|☕|Un tè al bazar
بفرمایید، چای می‌خورید؟~befarmâyid, chây mikhorid?|Prego, beve un tè?|بله، لطفاً.~bale, lotfan|نه، من دکتر نیستم.~na, man doktor nistam|زیر میز است.~zir-e miz ast
با قند؟~bâ ghand?|Con lo zucchero?|بله، ممنون.~bale, mamnun|ساعت پنج.~sâ'at-e panj|با خواهرم.~bâ khâharam
کیک هم داریم.~keyk ham dârim|Abbiamo anche la torta.|یک کیک کوچک، لطفاً.~yek keyk-e kuchak, lotfan|من کیک هستم.~man keyk hastam|کیک می‌خوابد.~keyk mikhâbad
نوش جان!~nush-e jân|Buon appetito!|مرسی!~mersi|خداحافظ!~khodâhâfez|ببخشید!~bebakhshid
#albergo|2|🏨|In albergo
سلام، خوش آمدید.~salâm, khosh âmadid|Salve, benvenuto.|سلام، یک اتاق برای دو شب می‌خواهم.~salâm, yek otâgh barâye do shab mikhâham|سلام، من اتاق هستم.~salâm, man otâgh hastam|سلام، دو شب گرسنه است.~salâm, do shab gorosne ast
برای چند نفر؟~barâye chand nafar?|Per quante persone?|برای دو نفر.~barâye do nafar|ساعت دو.~sâ'at-e do|دو کیلو.~do kilo
گذرنامه، لطفاً.~gozarnâme, lotfan|Il passaporto, per favore.|بفرمایید.~befarmâyid|نمی‌خورم.~nemikhoram|دیروز رفتم.~diruz raftam
صبحانه ساعت هفت است.~sobhâne sâ'at-e haft ast|La colazione è alle sette.|خیلی خوب، ممنون.~kheyli khub, mamnun|من هفت هستم.~man haft hastam|قرمز دوست دارم.~ghermez dust dâram
#ospite|2|🙇|Ospite in una casa iraniana
سلام! بفرمایید تو!~salâm! befarmâyid tu|Salve! Prego, entri!|سلام! خیلی ممنون. این برای شماست.~salâm! kheyli mamnun. in barâye shomâst|نه، خداحافظ.~na, khodâhâfez|چقدر است؟~cheghadr ast?
چرا زحمت کشیدید! قابلی نداشت…~cherâ zahmat keshidid! ghâbeli nadâsht|Non doveva disturbarsi!|یک هدیه کوچک است.~yek hediye-ye kuchak ast|بله، خیلی گران بود.~bale, kheyli gerân bud|من هدیه هستم.~man hediye hastam
کمی دیگر برنج می‌خورید؟~kami digar berenj mikhorid?|Prende ancora un po' di riso?|ممنون، سیر شدم. خیلی خوشمزه بود!~mamnun, sir shodam. kheyli khoshmaze bud|نه، خوشمزه نبود.~na, khoshmaze nabud|برنج آبی است.~berenj âbi ast
باز هم پیش ما بیایید!~bâz ham pish-e mâ biyâyid|Torni ancora da noi!|حتماً! دست شما درد نکند.~hatman! dast-e shomâ dard nakonad|دیروز نمی‌آیم.~diruz nemiyâyam|سرم درد می‌کند.~saram dard mikonad
#casa_nuova|1|🏠|La casa nuova
این خانه من است. چطور است؟~in khâne-ye man ast. chetor ast?|Questa è casa mia. Com'è?|خیلی زیباست!~kheyli zibâst|من گربه هستم.~man gorbe hastam|ساعت ده است.~sâ'at dah ast
اتاق من اینجاست.~otâgh-e man injâst|La mia stanza è qui.|پنجره بزرگ است!~panjare bozorg ast|پنجره گرسنه است.~panjare gorosne ast|نه، نمی‌خورم.~na, nemikhoram
چای می‌خوری؟~chây mikhori?|Bevi un tè?|بله، ممنون.~bale, mamnun|بله، زیر میز.~bale, zir-e miz|نه، من چای نیستم.~na, man chây nistam
دوباره بیا!~dobâre biyâ|Torna ancora!|حتماً! خداحافظ.~hatman! khodâhâfez|من آمدم دیروز نیستم.~man âmadam diruz nistam|سلام، صبح بخیر!~salâm, sobh bekheyr
#treno|2|🚆|In treno
ببخشید، اینجا خالی است؟~bebakhshid, injâ khâli ast?|Scusi, è libero qui?|بله، بفرمایید بنشینید.~bale, befarmâyid beneshinid|بله، من خالی هستم.~bale, man khâli hastam|دیروز نشستم.~diruz neshastam
به کجا سفر می‌کنید؟~be kojâ safar mikonid?|Dove è diretto?|به شیراز می‌روم.~be shirâz miravam|از تهران آمدند.~az tehrân âmadand|با قطار هستم.~bâ ghatâr hastam
شیراز را دوست دارید؟~shirâz râ dust dârid?|Le piace Shiraz?|هنوز آن را ندیدم، ولی می‌خواهم ببینم.~hanuz ân râ nadidam, vali mikhâham bebinam|شیراز مرا می‌خورد.~shirâz marâ mikhorad|بله، خیلی ارزان بودم.~bale, kheyli arzân budam
این میوه را بخورید.~in mive râ bokhorid|Prenda questa frutta.|دست شما درد نکند!~dast-e shomâ dard nakonad|نخورید!~nakhorid|قرمز است چون دیر است.~ghermez ast chon dir ast
#vicino|3|📦|Il nuovo vicino
سلام! شما همسایه جدید هستید؟~salâm! shomâ hamsâye-ye jadid hastid?|Salve! Lei è il nuovo vicino?|بله، تازه اسباب‌کشی کرده‌ایم.~bale, tâze asbâbkeshi karde-im|بله، فردا رفته‌ام.~bale, fardâ rafte-am|نه، همسایه می‌خورم.~na, hamsâye mikhoram
چند وقت است که در ایران هستید؟~chand vaght ast ke dar irân hastid?|Da quanto tempo è in Iran?|دو سال است که اینجا زندگی می‌کنم.~do sâl ast ke injâ zendegi mikonam|به مدت فردا.~be moddat-e fardâ|ساعت دو بودم.~sâ'at-e do budam
اگر کمک بخواهید، به من بگویید.~agar komak bekhâhid, be man beguyid|Se vuole aiuto, me lo dica.|لطف دارید! خیلی ممنون.~lotf dârid! kheyli mamnun|کمک را نمی‌شناسم.~komak râ nemishenâsam|بله، کمک بد بود.~bale, komak bad bud
داشتم چای دم می‌کردم. می‌آیید؟~dâshtam chây dam mikardam. miyâyid?|Stavo preparando il tè. Viene?|با کمال میل!~bâ kamâl-e meyl|چای نمی‌آید.~chây nemiyâyad|من دم نمی‌شوم.~man dam nemishavam
#litigio|3|🕊️|Fare pace
چرا دیروز زنگ نزدی؟~cherâ diruz zang nazadi?|Perché ieri non hai telefonato?|معذرت می‌خواهم، یادم رفت.~ma'zerat mikhâham, yâdam raft|چون فردا زنگ زدم.~chon fardâ zang zadam|زنگ خوشمزه بود.~zang khoshmaze bud
خیلی منتظر بودم!~kheyli montazer budam|Ho aspettato tanto!|حق با توست، اشتباه کردم.~hagh bâ tost, eshtebâh kardam|خوش به حال من!~khosh be hâl-e man|تو خیلی منتظر است.~to kheyli montazer ast
باشه، ولی دیگر این کار را نکن.~bâshe, vali digar in kâr râ nakon|Va bene, ma non farlo più.|قول می‌دهم!~ghowl midaham|هنوز می‌کنم!~hanuz mikonam|قول دیروز است.~ghowl diruz ast
بیا برویم بستنی بخوریم.~biyâ beravim bastani bokhorim|Dai, andiamo a mangiare un gelato.|چه فکر خوبی!~che fekr-e khubi|بستنی رفته بود.~bastani rafte bud|نه، ما بستنی هستیم.~na, mâ bastani hastim
#ladro|4|🚨|Alla polizia
چه اتفاقی افتاد؟~che ettefâghi oftâd?|Cosa è successo?|وقتی رسیدم، در باز بود و کیفم را دزدیده بودند.~vaghti residam, dar bâz bud va kifam râ dozdide budand|اتفاق خوبی هستم.~ettefâgh-e khubi hastam|اگر دزد باشم، می‌آیم.~agar dozd bâsham, miyâyam
در را قفل کرده بودید؟~dar râ ghofl karde budid?|Aveva chiuso a chiave?|متاسفانه فراموش کرده بودم.~mote'assefâne farâmush karde budam|قفل را خورده بودم.~ghofl râ khorde budam|فردا قفل کردم.~fardâ ghofl kardam
کسی را دیدید؟~kasi râ didid?|Ha visto qualcuno?|همسایه گفت که یک مرد قدبلند دیده است.~hamsâye goft ke yek mard-e ghadboland dide ast|هیچ‌کس را دیدم.~hichkas râ didam|کسی خودم است.~kasi khodam ast
اگر خبری شد، تماس می‌گیریم.~agar khabari shod, tamâs migirim|Se ci sono notizie, La contattiamo.|ممنون، امیدوارم زود پیدا شود.~mamnun, omidvâram zud peydâ shavad|کاش خبر بودم.~kâsh khabar budam|تماس را نمی‌خواهم بخورم.~tamâs râ nemikhâham bokhoram
#yalda|4|🍉|La notte di Yaldâ
خوش آمدی! تا حالا شب یلدا را دیده بودی؟~khosh âmadi! tâ hâlâ shab-e yaldâ râ dide budi?|Benvenuto! Avevi mai visto la notte di Yaldâ?|نه، اولین بار است.~na, avvalin bâr ast|بله، یلدا خواهرم است.~bale, yaldâ khâharam ast|شب مرا دیده بود.~shab marâ dide bud
بیا انار بخور! پدربزرگ دارد قصه می‌گوید.~biyâ anâr bokhor! pedarbozorg dârad ghesse miguyad|Vieni, mangia il melograno! Il nonno sta raccontando una fiaba.|کاش همه‌اش را می‌فهمیدم!~kâsh hame-ash râ mifahmidam|انار قصه می‌گوید.~anâr ghesse miguyad|قصه را با نمک می‌خورم.~ghesse râ bâ namak mikhoram
نگران نباش، برایت تکرار می‌کنم.~negarân nabâsh, barâyat tekrâr mikonam|Non preoccuparti, te la ripeto.|تو خیلی مهربانی!~to kheyli mehrabâni|من تکرار هستم.~man tekrâr hastam|نگران تمام شد بود.~negarân tamâm shod bud
حالا فال حافظ می‌گیریم. یک آرزو بکن!~hâlâ fâl-e hâfez migirim. yek ârezu bokon|Ora prendiamo il responso di Hafez. Esprimi un desiderio!|آرزو می‌کنم سال آینده هم اینجا باشم.~ârezu mikonam sâl-e âyande ham injâ bâsham|آرزو را دیروز می‌خرم.~ârezu râ diruz mikharam|حافظ در یخچال است.~hâfez dar yakhchâl ast
#tribunale|5|⚖️|Il testimone
شما آن شب چه دیدید؟~shomâ ân shab che didid?|Che cosa ha visto quella notte?|مردی را دیدم که از پنجره فرار می‌کرد.~mardi râ didam ke az panjare farâr mikard|شب مرا ندیده خواهد شد.~shab marâ nadide khâhad shod|پنجره محکوم شد.~panjare mahkum shod
مطمئن هستید که متهم بود؟~motma'en hastid ke mottaham bud?|È sicuro che fosse l'imputato?|نه، هوا تاریک بود و صورتش را ندیدم.~na, havâ târik bud va suratash râ nadidam|بله، چون هوا خوشمزه بود.~bale, chon havâ khoshmaze bud|متهم خود من خواهم رفت.~mottaham khod-e man khâham raft
پس جرم اثبات نشده است.~pas jorm esbât nashode ast|Allora il reato non è provato.|درست است. شاید بی‌گناه باشد.~dorost ast. shâyad bigonâh bâshad|جرم را خریده‌ام.~jorm râ kharide-am|اثبات در یخچال است.~esbât dar yakhchâl ast
از شهادت شما ممنونیم.~az shahâdat-e shomâ mamnunim|La ringraziamo per la testimonianza.|وظیفه‌ام بود.~vazife-am bud|قابل خوردن نیست.~ghâbel-e khordan nist|من دادگاه هستم.~man dâdgâh hastam
#rudarbayesti|6|🫖|L'imbarazzo della cortesia
یک بشقاب دیگر بکشم؟~yek boshghâb-e digar bekesham?|Le servo un altro piatto?|دست شما درد نکند، واقعاً سیر شدم.~dast-e shomâ dard nakonad, vâghe'an sir shodam|بشقاب سیر است.~boshghâb sir ast|نه، خوشم از شما نیامد.~na, khosham az shomâ nayâmad
مگه غذا را دوست نداشتید؟~mage ghazâ râ dust nadâshtid?|Ma non Le è piaciuto?|برعکس، بی‌نظیر بود!~bar'aks, binazir bud|بله، دوست نداشتم.~bale, dust nadâshtam|آخه غذا مرا نمی‌شناسد.~âkhe ghazâ marâ nemishenâsad
پس کمی با خودتان ببرید!~pas kami bâ khodetân bebarid|Allora ne porti un po' via!|زحمت نکشید… باشه، با کمال میل!~zahmat nakeshid… bâshe, bâ kamâl-e meyl|خودم را نمی‌برم.~khodam râ nemibaram|کمی دیوار می‌برم.~kami divâr mibaram
رودربایستی نکنید!~rudarbâyesti nakonid|Non faccia complimenti!|شما خیلی لطف دارید.~shomâ kheyli lotf dârid|رودربایستی گران است.~rudarbâyesti gerân ast|نکنم نکردید.~nakonam nakardid
#libreria|7|📚|Dal vecchio libraio
چه فرمایشی دارید؟~che farmâyeshi dârid?|In che cosa posso servirLa?|دنبال یک نسخه قدیمی از دیوان حافظ می‌گردم.~donbâl-e yek noskhe-ye ghadimi az divân-e hâfez migardam|من فرمایش هستم.~man farmâyesh hastam|حافظ را دیروز پختم.~hâfez râ diruz pokhtam
این یکی میراث پدرم است.~in yeki mirâs-e pedaram ast|Questo è un'eredità di mio padre.|چه خوشنویسی زیبایی! قیمتش چقدر است؟~che khoshnevisi-ye zibâyi! gheymatash cheghadr ast?|پدرتان را می‌خرم.~pedaretân râ mikharam|میراث را پاک کنید.~mirâs râ pâk konid
قابل شما را ندارد.~ghâbel-e shomâ râ nadârad|Non è degno di Lei.|لطف دارید، خواهش می‌کنم بفرمایید.~lotf dârid, khâhesh mikonam befarmâyid|چه خوب، پس مجانی می‌برم!~che khub, pas majjâni mibaram|راست می‌گویید، زشت است.~râst miguyid, zesht ast
این کتاب باید دست اهلش باشد.~in ketâb bâyad dast-e ahlash bâshad|Questo libro deve stare in mano a chi lo sa apprezzare.|قول می‌دهم از آن خوب نگهداری کنم.~ghowl midaham az ân khub negahdâri konam|دست من اهل تهران است.~dast-e man ahl-e tehrân ast|کتاب اهل خوردن است.~ketâb ahl-e khordan ast
`;

// frasi dolci del giorno
const DOLCI = `
دوستت دارم.~dustet dâram|Ti amo.
دلم برات تنگ شده.~delam barât tang shode|Mi manchi.
تو عشق منی.~to eshgh-e mani|Tu sei il mio amore.
قربونت برم.~ghorbunet beram|Darei la vita per te.
عزیز دلم~aziz-e delam|Caro del mio cuore
تو نور زندگی من هستی.~to nur-e zendegi-ye man hasti|Sei la luce della mia vita.
لبخندت زیباست.~labkhandet zibâst|Il tuo sorriso è bellissimo.
با تو خوشحالم.~bâ to khoshhâlam|Con te sono felice.
همیشه کنارت هستم.~hamishe kenâret hastam|Sono sempre accanto a te.
به تو فکر می‌کنم.~be to fekr mikonam|Sto pensando a te.
صبح بخیر، عشقم!~sobh bekheyr, eshgham|Buongiorno, amore mio!
شب بخیر، عزیزم!~shab bekheyr, azizam|Buonanotte, tesoro!
تو بهترین هستی.~to behtarin hasti|Sei il migliore / la migliore.
زندگی با تو زیباست.~zendegi bâ to zibâst|La vita con te è bella.
چشم‌هایت را دوست دارم.~cheshmhâyat râ dust dâram|Amo i tuoi occhi.
جان منی.~jân-e mani|Sei la mia anima.
زود می‌بینمت!~zud mibinamet|Ci vediamo presto!
خوشحالم که تو را دارم.~khoshhâlam ke to râ dâram|Sono felice di averti.
`;

// test d'ingresso.  livello|abilità|testo da leggere o ascoltare|domanda|opzioni (la prima è giusta) oppure =risposta/altra|aiuto|perché
const TEST = `
0|grammar||Il persiano si scrive da…|destra a sinistra;sinistra a destra;alto in basso||
0|grammar||Quale lettera NON si attacca a quella dopo?|د;ب;س||
0|grammar||Le vocali brevi a, e, o di solito…|non si scrivono;si scrivono sempre;si scrivono in fondo||
0|vocab||Quale lettera è «p»?|پ;ب;ت;ث||
0|vocab||Quale lettera è «ch» di ciao?|چ;ج;ح;خ||
0|vocab||Che numero è ۵?|5;4;0;6||
0|reading||Come si legge سلام?|salâm;samâl;malâs||
0|reading||Come si legge نان?|nân;tân;bân||
0|reading||Come si legge کتاب?|ketâb;ketâp;kebâb||
0|listen|آب~âb|Cosa hai sentito?|آب;باب;تب||
0|listen|شب~shab|Cosa hai sentito?|شب;سیب;تب||
0|write||Scrivi «b» in persiano (be)|=ب|un puntino sotto|
0|write||Scrivi «mamma» (mâmân)|=مامان|م _ _ _ _|
1|grammar||من ایتالیایی ___.|هستم;است;هستی;هستند||
1|grammar||او قهوه ___. (non beve)|نمی‌خورد;نمی‌خورم;می‌خورند;نیست||
1|grammar||«Il mio libro» si dice…|کتاب من;من کتاب;کتاب تو||
1|grammar||من یک خواهر ___. (ho)|=دارم/daram|د _ _ _|
1|vocab||مادر vuol dire…|madre;padre;sorella;amica||
1|vocab||Quale vuol dire «caro» (prezzo)?|گران;ارزان;بزرگ;خوب||
1|vocab||یک، دو، سه، ___|چهار;پنج;ده;هفت||
1|reading|علی در تهران زندگی می‌کند. او در بانک کار می‌کند.~ali dar tehrân zendegi mikonad. u dar bânk kâr mikonad|Dove lavora Ali?|in banca;a scuola;a casa||
1|reading|گربه زیر میز است.~gorbe zir-e miz ast|Dov'è il gatto?|sotto il tavolo;sul letto;in cucina||
1|listen|ساعت پنج است.~sâ'at panj ast|Che ore sono?|le cinque;le tre;le dieci||
1|listen|من گرسنه هستم.~man gorosne hastam|Cosa dice?|ho fame;ho sonno;ho freddo||
1|write||Scrivi «grazie»|=ممنون/مرسی/mamnun/mersi|mam…|
1|write||Scrivi «casa»|=خانه/خونه/khane/khune|khâ…|
2|grammar||دیروز من به سینما ___.|رفتم;می‌روم;بروم;رفتن||
2|grammar||من باید ___. (andare)|بروم;می‌روم;رفتن;رفتم||
2|grammar||این کفش از آن ___ است.|ارزان‌تر;ارزان‌ترین;ارزان||
2|grammar||من این کتاب ___ می‌خواهم.|=را/ra|r_|
2|vocab||فرودگاه vuol dire…|aeroporto;stazione;farmacia;ospedale||
2|vocab||Quale vuol dire «ieri»?|دیروز;فردا;امروز;حالا||
2|vocab||Il contrario di سرد è…|گرم;سخت;دور;زرد||
2|reading|دیشب مریض بودم و به مهمانی نرفتم.~dishab mariz budam va be mehmâni naraftam|Perché non è andato alla festa?|era malato;doveva lavorare;era tardi||
2|reading|جمعه با همسرم به شیراز می‌رویم.~jom'e bâ hamsaram be shirâz miravim|Quando vanno a Shiraz?|venerdì;domani;sabato||
2|listen|سرم درد می‌کند.~saram dard mikonad|Cosa dice?|mi fa male la testa;ho la febbre;ho perso la chiave||
2|listen|خیلی خوشمزه بود!~kheyli khoshmaze bud|Di cosa parla?|di cibo;del tempo;di un vestito||
2|write||Scrivi «domani»|=فردا/farda|far…|
2|write||Scrivi «ti amo»|=دوستت دارم/dustet daram/dustat daram|dustet…|
3|grammar||من تا حالا به ایران ___. (non sono mai stato)|نرفته‌ام;نمی‌روم;نروم;نرفت||
3|grammar||وقتی بچه بودم، هر روز شنا ___.|می‌کردم;کنم;کرده باشم;بکنم||
3|grammar||من ___ غذا می‌خورم. (sto mangiando)|دارم;داشتم;دارد;داشته‌ام||
3|grammar||اگر هوا خوب ___، به پارک می‌رویم.|باشد;است باش;بودن;می‌شد بود||
3|grammar||مردی ___ آمد، برادرم است. (che)|=که/ke|k_|
3|vocab||تخفیف vuol dire…|sconto;ricevuta;fila;prezzo||
3|vocab||Quale vuol dire «salute»?|سلامتی;مصاحبه;سرگرمی;زباله||
3|vocab||Il contrario di خالی (vuoto) è…|پر;سبک;سنگین;بسته||
3|reading|دو سال است که در این شرکت کار می‌کنم، ولی قرار است ماه آینده استعفا بدهم.~do sâl ast ke dar in sherkat kâr mikonam, vali gharâr ast mâh-e âyande este'fâ bedaham|Cosa farà il mese prossimo?|si dimette;comincia a lavorare;va in ferie||
3|reading|داشتم از خانه بیرون می‌رفتم که باران گرفت.~dâshtam az khâne birun miraftam ke bârân gereft|Cosa faceva quando ha iniziato a piovere?|stava uscendo;dormiva;lavorava||
3|listen|هنوز نرسیده‌اند.~hanuz nareside-and|Cosa dice?|non sono ancora arrivati;sono appena arrivati;arrivano domani||
3|listen|به نظر من ایده خوبی است.~be nazar-e man ide-ye khubi ast|Cosa pensa?|che è una buona idea;che è troppo caro;che è tardi||
3|write||Scrivi «sono andato» (passato prossimo: rafte-…)|=رفته‌ام/rafteam/rafte-am|raf…|
3|write||Scrivi «problema»|=مشکل/moshkel|mosh…|
4|grammar||وقتی رسیدیم، قطار ___. (era partito)|رفته بود;می‌رود;برود;رفته باشد||
4|grammar||اگر وقت ___، با تو می‌آمدم.|داشتم;دارم;داشته باشم;بدارم||
4|grammar||سارا گفت که فردا ___. (viene)|می‌آید;می‌آیم;آمد;بیا||
4|grammar||این کتاب در شیراز نوشته ___. (fu scritto)|شد;کرد;زد;داد||
4|grammar||___ اینکه باران می‌آمد، بیرون رفتیم. (anche se)|=با/ba|b_|
4|vocab||صبور vuol dire…|paziente;pigro;testardo;avaro||
4|vocab||Quale vuol dire «magari!»?|کاش;حیف;انگار;مگر||
4|vocab||Il contrario di موفقیت (successo) è…|شکست;تلاش;انگیزه;آرامش||
4|reading|با اینکه زود راه افتادیم، به خاطر ترافیک دیر رسیدیم.~bâ inke zud râh oftâdim, be khâter-e terâfik dir residim|Perché sono arrivati tardi?|per il traffico;sono partiti tardi;hanno bucato||
4|reading|او آن‌قدر خسته بود که بدون شام خوابید.~u ânghadr khaste bud ke bedun-e shâm khâbid|Cosa ha fatto?|ha dormito senza cenare;ha cenato tardi;è uscito||
4|listen|کاش زودتر گفته بودی!~kâsh zudtar gofte budi|Cosa dice?|magari l'avessi detto prima!;dimmelo subito!;non dirlo a nessuno!||
4|listen|دیگر اینجا زندگی نمی‌کنم.~digar injâ zendegi nemikonam|Cosa dice?|non vive più qui;vive ancora qui;verrà a vivere qui||
4|write||Scrivi «sogno» (royâ)|=رویا/roya/royâ|roy…|
4|write||Scrivi «ero andato» (rafte …)|=رفته بودم/rafte budam|rafte b…|
5|grammar||این قانون سال آینده تصویب ___. (sarà approvata)|خواهد شد;خواهم شد;شده بود;شود||
5|grammar||می‌آیم، مگر اینکه باران ___.|بیاید;می‌آید;آمدن;آمده است||
5|grammar||نزدیک بود ___! (per poco non cadevo)|بیفتم;نیفتم;می‌افتم;افتادم||
5|grammar||___ او به کانادا رفته است. (a quanto pare)|گویا;هرگز;مگر;کاش||
5|grammar||متهم به زندان محکوم ___. (passivo, passato semplice)|=شد/shod|sh_d|
5|vocab||عدالت vuol dire…|giustizia;reato;economia;scoperta||
5|vocab||Quale vuol dire «inflazione»?|تورم;وام;سود;بودجه||
5|vocab||Il contrario di سود (profitto) è…|ضرر;سرمایه;مالیات;رقابت||
5|reading|کم‌خوابی بر حافظه تأثیر می‌گذارد و باعث اضطراب می‌شود.~kamkhâbi bar hâfeze ta'sir migozârad va bâ'es-e ezterâb mishavad|Che effetti ha dormire poco?|rovina la memoria e dà ansia;fa ingrassare;migliora la concentrazione||
5|reading|پیشنهاد کردند که قرارداد را امضا نکنیم.~pishnehâd kardand ke gharârdâd râ emzâ nakonim|Che consiglio hanno dato?|di non firmare;di firmare subito;di cambiare lavoro||
5|listen|هرگز چنین فیلمی ندیده‌ام.~hargez chenin filmi nadide-am|Cosa dice?|non ha mai visto un film così;ha già visto il film;non vuole vedere il film||
5|listen|نتیجه فردا اعلام خواهد شد.~natije fardâ e'lâm khâhad shod|Quando si saprà il risultato?|domani;oggi;non si sa||
5|write||Scrivi «andrò» (futuro formale)|=خواهم رفت/khaham raft|khâham r…|
5|write||Scrivi «cultura»|=فرهنگ/farhang|far…|
6|grammar||این‌طور نیست که من مخالف ___.|باشم;هستم;بودم;می‌باشم که||
6|grammar||___ نگفتم نرو؟ (ma non ti avevo detto…?)|مگه;آخه;خب;انگار||
6|grammar||از یک سو ارزان است، از ___ دیگر کیفیت ندارد.|سوی;جای;راه;نظر||
6|grammar||تخت جمشید به ___ داریوش ساخته شد.|دست;پا;چشم;زبان||
6|grammar||Scrivi «senza soldi» (bi-…)|=بی‌پول/بی پول/bipul/bi pul|bi…|
6|vocab||گلستان vuol dire…|giardino di rose;vaso di fiori;fioraio;primavera||
6|vocab||Quale vuol dire «diceria»?|شایعه;منبع;رسانه;دیدگاه||
6|vocab||میراث vuol dire…|eredità;rovina;secolo;impero||
6|reading|آخه رودربایستی داشتم، نتوانستم نه بگویم.~âkhe rudarbâyesti dâshtam, natavânestam na beguyam|Perché non ha detto di no?|per imbarazzo;per paura;perché era contento||
6|reading|با وجود جنگ‌ها، ستون‌های کاخ هنوز ایستاده‌اند.~bâ vojud-e janghâ, sotunhâ-ye kâkh hanuz istâde-and|Cosa è successo alle colonne?|sono ancora in piedi;sono bruciate;le hanno vendute||
6|listen|از این نقشه سر در نمی‌آورم.~az in naghshe sar dar nemiyâvaram|Cosa dice della mappa?|non la capisce;l'ha persa;la trova bella||
6|listen|بعید است قانع بشود.~ba'id ast ghâne' beshavad|Cosa pensa?|che difficilmente si convincerà;che è già convinto;che si arrabbierà||
6|write||Scrivi «artista»|=هنرمند/honarmand|honar…|
6|write||Scrivi «mi sono dimenticato» (yâdam …)|=یادم رفت/yadam raft|yâdam r…|
7|grammar||(al professore) شما چه ___؟|فرمودید;عرض کردم;عرض کردید;فرمودم||
7|grammar||خواهشمند ___ پاسخ دهید.|است;هستم که;بود;شد||
7|grammar||Il plurale di اثر è…|آثار;اثران;اثرین;آثارات||
7|grammar||مبادا ___! (bada di non dimenticare)|فراموش کنی;فراموش نکنی;فراموش کردی;فراموش می‌کنی||
7|grammar||In poesia «گر» sta per…|=اگر/agar|ag…|
7|vocab||سرنوشت vuol dire…|destino;coscienza;concetto;significato||
7|vocab||Quale vuol dire «saggio»?|خردمند;نادان;مست;رند||
7|vocab||ضرب‌المثل vuol dire…|proverbio;metafora;rima;dialetto||
7|reading|به پیوست رزومه اینجانب ارسال می‌گردد.~be peyvast rezume-ye injâneb ersâl migardad|Cosa si manda?|il curriculum in allegato;un contratto firmato;una poesia||
7|reading|قطره قطره جمع گردد وانگهی دریا شود.~ghatre ghatre jam' gardad vângahi daryâ shavad|Cosa insegna il proverbio?|poco a poco si fa molto;il mare è pericoloso;l'acqua è preziosa||
7|listen|هفته آینده خدمت شما می‌رسم.~hafte-ye âyande khedmat-e shomâ miresam|Cosa dice con cortesia?|verrà da Lei la settimana prossima;Lei deve venire da lui;il servizio arriva domani||
7|listen|عجله کار شیطان است.~ajale kâr-e sheytân ast|Di cosa parla il proverbio?|della fretta;della pigrizia;dell'avidità||
7|write||Scrivi «poesia» (she'r)|=شعر/sher/she'r|sh…|
7|write||Scrivi «filosofia»|=فلسفه/falsafe|fal…|
`;
