// Sprachen des Spiels. Im Spiel selbst gibt es nur Ziffern, alle Texte stehen im Elternbereich.
import { store } from './store.js';

export const LANGS = { de: 'Deutsch', en: 'English', ne: 'नेपाली' };
const T = {
  de: {
    title: 'Fuchsinseln', parents: 'Für Eltern', done: 'Fertig', language: 'Sprache', digits: 'Ziffern im Spiel',
    slots: ['Blauer Schal', 'Roter Schal', 'Grüner Schal'], profiles: 'Profile', add: 'Profil anlegen', fresh: 'Neues Profil', name: 'Name', age: 'Alter', noAge: 'Bitte wählen', years: n => `${n} Jahre`, ageText: 'Das Alter setzt die Startstufen. Name und Alter bleiben auf diesem Gerät.', used: 'Nach 4 Aufgaben ohne Fehlversuch (ab 8 Jahren nach 3) kommt die nächste Stufe. Wird es zu schwer, geht es eine Stufe zurück. Hier kannst du sie für jeden Ort ändern.',
    where: { bridge: 'Brücken', steps: 'Hüpfsteine', gate: 'Waage', lift: 'Zugbrücke', magic: 'Zaubermaschine', wings: 'Schmetterling', drum: 'Trommel', garden: 'Garten', animals: 'Tiere' }, solved: (n, c) => `${n} gelöst, davon ${c} ohne Fehlversuch`, none: 'Noch nicht gespielt',
    bridge: ['Längen bis 3 erkennen', 'Den passenden Stab bis 5 finden', 'Zwei Stäbe bis 5 zusammensetzen', 'Ergänzen bis 5', 'Den passenden Stab bis 10 finden', 'Zwei Stäbe bis 10 zusammensetzen', 'Ergänzen bis 10', 'Zehn und Einer bis 20', 'Ergänzen bis 20', 'Mit Zehnern bis 50', 'Mit Zehnern bis 100', 'Zehner und Einer bis 100', 'Ergänzen bis 100', 'Mit Fünfzigern bis 1000', 'Ergänzen bis 1000'],
    steps: ['Bis 5 weiterzählen', 'Fehlende Zahl bis 5', 'Fehlende Zahl bis 10', 'Rückwärts zählen bis 10', 'In Zweierschritten bis 10', 'Zwei fehlende Zahlen bis 20', 'In Zweierschritten bis 20', 'In Dreier- und Viererschritten bis 20', 'In Zehnerschritten bis 100', 'In Fünferschritten bis 100', 'Einmaleins-Schritte vor und zurück bis 100', 'Große Schritte bis 1000'],
    gate: ['Gleich schwer bis 3', 'Gleich schwer bis 5', 'Zwei Gewichte zusammenzählen bis 5', 'Fehlendes Gewicht bis 5', 'Zwei Gewichte zusammenzählen bis 10', 'Fehlendes Gewicht bis 10', 'Beide Seiten ausgleichen bis 10', 'Zwei Gewichte zusammenzählen bis 20', 'Beide Seiten ausgleichen bis 20', 'Mit Zehnern ausgleichen bis 100', 'Zwei Gewichte zusammenzählen bis 100', 'Beide Seiten ausgleichen bis 100', 'Beide Seiten ausgleichen bis 1000'],
    lift: ['Eins mehr bis 5', 'Eins mehr oder weniger bis 5', 'Zwei mehr oder weniger bis 5', 'Eins mehr oder weniger bis 10', 'Zwei oder drei mehr oder weniger bis 10', 'Unterschiede bis 10', 'Kleine Unterschiede bis 20', 'Große Unterschiede bis 20', 'Unterschiede mit Zehnern bis 100', 'Einer mehr oder weniger bis 100', 'Unterschiede bis 100', 'Unterschiede bis 1000'],
    magic: ['Plus 1 bis 5', 'Minus 1 bis 5', 'Plus und minus 1 bis 10', 'Plus und minus 2 bis 10', 'Plus 10 bis 20', 'Plus und minus 3 bis 5, Zahlen bis 20', 'Verdoppeln bis 20', 'Plus und minus Zehner bis 100', 'Verdoppeln bis 100', 'Zwei Maschinen: plus 10, dann plus oder minus', 'Zwei Maschinen: verdoppeln, dann plus oder minus', 'Zwei Maschinen: mal 10, dann plus oder minus bis 1000'],
    wings: ['Zwei Farben spiegeln', 'Zwei Reihen spiegeln', 'Eine Ecke spiegeln', 'Zwei Reihen mit Ecken spiegeln', 'Drei Reihen spiegeln', 'Drei Reihen mit Ecken spiegeln', 'Großes Muster spiegeln', 'Von oben nach unten spiegeln', 'Zwei Spiegelachsen', 'Großes Muster mit zwei Spiegelachsen'],
    drum: ['Bis 3 Schläge zählen', 'Bis 5 Schläge zählen', 'Bis 5 ungleichmäßige Schläge zählen', 'Bis 8 Schläge zählen', 'Bis 10 ungleichmäßige Schläge zählen', 'Gleiche Gruppen nachtrommeln bis 9', 'Gleiche Gruppen: wie viele bis 16', 'Gleiche Gruppen: wie viele bis 25', 'Gleiche Gruppen: wie viele bis 36', 'Gleiche Gruppen: wie viele bis 56'],
    garden: ['Mengen bis 4 legen', 'Zwei gleiche Reihen', 'Gleiche Reihen bis 16', 'Kleines Einmaleins bis 48', 'Einmaleins bis 90', 'Teilen: eine Seite ist vorgegeben', 'Rechtecke bis 144'],
    animals: ['An 2 Tiere verteilen', 'An 2 oder 3 Tiere verteilen', 'An 3 oder 4 Tiere verteilen', 'Teilen bis 25', 'Teilen bis 90', 'Teilen mit Rest', 'Teilen großer Zahlen mit Rest'],
    sound: 'Ton', soundOff: 'Ton ausschalten', soundOn: 'Ton einschalten',
    backup: 'Spielstand sichern', backupText: 'Alles bleibt auf diesem Gerät. Mit dem Code überträgst du alle drei Plätze auf ein anderes Gerät.', code: 'Sicherungscode', paste: 'Sicherungscode hier einfügen', make: 'Code erzeugen', load: 'Code laden',
    copied: 'Der Code ist kopiert.', copy: 'Bitte den markierten Code kopieren.', loaded: 'Der Spielstand ist geladen.', bad: 'Dieser Code passt nicht. Bitte vollständig einfügen.',
    offline: 'Ohne Internet spielen', offlineText: 'Öffne im Browser das Teilen-Menü (iPhone, iPad) oder das Menü mit den drei Punkten (Android) und wähle „Zum Home-Bildschirm“. Starte das Spiel danach über das neue Symbol.',
    reset: 'Neu anfangen', del: n => `Spielstand löschen: ${n}`, sure: n => `Wirklich löschen: ${n}`,
  },
  en: {
    title: 'Fox Islands', parents: 'For parents', done: 'Done', language: 'Language', digits: 'Digits in the game',
    slots: ['Blue scarf', 'Red scarf', 'Green scarf'], profiles: 'Profiles', add: 'Add profile', fresh: 'New profile', name: 'Name', age: 'Age', noAge: 'Please choose', years: n => `${n} years`, ageText: 'The age sets the starting levels. Name and age stay on this device.', used: 'After 4 tasks without a mistake (3 from age 8) the next level comes. If it gets too hard, it goes back one level. You can change it for each place here.',
    where: { bridge: 'Bridges', steps: 'Stepping stones', gate: 'Scales', lift: 'Drawbridge', magic: 'Magic machine', wings: 'Butterfly', drum: 'Drum', garden: 'Garden', animals: 'Animals' }, solved: (n, c) => `${n} solved, ${c} of them without a mistake`, none: 'Not played yet',
    bridge: ['Recognise lengths up to 3', 'Find the matching rod up to 5', 'Combine two rods up to 5', 'Make up to 5', 'Find the matching rod up to 10', 'Combine two rods up to 10', 'Make up to 10', 'Ten and ones up to 20', 'Make up to 20', 'Tens up to 50', 'Tens up to 100', 'Tens and ones up to 100', 'Make up to 100', 'Fifties up to 1000', 'Make up to 1000'],
    steps: ['Count on to 5', 'Missing number up to 5', 'Missing number up to 10', 'Count backwards up to 10', 'Steps of two up to 10', 'Two missing numbers up to 20', 'Steps of two up to 20', 'Steps of three and four up to 20', 'Steps of ten up to 100', 'Steps of five up to 100', 'Times-table steps up and down to 100', 'Big steps up to 1000'],
    gate: ['Same weight up to 3', 'Same weight up to 5', 'Add two weights up to 5', 'Missing weight up to 5', 'Add two weights up to 10', 'Missing weight up to 10', 'Balance both sides up to 10', 'Add two weights up to 20', 'Balance both sides up to 20', 'Balance with tens up to 100', 'Add two weights up to 100', 'Balance both sides up to 100', 'Balance both sides up to 1000'],
    lift: ['One more up to 5', 'One more or less up to 5', 'Two more or less up to 5', 'One more or less up to 10', 'Two or three more or less up to 10', 'Differences up to 10', 'Small differences up to 20', 'Bigger differences up to 20', 'Differences with tens up to 100', 'A few more or less up to 100', 'Differences up to 100', 'Differences up to 1000'],
    magic: ['Plus 1 up to 5', 'Minus 1 up to 5', 'Plus and minus 1 up to 10', 'Plus and minus 2 up to 10', 'Plus 10 up to 20', 'Plus and minus 3 to 5, numbers up to 20', 'Doubling up to 20', 'Plus and minus tens up to 100', 'Doubling up to 100', 'Two machines: plus 10, then plus or minus', 'Two machines: double, then plus or minus', 'Two machines: times 10, then plus or minus up to 1000'],
    wings: ['Mirror two colours', 'Mirror two rows', 'Mirror a corner tile', 'Mirror two rows with corner tiles', 'Mirror three rows', 'Mirror three rows with corner tiles', 'Mirror a large pattern', 'Mirror from top to bottom', 'Two mirror lines', 'Large pattern with two mirror lines'],
    drum: ['Count up to 3 beats', 'Count up to 5 beats', 'Count up to 5 uneven beats', 'Count up to 8 beats', 'Count up to 10 uneven beats', 'Repeat equal groups up to 9', 'Equal groups: how many up to 16', 'Equal groups: how many up to 25', 'Equal groups: how many up to 36', 'Equal groups: how many up to 56'],
    garden: ['Lay out amounts up to 4', 'Two equal rows', 'Equal rows up to 16', 'Times tables up to 48', 'Times tables up to 90', 'Division: one side is given', 'Rectangles up to 144'],
    animals: ['Share between 2 animals', 'Share between 2 or 3 animals', 'Share between 3 or 4 animals', 'Division up to 25', 'Division up to 90', 'Division with remainder', 'Division of large numbers with remainder'],
    sound: 'Sound', soundOff: 'Turn sound off', soundOn: 'Turn sound on',
    backup: 'Back up progress', backupText: 'Everything stays on this device. Use the code to move all three places to another device.', code: 'Backup code', paste: 'Paste the backup code here', make: 'Create code', load: 'Load code',
    copied: 'The code is copied.', copy: 'Please copy the selected code.', loaded: 'Your progress is loaded.', bad: 'This code does not work. Please paste all of it.',
    offline: 'Play without internet', offlineText: 'In the browser, open the share menu (iPhone, iPad) or the three-dot menu (Android) and choose “Add to Home Screen”. Then start the game from the new icon.',
    reset: 'Start over', del: n => `Delete progress: ${n}`, sure: n => `Really delete: ${n}`,
  },
  ne: {
    title: 'फ्याउरोका टापुहरू', parents: 'अभिभावकका लागि', done: 'भयो', language: 'भाषा', digits: 'खेलमा देखिने अङ्क',
    slots: ['नीलो गलबन्दी', 'रातो गलबन्दी', 'हरियो गलबन्दी'], profiles: 'प्रोफाइलहरू', add: 'प्रोफाइल बनाउने', fresh: 'नयाँ प्रोफाइल', name: 'नाम', age: 'उमेर', noAge: 'कृपया छान्नुहोस्', years: n => `${n} वर्ष`, ageText: 'उमेरअनुसार सुरुको तह मिल्छ। नाम र उमेर यही उपकरणमा रहन्छन्।', used: 'गल्ती नगरी ४ वटा (८ वर्षदेखि ३ वटा) हल गरेपछि अर्को तह आउँछ। गाह्रो भएमा एक तह तल झर्छ। तपाईं यहाँ हरेक ठाउँको तह बदल्न सक्नुहुन्छ।',
    where: { bridge: 'पुल', steps: 'फड्के ढुङ्गा', gate: 'तराजु', lift: 'उठ्ने पुल', magic: 'जादुई मेसिन', wings: 'पुतली', drum: 'ढोल', garden: 'बगैँचा', animals: 'जनावर' }, solved: (n, c) => `${n} वटा हल भयो, तीमध्ये ${c} वटा गल्ती नगरी`, none: 'अहिलेसम्म खेलिएको छैन',
    bridge: ['३ सम्मको लम्बाइ चिन्ने', '५ सम्म मिल्ने डन्डी खोज्ने', 'दुई डन्डी जोडेर ५ सम्म बनाउने', '५ सम्म पुर्‍याउने', '१० सम्म मिल्ने डन्डी खोज्ने', 'दुई डन्डी जोडेर १० सम्म बनाउने', '१० सम्म पुर्‍याउने', 'दश र एकले २० सम्म', '२० सम्म पुर्‍याउने', 'दशका समूहले ५० सम्म', 'दशका समूहले १०० सम्म', 'दश र एकले १०० सम्म', '१०० सम्म पुर्‍याउने', 'पचासका समूहले १००० सम्म', '१००० सम्म पुर्‍याउने'],
    steps: ['५ सम्म गन्दै जाने', '५ सम्म छुटेको सङ्ख्या', '१० सम्म छुटेको सङ्ख्या', '१० बाट उल्टो गन्ने', '२-२ गर्दै १० सम्म', '२० सम्म छुटेका दुई सङ्ख्या', '२-२ गर्दै २० सम्म', '३-३ र ४-४ गर्दै २० सम्म', '१०-१० गर्दै १०० सम्म', '५-५ गर्दै १०० सम्म', 'गुणन तालिकाअनुसार १०० सम्म अघि र पछि', 'ठूला फड्कोले १००० सम्म'],
    gate: ['३ सम्म बराबर तौल', '५ सम्म बराबर तौल', 'दुई तौल जोड्ने, ५ सम्म', 'छुटेको तौल, ५ सम्म', 'दुई तौल जोड्ने, १० सम्म', 'छुटेको तौल, १० सम्म', 'दुवैतिर बराबर बनाउने, १० सम्म', 'दुई तौल जोड्ने, २० सम्म', 'दुवैतिर बराबर बनाउने, २० सम्म', 'दशका समूहले बराबर बनाउने, १०० सम्म', 'दुई तौल जोड्ने, १०० सम्म', 'दुवैतिर बराबर बनाउने, १०० सम्म', 'दुवैतिर बराबर बनाउने, १००० सम्म'],
    lift: ['५ सम्म एक बढी', '५ सम्म एक बढी वा कम', '५ सम्म दुई बढी वा कम', '१० सम्म एक बढी वा कम', '१० सम्म दुई वा तीन बढी वा कम', '१० सम्मको फरक', '२० सम्म सानो फरक', '२० सम्म ठूलो फरक', 'दशका समूहले १०० सम्मको फरक', '१०० सम्म केही एक बढी वा कम', '१०० सम्मको फरक', '१००० सम्मको फरक'],
    magic: ['५ सम्म १ जोड्ने', '५ सम्म १ घटाउने', '१० सम्म १ जोड्ने र घटाउने', '१० सम्म २ जोड्ने र घटाउने', '२० सम्म १० जोड्ने', '३ देखि ५ जोड्ने र घटाउने, २० सम्म', '२० सम्म दोब्बर', 'दशका समूह जोड्ने र घटाउने, १०० सम्म', '१०० सम्म दोब्बर', 'दुई मेसिन: १० जोड्ने, अनि जोड्ने वा घटाउने', 'दुई मेसिन: दोब्बर, अनि जोड्ने वा घटाउने', 'दुई मेसिन: १० गुणा, अनि जोड्ने वा घटाउने, १००० सम्म'],
    wings: ['दुई रङको ऐना आकृति', 'दुई लहरको ऐना आकृति', 'एउटा कुने टुक्राको ऐना आकृति', 'कुने टुक्रासहित दुई लहर', 'तीन लहरको ऐना आकृति', 'कुने टुक्रासहित तीन लहर', 'ठूलो ढाँचाको ऐना आकृति', 'माथिबाट तल ऐना आकृति', 'दुई ऐना रेखा', 'दुई ऐना रेखासहित ठूलो ढाँचा'],
    drum: ['३ सम्म ताल गन्ने', '५ सम्म ताल गन्ने', '५ सम्म असमान ताल गन्ने', '८ सम्म ताल गन्ने', '१० सम्म असमान ताल गन्ने', 'बराबर समूह दोहोर्‍याउने, ९ सम्म', 'बराबर समूह: जम्मा कति, १६ सम्म', 'बराबर समूह: जम्मा कति, २५ सम्म', 'बराबर समूह: जम्मा कति, ३६ सम्म', 'बराबर समूह: जम्मा कति, ५६ सम्म'],
    garden: ['४ सम्मको सङ्ख्या मिलाउने', 'दुई बराबर लहर', '१६ सम्म बराबर लहर', '४८ सम्म गुणन', '९० सम्म गुणन', 'भाग: एउटा भुजा दिइएको', '१४४ सम्मका आयत'],
    animals: ['२ जनावरलाई बाँड्ने', '२ वा ३ जनावरलाई बाँड्ने', '३ वा ४ जनावरलाई बाँड्ने', '२५ सम्म भाग', '९० सम्म भाग', 'शेष आउने भाग', 'ठूला सङ्ख्याको शेष आउने भाग'],
    sound: 'आवाज', soundOff: 'आवाज बन्द गर्ने', soundOn: 'आवाज खोल्ने',
    backup: 'खेलको प्रगति जोगाउने', backupText: 'सबै कुरा यही उपकरणमा रहन्छ। कोड प्रयोग गरेर तीनै ठाउँको प्रगति अर्को उपकरणमा सार्न सकिन्छ।', code: 'सुरक्षा कोड', paste: 'सुरक्षा कोड यहाँ टाँस्नुहोस्', make: 'कोड बनाउने', load: 'कोड खोल्ने',
    copied: 'कोड कपी भयो।', copy: 'कृपया छानिएको कोड कपी गर्नुहोस्।', loaded: 'खेलको प्रगति खुल्यो।', bad: 'यो कोड मिलेन। कृपया पूरा कोड टाँस्नुहोस्।',
    offline: 'इन्टरनेट बिना खेल्ने', offlineText: 'ब्राउजरमा सेयर मेनु (iPhone, iPad) वा तीन थोप्ले मेनु (Android) खोल्नुहोस् र “Add to Home Screen” छान्नुहोस्। त्यसपछि नयाँ आइकनबाट खेल सुरु गर्नुहोस्।',
    reset: 'फेरि सुरु गर्ने', del: n => `प्रगति मेटाउने: ${n}`, sure: n => `साँच्चै मेटाउने: ${n}`,
  },
};
export const lang = () => store.lang || (navigator.languages || [navigator.language || 'de']).map(l => l.slice(0, 2).toLowerCase()).find(l => l in LANGS) || 'en';
/** 'deva' zeigt १ २ ३, 'latin' zeigt 1 2 3. Ohne eigene Wahl richtet es sich nach der Sprache. */
export const digitKind = () => store.digits || (lang() === 'ne' ? 'deva' : 'latin');
export const digits = v => digitKind() === 'deva' ? String(v).replace(/\d/g, d => '०१२३४५६७८९'[d]) : String(v);
export const t = () => T[lang()];
export const texts = T;
export function applyLang() {
  const l = lang(), title = T[l].title; document.documentElement.lang = l; document.title = title;
  document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute('content', title); document.querySelector('link[rel=manifest]')?.setAttribute('href', l === 'de' ? 'manifest.webmanifest' : `manifest.${l}.webmanifest`);
  document.getElementById('game')?.setAttribute('aria-label', title);
}
