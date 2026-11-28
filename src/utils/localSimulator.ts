import {
  BrandAnalysis,
  BrandBrief,
  ContentPlan,
  FinishedPost,
  RecipeRunState,
} from '../types';

export interface ReadyReferenceImage {
  id: string;
  name: string;
  role: 'product' | 'reference';
  url: string;
  caption: string;
}

export const READY_REFERENCE_IMAGES: ReadyReferenceImage[] = [
  {
    id: 'ref-fig-jam',
    name: 'Dida Boža — Eko džem od smokve na kamenu',
    role: 'product',
    url: '/images/didaboza_fig_jam_editorial_1795615766710.jpg',
    caption: 'Staklenka džema od smokve sa svježim smokvama i maslinom (3:4)',
  },
  {
    id: 'ref-cheese-pairing',
    name: 'Dida Boža — Sparivanje sa sirom i orasima',
    role: 'reference',
    url: '/images/didaboza_cheese_fig_pairing_1795860894620.jpg',
    caption: 'Gourmet plata s ovčjim sirom, kiselim kruhom i džemom (1:1)',
  },
  {
    id: 'ref-mandarin-juice',
    name: 'Dida Boža — Eko sok od mandarine',
    role: 'product',
    url: '/images/didaboza_mandarin_juice_1795860894130.jpg',
    caption: 'Staklena boca eko soka od dalmatinske mandarine na suncu (1:1)',
  },
  {
    id: 'ref-story-orchard',
    name: 'Dida Boža — Dalmatinski maslinik i smokve',
    role: 'reference',
    url: '/images/didaboza_story_orchard_1795860894881.jpg',
    caption: 'Jutarnji stol u dalmatinskom voćnjaku (9:16 Story)',
  },
];

