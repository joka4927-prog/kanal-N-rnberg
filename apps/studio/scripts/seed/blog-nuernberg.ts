import type { PostSeed } from './blog'
import { callout, h2, p, pt, source, ul } from './pt'

/**
 * Local articles about Nürnberg, linked from the homepage section „Nürnberg vor Ort“
 * (`homePage.localPosts`). Every local statement rests on a fact with quote and URL in
 * townResearch.json (slug "nuernberg"); figures carry their date. Check once a year:
 * phone numbers, network length, age of the sewers, end of the construction projects.
 */
const SUN = 'https://www.nuernberg.de/internet/sun'
const REPORT = 'https://www.nuernberg.de/imperia/md/sun/dokumente/sun/jahresbericht_sun_2025.pdf'

/** Order = order of the two cards on the homepage. */
export const LOCAL_POST_SLUGS = ['abfluss-kanal-verstopft-nuernberg', 'nuernberger-kanalisation-geschichte']

export const postsNuernberg: PostSeed[] = [
  {
    slug: 'abfluss-kanal-verstopft-nuernberg',
    title: 'Abfluss oder Kanal verstopft: drei typische Fälle in Nürnberg',
    excerpt:
      'Wasser im Keller bei Starkregen, das Wasser der Nachbarn in der Spüle oder ein Rohr, das ständig wieder zu ist: So erkennen Sie, welcher Fall zu Ihnen passt und was wir für Sie tun.',
    categorySlug: 'abflussprobleme',
    publishedAt: '2026-12-03T09:10:00Z',
    serviceSlugs: ['rohrreinigung', 'kanalreinigung', 'kanalinspektion'],
    citySlugs: ['nuernberg'],
    seoTitle: 'Kanal verstopft in Nürnberg? Drei typische Fälle',
    metaDescription:
      'Rückstau bei Starkregen, verstopftes Fallrohr oder Wurzeln im Rohr: drei typische Fälle aus Nürnberg, woran Sie sie erkennen und wie wir helfen.',
    body: pt(
      p(
        'Das Wasser läuft nicht ab, und Sie wissen nicht, warum? Meist verrät schon der Zeitpunkt die Ursache. Vergleichen Sie Ihre Situation mit diesen drei Fällen. Danach wissen Sie, was Sie sofort tun können und welche unserer Leistungen das Problem löst.',
      ),
      h2('Fall 1: Bei Starkregen steht Wasser im Keller'),
      p(
        'Rund 90 Prozent der Stadt werden im Mischsystem entwässert: Regen und Schmutzwasser teilen sich einen Kanal. Regnet es kräftig, steigt dort der Wasserstand. In den Siedlungen rund um die Gartenstadt kommt es laut Stadtentwässerung (SUN) immer wieder zu Rückstau, der Umbau des Netzes ist bis 2037 geplant.',
      ),
      p(
        '**Das können Sie tun:** Lassen Sie im ganzen Haus kein Wasser mehr laufen. Betreten Sie einen überfluteten Keller nicht, solange dort Strom anliegt.',
      ),
      p(
        '**So helfen wir:** Läuft das Wasser Stunden nach dem Regen noch immer nicht ab, ist wahrscheinlich Ihre eigene Leitung verstopft. Mit der [Kanalreinigung](intern:service/kanalreinigung) spülen wir sie frei. Drückt der Straßenkanal zurück, schützt auf Dauer nur ein Rückstauverschluss oder eine Hebeanlage. Was davon zu Ihrem Haus passt, lesen Sie unter [Wasser kommt aus dem Abfluss hoch](intern:post/wasser-kommt-aus-dem-abfluss-hoch-rueckstau).',
      ),
      h2('Fall 2: Im Mietshaus kommt das Wasser der Nachbarn hoch'),
      p(
        'Gluckert es unten in der Spüle, wenn oben jemand duscht, ist das gemeinsame Fallrohr oder die Grundleitung zu. Oft steckt Fett dahinter. Es lagert sich laut SUN vor allem in den Rohren im Haus ab.',
      ),
      p(
        '**Das können Sie tun:** Bitten Sie alle Parteien, das Wasser abzustellen, und informieren Sie die Hausverwaltung. Damit es nicht wieder passiert, wischen Sie Pfannen mit Küchenpapier aus und werfen es in den Restmüll.',
      ),
      p(
        '**So helfen wir:** Bei der [Rohrreinigung](intern:service/rohrreinigung) gehen wir über eine Reinigungsöffnung in das gemeinsame Rohr und lösen das Hindernis mit Spirale oder Hochdruck. Wer die Kosten trägt, erklärt der Beitrag [Wer zahlt: Mieter, Vermieter oder Versicherung?](intern:post/rohrreinigung-wer-zahlt-mieter-oder-vermieter)',
      ),
      h2('Fall 3: Kaum gereinigt, schon wieder zu'),
      p(
        'Dann liegt es meist am Rohr selbst: ein Versatz, eine Scherbe oder eingewachsene Wurzeln. An solchen Stellen bleibt Papier hängen, bis nichts mehr durchpasst.',
      ),
      p('**Das können Sie tun:** Notieren Sie, wann und wo es zuletzt verstopft war. Das hilft, die Stelle einzugrenzen.'),
      p(
        '**So helfen wir:** Wir reinigen die Leitung und sehen danach mit der Kamera nach. Die [Kanalinspektion](intern:service/kanalinspektion) zeigt, wo der Schaden sitzt und ob eine Reparatur nötig ist. Mehr dazu steht im Beitrag [Wurzeln im Abwasserrohr](intern:post/wurzeln-im-abwasserrohr).',
      ),
      h2('Ihre Leitung oder der städtische Kanal?'),
      p(
        'In Nürnberg gehört dem Eigentümer alles bis zum Anstich am Straßenkanal, auch das Stück unter der Fahrbahn. Steht das Wasser nur in Ihrem Haus und die Straße ist trocken, sind wir die richtige Adresse.',
      ),
      p(
        'Kommt Abwasser aus einem Schacht auf der Straße, rufen Sie den Kanalbetrieb der Stadt an: während der Dienstzeit 0911 231-4537, in Notfällen außerhalb der Dienstzeit 0911 231-3030 (Stand Dezember 2026).',
      ),
      callout(
        'tip',
        'Das hilft uns am Telefon',
        'Stadtteil und ungefähres Baujahr, betroffene Stockwerke, ob es gerade regnet und ob es im Keller eine Reinigungsöffnung oder draußen einen Revisionsschacht gibt.',
      ),
      source(
        `Quellen: [SUN: Jahresbericht 2025](${REPORT}), [SUN: Kanalsanierung Siedlungen Süd](${SUN}/siedlungensued.html), [SUN: Schutz vor Rückstau, Starkregen und Hochwasser](${SUN}/grundstuecksentwaesserung_rueckstau.html), [SUN: Welche Stoffe gehören nicht ins Abwasser?](https://www.nuernberg.de/imperia/md/sun/dokumente/sun/info_stoffe.pdf), [SUN: Grundlagen der Grundstücksentwässerung](${SUN}/grundstuecksentwaesserung_grundlage.html), [SUN: Kanalisation in Nürnberg](${SUN}/kanalisation.html)`,
      ),
    ),
  },
  {
    slug: 'nuernberger-kanalisation-geschichte',
    title: 'Die Nürnberger Kanalisation: von 1874 bis heute',
    excerpt:
      '1874 verlegte Nürnberg die ersten Kanäle aus Betonrohren, heute ist das Netz 1.474 Kilometer lang. Wie es gewachsen ist, wie alt die Kanäle sind und was das für die Leitung unter Ihrem Haus heißt.',
    categorySlug: 'kanaltechnik',
    publishedAt: '2026-12-03T09:00:00Z',
    serviceSlugs: ['kanalinspektion', 'kanalreinigung'],
    citySlugs: ['nuernberg'],
    seoTitle: 'Kanalisation Nürnberg: Geschichte, Alter und Netz',
    metaDescription:
      'Kanalisation in Nürnberg: von den ersten Betonrohren 1874 bis zu 1.474 Kilometern heute. Wie alt die Kanäle sind und was das für Ihr Haus heißt.',
    body: pt(
      p(
        'Unter Nürnberg liegt ein Netz, das niemand sieht und jeder täglich benutzt. Seine Geschichte erklärt, warum manche Leitungen seit Generationen halten und andere bei jedem Starkregen an ihre Grenze kommen.',
      ),
      h2('Der Anfang: Cholera, Beton und 280 Kilometer Kanal'),
      p(
        '1854 starben bei einer Cholera-Epidemie in Nürnberg rund 300 Menschen. Zwanzig Jahre später verlegte die Stadt die ersten Kanäle aus Betonrohren. 1912 war nahezu das ganze damalige Stadtgebiet erschlossen, das Netz maß rund 280 Kilometer.',
      ),
      h2('Zwei Klärwerke für die Pegnitz'),
      p(
        'Sauber war das Abwasser damit noch nicht. Am Süßheimweg in Schniegling sieht man den alten Sturmauslass: Bis 1931 floss hier alles aus dem Norden der Stadt ungereinigt in die Pegnitz. Dann ging das heutige Klärwerk 1 in Betrieb. Im Süden arbeitete schon seit 1913 die erste Großkläranlage Bayerns, heute Klärwerk 2.',
      ),
      h2('Neue Wohngebiete, neues Netz'),
      p(
        'Ab 1949 baute die Stadt wieder Kanäle. Wohngebiete und Gewerbe ließen das Netz bis in die 1970er Jahre stark wachsen. Ende 2025 war es 1.474 Kilometer lang. Rund 90 Prozent der Stadt werden im Mischsystem entwässert: Regen und Schmutzwasser teilen sich einen Kanal. Deshalb kann es bei Starkregen im Keller nass werden, obwohl Ihr eigenes Rohr frei ist.',
      ),
      h2('Wie alt sind die Kanäle unter der Stadt?'),
      p(
        'Gut 14 Prozent sind über 100 Jahre alt, rund 41 Prozent über 60 (Jahresbericht 2025 der Stadtentwässerung SUN). Erneuert wird Stück für Stück:',
      ),
      ul([
        '**Breite Gasse:** 2025 wurde hier ein Kanal von 1881 ersetzt. Daran hingen zahlreiche Hausanschlüsse, manche längst stillgelegt.',
        '**Neunhof:** Das Netz stammt aus den 1960er Jahren. Die Erneuerung dauert voraussichtlich bis 2034.',
        '**Siedlungen rund um die Gartenstadt:** Der Umbau gegen Rückstau soll 2037 abgeschlossen sein.',
      ]),
      h2('Und die Leitung unter Ihrem Haus?'),
      p(
        'Die öffentlichen Kanäle lässt SUN laufend mit der Kamera oder zu Fuß prüfen. Ihre eigene Leitung prüft niemand von sich aus. In Nürnberg gehört dem Eigentümer alles bis zum Anstich am Straßenkanal, auch das Stück unter der Fahrbahn. Wurde die Grundleitung nie erneuert, ist sie so alt wie das Haus.',
      ),
      h2('So helfen wir Ihnen'),
      ul([
        '**Vor einer Bad- oder Kellersanierung:** Die [Kanalinspektion](intern:service/kanalinspektion) zeigt, ob Muffen dicht sind, Wurzeln einwachsen oder Rohre versetzt liegen. So reißen Sie den neuen Boden nicht wieder auf.',
        '**Wenn es langsam abläuft:** Mit der [Kanalreinigung](intern:service/kanalreinigung) spülen wir Fett, Sand und Ablagerungen aus der Grundleitung.',
        '**Wenn die Prüfung ansteht:** In Nürnberg müssen private Leitungen im Erdreich alle 25 Jahre geprüft werden, im Wasserschutzgebiet alle zehn. Was dazugehört, steht im Beitrag zur [Dichtheitsprüfung](intern:post/dichtheitspruefung-abwasserleitung-fristen-nuernberg).',
      ]),
      callout(
        'tip',
        'Plan vom eigenen Grundstück',
        'Entwässerungspläne können Sie bei der Stadtentwässerung anfordern. Haben Sie einen, halten Sie ihn bereit, wenn Sie uns anrufen. Dann wissen wir schon vorher, wo die Leitung verläuft.',
      ),
      source(
        `Quellen: [SUN: Jahresbericht 2025](${REPORT}), [SUN: Zeittafel zur Geschichte der Stadtentwässerung](${SUN}/museum_zeittafel.html), [SUN: 150 Jahre Stadtentwässerung](${SUN}/150_jahre.html), [SUN: Klärwerke](${SUN}/klaerwerke.html), [SUN: Entwicklung der Kanalisation](${SUN}/museum_kanalisation.html), [SUN: Gebietssanierung in Neunhof](${SUN}/neunhof.html), [SUN: Kanalsanierung Siedlungen Süd](${SUN}/siedlungensued.html), [SUN: Wiederkehrende Überprüfung](${SUN}/grundstuecksentwaesserung_wuep.html)`,
      ),
    ),
  },
]
