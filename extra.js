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
`;