export const DIDABOZA_PRESET: RecipeRunState = {
  generationMode: 'local_demo',
  activePhase: 4,
  completedPhases: [1, 2, 3, 4],
  brief: {
    presetId: 'didaboza',
    brandName: 'Dida Boža',
    instagramHandle: '@didaboza',
    websiteUrl: 'https://didaboza.hr',
    referenceUrls: [
      'https://didaboza.hr',
      'https://didaboza.hr/proizvodi/ekoloski-dzemovi/',
      'https://www.instagram.com/didaboza/',
    ],
    productsToPromote:
      'Ekološki džem od smokve, Ekološki sok od mandarine te mediteranski namazi i delicije za obiteljski stol',
    targetAudience:
      'Ljubitelji autentične mediteranske hrane, obitelji i kupci u Hrvatskoj i regiji (25–52 god.) koji cijene ekološko porijeklo, visoki udio voća i domaću priču bez umjetnih dodataka',
    campaignGoals:
      'Povećati spremanja gastro recepata (Saves), potaknuti toplu interakciju zajednice i istaknuti svakodnevnu primjenu eko džemova i sokova',
    inspirationNotes:
      'Toplo dalmatinsko jutarnje sunce, prirodni kamen i drvo, maslinove grančice, sporija jutra i obiteljski stol bez umjetnih neonskih boja.',
    language: 'hr',
    selectionRationale:
      'Dida Boža (@didaboza) je ikonični hrvatski brend ekoloških delicija s izrazito prepoznatljivim mediteranskim karakterom, bogatim katalogom na didaboza.hr i pričom koja prirodno spaja tradiciju i suvremeni lifestyle.',
    uploadedAssets: [],
  },
  analysis: {
    brandSummary:
      'Dida Boža je hrvatski brend ekoloških džemova, sokova i mediteranskih namaza ukorijenjen u obiteljskoj tradiciji i dalmatinskom podneblju. Komunikacija spaja nostalgiju obiteljskog stola s praktičnim modernim idejama za posluživanje.',
    toneOfVoice:
      'Topao, prisan, gostoljubiv i nenametljiv — slavi prirodne sastojke, sporija jutra i jednostavna gastro sparivanja bez agresivnog prodajnog tona.',
    audienceProfile:
      'Kupci u Hrvatskoj i regiji (25–52 god.) koji svjesno biraju ekološke proizvode, čitaju deklaracije, vole kuhati ili slagati plate za druženja i traže provjerenu domaću kvalitetu.',
    coreThemes: [
      'Sparivanje ekološkog džema od smokve sa sirevima, orasima i kiselim kruhom',
      'Ekološki uzgoj dalmatinskog voća bez umjetnih bojila i konzervansa',
      'Prirodno osvježenje uz ekološki sok od mandarine u jutarnjoj rutini',
      'Dalmatinska baština i obiteljski rituali okupljanja za stolom',
    ],
    visualStyle:
      'Prirodno jutarnje i zlatnosatno mediteransko svjetlo, teksture vapnenca, travertina i lana, duboka ljubičasta boja smokve u skladu s maslinasto zelenom i toplim zlatnim tonovima.',
    colorPalette: [
      { name: 'Dalmatian Fig', hex: '#581C87', usage: 'Duboki naglasci i voćne teksture' },
      { name: 'Olive Grove', hex: '#3F6212', usage: 'Ekološki i botanički akcenti' },
      { name: 'Terracotta Clay', hex: '#9A3412', usage: 'Primarni CTA i topli urednički detalji' },
      { name: 'Limestone Ink', hex: '#1C1917', usage: 'Čitljiva naslovna tipografija i podloge' },
    ],
    productAndPeopleGuidance:
      'Staklenke, boce i deklaracije proizvoda ostaju autentični i čisti. Prikaz hrane i sastojaka temelji se na prirodnim teksturama (svježe smokve, maslinove grančice, kora mandarine) bez plastične studijske umjetnosti.',
    verifiedFacts: [
      'Dida Boža na službenoj stranici didaboza.hr ističe fokus na ekološke džemove, namaze, mediteranske umake i prirodne voćne sokove.',
      'Asortiman uključuje prepoznatljive mediteranske okuse poput ekološkog džema od smokve i soka od mandarine.',
      'Identitet brenda temelji se na priči o djedu Boži i poštovanju dalmatinske tradicije uzgoja voća.',
    ],
    assumptions: [
      'Pretpostavlja se da gastro karuseli s konkretnim idejama za doručak i platu sireva ostvaruju najveći omjer spremanja (saves) kod ciljane publike.',
      'Pretpostavlja se da su vikend jutra (subota/nedjelja 8–11 h) najjači termini za interakciju publike.',
    ],
    unavailableSources: [
      'Privatna Meta Business Suite analitika profila @didaboza (stvarni doseg, broj spremanja po objavi, demografija pratitelja).',
      'Automatsko čitanje najnovijih komentara na Instagramu bez službene prijave vlasnika profila.',
    ],
    keySources: [
      { title: 'Dida Boža — Službena stranica i katalog', url: 'https://didaboza.hr' },
      { title: 'Dida Boža — Ekološki džemovi', url: 'https://didaboza.hr/proizvodi/ekoloski-dzemovi/' },
      { title: 'Instagram profil @didaboza', url: 'https://www.instagram.com/didaboza/' },
    ],
    promptUsed:
      'Analiziraj brend Dida Boža (@didaboza) na temelju službene stranice didaboza.hr. Razdvoji provjerene činjenice od pretpostavki i navedi nedostupne izvore bez izmišljanja cijena.',
    generatedAt: '2026-11-28T09:00:00.000Z',
    sourceMode: 'local_demo',
  },
  plan: {
    strategySummary:
      'Tri komplementarna Instagram formata koja spajaju dalmatinsku atmosferu s konkretnom primjenom proizvoda: emotivni uvod u brend (4:5 slika), praktični gastro vodič za spremanja (4-slajdni karusel) i interaktivni vikend razgovor (3-kadarski Story niz).',
    posts: [
      {
        postNumber: 1,
        title: 'Dalmatinsko jutro: Smokva na kamenu',
        goal: 'Predstavljanje proizvoda i emocija brenda',
        format: 'Slika (4:5)',
        concept:
          'Editorial fotografija staklenke ekološkog džema od smokve na kamenom stolu uz more, sa svježim prepolovljenim smokvama i maslinovom grančicom.',
        brandFitRationale:
          'Jednim pogledom prenosi ekološko porijeklo, toplinu Mediterana i autentičnost priče o djedu Boži.',
        visualPrompt:
          'Sun-drenched Mediterranean editorial food photography of artisan glass jar of dark purple fig jam with wooden spoon, fresh figs, olive branch on Dalmatian limestone table, golden morning light.',
        slideCount: 1,
      },
      {
        postNumber: 2,
        title: '4 mediteranska načina za doručak i platu',
        goal: 'Edukacija i veći broj spremanja (Saves)',
        format: 'Karusel (4 slajda)',
        concept:
          'Četiri povezana kvadratna slajda: 1) Uvod u eko sparivanja, 2) Džem od smokve + zreli ovčji sir i orasi, 3) Osvježenje uz eko sok od mandarine, 4) Kiseli kruh s maslacem i poziv na spremanje.',
        brandFitRationale:
          'Širi upotrebu proizvoda s klasičnih palačinki na gourmet večernje plate i jutarnje rituale, čime izravno potiče spremanje objave.',
        visualPrompt:
          'Overhead gourmet food photography on travertine stone with aged sheep cheese, sourdough bread, walnuts, fig jam bowls, and golden mandarin juice bottle.',
        slideCount: 4,
      },
      {
        postNumber: 3,
        title: 'Vikend u voćnjaku — anketa zajednice',
        goal: 'Više reakcija, odgovora i posjet webshopu',
        format: 'Story niz (3 kadra)',
        concept:
          'Tri povezana 9:16 kadra: 1) Jutarnji pogled na dalmatinski maslinik i smokve uz anketu, 2) Krupni kadar eko soka od mandarine, 3) Poziv na istraživanje okusa na didaboza.hr.',
        brandFitRationale:
          'Koristi prirodnu dokumentarnu estetiku i jednostavnu anketu jednim dodirom za organski angažman pratitelja.',
        visualPrompt:
          'Vertical 9:16 sunlit Dalmatian orchard with stone wall, olive trees, linen table holding fresh figs and glass jar in golden hour.',
        slideCount: 3,
      },
    ],
    promptUsed:
      'Osmišljavanje plana za 3 Instagram objave za brend Dida Boža (@didaboza) u 3 formata (Slika 4:5, Karusel 4 slajda, Story niz 3 kadra) s jasnim ciljem i obrazloženjem.',
    generatedAt: '2026-11-28T09:05:00.000Z',
    sourceMode: 'local_demo',
  },
  finishedPosts: [
    {
      postNumber: 1,
      title: 'Dalmatinsko jutro: Smokva na kamenu',
      format: 'Slika (4:5)',
      goal: 'Predstavljanje proizvoda i emocija brenda',
      rationale:
        'Povezuje prepoznatljivi Dida Boža ekološki džem od smokve s autentičnim dalmatinskim jutrom bez umjetnih tvrdnji ili izmišljenih cijena.',
      hook: 'Okus kasnog dalmatinskog ljeta koji stane u jednu žlicu jutarnjeg doručka.',
      caption:
        'Kad se miris svježe smokve i masline spoji s prvim jutarnjim suncem na kamenu, ne treba puno sastojaka za dobar početak dana.\n\nDida Boža ekološki džem od smokve nastaje iz pažljivo biranog voća i obiteljske tradicije — jednako prirodan na toplom kruhu s maslacem kao i uz komad zrelog tvrdog sira.',
      cta: 'Jesi li više tim "džem na toplom kruhu" ili "džem uz tvrdi sir"? Napiši nam u komentar.',
      hashtags: ['#didaboza', '#ekolosko', '#smokva', '#dalmacija', '#mediteranskidorucak'],
      altText:
        'Staklenka tamnoljubičastog džema od smokve s drvenom žlicom, prepolovljenim svježim smokvama i maslinovom grančicom na kamenom stolu uz more.',
      humanNotes:
        'Ljudska dorada: Uklonjena generična tvrdnja "100% domaće bez grama šećera" koju je AI prvotno predložio bez uvida u deklaraciju te zamijenjena provjerenim fokusom na ekološku proizvodnju i način posluživanja.',
      slides: [
        {
          slideNumber: 1,
          aspectRatio: '3:4',
          kicker: 'EKOLOŠKA TRADICIJA',
          headline: 'Miris Dalmacije u svakoj žlici',
          subheadline: 'Ekološki džem od smokve za sporija jutra i tople obiteljske stolove.',
          ctaBadge: 'Spremi inspiraciju',
          imageUrl: '/images/didaboza_fig_jam_editorial_1795615766710.jpg',
          bgHex: '#1C1917',
          accentHex: '#D97706',
          textHex: '#FFFFFF',
          layoutVariant: 'editorial-bottom',
          visualPrompt:
            'Sun-drenched Mediterranean editorial food photo of artisan fig jam jar with fresh figs and olive branch on Dalmatian limestone table.',
        },
      ],
    },
    {
      postNumber: 2,
      title: '4 mediteranska načina za doručak i platu',
      format: 'Karusel (4 slajda)',
      goal: 'Edukacija i veći broj spremanja (Saves)',
      rationale:
        'Četiri kvadratna slajda vode korisnika od gourmet plate sireva preko soka od mandarine do brzog doručka, potičući spremanje objave za vikend.',
      hook: 'Dida Boža džem od smokve nije samo za palačinke — evo 3 sparivanja koja gosti uvijek zapamte.',
      caption:
        'Tražiš brzu ideju za subotnji doručak ili večernju platu kad ti dolaze prijatelji?\n\nProlistaj sva 4 slajda:\n1. Uz zreli ovčji sir i šaku pečenih oraha.\n2. Uz čašu hladnog ekološkog soka od dalmatinske mandarine.\n3. Na prepečenom kiselom kruhu s malo maslaca i grančicom timijana.\n\nSpremi objavu da ti bude pri ruci prije sljedeće kupovine.',
      cta: 'Spremi ovaj vodič i označi osobu s kojom bi podijelio ovu platu za vikend.',
      hashtags: ['#didaboza', '#gastroideja', '#plate', '#smokva', '#mandarina'],
      altText:
        'Četverodijelni karusel s fotografijama plate zrelog sira, kiselog kruha, džema od smokve i boce ekološkog soka od mandarine na kamenu.',
      humanNotes:
        'Ljudska dorada: Tekst na svakom slajdu skraćen na maksimalno 10 riječi podnaslova radi preglednosti na mobilnom ekranu.',
      slides: [
        {
          slideNumber: 1,
          aspectRatio: '1:1',
          kicker: 'GASTRO VODIČ · 1/4',
          headline: 'Kako poslužiti eko džem od smokve',
          subheadline: 'Tri provjerene mediteranske kombinacije za doručak i večernju platu.',
          ctaBadge: 'Klizni lijevo →',
          imageUrl: '/images/didaboza_cheese_fig_pairing_1795860894620.jpg',
          bgHex: '#1C1917',
          accentHex: '#D97706',
          textHex: '#FFFFFF',
          layoutVariant: 'editorial-bottom',
          visualPrompt: 'Overhead gourmet cheese board with aged sheep cheese, sourdough, walnuts and fig jam.',
        },
        {
          slideNumber: 2,
          aspectRatio: '1:1',
          kicker: 'SPARIVANJE #1 · 2/4',
          headline: 'Zreli ovčji sir i orasi',
          subheadline: 'Slatko-slani kontrast koji svaku platu pretvara u mediteranski klasik.',
          ctaBadge: 'Sljedeća ideja →',
          imageUrl: '/images/didaboza_cheese_fig_pairing_1795860894620.jpg',
          bgHex: '#292524',
          accentHex: '#65A30D',
          textHex: '#FFFFFF',
          layoutVariant: 'split-top',
          visualPrompt: 'Close framing of aged sheep cheese and dark fig jam bowl on travertine.',
        },
        {
          slideNumber: 3,
          aspectRatio: '1:1',
          kicker: 'SPARIVANJE #2 · 3/4',
          headline: 'Uz eko sok od mandarine',
          subheadline: 'Svježina dalmatinskih citrusa savršeno uravnotežuje puninu smokve.',
          ctaBadge: 'Zadnji korak →',
          imageUrl: '/images/didaboza_mandarin_juice_1795860894130.jpg',
          bgHex: '#1C1917',
          accentHex: '#D97706',
          textHex: '#FFFFFF',
          layoutVariant: 'editorial-bottom',
          visualPrompt: 'Clear glass bottle of organic mandarin juice with fresh cut mandarins on limestone.',
        },
        {
          slideNumber: 4,
          aspectRatio: '1:1',
          kicker: 'ZAKLJUČAK · 4/4',
          headline: 'Sporiji stol, bolji početak dana',
          subheadline: 'Istraži sve ekološke okuse i recepte na didaboza.hr.',
          ctaBadge: 'Spremi objavu',
          imageUrl: '/images/didaboza_fig_jam_editorial_1795615766710.jpg',
          bgHex: '#1C1917',
          accentHex: '#65A30D',
          textHex: '#FFFFFF',
          layoutVariant: 'minimal-center',
          visualPrompt: 'Artisan fig jam jar bathed in warm Dalmatian morning sun.',
        },
      ],
    },
    {
      postNumber: 3,
      title: 'Vikend u voćnjaku — anketa zajednice',
      format: 'Story niz (3 kadra)',
      goal: 'Više reakcija, odgovora i posjet webshopu',
      rationale:
        'Tri povezana 9:16 kadra vode pratitelja od autentične atmosfere dalmatinskog voćnjaka preko soka od mandarine do linka na katalog.',
      hook: 'Subotnje jutro na terasi: slatki ili slani doručak?',
      caption:
        'Story niz (3 povezana kadra):\n• Kadar 1: Pogled iz dalmatinskog voćnjaka + anketa ("Slatki doručak" vs "Plata sireva").\n• Kadar 2: Eko sok od mandarine za svježe jutro.\n• Kadar 3: Link naljepnica za pregled cijelog asortimana na didaboza.hr.',
      cta: 'Glasaj u anketi na Storyju i pošalji nam fotografiju svog vikend stola.',
      hashtags: ['#didaboza', '#vikenddorucak', '#dalmacija', '#ekolosko'],
      altText:
        'Vertikalni trodijelni Story niz s kadrovima dalmatinskog voćnjaka, svježih smokava i soka od mandarine.',
      humanNotes:
        'Ljudska dorada: Ostavljen čist prostor u donjoj trećini Story kadrova za prirodno postavljanje Instagram ankete i link naljepnice.',
      slides: [
        {
          slideNumber: 1,
          aspectRatio: '9:16',
          kicker: 'STORY 1/3 · ANKETA',
          headline: 'Kako počinje tvoje vikend jutro?',
          subheadline: 'Anketa zajednice: Topli kruh i džem ili slana plata sireva?',
          ctaBadge: 'Glasaj na Storyju',
          imageUrl: '/images/didaboza_story_orchard_1795860894881.jpg',
          bgHex: '#1C1917',
          accentHex: '#D97706',
          textHex: '#FFFFFF',
          layoutVariant: 'story-frame',
          visualPrompt: 'Vertical sunlit Dalmatian orchard table with fresh figs and olive trees.',
        },
        {
          slideNumber: 2,
          aspectRatio: '9:16',
          kicker: 'STORY 2/3 · OSVJEŽENJE',
          headline: 'Čista snaga dalmatinske mandarine',
          subheadline: 'Ekološki sok za prirodan početak dana bez umjetnih dodataka.',
          ctaBadge: 'Kadar 2 od 3',
          imageUrl: '/images/didaboza_mandarin_juice_1795860894130.jpg',
          bgHex: '#1C1917',
          accentHex: '#D97706',
          textHex: '#FFFFFF',
          layoutVariant: 'story-frame',
          visualPrompt: 'Glass bottle of golden organic mandarin juice on limestone.',
        },
        {
          slideNumber: 3,
          aspectRatio: '9:16',
          kicker: 'STORY 3/3 · KATALOG',
          headline: 'Otkrij omiljeni okus Mediterana',
          subheadline: 'Smokva, mandarina, šipak i dalmatinski namazi čekaju na didaboza.hr.',
          ctaBadge: 'Posjeti didaboza.hr',
          imageUrl: '/images/didaboza_fig_jam_editorial_1795615766710.jpg',
          bgHex: '#1C1917',
          accentHex: '#65A30D',
          textHex: '#FFFFFF',
          layoutVariant: 'story-frame',
          visualPrompt: 'Sunlit glass jar of fig jam on weathered Mediterranean stone.',
        },
      ],
    },
  ],
  refinementLogs: [
    {
      id: 'ref-db-1',
      postNumber: 1,
      instruction:
        'Ukloni neprovjerenu tvrdnju o "100% bez grama šećera" i fokusiraj tekst na ekološko porijeklo i mediteranska sparivanja.',
      beforeSnippet: '100% bez grama dodanog šećera, najzdraviji džem na tržištu za svaku dijetu.',
      afterSnippet: 'Ekološki džem od smokve za sporija jutra i tople obiteljske stolove.',
      timestamp: '2026-11-28T09:18:00.000Z',
    },
  ],
  qualityChecks: {
    brandConsistency: true,
    verifiedFactsOnly: true,
    visualLegibility: true,
    repeatablePromptsReady: true,
  },
  activeWorkMinutes: 75,
  generationWaitSeconds: 28,
  lastSavedAt: '2026-11-28T09:25:00.000Z',
};

