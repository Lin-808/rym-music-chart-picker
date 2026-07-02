// ==UserScript==
// @name         RYM Music Chart Picker
// @namespace    https://github.com/Lin-808/rym-music-chart-picker
// @version      1.0.2
// @description  Pick music release metadata on RYM and open a matching chart.
// @author       Lin808
// @match        https://rateyourmusic.com/release/*
// @match        https://www.rateyourmusic.com/release/*
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @run-at       document-idle
// @license      MIT
// ==/UserScript==

(function () {
  "use strict";

  if (!/^\/release\//.test(window.location.pathname)) return;

  const STORAGE_KEY = "rym_chart_picker_settings_v16";

  const ALL_TYPE_SEGMENT =
    "album,ep,comp,single,video,unauth,mixtape,musicvideo,djmix,additional";

  const LISTING_OPTIONS = [
    ["top", "Top"],
    ["popular", "Popular"],
    ["esoteric", "Esoteric"],
    ["diverse", "Diverse"]
  ];

  const HIGHLIGHT_COLORS = [
    ["#ffb000", "Amber"],
    ["#f6d32d", "Yellow"],
    ["#ff7a00", "Orange"],
    ["#e01b24", "Red"],
    ["#ff4f8b", "Pink"],
    ["#c061cb", "Purple"],
    ["#813d9c", "Deep purple"],
    ["#1c71d8", "Blue"],
    ["#3584e4", "Light blue"],
    ["#26a269", "Green"],
    ["#33d17a", "Light green"],
    ["#2ec27e", "Mint"],
    ["#00a79d", "Teal"],
    ["#62a0ea", "Sky"],
    ["#c0bfbc", "Silver"],
    ["#77767b", "Gray"],
    ["#f66151", "Coral"],
    ["#e66100", "Dark orange"],
    ["#b5835a", "Brown"],
    ["#99c1f1", "Soft blue"],
    ["#dc8add", "Soft purple"],
    ["#8ff0a4", "Soft green"],
    ["#f9f06b", "Soft yellow"],
    ["#ffffff", "White"]
  ];

  const TYPE_MAP = {
    "album": "album",
    "ep": "ep",
    "compilation": "comp",
    "single": "single",
    "video": "video",
    "unauthorized": "unauth",
    "bootleg unauthorized": "unauth",
    "bootleg unauthorised": "unauth",
    "unauthorized bootleg": "unauth",
    "unauthorised bootleg": "unauth",
    "mixtape": "mixtape",
    "music video": "musicvideo",
    "dj mix": "djmix",
    "additional": "additional",
    "additional release": "additional",
    "add release": "additional"
  };

  const TYPE_DISPLAY = {
    "album": "Album",
    "ep": "EP",
    "compilation": "Compilation",
    "single": "Single",
    "video": "Video",
    "unauthorized": "Unauthorized",
    "bootleg unauthorized": "Bootleg / Unauthorized",
    "bootleg unauthorised": "Bootleg / Unauthorized",
    "unauthorized bootleg": "Bootleg / Unauthorized",
    "unauthorised bootleg": "Bootleg / Unauthorized",
    "mixtape": "Mixtape",
    "music video": "Music video",
    "dj mix": "DJ Mix",
    "additional": "Additional",
    "additional release": "Additional",
    "add release": "Additional"
  };

  const CUSTOM_TYPE_OPTIONS = [
    ["album", "Album"],
    ["ep", "EP"],
    ["comp", "Compilation"],
    ["single", "Single"],
    ["video", "Video"],
    ["unauth", "Unauthorized"],
    ["mixtape", "Mixtape"],
    ["musicvideo", "Music video"],
    ["djmix", "DJ Mix"],
    ["additional", "Additional"]
  ];

  const LANGUAGE_DATA = `
aa|Afar|Afaraf|
am|Amharic|አማርኛ|
ar|Arabic|العربية|
ha|Hausa|Hausa, هَوُسَ|
he|Hebrew|עברית|Hebrew modern, Modern Hebrew
mt|Maltese|Malti|
om|Oromo|Afaan Oromoo|
so|Somali|Soomaaliga, af Soomaali|
ti|Tigrinya|ትግርኛ|
oj|Ojibwa|ᐊᓂᔑᓈᐯᒧᐎᓐ|
cr|Cree|ᓀᐦᐃᔭᐍᐏᐣ|
mn|Mongolian|монгол|
tk|Turkmen|Türkmen, Түркмен|
tr|Turkish|Türkçe|
tt|Tatar|татарча, tatarça, تاتارچا|
ug|Uyghur|Uyƣurqə, ئۇيغۇرچە|Uighur
uz|Uzbek|O'zbek, Ўзбек, أۇزبېك|
km|Khmer|ភាសាខ្មែរ|
vi|Vietnamese|Tiếng Việt|
ch|Chamorro|Chamoru|
fj|Fijian|vosa Vakaviti|
ho|Hiri Motu|Hiri Motu|
id|Indonesian|Bahasa Indonesia|
jv|Javanese|basa Jawa|
mg|Malagasy|Malagasy fiteny|
ms|Malay|bahasa Melayu, بهاس ملايو|
mi|Māori|te reo Māori|Maori
mh|Marshallese|Kajin M̧ajeļ|
na|Nauru|Ekakairũ Naoero|
sm|Samoan|gagana fa'a Samoa|
su|Sundanese|Basa Sunda|
tl|Tagalog|Wikang Tagalog|
to|Tonga|faka Tonga|Tonga Islands
ty|Tahitian|Reo Tahiti|
ay|Aymara|aymar aru|
eo|Esperanto|Esperanto|
ia|Interlingua|Interlingua|
ie|Interlingue|Occidental|
io|Ido|Ido|
vo|Volapük|Volapük|Volapuk
bi|Bislama|Bislama|
ht|Haitian Creole|Kreyòl ayisyen|Haitian
sg|Sango|yângâ tî sängö|
nv|Navajo|Diné bizaad|Navaho
kn|Kannada|ಕನ್ನಡ|
ml|Malayalam|മലയാളം|
ta|Tamil|தமிழ்|
te|Telugu|తెలుగు|
ik|Inupiaq|Iñupiaq, Iñupiatun|
iu|Inuktitut|ᐃᓄᒃᑎᑐᑦ|
kl|Kalaallisut|kalaallisut, kalaallit oqaasii|Greenlandic
et|Estonian|eesti, eesti keel|
fi|Finnish|suomi, suomen kieli|
hu|Hungarian|Magyar|
kv|Komi|коми кыв|
af|Afrikaans|Afrikaans|
sq|Albanian|Shqip|
an|Aragonese|Aragonés|
hy|Armenian|Հայերեն|
as|Assamese|অসমীয়া|
ae|Avestan|avesta|
be|Belarusian|Беларуская|
bn|Bengali|বাংলা|
bh|Bihari|भोजपुरी|
bs|Bosnian|bosanski jezik|
br|Breton|brezhoneg|
bg|Bulgarian|български език|
ca|Catalan|Català|Valencian
kw|Cornish|Kernewek|
co|Corsican|corsu, lingua corsa|
hr|Croatian|hrvatski|
cs|Czech|česky, čeština|
da|Danish|dansk|
dv|Divehi|ދިވެހި|Dhivehi, Maldivian
nl|Dutch|Nederlands, Vlaams|
en|English|English|
fo|Faroese|føroyskt|
fr|French|français, langue française|
gl|Galician|Galego|
de|German|Deutsch|
el|Greek|Ελληνικά|Greek Modern, Modern Greek
gu|Gujarati|ગુજરાતી|
hi|Hindi|हिन्दी, हिंदी|
ga|Irish|Gaeilge|
is|Icelandic|Íslenska|
it|Italian|Italiano|
ks|Kashmiri|कश्मीरी, كشميري|
ku|Kurdish|Kurdî, كوردی|
gv|Manx|Gaelg, Gailck|
mr|Marathi|मराठी|
nb|Norwegian Bokmål|Norsk bokmål|Norwegian Bokmal
cu|Old Church Slavonic|ѩзыкъ словѣньскъ|Church Slavic, Church Slavonic, Old Bulgarian, Old Slavonic
gd|Scottish Gaelic|Gàidhlig|Gaelic
es|Spanish|español, castellano|Castilian
sv|Swedish|svenska|
wa|Walloon|Walon|
la|Latin|latine, lingua latina|
lb|Luxembourgish|Lëtzebuergesch|Letzeburgesch
li|Limburgish|Limburgs|Limburgan, Limburger
lt|Lithuanian|lietuvių kalba|
lv|Latvian|latviešu valoda|
mk|Macedonian|македонски јазик|
ne|Nepali|नेपाली|
nn|Norwegian Nynorsk|Norsk nynorsk|
no|Norwegian|Norsk|
oc|Occitan|Occitan|
or|Oriya|ଓଡ଼ିଆ|
os|Ossetian|ирон æвзаг|Ossetic
pa|Punjabi|ਪੰਜਾਬੀ, پنجابی|Panjabi
pi|Pāli|पाऴि|Pali
fa|Persian|فارسی|
pl|Polish|polski|
ps|Pashto|پښتو|Pushto
pt|Portuguese|Português|
rm|Romansh|rumantsch grischun|
ro|Romanian|română|Moldavian, Moldovan
ru|Russian|русский язык|
sa|Sanskrit|संस्कृतम्|
sc|Sardinian|sardu|
sd|Sindhi|सिन्धी, سنڌي، سندھی|
sr|Serbian|српски језик|
si|Sinhala|සිංහල|Sinhalese
sk|Slovak|slovenčina|
sl|Slovene|slovenščina|
tg|Tajik|тоҷикӣ, toğikī, تاجیکی|
uk|Ukrainian|українська|
ur|Urdu|اردو|
cy|Welsh|Cymraeg|
fy|Western Frisian|Frysk|
yi|Yiddish|ייִדיש|
ja|Japanese|日本語|
eu|Basque|euskara, euskera|
ko|Korean|한국어, 조선말|
qu|Quechua|Runa Simi, Kichwa|
ak|Akan|Akan|
bm|Bambara|bamanankan|
ny|Chichewa|chiCheŵa, chinyanja|Chewa, Nyanja
ee|Ewe|Eʋegbe|
ff|Fula|Fulfulde, Pulaar, Pular|Fulah, Pulaar, Pular
hz|Herero|Otjiherero|
ig|Igbo|Asụsụ Igbo|
ki|Kikuyu|Gĩkũyũ|Gikuyu
rw|Kinyarwanda|Ikinyarwanda|
kg|Kongo|KiKongo|
kj|Kwanyama|Kuanyama|
lg|Luganda|Luganda|
ln|Lingala|Lingála|
lu|Luba-Katanga||
nd|North Ndebele|isiNdebele|
ng|Ndonga|Owambo|
nr|South Ndebele|isiNdebele|
rn|Kirundi|kiRundi|
sn|Shona|chiShona|
st|Southern Sotho|Sesotho|
sw|Swahili|Kiswahili|
ss|Swati|SiSwati|
tn|Tswana|Setswana|
ts|Tsonga|itsonga|
ve|Venda|Tshivenḓa|
wo|Wolof|Wollof|
xh|Xhosa|isiXhosa|
yo|Yoruba|Yorùbá|
zu|Zulu|isiZulu|
kr|Kanuri|Kanuri|
av|Avaric|авар мацӀ, магӀарул мацӀ|
ce|Chechen|нохчийн мотт|
ab|Abkhaz|аҧсуа|
my|Burmese|ဗမာစာ|
zh|Chinese|中文, 汉语, 漢語|
dz|Dzongkha|རྫོང་ཁ|
ii|Nuosu|ꆈꌠ꒿ Nuosuhxop|
bo|Tibetan|བོད་ཡིག|Tibetan Standard, Central Tibetan
ka|Georgian|ქართული|
lo|Lao|ພາສາລາວ|
th|Thai|ไทย|
za|Zhuang|Saɯ cueŋƅ, Saw cuengh|Chuang
gn|Guaraní|Avañe'ẽ|Guarani
az|Azerbaijani|azərbaycan dili|
ba|Bashkir|башҡорт теле|
cv|Chuvash|чӑваш чӗлхи|
kk|Kazakh|Қазақ тілі|
ky|Kyrgyz|кыргыз тили|Kirghiz
se|Northern Sami|Davvisámegiella|
  `;

  const ALL_LANGUAGE_OPTIONS = LANGUAGE_DATA
    .trim()
    .split("\n")
    .map(line => {
      const [code, name, nativeName = "", aliasesRaw = ""] = line.split("|");
      return {
        code: code.trim(),
        name: name.trim(),
        nativeName: nativeName.trim(),
        aliases: aliasesRaw
          .split(",")
          .map(alias => alias.trim())
          .filter(Boolean)
      };
    });

  const POPULAR_LANGUAGE_CODES = [
    "en", "ja", "es", "da", "fr", "no", "de", "fi", "pt", "sv",
    "it", "nl", "ko", "pl", "zh", "tr", "ru", "ar", "id", "hi"
  ];

  const LANGUAGE_BY_CODE = new Map(
    ALL_LANGUAGE_OPTIONS.map(language => [language.code, language])
  );

  const POPULAR_LANGUAGE_OPTIONS = POPULAR_LANGUAGE_CODES
    .map(code => LANGUAGE_BY_CODE.get(code))
    .filter(Boolean);

  const LANGUAGE_MAP = buildLanguageMap();

  const state = {
    active: false,
    bodyOpen: false,
    settingsOpen: false,
    types: new Set(),
    year: null,
    primaryGenres: new Set(),
    secondaryGenres: new Set(),
    descriptors: new Set(),
    languages: new Set()
  };

  const settings = loadSettings();

  function loadSettings() {
    const defaults = {
      listingMode: "top",
      defaultTypeMode: "page",
      defaultTypeCustom: [],
      userFilters: ["all"],
      otherUsername: "",
      defaultLanguageMode: "all",
      defaultLanguageCustom: [],
      theme: "night",
      placementMode: "page",
      screenPosition: "top-right",
      selectionStyle: "text",
      highlightColor: "#ffb000"
    };

    try {
      const raw = GM_getValue(STORAGE_KEY, "");
      if (!raw) return defaults;

      const parsed = JSON.parse(raw);

      return {
        ...defaults,
        ...parsed,
        listingMode: LISTING_OPTIONS.some(([value]) => value === parsed.listingMode)
          ? parsed.listingMode
          : "top",
        defaultTypeCustom: Array.isArray(parsed.defaultTypeCustom)
          ? parsed.defaultTypeCustom
          : [],
        userFilters: Array.isArray(parsed.userFilters)
          ? parsed.userFilters
          : ["all"],
        defaultLanguageCustom: Array.isArray(parsed.defaultLanguageCustom)
          ? parsed.defaultLanguageCustom
          : [],
        selectionStyle: ["text", "box"].includes(parsed.selectionStyle)
          ? parsed.selectionStyle
          : defaults.selectionStyle,
        highlightColor: isValidHex(parsed.highlightColor)
          ? parsed.highlightColor
          : defaults.highlightColor
      };
    } catch {
      return defaults;
    }
  }

  function saveSettings() {
    GM_setValue(STORAGE_KEY, JSON.stringify(settings));
  }

  GM_addStyle(`
    :root {
      --rym-picker-highlight-bg: rgba(255, 176, 0, .30);
      --rym-picker-highlight-border: #ffb000;
    }

    .rym-picker-selected-target {
      text-decoration: none !important;
    }

    .rym-picker-style-box .rym-picker-selected-target {
      background-color: var(--rym-picker-highlight-bg) !important;
      box-shadow:
        inset 0 0 0 1px var(--rym-picker-highlight-border),
        0 0 0 1px var(--rym-picker-highlight-border) !important;
      border-radius: 2px !important;
    }

    .rym-picker-style-text .rym-picker-selected-target {
      background: transparent !important;
      box-shadow: none !important;
      color: var(--rym-picker-highlight-border) !important;
      font-weight: 700 !important;
      border-radius: 0 !important;
    }

    .rym-picker-selected-target * {
      text-decoration: none !important;
    }

    .rym-picker-style-text .rym-picker-selected-target,
    .rym-picker-style-text .rym-picker-selected-target * {
      color: var(--rym-picker-highlight-border) !important;
      font-weight: 700 !important;
    }

    [data-rym-descriptor-token],
    [data-rym-type-token],
    [data-rym-language-token] {
      cursor: crosshair;
      border-radius: 2px;
      padding: 0 1px;
      display: inline;
    }

    #rym-picker-panel {
      --rym-bg: #171717;
      --rym-bg-2: #202020;
      --rym-bg-3: #2d2d2d;
      --rym-border: #3b3b3b;
      --rym-border-2: #555;
      --rym-text: #d7d7d7;
      --rym-muted: #9a9a9a;
      --rym-empty: #777;
      --rym-blue: #1676d2;
      --rym-blue-hover: #2385e5;
      --rym-button-text: #fff;
      --rym-chip-hover: #393939;
      --rym-chip-hover-border: #777;

      z-index: 500;
      width: 350px;
      max-height: calc(100vh - 32px);
      background: var(--rym-bg);
      border: 1px solid var(--rym-border);
      border-radius: 3px;
      box-shadow: 0 2px 8px rgba(0,0,0,.35);
      color: var(--rym-text);
      font-family: "ProximaNova", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-feature-settings: "ss05" 1, "ss06" 1, "ss09" 1;
      font-size: 13px;
      overflow: hidden;
    }

    #rym-picker-panel.rym-placement-page {
      position: absolute;
      top: 118px;
      right: 22px;
      left: auto;
      bottom: auto;
    }

    #rym-picker-panel.rym-placement-screen {
      position: fixed;
    }

    #rym-picker-panel.rym-screen-top-right {
      top: 118px;
      right: 22px;
      bottom: auto;
      left: auto;
    }

    #rym-picker-panel.rym-screen-bottom-right {
      right: 22px;
      bottom: 22px;
      top: auto;
      left: auto;
    }

    #rym-picker-panel.rym-screen-top-left {
      left: 22px;
      top: 118px;
      right: auto;
      bottom: auto;
    }

    #rym-picker-panel.rym-screen-bottom-left {
      left: 22px;
      bottom: 22px;
      right: auto;
      top: auto;
    }

    #rym-picker-header {
      display: flex;
      width: 100%;
      background: var(--rym-blue);
      border-bottom: 1px solid rgba(255,255,255,.15);
    }

    #rym-picker-main-btn {
      flex: 1;
      border: 0;
      background: var(--rym-blue);
      color: var(--rym-button-text);
      padding: 9px 11px;
      font-weight: 700;
      cursor: pointer;
      text-align: left;
      font-size: 13px;
      font-family: inherit;
    }

    #rym-picker-toggle-body-btn,
    #rym-picker-quick-open-btn,
    #rym-picker-settings-btn {
      width: 40px;
      border: 0;
      border-left: 1px solid rgba(255,255,255,.25);
      background: var(--rym-blue);
      color: var(--rym-button-text);
      font-size: 14px;
      cursor: pointer;
      font-family: inherit;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    #rym-picker-toggle-body-btn,
    #rym-picker-quick-open-btn {
      display: none;
    }

    #rym-picker-panel.rym-search-active #rym-picker-toggle-body-btn,
    #rym-picker-panel.rym-search-active #rym-picker-quick-open-btn {
      display: flex;
    }

    #rym-picker-main-btn:hover,
    #rym-picker-toggle-body-btn:hover,
    #rym-picker-quick-open-btn:hover,
    #rym-picker-settings-btn:hover {
      background: var(--rym-blue-hover);
    }

    .rym-picker-icon {
      width: 15px;
      height: 15px;
      display: block;
      fill: currentColor;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    #rym-picker-body {
      display: none;
      padding: 11px 12px 12px;
      max-height: calc(100vh - 112px);
      overflow-y: auto;
      scrollbar-width: thin;
      background: var(--rym-bg);
    }

    #rym-picker-panel.rym-picker-open #rym-picker-body {
      display: block;
    }

    #rym-picker-status {
      margin-bottom: 9px;
      color: var(--rym-blue-hover);
      font-weight: 700;
    }

    .rym-picker-row {
      margin: 8px 0 11px;
      line-height: 1.35;
    }

    .rym-picker-label {
      color: var(--rym-muted);
      display: block;
      margin-bottom: 4px;
      font-size: 12px;
    }

    .rym-picker-chip {
      display: inline-block;
      margin: 2px 3px 2px 0;
      padding: 3px 7px;
      border-radius: 3px;
      background: var(--rym-bg-3);
      border: 1px solid var(--rym-border-2);
      color: var(--rym-text);
      cursor: pointer;
      max-width: 305px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .rym-picker-chip:hover {
      background: var(--rym-chip-hover);
      border-color: var(--rym-chip-hover-border);
    }

    .rym-picker-actions {
      display: flex;
      gap: 7px;
      margin-top: 12px;
    }

    .rym-picker-action-btn {
      flex: 1;
      background: var(--rym-bg-3);
      color: var(--rym-text);
      border: 1px solid var(--rym-border-2);
      border-radius: 3px;
      padding: 7px 8px;
      cursor: pointer;
      font-weight: 700;
      font-family: inherit;
    }

    .rym-picker-action-btn:hover {
      background: var(--rym-bg-2);
    }

    #rym-picker-open {
      background: var(--rym-blue);
      border-color: var(--rym-blue-hover);
      color: var(--rym-button-text);
    }

    #rym-picker-open:hover {
      background: var(--rym-blue-hover);
    }

    .rym-picker-active-outline {
      outline: 2px solid var(--rym-blue-hover) !important;
      outline-offset: 2px !important;
      cursor: crosshair !important;
    }

    .rym-picker-toast {
      position: fixed;
      right: 24px;
      top: 55px;
      background: var(--rym-bg-2);
      border: 1px solid var(--rym-border-2);
      color: var(--rym-text);
      padding: 8px 11px;
      border-radius: 3px;
      z-index: 9999999;
      font: 13px "ProximaNova", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      box-shadow: 0 6px 18px rgba(0,0,0,.35);
    }

    .rym-picker-footer-links {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: 12px;
      padding-top: 2px;
      border-top: 0;
    }

    .rym-picker-footer-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      min-height: 32px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: var(--rym-text) !important;
      text-decoration: none !important;
      line-height: 1;
      overflow: hidden;
      opacity: .92;
    }

    .rym-picker-footer-link:hover {
      background: var(--rym-bg-3);
      color: var(--rym-text) !important;
      text-decoration: none !important;
      opacity: 1;
      transform: scale(1.06);
    }

    .rym-picker-footer-icon {
      width: 19px;
      height: 19px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      color: var(--rym-text);
      fill: currentColor;
    }

    .rym-picker-footer-icon svg {
      width: 19px;
      height: 19px;
      display: block;
      fill: currentColor;
    }

    .rym-picker-footer-img {
      width: 19px;
      height: 19px;
      display: block;
      object-fit: contain;
      flex: 0 0 auto;
    }

    .rym-picker-footer-img-greasyfork {
      filter: invert(1);
      opacity: .92;
    }

    .rym-picker-footer-img-rym {
      border-radius: 50%;
    }

    .rym-picker-footer-icon-text {
      width: 18px;
      height: 14px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 2px;
      background: var(--rym-blue);
      color: var(--rym-button-text);
      font-size: 9px;
      font-weight: 800;
      letter-spacing: .02em;
      line-height: 1;
    }

    .rym-picker-small-note {
      color: var(--rym-muted);
      font-size: 12px;
      margin-top: 9px;
      line-height: 1.35;
    }

    .rym-picker-empty {
      color: var(--rym-empty);
    }

    #rym-picker-settings-block {
      display: none;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid color-mix(in srgb, var(--rym-border) 65%, transparent);
    }

    #rym-picker-panel.rym-settings-open #rym-picker-settings-block {
      display: block;
    }

    .rym-picker-setting {
      margin-bottom: 13px;
    }

    .rym-picker-setting-title {
      display: block;
      color: var(--rym-muted);
      margin-bottom: 6px;
      font-size: 12px;
      font-weight: 700;
    }

    .rym-picker-checklist {
      display: grid;
      gap: 5px;
    }

    .rym-picker-checkitem {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 5px 7px;
      border: 1px solid var(--rym-border);
      border-radius: 3px;
      background: var(--rym-bg-2);
      cursor: pointer;
      user-select: none;
    }

    .rym-picker-checkitem:hover {
      background: var(--rym-bg-3);
    }

    .rym-picker-checkitem input {
      margin: 0;
    }

    .rym-picker-two-col {
      grid-template-columns: 1fr 1fr;
    }

    .rym-picker-listing-list {
      display: grid;
      gap: 5px;
    }

    .rym-picker-listing-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 8px;
      border: 1px solid var(--rym-border);
      border-radius: 3px;
      background: var(--rym-bg-2);
      cursor: pointer;
      user-select: none;
      font-weight: 700;
      color: var(--rym-text);
    }

    .rym-picker-listing-item:hover {
      background: var(--rym-bg-3);
    }

    .rym-picker-listing-item input {
      margin: 0;
    }

    .rym-picker-setting select,
    .rym-picker-setting input[type="text"] {
      width: 100%;
      box-sizing: border-box;
      background: var(--rym-bg-2);
      color: var(--rym-text);
      border: 1px solid var(--rym-border-2);
      border-radius: 3px;
      padding: 6px 7px;
      font-size: 13px;
      font-family: inherit;
    }

    .rym-picker-language-search-row {
      display: flex;
      gap: 6px;
      align-items: center;
    }

    .rym-picker-language-search-row input {
      flex: 1;
    }

    .rym-picker-mini-btn {
      background: var(--rym-bg-3);
      color: var(--rym-text);
      border: 1px solid var(--rym-border-2);
      border-radius: 3px;
      padding: 6px 8px;
      cursor: pointer;
      font-family: inherit;
      font-weight: 700;
      white-space: nowrap;
    }

    .rym-picker-mini-btn:hover {
      background: var(--rym-bg-2);
    }

    .rym-language-results {
      margin-top: 7px;
      max-height: 185px;
      overflow-y: auto;
      border: 1px solid var(--rym-border);
      background: var(--rym-bg-2);
      border-radius: 3px;
      scrollbar-width: thin;
    }

    .rym-language-group-title {
      padding: 6px 8px 4px;
      color: var(--rym-muted);
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .03em;
      border-top: 1px solid var(--rym-border);
    }

    .rym-language-group-title:first-child {
      border-top: 0;
    }

    .rym-language-option {
      display: block;
      width: 100%;
      box-sizing: border-box;
      text-align: left;
      border: 0;
      border-top: 1px solid var(--rym-border);
      background: transparent;
      color: var(--rym-text);
      padding: 6px 8px;
      cursor: pointer;
      font-family: inherit;
      font-size: 12px;
    }

    .rym-language-option:hover {
      background: var(--rym-bg-3);
    }

    .rym-language-option.rym-language-selected {
      background: var(--rym-blue);
      color: var(--rym-button-text);
      font-weight: 700;
    }

    .rym-language-code {
      color: var(--rym-muted);
      font-weight: 700;
      margin-right: 5px;
    }

    .rym-language-option.rym-language-selected .rym-language-code {
      color: var(--rym-button-text);
    }

    .rym-language-native {
      color: var(--rym-muted);
      font-size: 11px;
      margin-left: 4px;
    }

    .rym-language-option.rym-language-selected .rym-language-native {
      color: var(--rym-button-text);
      opacity: .82;
    }

    .rym-color-palette {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      gap: 6px;
      max-width: 245px;
    }

    .rym-color-dot {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      border: 2px solid rgba(255,255,255,.45);
      cursor: pointer;
      box-shadow: 0 0 0 1px rgba(0,0,0,.4);
      padding: 0;
    }

    .rym-color-dot:hover {
      transform: scale(1.08);
    }

    .rym-color-dot.rym-color-selected {
      outline: 2px solid var(--rym-text);
      outline-offset: 2px;
    }

    .rym-picker-hidden {
      display: none !important;
    }

    .rym-picker-detected {
      color: var(--rym-muted);
      font-size: 12px;
      margin-top: 5px;
    }

    .rym-picker-default-chip-row {
      margin-top: 7px;
    }
  `);

  const panel = document.createElement("div");
  panel.id = "rym-picker-panel";

  panel.innerHTML = `
    <div id="rym-picker-header">
      <button id="rym-picker-main-btn">Chart Search: OFF</button>
      <button id="rym-picker-toggle-body-btn" title="Show selected filters">▾</button>
      <button id="rym-picker-quick-open-btn" title="Open chart" aria-label="Open chart">
        <svg class="rym-picker-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" fill="none"></circle>
          <path d="M16.5 16.5 21 21" fill="none"></path>
        </svg>
      </button>
      <button id="rym-picker-settings-btn" title="Settings">⚙</button>
    </div>

    <div id="rym-picker-body">
      <div id="rym-picker-status">Search mode disabled</div>

      <div class="rym-picker-row">
        <span class="rym-picker-label">Release type</span>
        <div id="rym-picker-types"></div>
      </div>

      <div class="rym-picker-row">
        <span class="rym-picker-label">Year</span>
        <div id="rym-picker-year"></div>
      </div>

      <div class="rym-picker-row">
        <span class="rym-picker-label">Primary genres: g:</span>
        <div id="rym-picker-primary"></div>
      </div>

      <div class="rym-picker-row">
        <span class="rym-picker-label">Secondary genres / influences: s:</span>
        <div id="rym-picker-secondary"></div>
      </div>

      <div class="rym-picker-row">
        <span class="rym-picker-label">Descriptors: d:</span>
        <div id="rym-picker-desc"></div>
      </div>

      <div class="rym-picker-row">
        <span class="rym-picker-label">Languages: l:</span>
        <div id="rym-picker-lang"></div>
      </div>

      <div class="rym-picker-actions">
        <button class="rym-picker-action-btn" id="rym-picker-clear">Clear</button>
        <button class="rym-picker-action-btn" id="rym-picker-open">Open chart</button>
      </div>

      <div id="rym-picker-settings-block">
        <div class="rym-picker-setting">
          <span class="rym-picker-setting-title">Listing option</span>
          <div class="rym-picker-listing-list" id="rym-listing-options"></div>
        </div>

        <div class="rym-picker-setting">
          <span class="rym-picker-setting-title">Default release type when none is selected</span>

          <div class="rym-picker-checklist">
            <label class="rym-picker-checkitem">
              <input type="checkbox" data-type-mode="all">
              <span>All release types</span>
            </label>

            <label class="rym-picker-checkitem">
              <input type="checkbox" data-type-mode="page">
              <span>Same as release page</span>
            </label>
          </div>

          <div style="height: 7px;"></div>

          <div class="rym-picker-checklist rym-picker-two-col" id="rym-type-custom-list"></div>
        </div>

        <div class="rym-picker-setting">
          <span class="rym-picker-setting-title">Chart user filter</span>

          <div class="rym-picker-checklist">
            <label class="rym-picker-checkitem">
              <input type="checkbox" data-user-filter="all">
              <span>All users</span>
            </label>

            <label class="rym-picker-checkitem">
              <input type="checkbox" data-user-filter="following">
              <span>I'm following</span>
            </label>

            <label class="rym-picker-checkitem">
              <input type="checkbox" data-user-filter="followers">
              <span>Following me / my followers</span>
            </label>

            <label class="rym-picker-checkitem">
              <input type="checkbox" data-user-filter="myself">
              <span>Myself</span>
            </label>

            <label class="rym-picker-checkitem">
              <input type="checkbox" data-user-filter="other">
              <span>Other</span>
            </label>
          </div>
        </div>

        <div class="rym-picker-setting rym-picker-hidden" id="rym-other-username-wrap">
          <span class="rym-picker-setting-title">Other username</span>
          <input type="text" id="rym-setting-other-username" placeholder="Example: lin808" />
        </div>

        <div class="rym-picker-setting">
          <span class="rym-picker-setting-title">Default languages when none is selected</span>

          <div class="rym-picker-language-search-row">
            <input type="text" id="rym-language-search" placeholder="Search language, e.g. In, ng, Japanese..." autocomplete="off" />
            <button class="rym-picker-mini-btn" id="rym-language-clear" type="button">Clear</button>
          </div>

          <div class="rym-language-results" id="rym-language-results"></div>
          <div class="rym-picker-default-chip-row" id="rym-language-default-chips"></div>
        </div>

        <div class="rym-picker-setting">
          <span class="rym-picker-setting-title">Detected account username</span>
          <div class="rym-picker-detected" id="rym-detected-username"></div>
        </div>

        <div class="rym-picker-setting">
          <span class="rym-picker-setting-title">Picker theme</span>
          <select id="rym-setting-theme">
            <option value="auto">Auto / follow RYM theme</option>
            <option value="night">Night</option>
            <option value="evening">Evening</option>
            <option value="light">Light</option>
          </select>
        </div>

        <div class="rym-picker-setting">
          <span class="rym-picker-setting-title">Panel behavior</span>
          <select id="rym-setting-placement-mode">
            <option value="page">Scroll with page</option>
            <option value="screen">Stay visible while scrolling</option>
          </select>
        </div>

        <div class="rym-picker-setting rym-picker-hidden" id="rym-screen-position-wrap">
          <span class="rym-picker-setting-title">Screen position</span>
          <select id="rym-setting-screen-position">
            <option value="top-right">Top right</option>
            <option value="bottom-right">Bottom right</option>
            <option value="top-left">Top left</option>
            <option value="bottom-left">Bottom left</option>
          </select>
        </div>

        <div class="rym-picker-setting">
          <span class="rym-picker-setting-title">Selection display style</span>
          <select id="rym-setting-selection-style">
            <option value="text">Bold text</option>
            <option value="box">Outline box</option>
          </select>
        </div>

        <div class="rym-picker-setting">
          <span class="rym-picker-setting-title">Selection highlight color</span>
          <div class="rym-color-palette" id="rym-highlight-color-palette"></div>
        </div>
      </div>

      <div class="rym-picker-footer-links" aria-label="Project links">
        <a class="rym-picker-footer-link" href="https://github.com/Lin-808/rym-music-chart-picker" target="_blank" rel="noopener noreferrer" title="GitHub repository" aria-label="GitHub repository">
          <span class="rym-picker-footer-icon" aria-hidden="true">
            <svg viewBox="0 0 16 16">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.65 7.65 0 0 1 8 3.86c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"></path>
            </svg>
          </span>
        </a>

        <a class="rym-picker-footer-link" href="https://greasyfork.org/en/users/1464319-lin808" target="_blank" rel="noopener noreferrer" title="Greasy Fork profile" aria-label="Greasy Fork profile">
          <img class="rym-picker-footer-img rym-picker-footer-img-greasyfork" src="https://raw.githubusercontent.com/JasonBarnabe/greasyfork/master/public/images/blacklogo96.png" alt="" loading="lazy">
        </a>

        <a class="rym-picker-footer-link" href="https://rateyourmusic.com/~lin808" target="_blank" rel="noopener noreferrer" title="RYM profile" aria-label="RYM profile">
          <img class="rym-picker-footer-img rym-picker-footer-img-rym" src="https://upload.wikimedia.org/wikipedia/commons/d/d0/Rate_Your_Music_logo.svg" alt="" loading="lazy">
        </a>
      </div>
    </div>
  `;

  document.body.appendChild(panel);

  const listingOptionsContainer = document.getElementById("rym-listing-options");
  const typeCustomList = document.getElementById("rym-type-custom-list");
  const languageSearchInput = document.getElementById("rym-language-search");
  const languageResults = document.getElementById("rym-language-results");
  const colorPalette = document.getElementById("rym-highlight-color-palette");

  for (const [value, label] of LISTING_OPTIONS) {
    const item = document.createElement("label");
    item.className = "rym-picker-listing-item";
    item.innerHTML = `
      <input type="radio" name="rym-listing-mode" data-listing-mode="${escapeHTML(value)}">
      <span>${escapeHTML(label)}</span>
    `;
    listingOptionsContainer.appendChild(item);
  }

  for (const [value, label] of CUSTOM_TYPE_OPTIONS) {
    const item = document.createElement("label");
    item.className = "rym-picker-checkitem";
    item.innerHTML = `
      <input type="checkbox" data-type-custom="${escapeHTML(value)}">
      <span>${escapeHTML(label)}</span>
    `;
    typeCustomList.appendChild(item);
  }

  for (const [color, label] of HIGHLIGHT_COLORS) {
    const button = document.createElement("button");
    button.className = "rym-color-dot";
    button.type = "button";
    button.dataset.highlightColor = color;
    button.title = label;
    button.style.background = color;

    button.addEventListener("click", () => {
      settings.highlightColor = color;
      saveSettings();
      render();
      toast(`Highlight color: ${label}`);
    });

    colorPalette.appendChild(button);
  }

  panel.addEventListener("click", event => event.stopPropagation());
  panel.addEventListener("mousedown", event => event.stopPropagation());

  const mainButton = document.getElementById("rym-picker-main-btn");
  const toggleBodyButton = document.getElementById("rym-picker-toggle-body-btn");
  const quickOpenButton = document.getElementById("rym-picker-quick-open-btn");
  const settingsButton = document.getElementById("rym-picker-settings-btn");

  mainButton.addEventListener("click", () => {
    state.active = !state.active;

    if (state.active) {
      state.bodyOpen = false;
      state.settingsOpen = false;
      toast("Search mode ON.");
    } else {
      state.bodyOpen = false;
      state.settingsOpen = false;
      restoreAllTokenSpans();
      toast("Search mode OFF.");
    }

    render();
  });

  toggleBodyButton.addEventListener("click", () => {
    state.bodyOpen = !state.bodyOpen;
    state.settingsOpen = false;
    render();
  });

  quickOpenButton.addEventListener("click", openChartFromState);

  settingsButton.addEventListener("click", () => {
    state.bodyOpen = true;
    state.settingsOpen = !state.settingsOpen;
    render();
  });

  document.getElementById("rym-picker-clear").addEventListener("click", () => {
    clearState();
    render();
    toast("Selection cleared.");
  });

  document.getElementById("rym-picker-open").addEventListener("click", openChartFromState);

  document.querySelectorAll("[data-listing-mode]").forEach(input => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      settings.listingMode = input.dataset.listingMode;
      saveSettings();
      render();
      toast(`Listing: ${getListingLabel(settings.listingMode)}`);
    });
  });

  document.querySelectorAll("[data-type-mode]").forEach(input => {
    input.addEventListener("change", () => {
      if (!input.checked) {
        input.checked = true;
        return;
      }

      settings.defaultTypeMode = input.dataset.typeMode;
      saveSettings();
      render();
    });
  });

  document.querySelectorAll("[data-type-custom]").forEach(input => {
    input.addEventListener("change", () => {
      const value = input.dataset.typeCustom;
      settings.defaultTypeMode = "custom";

      if (input.checked) {
        addUnique(settings.defaultTypeCustom, value);
      } else {
        removeValue(settings.defaultTypeCustom, value);
      }

      if (settings.defaultTypeCustom.length === 0) {
        settings.defaultTypeMode = "page";
      }

      saveSettings();
      render();
    });
  });

  document.querySelectorAll("[data-user-filter]").forEach(input => {
    input.addEventListener("change", () => {
      const value = input.dataset.userFilter;

      if (value === "all") {
        if (!input.checked) {
          input.checked = true;
          return;
        }

        settings.userFilters = ["all"];
        saveSettings();
        render();
        return;
      }

      removeValue(settings.userFilters, "all");

      if (input.checked) {
        addUnique(settings.userFilters, value);
      } else {
        removeValue(settings.userFilters, value);
      }

      if (settings.userFilters.length === 0) {
        settings.userFilters = ["all"];
      }

      saveSettings();
      render();
    });
  });

  languageSearchInput.addEventListener("input", () => {
    renderLanguageSearchResults(languageSearchInput.value);
  });

  document.getElementById("rym-language-clear").addEventListener("click", () => {
    settings.defaultLanguageMode = "all";
    settings.defaultLanguageCustom = [];
    languageSearchInput.value = "";
    saveSettings();
    render();
  });

  document.getElementById("rym-setting-other-username").addEventListener("input", event => {
    settings.otherUsername = event.target.value.trim();
    saveSettings();
    render();
  });

  document.getElementById("rym-setting-theme").addEventListener("change", event => {
    settings.theme = event.target.value;
    saveSettings();
    render();
  });

  document.getElementById("rym-setting-placement-mode").addEventListener("change", event => {
    settings.placementMode = event.target.value;
    saveSettings();
    render();
  });

  document.getElementById("rym-setting-screen-position").addEventListener("change", event => {
    settings.screenPosition = event.target.value;
    saveSettings();
    render();
  });

  document.getElementById("rym-setting-selection-style").addEventListener("change", event => {
    settings.selectionStyle = event.target.value === "box" ? "box" : "text";
    saveSettings();
    render();
    toast(`Selection style: ${settings.selectionStyle === "box" ? "Outline box" : "Bold text"}`);
  });

  function openChartFromState() {
    const ownRequired = userFiltersRequireOwnUsername();
    const ownUsername = getDetectedUsername();
    const otherRequired = settings.userFilters.includes("other");
    const otherUsername = cleanUsername(settings.otherUsername);

    if (ownRequired && !ownUsername) {
      alert("Could not auto-detect your account username from the top-right RYM navbar.");
      return;
    }

    if (otherRequired && !otherUsername) {
      alert("Other user filter is selected, but Other username is empty.");
      return;
    }

    window.open(buildChartUrl(), "_blank", "noopener,noreferrer");
  }

  function render() {
    applyThemeAndPlacement();
    applyHighlightColorVars();
    applySelectionStyleClass();

    panel.classList.toggle("rym-search-active", state.active);
    panel.classList.toggle("rym-picker-open", state.bodyOpen);
    panel.classList.toggle("rym-settings-open", state.settingsOpen);

    mainButton.textContent = state.active
      ? "Chart Search: ON"
      : "Chart Search: OFF";

    toggleBodyButton.textContent = state.bodyOpen ? "▴" : "▾";

    mainButton.style.background = state.active
      ? "var(--rym-blue-hover)"
      : "var(--rym-blue)";

    document.getElementById("rym-picker-status").textContent = state.active
      ? "Search mode enabled"
      : "Search mode disabled";

    renderSet(
      "rym-picker-types",
      state.types,
      "types",
      `none — default: ${getDefaultTypeLabel()}`
    );

    renderSingle("rym-picker-year", state.year, "year");
    renderSet("rym-picker-primary", state.primaryGenres, "primaryGenres");
    renderSet("rym-picker-secondary", state.secondaryGenres, "secondaryGenres");
    renderSet("rym-picker-desc", state.descriptors, "descriptors");
    renderLanguageSet();

    document.querySelectorAll("[data-listing-mode]").forEach(input => {
      input.checked = settings.listingMode === input.dataset.listingMode;
    });

    document.querySelectorAll("[data-type-mode]").forEach(input => {
      input.checked = settings.defaultTypeMode === input.dataset.typeMode;
    });

    document.querySelectorAll("[data-type-custom]").forEach(input => {
      input.checked =
        settings.defaultTypeMode === "custom" &&
        settings.defaultTypeCustom.includes(input.dataset.typeCustom);
    });

    document.querySelectorAll("[data-user-filter]").forEach(input => {
      input.checked = settings.userFilters.includes(input.dataset.userFilter);
    });

    document.querySelectorAll("[data-highlight-color]").forEach(button => {
      button.classList.toggle(
        "rym-color-selected",
        button.dataset.highlightColor === settings.highlightColor
      );
    });

    document.getElementById("rym-setting-other-username").value = settings.otherUsername;
    document.getElementById("rym-setting-theme").value = settings.theme;
    document.getElementById("rym-setting-placement-mode").value = settings.placementMode;
    document.getElementById("rym-setting-screen-position").value = settings.screenPosition;
    document.getElementById("rym-setting-selection-style").value = settings.selectionStyle === "box" ? "box" : "text";

    renderDefaultLanguageChips();
    renderLanguageSearchResults(languageSearchInput.value);

    document.getElementById("rym-other-username-wrap").classList.toggle(
      "rym-picker-hidden",
      !settings.userFilters.includes("other")
    );

    document.getElementById("rym-screen-position-wrap").classList.toggle(
      "rym-picker-hidden",
      settings.placementMode !== "screen"
    );

    const detected = getDetectedUsername();

    document.getElementById("rym-detected-username").textContent =
      detected
        ? `Using: ${detected}`
        : "Not detected. Own-user filters may not work.";

    refreshPageHighlights();
  }

  function applyThemeAndPlacement() {
    panel.classList.remove(
      "rym-placement-page",
      "rym-placement-screen",
      "rym-screen-top-right",
      "rym-screen-bottom-right",
      "rym-screen-top-left",
      "rym-screen-bottom-left"
    );

    if (settings.placementMode === "screen") {
      panel.classList.add("rym-placement-screen");
      panel.classList.add(`rym-screen-${settings.screenPosition || "top-right"}`);
    } else {
      panel.classList.add("rym-placement-page");
    }

    const theme = settings.theme || "night";

    const vars = theme === "auto"
      ? collectRYMThemeVars()
      : readRYMThemeVars(theme);

    for (const [name, value] of Object.entries(vars)) {
      panel.style.setProperty(name, value);
    }
  }

  function readRYMThemeVars(theme) {
    const themeClassMap = {
      light: "theme_light",
      evening: "theme_eve",
      night: "theme_night"
    };

    const wantedClass = themeClassMap[theme] || "theme_night";
    const themeClasses = ["theme_light", "theme_eve", "theme_night", "theme_darkgray"];

    const html = document.documentElement;
    const body = document.body;

    const oldHtmlClass = html.getAttribute("class") || "";
    const oldBodyClass = body.getAttribute("class") || "";

    html.classList.remove(...themeClasses);
    body.classList.remove(...themeClasses);

    html.classList.add(wantedClass);
    body.classList.add(wantedClass);

    const vars = collectRYMThemeVars();

    html.setAttribute("class", oldHtmlClass);
    body.setAttribute("class", oldBodyClass);

    return vars;
  }

  function collectRYMThemeVars() {
    const rootStyle = getComputedStyle(document.documentElement);
    const bodyStyle = getComputedStyle(document.body);

    const cssVar = (name, fallback) => {
      return (
        rootStyle.getPropertyValue(name).trim() ||
        bodyStyle.getPropertyValue(name).trim() ||
        fallback
      );
    };

    return {
      "--rym-bg": cssVar("--surface-primary", cssVar("--background", "#171717")),
      "--rym-bg-2": cssVar("--surface-secondary", "#202020"),
      "--rym-bg-3": cssVar("--surface-tertiary", cssVar("--mono-f8", "#2d2d2d")),
      "--rym-border": cssVar("--ui-detail-neutral", "#3b3b3b"),
      "--rym-border-2": cssVar("--ui-detail-neutral", "#555"),
      "--rym-text": cssVar("--text-primary", "#d7d7d7"),
      "--rym-muted": cssVar("--text-secondary", "#9a9a9a"),
      "--rym-empty": cssVar("--text-secondary", "#777"),
      "--rym-blue": cssVar(
        "--btn-primary-background-default",
        cssVar("--gen-blue-med", "#1676d2")
      ),
      "--rym-blue-hover": cssVar(
        "--btn-primary-background-hover",
        cssVar("--gen-blue-darker", "#2385e5")
      ),
      "--rym-button-text": cssVar("--btn-primary-text", "#fff"),
      "--rym-chip-hover": cssVar("--surface-secondary", "#393939"),
      "--rym-chip-hover-border": cssVar("--ui-detail-neutral", "#777")
    };
  }

  function applyHighlightColorVars() {
    const color = isValidHex(settings.highlightColor)
      ? settings.highlightColor
      : "#ffb000";

    document.documentElement.style.setProperty(
      "--rym-picker-highlight-bg",
      hexToRgba(color, 0.30)
    );

    document.documentElement.style.setProperty(
      "--rym-picker-highlight-border",
      color
    );

    document.documentElement.style.setProperty(
      "--rym-picker-highlight-text",
      color
    );
  }

  function applySelectionStyleClass() {
    document.documentElement.classList.remove("rym-picker-style-text", "rym-picker-style-box");
    document.documentElement.classList.add(
      settings.selectionStyle === "box" ? "rym-picker-style-box" : "rym-picker-style-text"
    );
  }

  function refreshPageHighlights() {
    document.querySelectorAll(".rym-picker-selected-target").forEach(element => {
      element.classList.remove("rym-picker-selected-target");
    });

    if (!state.active) {
      restoreAllTokenSpans();
      return;
    }

    installAllTokenSpans();

    if (state.year) {
      document.querySelectorAll("a").forEach(anchor => {
        if (anchor.closest("#rym-picker-panel")) return;

        const text = cleanText(anchor.textContent);
        const href = anchor.getAttribute("href") || "";

        if (
          text === state.year ||
          href.includes(`/${state.year}/`) ||
          href.includes(`/year/${state.year}`)
        ) {
          const row = findInfoRow(anchor);
          if (findRowLabel(row) !== "recorded") {
            anchor.classList.add("rym-picker-selected-target");
          }
        }
      });
    }

    document.querySelectorAll('a[href*="/genre/"]').forEach(anchor => {
      if (anchor.closest("#rym-picker-panel")) return;

      const value = cleanMetadataToken(anchor.textContent);

      if (
        state.primaryGenres.has(value) ||
        state.secondaryGenres.has(value)
      ) {
        anchor.classList.add("rym-picker-selected-target");
      }
    });

    document.querySelectorAll("[data-rym-descriptor-token]").forEach(span => {
      const value = span.dataset.rymDescriptorToken || "";

      if (state.descriptors.has(value)) {
        span.classList.add("rym-picker-selected-target");
      }
    });

    document.querySelectorAll("[data-rym-type-token]").forEach(span => {
      const value = span.dataset.rymTypeToken || "";

      if (state.types.has(value)) {
        span.classList.add("rym-picker-selected-target");
      }
    });

    document.querySelectorAll("[data-rym-language-token]").forEach(span => {
      const value = span.dataset.rymLanguageToken || "";

      if (state.languages.has(value)) {
        span.classList.add("rym-picker-selected-target");
      }
    });
  }

  function installAllTokenSpans() {
    installDescriptorTokenSpans();
    installSimpleValueTokenSpans("type", "rymTypeToken");
    installSimpleValueTokenSpans("language", "rymLanguageToken");
    installSimpleValueTokenSpans("languages", "rymLanguageToken");
  }

  function restoreAllTokenSpans() {
    restoreTokenSpans("[data-rym-descriptor-token]", "rymPickerDescriptorWrapped");
    restoreTokenSpans("[data-rym-type-token]", "rymPickerTypeWrapped");
    restoreTokenSpans("[data-rym-language-token]", "rymPickerLanguageWrapped");

    document.querySelectorAll(".rym-picker-selected-target").forEach(element => {
      element.classList.remove("rym-picker-selected-target");
    });
  }

  function installSimpleValueTokenSpans(rowLabel, datasetName) {
    const rows = findRowsByLabel(rowLabel);

    for (const row of rows) {
      if (row.closest("#rym-picker-panel")) continue;

      const flag = rowLabel === "type"
        ? "rymPickerTypeWrapped"
        : "rymPickerLanguageWrapped";

      if (row.dataset[flag] === "1") continue;

      const valueCell = getRowValueCell(row);
      if (!valueCell) continue;

      const value = cleanText(valueCell.textContent);
      if (!value) continue;

      valueCell.dataset.rymPickerOriginalHtml = valueCell.innerHTML;
      valueCell.textContent = "";

      if (datasetName === "rymLanguageToken") {
        appendCommaSeparatedValueSpans(valueCell, value, "rymLanguageToken");
      } else {
        const span = document.createElement("span");
        span.dataset.rymTypeToken = normalizeTypeDisplay(value);
        span.textContent = value;
        valueCell.appendChild(span);
      }

      row.dataset[flag] = "1";
    }
  }

  function appendCommaSeparatedValueSpans(container, rawValue, datasetName) {
    const parts = String(rawValue || "").split(/(,\s*)/);

    for (const part of parts) {
      if (/^,\s*$/.test(part)) {
        container.appendChild(document.createTextNode(part));
        continue;
      }

      const token = cleanMetadataToken(part);

      if (!token) {
        container.appendChild(document.createTextNode(part));
        continue;
      }

      const span = document.createElement("span");

      if (datasetName === "rymLanguageToken") {
        span.dataset.rymLanguageToken = token;
      }

      span.textContent = part;
      container.appendChild(span);
    }
  }

  function installDescriptorTokenSpans() {
    const descriptorContainers = Array.from(
      document.querySelectorAll(".release_pri_descriptors")
    ).filter(element => !element.closest("#rym-picker-panel"));

    for (const container of descriptorContainers) {
      if (container.dataset.rymPickerDescriptorWrapped === "1") continue;

      container.dataset.rymPickerOriginalHtml = container.innerHTML;

      const raw = container.textContent || "";
      const parts = raw.split(/(,\s*)/);
      const fragment = document.createDocumentFragment();

      for (const part of parts) {
        if (/^,\s*$/.test(part)) {
          fragment.appendChild(document.createTextNode(part));
          continue;
        }

        const token = cleanDescriptorToken(part);

        if (!token || token.length > 70) {
          fragment.appendChild(document.createTextNode(part));
          continue;
        }

        const span = document.createElement("span");
        span.dataset.rymDescriptorToken = token;
        span.textContent = part;
        fragment.appendChild(span);
      }

      container.textContent = "";
      container.appendChild(fragment);
      container.dataset.rymPickerDescriptorWrapped = "1";
    }
  }

  function restoreTokenSpans(selector, rowFlagName) {
    document.querySelectorAll(selector).forEach(span => {
      const parent = span.parentElement;

      if (parent && parent.dataset.rymPickerOriginalHtml !== undefined) {
        parent.innerHTML = parent.dataset.rymPickerOriginalHtml;
        delete parent.dataset.rymPickerOriginalHtml;
      } else {
        span.replaceWith(document.createTextNode(span.textContent || ""));
      }
    });

    document.querySelectorAll(`[data-${camelToKebab(rowFlagName)}]`).forEach(row => {
      delete row.dataset[rowFlagName];
    });
  }

  function getRowValueCell(row) {
    if (!row) return null;

    if (row.matches("tr")) {
      return row.querySelector("td");
    }

    const cells = Array.from(row.children || []);
    return cells.find(child => !/^(th|dt)$/i.test(child.tagName)) || null;
  }

  function findRowsByLabel(label) {
    const candidates = Array.from(
      document.querySelectorAll("tr, li, section, div, dl, dd")
    ).filter(element => {
      if (element.closest("#rym-picker-panel")) return false;
      return findRowLabel(element) === label;
    });

    return candidates.filter(element => {
      return !candidates.some(other => {
        return other !== element &&
          element.contains(other) &&
          findRowLabel(other) === label;
      });
    });
  }

  function renderLanguageSet() {
    if (state.languages.size > 0) {
      renderSet("rym-picker-lang", state.languages, "languages");
      return;
    }

    const el = document.getElementById("rym-picker-lang");
    el.innerHTML = "";

    if (settings.defaultLanguageMode === "custom" && settings.defaultLanguageCustom.length > 0) {
      const labels = settings.defaultLanguageCustom.map(languageLabelFromCode);
      el.innerHTML = `<span class="rym-picker-empty">none — default: ${escapeHTML(labels.join(", "))}</span>`;
      return;
    }

    el.innerHTML = `<span class="rym-picker-empty">none — default: All languages</span>`;
  }

  function renderDefaultLanguageChips() {
    const el = document.getElementById("rym-language-default-chips");
    el.innerHTML = "";

    if (settings.defaultLanguageMode !== "custom" || settings.defaultLanguageCustom.length === 0) {
      el.innerHTML = `<span class="rym-picker-empty">Current default: All languages / no language filter</span>`;
      return;
    }

    for (const code of settings.defaultLanguageCustom) {
      const chip = document.createElement("span");
      chip.className = "rym-picker-chip";
      chip.textContent = languageLabelFromCode(code);
      chip.title = "Click to remove from default languages";

      chip.addEventListener("click", () => {
        removeValue(settings.defaultLanguageCustom, code);

        if (settings.defaultLanguageCustom.length === 0) {
          settings.defaultLanguageMode = "all";
        }

        saveSettings();
        render();
      });

      el.appendChild(chip);
    }
  }

  function renderLanguageSearchResults(query) {
    const normalizedQuery = normalizeSearchText(query);
    languageResults.innerHTML = "";

    const allButton = document.createElement("button");
    allButton.className = "rym-language-option";
    allButton.type = "button";
    allButton.innerHTML = `<span class="rym-language-code">all</span> All languages / no language filter`;
    allButton.addEventListener("click", () => {
      settings.defaultLanguageMode = "all";
      settings.defaultLanguageCustom = [];
      languageSearchInput.value = "";
      saveSettings();
      render();
    });

    languageResults.appendChild(groupTitle("No language filter"));
    languageResults.appendChild(allButton);

    if (!normalizedQuery) {
      languageResults.appendChild(groupTitle("Popular"));
      for (const language of POPULAR_LANGUAGE_OPTIONS) {
        languageResults.appendChild(languageOptionButton(language));
      }

      languageResults.appendChild(groupTitle("All available languages"));
      for (const language of ALL_LANGUAGE_OPTIONS) {
        if (POPULAR_LANGUAGE_CODES.includes(language.code)) continue;
        languageResults.appendChild(languageOptionButton(language));
      }

      return;
    }

    const filtered = ALL_LANGUAGE_OPTIONS
      .filter(language => languageSearchBlob(language).includes(normalizedQuery))
      .sort((a, b) => {
        const aPopular = POPULAR_LANGUAGE_CODES.includes(a.code) ? 0 : 1;
        const bPopular = POPULAR_LANGUAGE_CODES.includes(b.code) ? 0 : 1;

        if (aPopular !== bPopular) return aPopular - bPopular;

        return a.name.localeCompare(b.name);
      });

    languageResults.appendChild(groupTitle(`Results: ${filtered.length}`));

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "rym-language-option";
      empty.textContent = "No matching language.";
      languageResults.appendChild(empty);
      return;
    }

    for (const language of filtered) {
      languageResults.appendChild(languageOptionButton(language));
    }
  }

  function groupTitle(text) {
    const title = document.createElement("div");
    title.className = "rym-language-group-title";
    title.textContent = text;
    return title;
  }

  function languageOptionButton(language) {
    const selected =
      settings.defaultLanguageMode === "custom" &&
      settings.defaultLanguageCustom.includes(language.code);

    const button = document.createElement("button");
    button.type = "button";
    button.className = selected
      ? "rym-language-option rym-language-selected"
      : "rym-language-option";

    button.innerHTML = `
      <span class="rym-language-code">${escapeHTML(language.code)}</span>
      ${escapeHTML(language.name)}
      ${language.nativeName ? `<span class="rym-language-native">${escapeHTML(language.nativeName)}</span>` : ""}
    `;

    button.addEventListener("click", () => {
      settings.defaultLanguageMode = "custom";

      if (settings.defaultLanguageCustom.includes(language.code)) {
        removeValue(settings.defaultLanguageCustom, language.code);
      } else {
        addUnique(settings.defaultLanguageCustom, language.code);
      }

      if (settings.defaultLanguageCustom.length === 0) {
        settings.defaultLanguageMode = "all";
      }

      saveSettings();
      render();
    });

    return button;
  }

  function renderSet(elementId, set, key, emptyText = "none") {
    const el = document.getElementById(elementId);
    el.innerHTML = "";

    if (set.size === 0) {
      el.innerHTML = `<span class="rym-picker-empty">${escapeHTML(emptyText)}</span>`;
      return;
    }

    for (const item of set) {
      const chip = document.createElement("span");
      chip.className = "rym-picker-chip";
      chip.textContent = item;
      chip.title = "Click to remove";

      chip.addEventListener("click", () => {
        state[key].delete(item);
        render();
      });

      el.appendChild(chip);
    }
  }

  function renderSingle(elementId, value, key) {
    const el = document.getElementById(elementId);
    el.innerHTML = "";

    if (!value) {
      el.innerHTML = `<span class="rym-picker-empty">none</span>`;
      return;
    }

    const chip = document.createElement("span");
    chip.className = "rym-picker-chip";
    chip.textContent = value;
    chip.title = "Click to remove";

    chip.addEventListener("click", () => {
      state[key] = null;
      render();
    });

    el.appendChild(chip);
  }

  function clearState() {
    state.types.clear();
    state.year = null;
    state.primaryGenres.clear();
    state.secondaryGenres.clear();
    state.descriptors.clear();
    state.languages.clear();
  }

  document.addEventListener(
    "click",
    function (event) {
      if (!state.active) return;
      if (event.target.closest("#rym-picker-panel")) return;

      const picked = classifyClick(event.target, event);

      if (!picked) return;

      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      applyPicked(picked);
      render();

      toast(`${picked.action}: ${picked.value}`);
    },
    true
  );

  document.addEventListener("mouseover", function (event) {
    if (!state.active) return;
    if (event.target.closest("#rym-picker-panel")) return;

    const picked = classifyClick(event.target, event);

    if (picked) {
      event.target.classList.add("rym-picker-active-outline");
    }
  });

  document.addEventListener("mouseout", function (event) {
    event.target.classList.remove("rym-picker-active-outline");
  });

  function classifyClick(target, event) {
    const descriptorSpan = target.closest("[data-rym-descriptor-token]");
    if (descriptorSpan) {
      return {
        kind: "descriptor",
        value: descriptorSpan.dataset.rymDescriptorToken,
        action: "Toggled descriptor"
      };
    }

    const typeSpan = target.closest("[data-rym-type-token]");
    if (typeSpan) {
      return {
        kind: "type",
        value: typeSpan.dataset.rymTypeToken,
        action: "Toggled type"
      };
    }

    const languageSpan = target.closest("[data-rym-language-token]");
    if (languageSpan) {
      return {
        kind: "language",
        value: languageSpan.dataset.rymLanguageToken,
        action: "Toggled language"
      };
    }

    const text = cleanText(target.textContent);
    const row = findInfoRow(target);
    const rowLabel = findRowLabel(row);

    /*
      Intentional fix:
      recorded dates are historical metadata, not chart filters.
      Clicking "Recorded" no longer changes the chart year.
    */
    if (rowLabel === "recorded") return null;

    const anchor = target.closest("a");
    const href = anchor ? anchor.getAttribute("href") || "" : "";

    if (rowLabel === "type") {
      const value = normalizeTypeDisplay(getRowValueText(row) || text);
      const normalized = normalizeTypeText(value);

      if (TYPE_MAP[normalized]) {
        return {
          kind: "type",
          value,
          action: "Toggled type"
        };
      }
    }

    if (rowLabel === "released") {
      const year = extractYear(text) || extractYear(getRowValueText(row));

      if (year) {
        return {
          kind: "year",
          value: year,
          action: "Toggled year"
        };
      }
    }

    if (/\/charts\/.*\/(19|20)\d{2}\//.test(href) || /\/year\/(19|20)\d{2}/.test(href)) {
      const year = extractYear(text) || extractYear(href);

      if (year) {
        return {
          kind: "year",
          value: year,
          action: "Toggled year"
        };
      }
    }

    if (href.includes("/genre/")) {
      const value = cleanMetadataToken(text);

      if (!value) return null;

      const genreKind = detectGenreKind(target, row);

      return {
        kind: genreKind,
        value,
        action: genreKind === "primaryGenre"
          ? "Toggled primary genre"
          : "Toggled secondary genre"
      };
    }

    if (rowLabel === "descriptors") {
      const value = getCommaSeparatedTokenFromClick(event, row);

      if (!value) return null;

      return {
        kind: "descriptor",
        value,
        action: "Toggled descriptor"
      };
    }

    if (rowLabel === "language" || rowLabel === "languages") {
      const value = cleanMetadataToken(getRowValueText(row) || text);

      if (!value) return null;

      return {
        kind: "language",
        value,
        action: "Toggled language"
      };
    }

    return null;
  }

  function applyPicked(picked) {
    if (picked.kind === "type") {
      toggleSetValue(state.types, picked.value);
      return;
    }

    if (picked.kind === "year") {
      state.year = state.year === picked.value ? null : picked.value;
      return;
    }

    if (picked.kind === "primaryGenre") {
      toggleSetValue(state.primaryGenres, picked.value);
      state.secondaryGenres.delete(picked.value);
      return;
    }

    if (picked.kind === "secondaryGenre") {
      toggleSetValue(state.secondaryGenres, picked.value);
      state.primaryGenres.delete(picked.value);
      return;
    }

    if (picked.kind === "descriptor") {
      toggleSetValue(state.descriptors, picked.value);
      return;
    }

    if (picked.kind === "language") {
      toggleSetValue(state.languages, picked.value);
      return;
    }
  }

  function toggleSetValue(set, value) {
    if (set.has(value)) set.delete(value);
    else set.add(value);
  }

  function findInfoRow(target) {
    const tableRow = target.closest("tr");
    if (tableRow && findRowLabel(tableRow)) return tableRow;

    let node = target;

    for (let i = 0; i < 8 && node; i++) {
      const label = findRowLabel(node);
      if (label) return node;
      node = node.parentElement;
    }

    return null;
  }

  function findRowLabel(row) {
    if (!row) return "";

    const directHeader = row.querySelector(":scope > th.info_hdr, :scope > th, :scope > dt");

    if (directHeader) {
      return normalizeRowLabel(directHeader.textContent);
    }

    const header = row.querySelector("th.info_hdr, th, dt");

    if (header) {
      return normalizeRowLabel(header.textContent);
    }

    const text = cleanText(row.textContent).toLowerCase();

    const labels = [
      "artist",
      "type",
      "released",
      "recorded",
      "genres",
      "scenes",
      "descriptors",
      "language",
      "languages"
    ];

    for (const label of labels) {
      if (text === label) return label;
      if (text.startsWith(label + " ")) return label;
      if (text.startsWith(label + ":")) return label;
    }

    return "";
  }

  function normalizeRowLabel(value) {
    return cleanText(value)
      .replace(/:$/, "")
      .trim()
      .toLowerCase();
  }

  function getRowValueText(row) {
    const cell = getRowValueCell(row);
    return cell ? cleanText(cell.textContent) : "";
  }

  function detectGenreKind(target, row) {
    const closestPrimary = target.closest(".release_pri_genres");
    if (closestPrimary) return "primaryGenre";

    const closestSecondary = target.closest(".release_sec_genres");
    if (closestSecondary) return "secondaryGenre";

    const classTrail = getClassTrail(target).toLowerCase();

    if (
      classTrail.includes("secondary") ||
      classTrail.includes("influence") ||
      classTrail.includes("subgenre")
    ) {
      return "secondaryGenre";
    }

    if (
      classTrail.includes("primary") ||
      classTrail.includes("main")
    ) {
      return "primaryGenre";
    }

    if (row) {
      const clickedAnchor = target.closest("a");
      const links = Array.from(row.querySelectorAll("a"))
        .filter(a => cleanText(a.textContent));

      if (clickedAnchor && links.length > 0) {
        const clickedIndex = links.indexOf(clickedAnchor);
        if (clickedIndex >= 2) return "secondaryGenre";
      }
    }

    return "primaryGenre";
  }

  function getClassTrail(target) {
    const parts = [];
    let node = target;

    for (let i = 0; i < 7 && node; i++) {
      if (typeof node.className === "string") {
        parts.push(node.className);
      }

      node = node.parentElement;
    }

    return parts.join(" ");
  }

  function getCommaSeparatedTokenFromClick(event, row) {
    if (!event || !row) return null;

    const caret = getCaretFromPoint(event.clientX, event.clientY);

    if (!caret || !caret.node) return null;

    let textNode = caret.node;

    if (textNode.nodeType !== Node.TEXT_NODE) {
      textNode = findNearestTextNode(textNode);
      if (!textNode) return null;
    }

    if (!row.contains(textNode)) return null;

    const rawText = textNode.textContent || "";
    const offset = Math.max(0, Math.min(caret.offset, rawText.length));

    if (!rawText.trim()) return null;

    const leftComma = rawText.lastIndexOf(",", offset - 1);
    const rightComma = rawText.indexOf(",", offset);

    const start = leftComma === -1 ? 0 : leftComma + 1;
    const end = rightComma === -1 ? rawText.length : rightComma;

    const token = cleanDescriptorToken(rawText.slice(start, end));

    if (!token || token.length > 70) return null;

    return token;
  }

  function getCaretFromPoint(x, y) {
    if (document.caretRangeFromPoint) {
      const range = document.caretRangeFromPoint(x, y);

      if (!range) return null;

      return {
        node: range.startContainer,
        offset: range.startOffset
      };
    }

    if (document.caretPositionFromPoint) {
      const position = document.caretPositionFromPoint(x, y);

      if (!position) return null;

      return {
        node: position.offsetNode,
        offset: position.offset
      };
    }

    return null;
  }

  function findNearestTextNode(node) {
    if (!node) return null;

    const walker = document.createTreeWalker(
      node,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(textNode) {
          return textNode.textContent.trim()
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_REJECT;
        }
      }
    );

    return walker.nextNode();
  }

  function cleanDescriptorToken(value) {
    return String(value || "")
      .replace(/\s+/g, " ")
      .replace(/^descriptors\s*/i, "")
      .replace(/^,/, "")
      .replace(/,$/, "")
      .trim();
  }

  function buildChartUrl() {
    const pieces = [
      "https://rateyourmusic.com",
      "charts",
      buildListingSegment(),
      buildTypeSegment()
    ];

    pieces.push(state.year || "all-time");

    if (state.primaryGenres.size > 0) {
      pieces.push("g:" + Array.from(state.primaryGenres).map(rymSlug).join(","));
    }

    if (state.descriptors.size > 0) {
      pieces.push("d:" + Array.from(state.descriptors).map(rymSlug).join(","));
    }

    if (state.secondaryGenres.size > 0) {
      pieces.push("s:" + Array.from(state.secondaryGenres).map(rymSlug).join(","));
    }

    const languageSegment = buildLanguageSegment();

    if (languageSegment) {
      pieces.push(languageSegment);
    }

    const userSegment = buildUserFilterSegment();

    if (userSegment) {
      pieces.push(userSegment);
    }

    return pieces.join("/") + "/";
  }

  function buildListingSegment() {
    return LISTING_OPTIONS.some(([value]) => value === settings.listingMode)
      ? settings.listingMode
      : "top";
  }

  function buildTypeSegment() {
    if (state.types.size > 0) {
      return Array.from(state.types)
        .map(type => TYPE_MAP[normalizeTypeText(type)] || rymSlug(type))
        .join(",");
    }

    if (settings.defaultTypeMode === "all") {
      return ALL_TYPE_SEGMENT;
    }

    if (settings.defaultTypeMode === "page") {
      return getCurrentPageTypeSegment() || ALL_TYPE_SEGMENT;
    }

    if (settings.defaultTypeMode === "custom") {
      const valid = settings.defaultTypeCustom
        .filter(type => CUSTOM_TYPE_OPTIONS.some(([value]) => value === type));

      return valid.length > 0
        ? valid.join(",")
        : getCurrentPageTypeSegment() || ALL_TYPE_SEGMENT;
    }

    return getCurrentPageTypeSegment() || ALL_TYPE_SEGMENT;
  }

  function buildLanguageSegment() {
    if (state.languages.size > 0) {
      return "l:" + Array.from(state.languages).map(languageCode).join(",");
    }

    if (
      settings.defaultLanguageMode === "custom" &&
      settings.defaultLanguageCustom.length > 0
    ) {
      const valid = settings.defaultLanguageCustom
        .filter(code => LANGUAGE_BY_CODE.has(code));

      return valid.length > 0 ? "l:" + valid.join(",") : "";
    }

    return "";
  }

  function buildUserFilterSegment() {
    const filters = settings.userFilters;

    if (!filters || filters.includes("all")) return "";

    const ownUsername = getDetectedUsername();
    const otherUsername = cleanUsername(settings.otherUsername);
    const parts = [];

    if (filters.includes("following") && ownUsername) {
      parts.push(`followed_by:${encodeURIComponent(ownUsername)}`);
    }

    if (filters.includes("followers") && ownUsername) {
      parts.push(`followers_of:${encodeURIComponent(ownUsername)}`);
    }

    if (filters.includes("myself") && ownUsername) {
      parts.push(encodeURIComponent(ownUsername));
    }

    if (filters.includes("other") && otherUsername) {
      parts.push(encodeURIComponent(otherUsername));
    }

    return parts.length > 0 ? `u:${parts.join(",")}` : "";
  }

  function userFiltersRequireOwnUsername() {
    return settings.userFilters.some(filter =>
      filter === "following" ||
      filter === "followers" ||
      filter === "myself"
    );
  }

  function getDetectedUsername() {
    const bad = new Set([
      "rym",
      "new",
      "music",
      "genres",
      "charts",
      "lists",
      "subscribe",
      "search",
      "profile",
      "recommendations",
      "film",
      "collection",
      "messaging",
      "mentions",
      "settings",
      "submissions",
      "log",
      "out",
      "logout",
      "text",
      "theme",
      "night",
      "light",
      "compact"
    ]);

    const candidates = Array.from(document.querySelectorAll("a, button, span, div"))
      .map(el => {
        const text = cleanText(el.textContent);
        const rect = el.getBoundingClientRect();
        return { text, rect };
      })
      .filter(item => {
        if (!item.text) return false;
        if (item.text.length < 2 || item.text.length > 32) return false;
        if (!/^[a-zA-Z0-9._-]+$/.test(item.text)) return false;
        if (bad.has(item.text.toLowerCase())) return false;
        if (item.rect.top < -5 || item.rect.top > 95) return false;
        if (item.rect.left < window.innerWidth * 0.55) return false;
        return true;
      })
      .sort((a, b) => b.rect.left - a.rect.left);

    return candidates.length > 0 ? cleanUsername(candidates[0].text) : "";
  }

  function getCurrentPageTypeSegment() {
    const match = window.location.pathname.match(/^\/release\/([^/]+)\//);
    if (!match) return "";

    const raw = normalizeTypeText(match[1]);
    return TYPE_MAP[raw] || "";
  }

  function getDefaultTypeLabel() {
    if (settings.defaultTypeMode === "all") return "All release types";
    if (settings.defaultTypeMode === "page") return "Same as release page";

    if (settings.defaultTypeMode === "custom") {
      const labels = settings.defaultTypeCustom.map(value => {
        const found = CUSTOM_TYPE_OPTIONS.find(([type]) => type === value);
        return found ? found[1] : value;
      });

      return labels.length > 0 ? labels.join(", ") : "Same as release page";
    }

    return "Same as release page";
  }

  function getListingLabel(value) {
    const found = LISTING_OPTIONS.find(([mode]) => mode === value);
    return found ? found[1] : "Top";
  }

  function buildLanguageMap() {
    const map = new Map();

    for (const language of ALL_LANGUAGE_OPTIONS) {
      const values = [
        language.code,
        language.name,
        language.nativeName,
        ...language.aliases
      ];

      for (const value of values) {
        if (!value) continue;

        for (const token of splitLanguageAliases(value)) {
          const key = normalizeLanguageKey(token);
          if (key) map.set(key, language.code);
        }
      }
    }

    return map;
  }

  function splitLanguageAliases(value) {
    return String(value)
      .split(/[;,/]/)
      .map(part => part.trim())
      .filter(Boolean);
  }

  function languageLabelFromCode(code) {
    const language = LANGUAGE_BY_CODE.get(code);
    return language ? language.name : code;
  }

  function languageCode(value) {
    const raw = String(value || "").trim();

    if (LANGUAGE_BY_CODE.has(raw.toLowerCase())) {
      return raw.toLowerCase();
    }

    const key = normalizeLanguageKey(raw);
    return LANGUAGE_MAP.get(key) || rymSlug(raw);
  }

  function languageSearchBlob(language) {
    return normalizeSearchText([
      language.code,
      language.name,
      language.nativeName,
      ...language.aliases
    ].join(" "));
  }

  function normalizeLanguageKey(value) {
    return normalizeSearchText(value)
      .replace(/\([^)]*\)/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function normalizeSearchText(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[’']/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function addUnique(array, value) {
    if (!array.includes(value)) array.push(value);
  }

  function removeValue(array, value) {
    const index = array.indexOf(value);
    if (index !== -1) array.splice(index, 1);
  }

  function rymSlug(value) {
    return String(value)
      .trim()
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[’']/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .replace(/-+/g, "-")
      .replace(/-/g, "%2d");
  }

  function cleanUsername(value) {
    return String(value || "")
      .trim()
      .replace(/^@/, "")
      .replace(/[^a-zA-Z0-9._-]/g, "");
  }

  function cleanText(value) {
    return String(value || "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function cleanMetadataToken(value) {
    return cleanText(value)
      .replace(/^,/, "")
      .replace(/,$/, "")
      .trim();
  }

  function normalizeTypeDisplay(value) {
    const normalized = normalizeTypeText(value);
    return TYPE_DISPLAY[normalized] || cleanText(value);
  }

  function extractYear(value) {
    const match = String(value || "").match(/\b(19|20)\d{2}\b/);
    return match ? match[0] : null;
  }

  function normalizeTypeText(value) {
    return cleanText(value)
      .toLowerCase()
      .replace(/[\/_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function isValidHex(value) {
    return /^#[0-9a-fA-F]{6}$/.test(String(value || ""));
  }

  function hexToRgba(hex, alpha) {
    const clean = String(hex || "#ffb000").replace("#", "");

    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);

    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function camelToKebab(value) {
    return String(value).replace(/[A-Z]/g, match => "-" + match.toLowerCase());
  }

  function escapeHTML(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toast(message) {
    const old = document.querySelector(".rym-picker-toast");
    if (old) old.remove();

    const el = document.createElement("div");
    el.className = "rym-picker-toast";
    el.textContent = message;

    document.body.appendChild(el);

    setTimeout(() => {
      el.remove();
    }, 1500);
  }

  render();
})();