export function simulatePhase2Analysis(brief: BrandBrief): BrandAnalysis {
  if (brief.presetId === 'didaboza' || brief.brandName.toLowerCase().includes('dida')) {
    return {
      ...DIDABOZA_PRESET.analysis!,
      brandSummary: `${brief.brandName} (${brief.instagramHandle}) donosi autentične dalmatinske i ekološke delicije (${brief.productsToPromote}) uz naglasak na obiteljsku tradiciju i prirodne sastojke.`,
      generatedAt: new Date().toISOString(),
      sourceMode: 'local_demo',
    };
  }

  return {
    brandSummary: `${brief.brandName} (${brief.instagramHandle}) komunicira ponudu proizvoda (${brief.productsToPromote || 'ključni proizvodi'}) prema publici: ${brief.targetAudience || 'aktivni kupci na Instagramu'}. (Generirano lokalnim demo simulatorom)`,
    toneOfVoice:
      brief.inspirationNotes ||
      'Jasan, informativan i prijateljski ton prilagođen svakodnevnoj upotrebi proizvoda.',
    audienceProfile:
      brief.targetAudience || 'Korisnici Instagrama u Hrvatskoj koji traže kvalitetne i provjerene proizvode.',
    coreThemes: [
      `Praktična primjena proizvoda: ${brief.productsToPromote || 'glavni asortiman'}`,
      'Edukacija kupaca i odgovori na najčešća pitanja',
      'Vizualna dosljednost s webshopom i pričom brenda',
    ],
    visualStyle:
      'Čiste studijske ili prirodne fotografije proizvoda uz jasan kontrast tipografije i minimalan broj elemenata po kadru.',
    colorPalette: [
      { name: 'Olive Ink', hex: '#3F6212', usage: 'Prirodni akcenti' },
      { name: 'Terracotta', hex: '#9A3412', usage: 'Primarni CTA' },
      { name: 'Warm Stone', hex: '#FAF8F4', usage: 'Pozadine i prostor' },
      { name: 'Charcoal', hex: '#1C1917', usage: 'Naslovi i kontrast' },
    ],
    productAndPeopleGuidance:
      'Ambalaža i etikete trebaju ostati točne prema učitanim referencama; izbjegavati generične stock tvrdnje.',
    verifiedFacts: [
      `Službena web-adresa unesena u brif: ${brief.websiteUrl}`,
      `Promovirani fokus iz brifa: ${brief.productsToPromote || 'osnovna ponuda brenda'}`,
    ],
    assumptions: [
      'Lokalni demo mod: detaljni podaci kataloga nisu dohvaćeni uživo s interneta — preporuka je ručno potvrditi cijene i deklaracije prije objave.',
      'Pretpostavlja se da edukativni karuseli donose više spremanja od samih oglasnih vizuala.',
    ],
    unavailableSources: [
      'Privatni Instagram Insights podaci i stvarna stopa angažmana po objavi.',
      'Live web pretraga isključena u lokalnom demo načinu rada.',
    ],
    keySources: [
      { title: `${brief.brandName} — Web`, url: brief.websiteUrl },
      ...(brief.referenceUrls || []).map((u) => ({ title: u, url: u })),
    ],
    promptUsed: `[LOKALNI SIMULATOR FAZA 2] Analiza za ${brief.brandName} (${brief.instagramHandle}) na temelju brifa i poveznice ${brief.websiteUrl}.`,
    generatedAt: new Date().toISOString(),
    sourceMode: 'local_demo',
  };
}

export function simulatePhase3Plan(brief: BrandBrief, analysis: BrandAnalysis): ContentPlan {
  if (brief.presetId === 'didaboza' || brief.brandName.toLowerCase().includes('dida')) {
    return {
      ...DIDABOZA_PRESET.plan!,
      generatedAt: new Date().toISOString(),
      sourceMode: 'local_demo',
    };
  }

  return {
    strategySummary: `Trodijelna Instagram strategija za ${brief.brandName} usmjerena na cilj: ${brief.campaignGoals || 'prepoznatljivost, spremanja i interes za kupnju'}.`,
    posts: [
      {
        postNumber: 1,
        title: `${brief.brandName}: Proizvod u svakodnevnom ritualu`,
        goal: 'Predstavljanje proizvoda i interes za kupnju',
        format: 'Slika (4:5)',
        concept: `Urednička 4:5 fotografija proizvoda (${brief.productsToPromote}) u stvarnom okruženju upotrebe.`,
        brandFitRationale: `Odgovara tonu brenda (${analysis.toneOfVoice.slice(0, 65)}...) i privlači pažnju u feedu.`,
        visualPrompt: `Editorial studio photograph showcasing ${brief.productsToPromote} for ${brief.brandName}, natural lighting, authentic textures, no text.`,
        slideCount: 1,
      },
      {
        postNumber: 2,
        title: `3 načina kako najbolje iskoristiti ${brief.brandName}`,
        goal: 'Edukacija i spremanja (Saves)',
        format: 'Karusel (4 slajda)',
        concept: 'Četiri pregledna kvadratna slajda s konkretnim savjetima i idejama za publiku.',
        brandFitRationale: 'Korisnici rado spremaju kratke, praktične vodiče.',
        visualPrompt: `Clean 4-slide Instagram carousel background photography for ${brief.brandName}, minimalist natural surface.`,
        slideCount: 4,
      },
      {
        postNumber: 3,
        title: `Brza anketa zajednice · ${brief.instagramHandle}`,
        goal: 'Reakcije, odgovori i klik na web',
        format: 'Story niz (3 kadra)',
        concept: 'Tri 9:16 kadra s pitanjem za zajednicu, kratkim uvidom u proizvod i pozivom na webshop.',
        brandFitRationale: 'Potiče dvosmjernu komunikaciju bez nametljivosti.',
        visualPrompt: `Vertical 9:16 lifestyle scene for ${brief.brandName} with negative space for Instagram Story poll.`,
        slideCount: 3,
      },
    ],
    promptUsed: `[LOKALNI SIMULATOR FAZA 3] Plan 3 objave za ${brief.brandName}.`,
    generatedAt: new Date().toISOString(),
    sourceMode: 'local_demo',
  };
}

export function simulatePhase4Posts(brief: BrandBrief, plan: ContentPlan): FinishedPost[] {
  if (brief.presetId === 'didaboza' || brief.brandName.toLowerCase().includes('dida')) {
    return DIDABOZA_PRESET.finishedPosts.map((post, idx) => {
      const planned = plan.posts[idx];
      return {
        ...post,
        title: planned?.title || post.title,
        goal: planned?.goal || post.goal,
      };
    });
  }

  const uploadedProduct = brief.uploadedAssets.find((a) => a.role === 'product')?.dataUrl;
  const fallbackImg = READY_REFERENCE_IMAGES[0].url;

  return plan.posts.map((p) => {
    const isCarousel = p.format.includes('Karusel');
    const isStory = p.format.includes('Story');
    const count = isCarousel ? 4 : isStory ? 3 : 1;
    const ratio = isStory ? '9:16' : isCarousel ? '1:1' : '3:4';

    const slides = Array.from({ length: count }, (_, idx) => ({
      slideNumber: idx + 1,
      aspectRatio: ratio as '3:4' | '1:1' | '9:16',
      kicker: isStory
        ? `STORY ${idx + 1}/${count}`
        : isCarousel
          ? `KORAK ${idx + 1}/${count}`
          : `${brief.brandName.toUpperCase()}`,
      headline: idx === 0 ? p.title : `${p.title} — dio ${idx + 1}`,
      subheadline: p.concept.slice(0, 95),
      ctaBadge: idx === count - 1 ? 'Saznaj više →' : 'Nastavi →',
      imageUrl: uploadedProduct || fallbackImg,
      bgHex: '#1C1917',
      accentHex: '#9A3412',
      textHex: '#FFFFFF',
      layoutVariant: isStory ? ('story-frame' as const) : ('editorial-bottom' as const),
      visualPrompt: p.visualPrompt,
    }));

    return {
      postNumber: p.postNumber,
      title: p.title,
      format: p.format,
      goal: p.goal,
      rationale: p.brandFitRationale,
      hook: `${p.title} — evo što izdvaja ${brief.brandName}.`,
      caption: `${p.concept}\n\nFokus ponude: ${brief.productsToPromote}.\nViše detalja potraži na ${brief.websiteUrl}.`,
      cta: `Napiši nam u komentar kako ti koristiš ${brief.brandName} proizvode.`,
      hashtags: [
        `#${(brief.brandName || 'brend').toLowerCase().replace(/[^a-z0-9]/g, '')}`,
        '#hrvatska',
        '#kvaliteta',
      ],
      altText: `Vizual za objavu ${p.postNumber} brenda ${brief.brandName}: ${p.title}.`,
      humanNotes: 'Generirano lokalnim demo simulatorom — spremno za ručnu prilagodbu.',
      slides,
    };
  });
}

export function simulatePhase4Refine(
  post: FinishedPost,
  instruction: string
): { updated: FinishedPost; beforeSnippet: string; afterSnippet: string } {
  const beforeSnippet = post.hook;
  const lower = instruction.toLowerCase();

  let newHook = post.hook;
  let newCaption = post.caption;
  let newCta = post.cta;

  if (lower.includes('skrat')) {
    newHook = post.hook.split('—')[0].trim() + '.';
    newCaption = post.caption.split('\n\n').slice(0, 2).join('\n\n');
  } else if (lower.includes('cta') || lower.includes('sprem')) {
    newCta = 'Spremi ovu objavu za vikend i podijeli je s nekim tko voli prave domaće okuse.';
  } else {
    newHook = `${post.hook.replace(/\.$/, '')} — provjerena kvaliteta bez suvišnih dodataka.`;
  }

  return {
    updated: {
      ...post,
      hook: newHook,
      caption: newCaption,
      cta: newCta,
      humanNotes: `Lokalna dorada prema uputi: "${instruction}"`,
    },
    beforeSnippet,
    afterSnippet: newHook,
  };
}
