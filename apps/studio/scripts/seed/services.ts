import { callout, faq, p, section, ul, type Block } from './pt'
import { hochdruckspuelung } from './service-hochdruck'
import { rohrerneuerung } from './service-rohrerneuerung'
import { rohrwartung } from './service-wartung'

export interface ServiceSeed {
  slug: string
  title: string
  shortTitle: string
  summary: string
  icon: 'pipe' | 'drain' | 'sewer' | 'camera' | 'toilet' | 'alert' | 'wrench' | 'jet' | 'calendar'
  heroTitle: string
  heroIntro: string
  symptoms: string[]
  sections: Block[]
  faqs: Block[]
  related: string[]
  isEmergency: boolean
  order: number
  seoTitle: string
  metaDescription: string
  status: 'draft' | 'in_review'
}

export const services: ServiceSeed[] = [
  {
    slug: 'rohrreinigung',
    title: 'Rohrreinigung für Haus, Wohnung und Gewerbe',
    shortTitle: 'Rohrreinigung',
    summary:
      'Verstopfte oder langsam ablaufende Leitungen werden mechanisch gereinigt – mit Spirale, Hochdruckspülung oder Fräse, je nach Ursache und Rohrmaterial.',
    icon: 'pipe',
    heroTitle: 'Rohrreinigung: Ursache finden, Leitung dauerhaft frei bekommen',
    heroIntro:
      'Wenn Wasser in mehreren Abläufen gleichzeitig steht, gluckert oder unangenehm riecht, sitzt die Verstopfung meist nicht mehr direkt im Siphon, sondern tiefer in der Leitung. Eine fachgerechte Rohrreinigung entfernt Ablagerungen mechanisch und schont dabei das Rohr – ohne aggressive Chemie.',
    symptoms: [
      'Wasser läuft in mehreren Becken oder Abläufen langsam ab',
      'Gluckernde Geräusche aus Waschbecken, Dusche oder WC',
      'Unangenehmer Geruch aus Abflüssen trotz gereinigtem Siphon',
      'Wasser tritt in der Dusche oder im Keller aus dem Bodenablauf',
      'Wiederkehrende Verstopfungen an derselben Stelle',
    ],
    sections: [
      section(
        'Welche Verfahren bei der Rohrreinigung eingesetzt werden',
        p(
          'Für die Reinigung von Hausleitungen gibt es drei bewährte mechanische Verfahren. Welches davon passt, hängt vom Durchmesser der Leitung, vom Rohrmaterial und von der Art der Ablagerung ab. Wir erklären Ihnen vor Beginn, womit wir arbeiten und warum.',
        ),
        ul([
          '**Rohrreinigungsspirale:** Eine rotierende Stahlspirale löst Pfropfen aus Haaren, Seifenresten oder Papier. Sie eignet sich für kleinere Leitungen in Küche und Bad.',
          '**Hochdruckspülung:** Wasser wird mit hohem Druck über eine Düse in die Leitung geführt und spült Fett, Sand und Schlamm zurück in Richtung Schacht. Das Verfahren reinigt die gesamte Rohrwand und nicht nur einen Durchgang.',
          '**Fräsen:** Festsitzende Verkrustungen, Kalk oder eingewachsene Wurzeln werden mit einem Fräskopf abgetragen. Danach wird die Leitung meist gespült.',
        ]),
      ),
      section(
        'Warum Rohrverstopfungen wiederkommen',
        p(
          'Eine Verstopfung ist oft nur das sichtbare Ende eines längeren Prozesses. In Küchenleitungen sammelt sich Fett, das an kalten Rohrwänden erstarrt und weitere Rückstände bindet. In älteren Leitungen können Versätze, Risse oder ein zu geringes Gefälle dafür sorgen, dass sich Material immer wieder an derselben Stelle absetzt.',
        ),
        p(
          'Wenn eine Leitung innerhalb kurzer Zeit erneut verstopft, ist eine Kamerainspektion sinnvoll. Sie zeigt, ob ein baulicher Schaden vorliegt, der sich durch Reinigen allein nicht beheben lässt. So vermeiden Sie wiederholte Einsätze, die das eigentliche Problem nicht lösen.',
        ),
      ),
      section(
        'Was Sie selbst tun können – und wann Schluss ist',
        p(
          'Bei einem einzelnen verstopften Waschbecken helfen oft einfache Mittel: den Siphon über einem Eimer abschrauben und reinigen oder mit einer Saugglocke arbeiten. Dabei den Überlauf mit einem feuchten Tuch abdichten, damit der Druck in der Leitung ankommt.',
        ),
        p(
          'Wenn mehrere Abläufe betroffen sind, Wasser aus einem Bodenablauf drückt oder Abwasser im Keller steht, sollten Sie keine weiteren Versuche unternehmen. Benutzen Sie dann möglichst kein Wasser mehr im Haus und holen Sie fachliche Hilfe. Weitere Spülversuche verschlimmern in solchen Fällen meist nur den Rückstau.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wie lange dauert eine Rohrreinigung?',
        'Das hängt von der Ursache und der Zugänglichkeit der Leitung ab. Eine einfache Verstopfung im Waschtischanschluss ist schneller gelöst als eine Ablagerung tief in der Grundleitung. Eine verlässliche Einschätzung ist erst nach dem Gespräch über die Situation vor Ort möglich.',
      ),
      faq(
        'Beschädigt eine Hochdruckspülung alte Rohre?',
        'Bei fachgerechter Anwendung nicht. Druck und Düse werden auf Rohrdurchmesser und Material abgestimmt. Bei sichtbar geschädigten oder sehr alten Leitungen wird zuerst mit der Kamera geprüft, bevor mit höherem Druck gearbeitet wird.',
      ),
      faq(
        'Muss ich bei der Rohrreinigung zu Hause sein?',
        'In der Regel ja, denn die Fachkraft braucht Zugang zu Abläufen, Revisionsöffnungen oder dem Kontrollschacht. Klären Sie bei der Terminabsprache, welche Räume zugänglich sein müssen.',
      ),
    ],
    related: ['abflussreinigung', 'kanalinspektion', 'kanalreinigung', 'rohrwartung'],
    isEmergency: false,
    order: 10,
    seoTitle: 'Rohrreinigung – Verfahren, Ablauf & Kosten',
    metaDescription:
      'Rohrreinigung mit Spirale, Hochdruck oder Fräse: welches Verfahren wann passt, was Sie selbst tun können und wie Kosten entstehen.',
    status: 'in_review',
  },
  {
    slug: 'abflussreinigung',
    title: 'Abflussreinigung: Waschbecken, Dusche, Badewanne und Küche',
    shortTitle: 'Abflussreinigung',
    summary:
      'Hilfe bei verstopften Abflüssen in Küche und Bad – vom Siphon bis zur Anschlussleitung, mit schonenden mechanischen Verfahren statt aggressiver Chemie.',
    icon: 'drain',
    heroTitle: 'Abfluss verstopft? Schnell Klarheit, schonend gelöst',
    heroIntro:
      'Ein Abfluss, der nur noch zögerlich abläuft, ist lästig – und kündigt häufig eine vollständige Verstopfung an. Die meisten Ursachen in Küche und Bad lassen sich mechanisch beheben. Wichtig ist, die Stelle der Verstopfung richtig einzugrenzen.',
    symptoms: [
      'Wasser bleibt im Waschbecken oder in der Duschtasse stehen',
      'Spülbecken in der Küche läuft nur noch langsam ab',
      'Geruch aus dem Abfluss trotz regelmäßiger Reinigung',
      'Badewanne leert sich deutlich langsamer als früher',
    ],
    sections: [
      section(
        'Wo Abflüsse typischerweise verstopfen',
        p(
          'Im Bad sind es meist Haare in Verbindung mit Seifen- und Pflegerückständen, die sich im Siphon oder in den ersten Metern der Leitung festsetzen. In der Küche bilden Fett, Speisereste und Kaffeesatz zähe Ablagerungen. Bei Duschen mit bodengleichem Ablauf kommt hinzu, dass die Ablaufrinne nur wenig Gefälle hat und sich Schmutz dort sammelt.',
        ),
        p(
          'Ob nur ein einzelner Ablauf betroffen ist oder mehrere, ist der wichtigste Hinweis auf die Lage der Verstopfung. Ein einzelner Ablauf spricht für den Siphon oder die Anschlussleitung, mehrere gleichzeitig für die gemeinsame Fall- oder Sammelleitung.',
        ),
      ),
      section(
        'Warum chemische Abflussreiniger keine gute Idee sind',
        p(
          'Chemische Abflussreiniger aus dem Handel enthalten oft stark ätzende Stoffe. Sie lösen festsitzende Verstopfungen häufig nicht vollständig, greifen aber Dichtungen und ältere Metallrohre an. Steht das Mittel anschließend im Becken, wird jede weitere Arbeit am Abfluss gefährlich – für Sie und für die Fachkraft.',
        ),
        p(
          'Hinzu kommt die Umwelt: Die Wirkstoffe gelangen mit dem Abwasser in die Kläranlage und belasten dort die biologische Reinigung. Eine mechanische Reinigung mit Saugglocke, Spirale oder Spülung ist für Leitung, Mensch und Umwelt die schonendere Lösung – und bei echten Verstopfungen meist auch die wirksamere.',
        ),
        callout(
          'warning',
          'Wichtig für den Einsatz',
          'Wenn Sie bereits einen chemischen Reiniger verwendet haben, sagen Sie das bitte vor Beginn der Arbeiten. Spritzer von ätzender Lauge können Haut und Augen verletzen.',
        ),
      ),
      section(
        'So läuft eine professionelle Abflussreinigung ab',
        p(
          'Zuerst wird geklärt, welche Abläufe betroffen sind. Danach wird der Siphon geprüft und – wenn nötig – die Leitung mit einer Handspirale oder einer kleinen elektrischen Spirale gereinigt. Lässt sich der Pfropfen so nicht lösen oder sitzt er weiter hinten, folgt eine Spülung oder eine Kamerakontrolle.',
        ),
        p(
          'Am Ende wird der Ablauf mit reichlich Wasser getestet. Sie erfahren, was die Ursache war und wie Sie eine erneute Verstopfung vermeiden können, zum Beispiel mit einem Haarsieb in der Dusche oder indem Sie Fett nicht über die Spüle entsorgen.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Woran erkenne ich, ob nur der Siphon verstopft ist?',
        'Ist nur ein einzelner Ablauf betroffen und laufen alle anderen normal ab, sitzt die Verstopfung meist im Siphon oder kurz dahinter. Lassen sich Siphon und Saugglocke nicht helfen, liegt die Ursache tiefer in der Anschlussleitung.',
      ),
      faq(
        'Helfen Hausmittel wie Natron und Essig?',
        'Bei leichten Gerüchen oder beginnenden Ablagerungen können sie etwas bewirken. Eine echte Verstopfung aus Haaren oder Fett lösen sie in aller Regel nicht. Dann ist mechanisches Reinigen der zuverlässigere Weg.',
      ),
      faq(
        'Kann eine verstopfte Küchenspüle den Geschirrspüler beeinträchtigen?',
        'Ja. Spülmaschine und Spüle teilen sich häufig denselben Anschluss. Ist dieser verstopft, kann das Abwasser der Maschine nicht richtig abfließen oder sogar in die Spüle zurückdrücken.',
      ),
    ],
    related: ['rohrreinigung', 'wc-verstopfung', 'kanalinspektion'],
    isEmergency: false,
    order: 20,
    seoTitle: 'Abflussreinigung Nürnberg – Küche, Bad & Dusche',
    metaDescription:
      'Abfluss in Küche oder Bad verstopft? Typische Ursachen, warum Chemie keine gute Lösung ist und wie eine Abflussreinigung in Nürnberg abläuft.',
    status: 'in_review',
  },
  {
    slug: 'kanalreinigung',
    title: 'Kanalreinigung von Grundleitungen und Hausanschlüssen',
    shortTitle: 'Kanalreinigung',
    summary:
      'Reinigung von Grundleitungen, Hausanschlusskanälen und Schächten mit Hochdruck- und Saugtechnik – bei Rückstau, Ablagerungen oder vor einer Inspektion.',
    icon: 'sewer',
    heroTitle: 'Kanalreinigung: wenn das Problem unter dem Haus liegt',
    heroIntro:
      'Grundleitungen und Hausanschlusskanäle führen das gesamte Abwasser eines Gebäudes zum öffentlichen Kanal. Setzen sie sich mit Sand, Fett oder Wurzeln zu, staut sich das Wasser im ganzen Haus zurück. Eine Kanalreinigung macht den Querschnitt wieder frei und schafft die Grundlage für eine Kamerainspektion.',
    symptoms: [
      'Wasser steigt im Kellerablauf oder in der untersten Toilette auf',
      'Mehrere Wohnungen oder Etagen sind gleichzeitig betroffen',
      'Revisionsschacht im Garten oder Hof steht voll Wasser',
      'Geruch aus dem Kontrollschacht oder aus Bodenabläufen',
      'Bekannte Wurzeleinwüchse in älteren Leitungen',
    ],
    sections: [
      section(
        'Wem welcher Teil der Leitung gehört',
        p(
          'Das Kanalnetz in der Straße gehört in der Regel der Gemeinde oder ihrem Entwässerungsbetrieb. Für die Leitungen auf dem Grundstück – die sogenannte Grundstücksentwässerungsanlage – ist dagegen der Eigentümer verantwortlich. Wo genau die Grenze verläuft, regelt die Entwässerungssatzung der jeweiligen Gemeinde. In vielen bayerischen Satzungen endet der Grundstücksanschluss am ersten Kontrollschacht auf dem Grundstück oder, falls keiner vorhanden ist, an der Grundstücksgrenze.',
        ),
        p(
          'Für eine Reinigung ist diese Frage wichtig: Liegt die Verstopfung im öffentlichen Teil, ist der Kanalnetzbetreiber zuständig. Liegt sie auf dem Grundstück, beauftragt der Eigentümer die Reinigung.',
        ),
      ),
      section(
        'Technik für Grundleitungen und Schächte',
        p(
          'Grundleitungen haben größere Durchmesser als die Leitungen im Haus und sind nur über Revisionsöffnungen oder Schächte zugänglich. Gereinigt wird deshalb vor allem mit Hochdruckspültechnik: Eine Düse zieht sich gegen den Wasserdruck durch die Leitung und spült Ablagerungen zurück zum Schacht, wo sie abgesaugt werden.',
        ),
        p(
          'Wurzeleinwüchse und harte Inkrustationen werden mit Fräsköpfen entfernt. Weil Wurzeln durch undichte Muffen eindringen, wachsen sie ohne Sanierung der Schadstelle wieder nach. Eine Kamerainspektion nach der Reinigung zeigt, ob die Leitung repariert werden sollte. Welche Düse und welcher Druck geeignet sind, hängt dabei immer vom Rohrmaterial und vom Zustand der Leitung ab.',
        ),
      ),
      section(
        'Kanalreinigung vor Inspektion oder Sanierung',
        p(
          'Bevor eine Leitung mit der Kamera untersucht oder auf Dichtheit geprüft wird, muss sie sauber sein. Ablagerungen verdecken sonst Risse, Versätze oder Einläufe. Auch vor einer Sanierung im Inliner-Verfahren ist eine gründliche Reinigung Voraussetzung, damit der neue Schlauch fest an der alten Rohrwand anliegt.',
        ),
        p(
          'Bei größeren Mengen an Sand oder Schlamm – etwa nach Bauarbeiten am Haus – wird das Material mit einem Saugfahrzeug aufgenommen und ordnungsgemäß entsorgt. Nach der Reinigung sollte die Leitung möglichst zeitnah untersucht werden, solange sich noch keine neuen Ablagerungen gebildet haben. Reinigung und Kamerainspektion lassen sich deshalb gut in einem Termin verbinden.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer zahlt die Kanalreinigung, wenn der Rückstau aus dem Straßenkanal kommt?',
        'Liegt die Ursache im öffentlichen Kanal, ist der Kanalnetzbetreiber der Gemeinde zuständig. Melden Sie den Verdacht dort. Ob die Ursache auf dem Grundstück oder in der Straße liegt, lässt sich häufig erst mit einer Kamera klären.',
      ),
      faq(
        'Wie oft sollte eine Grundleitung gereinigt werden?',
        'Einen festen Rhythmus gibt es nicht. Bei Leitungen ohne Probleme reicht es, sie im Rahmen der vorgeschriebenen Prüfungen zu kontrollieren. Leitungen mit bekannten Ablagerungen oder Wurzeleinwuchs sollten häufiger kontrolliert werden.',
      ),
      faq(
        'Muss für die Kanalreinigung gegraben werden?',
        'Nein, in den allermeisten Fällen nicht. Gereinigt wird über vorhandene Schächte und Revisionsöffnungen. Gegraben wird erst, wenn eine Leitung beschädigt ist und nicht grabenlos saniert werden kann.',
      ),
    ],
    related: ['hochdruckspuelung', 'kanalinspektion', 'rohrreinigung'],
    isEmergency: false,
    order: 30,
    seoTitle: 'Kanalreinigung Nürnberg – Grundleitung & Hausanschluss',
    metaDescription:
      'Kanalreinigung von Grundleitung und Hausanschluss: wer zuständig ist, wann Hochdruck oder Fräse nötig ist und wie die Reinigung abläuft.',
    status: 'in_review',
  },
  {
    slug: 'kanalinspektion',
    title: 'Kanalinspektion und Kanal-TV-Untersuchung',
    shortTitle: 'Kanalinspektion',
    summary:
      'Kanal-TV-Untersuchung mit der Kamera: Schäden, Wurzeln und Ablagerungen sichtbar machen – bei wiederkehrenden Verstopfungen, Hauskauf oder geforderter Prüfung.',
    icon: 'camera',
    heroTitle: 'Kanalinspektion: sehen, was in der Leitung los ist',
    heroIntro:
      'Was in einer Abwasserleitung passiert, lässt sich von außen nicht erkennen. Bei einer Kanalinspektion fährt eine Kamera durch die Leitung und zeichnet den Zustand auf. Das Ergebnis zeigt, ob Risse, Versätze, Wurzeln oder Ablagerungen vorhanden sind – und ob eine Reinigung reicht oder eine Sanierung nötig ist.',
    symptoms: [
      'Eine Leitung verstopft innerhalb kurzer Zeit immer wieder',
      'Kauf oder Verkauf eines älteren Hauses steht an',
      'Die Gemeinde fordert einen Nachweis über den Zustand der Grundstücksentwässerung',
      'Feuchte Stellen im Keller oder Absenkungen im Hof über der Leitung',
      'Vor einer geplanten Sanierung oder einem Umbau',
    ],
    sections: [
      section(
        'Kanal-TV-Untersuchung oder Kamerabefahrung: ein Verfahren, viele Namen',
        p(
          'Ob Sie eine Kanal-TV-Untersuchung, eine Kamerabefahrung oder eine Kanalinspektion suchen: Gemeint ist dasselbe. Eine Kamera fährt durch die Abwasserleitung und überträgt das Bild auf einen Monitor. Statt zu raten oder aufzugraben, sehen wir nach und beantworten Ihnen diese Fragen:',
        ),
        ul([
          'Warum verstopft die Leitung immer wieder?',
          'Wo genau sitzt der Schaden, und wie groß ist er?',
          'Wo verläuft die Leitung, und was ist daran angeschlossen?',
          'Genügt eine Reinigung, oder muss repariert werden?',
        ]),
        p(
          'Damit die Bilder etwas zeigen, muss das Rohr sauber sein. Deshalb geht meist eine [Hochdruckspülung](intern:service/hochdruckspuelung) voraus.',
        ),
      ),
      section(
        'So funktioniert die Kamerainspektion',
        p(
          'Je nach Leitungsdurchmesser kommen unterschiedliche Kameras zum Einsatz. Kleine Schiebekameras werden an einem Kabel durch Hausleitungen geschoben. In Grundleitungen und Anschlusskanälen arbeiten fahrbare Kameras, die sich vom Schacht aus durch die Leitung bewegen und über einen Schwenkkopf auch seitliche Zuläufe zeigen. Eingeführt wird die Kamera über einen Schacht oder eine Revisionsöffnung, sodass in der Regel nichts geöffnet werden muss.',
        ),
        p(
          'Vor der Inspektion wird die Leitung in der Regel gereinigt, weil Ablagerungen Schäden verdecken. Die Aufnahmen werden mit Entfernungsangaben dokumentiert, sodass sich jede Auffälligkeit später genau verorten lässt – etwa für ein Angebot zur Reparatur.',
        ),
      ),
      section(
        'Prüfpflichten für private Abwasserleitungen in Bayern',
        p(
          'Für den Zustand der Leitungen auf dem Grundstück ist der Eigentümer verantwortlich. Die Mustersatzung des Bayerischen Innenministeriums für gemeindliche Entwässerungssatzungen sieht vor, dass Grundstücksentwässerungsanlagen in Abständen von 20 Jahren von einem fachlich geeigneten Unternehmen auf Mängelfreiheit geprüft und der Gemeinde bestätigt werden. In Wasserschutzgebieten gelten kürzere Fristen.',
        ),
        p(
          'Ob und in welcher Form diese Regel bei Ihnen gilt, steht in der Entwässerungssatzung Ihrer Gemeinde. Die Gemeinden können von der Mustersatzung abweichen. Technische Grundlage für Inspektion und Instandhaltung ist die Norm DIN 1986-30.',
        ),
      ),
      section(
        'Was im Inspektionsbericht steht',
        p(
          'Ein vollständiger Bericht enthält die untersuchten Haltungen, Rohrmaterial und Durchmesser, die Fließrichtung und alle festgestellten Auffälligkeiten mit Position. Zustände werden üblicherweise nach der europäischen Norm DIN EN 13508-2 codiert, damit Fachbetriebe und Behörden den Befund einheitlich lesen können. Achten Sie darauf, den Bericht in einer Form zu erhalten, die Sie aufbewahren und weitergeben können – etwa an die Gemeinde, einen Gutachter oder einen Sanierungsbetrieb.',
        ),
        ul([
          'Risse, Brüche und Verformungen der Rohrwand',
          'Versätze an Rohrverbindungen und undichte Muffen',
          'Wurzeleinwüchse und Fremdkörper',
          'Ablagerungen, Inkrustationen und Gefälleprobleme',
          'Schadhafte oder unsachgemäße Anschlüsse',
        ]),
      ),
      section(
        'Kamerainspektion beim Kauf eines älteren Hauses',
        p(
          'Abwasserleitungen sind beim Hauskauf ein blinder Fleck: Sie liegen unter der Bodenplatte oder im Erdreich, und ihr Zustand taucht im Exposé selten auf. Eine Inspektion vor dem Kauf zeigt, ob in absehbarer Zeit eine Sanierung ansteht. Das Ergebnis kann in die Kaufentscheidung und die Preisverhandlung einfließen.',
        ),
        p(
          'Sprechen Sie die Inspektion vorab mit dem Verkäufer ab, denn Schächte und Revisionsöffnungen müssen dafür zugänglich sein. Liegt bereits ein aktueller Bericht vor, etwa aus einer satzungsgemäßen Prüfung, lohnt es sich, ihn anzufordern und von einer Fachkraft erläutern zu lassen.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Was kostet eine Kanal-TV-Untersuchung?',
        'Das hängt von der Länge der Leitung, der Zahl der Abzweige, dem Zugang und davon ab, ob vorher gereinigt werden muss. Haben Sie einen Entwässerungsplan, können wir den Aufwand genauer einschätzen. Wie abgerechnet wird, erfahren Sie vor Beginn der Arbeit.',
      ),
      faq(
        'Bekomme ich die Aufnahmen der Kanalinspektion?',
        'Üblich ist ein Bericht mit Fotos der Auffälligkeiten und auf Wunsch die Videoaufzeichnung. Klären Sie vorab, in welcher Form die Dokumentation übergeben wird, besonders wenn Sie sie bei der Gemeinde einreichen müssen.',
      ),
      faq(
        'Ist eine Kanalinspektion dasselbe wie eine Dichtheitsprüfung?',
        'Nicht ganz. Die Kamera zeigt sichtbare Schäden. Eine Dichtheitsprüfung mit Wasser- oder Luftdruck weist dagegen nach, ob die Leitung tatsächlich dicht ist. Welche Prüfung verlangt wird, ergibt sich aus der Satzung der Gemeinde.',
      ),
      faq(
        'Muss die Leitung vor der Inspektion gereinigt werden?',
        'Meist ja. Ablagerungen und Wasserstände verdecken Schäden und können die Kamera behindern. Ob eine Reinigung nötig ist, wird bei der Vorbesprechung geklärt.',
      ),
    ],
    related: ['kanalreinigung', 'hochdruckspuelung', 'rohrreinigung'],
    isEmergency: false,
    order: 40,
    seoTitle: 'Kanalinspektion Nürnberg – Kanal-TV-Untersuchung',
    metaDescription:
      'Kanal-TV-Untersuchung mit Kamera: wann die Kanalinspektion sinnvoll ist, was sie zeigt, wovon die Kosten abhängen und was im Bericht steht.',
    status: 'in_review',
  },
  {
    slug: 'wc-verstopfung',
    title: 'WC verstopft: Hilfe bei verstopfter Toilette',
    shortTitle: 'WC-Verstopfung',
    summary:
      'Toilette verstopft oder Wasser steigt beim Spülen? Hilfe bei WC-Verstopfungen – vom Pümpel-Tipp bis zur Reinigung von Anschluss- und Fallleitung.',
    icon: 'toilet',
    heroTitle: 'WC verstopft? Erst nicht mehr spülen, dann gezielt handeln',
    heroIntro:
      'Eine verstopfte Toilette gehört zu den unangenehmsten Problemen im Haushalt. Oft lässt sie sich mit einfachen Mitteln lösen. Wenn das Wasser aber trotz Pümpel stehen bleibt oder auch andere Abläufe betroffen sind, liegt die Ursache tiefer in der Leitung.',
    symptoms: [
      'Das Wasser in der Toilettenschüssel steigt beim Spülen an',
      'Die Schüssel leert sich nur sehr langsam',
      'Es gluckert in Dusche oder Waschbecken, wenn die Toilette gespült wird',
      'Wasser tritt an der Toilette aus',
    ],
    sections: [
      section(
        'Erste Hilfe bei verstopfter Toilette',
        p(
          'Wichtigste Regel: nicht mehrfach hintereinander spülen. Jede Spülung bringt weitere Liter Wasser in eine Schüssel, die nicht abläuft – das Ergebnis ist schnell ein überschwemmtes Badezimmer.',
        ),
        ul([
          'Warten Sie einige Minuten, bis sich der Wasserstand gesenkt hat.',
          'Setzen Sie eine Saugglocke für Toiletten (mit Kragen) dicht auf den Abfluss und arbeiten Sie mit kräftigen Zug- und Druckbewegungen.',
          'Bleibt das Wasser stehen, versuchen Sie es nicht mit Drähten oder Kleiderbügeln – damit wird die Keramik leicht beschädigt.',
        ]),
        p(
          'Hilft die Saugglocke auch nach mehreren Versuchen nicht, kann eine WC-Spirale mit Schutzhülle eingesetzt werden, die die Keramik nicht zerkratzt. Gelingt auch das nicht, sitzt die Ursache meist hinter dem Toilettenanschluss.',
        ),
      ),
      section(
        'Häufige Ursachen für WC-Verstopfungen',
        p(
          'In den meisten Fällen gelangen Dinge in die Toilette, die sich im Wasser nicht auflösen: Feuchttücher, Hygieneartikel, Wattepads, Katzenstreu oder größere Mengen Küchenpapier. Feuchttücher sind besonders tückisch, weil sie zwar wegspülbar wirken, sich aber in den Leitungen zu festen Zöpfen verbinden.',
        ),
        p(
          'Auch Urinstein und Kalk verengen mit der Zeit den Querschnitt des WC-Anschlusses. Bei sehr alten Häusern kann zudem eine zu flach verlegte Leitung dazu führen, dass Feststoffe nicht vollständig abtransportiert werden. Gelegentlich landen auch Gegenstände wie Spielzeug oder Zahnbürsten in der Toilette – sie sollten fachgerecht entfernt werden, bevor sie weiter in die Leitung rutschen.',
        ),
      ),
      section(
        'Wann die Fallleitung betroffen ist',
        p(
          'Gluckert es beim Spülen im Waschbecken oder in der Dusche, oder steigt in einer tiefer gelegenen Wohnung Wasser auf, sitzt die Verstopfung wahrscheinlich in der gemeinsamen Fall- oder Grundleitung. In Mehrfamilienhäusern betrifft das mehrere Haushalte.',
        ),
        p(
          'In diesem Fall wird die Leitung über eine Revisionsöffnung mit Spirale oder Hochdruck gereinigt. Mieterinnen und Mieter informieren dafür am besten zuerst die Hausverwaltung oder den Vermieter, denn die gemeinsamen Leitungen gehören zum Gebäude. Bis zur Reinigung sollten alle Bewohner möglichst wenig Wasser verwenden, besonders in den unteren Etagen.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Darf ich bei einer verstopften Toilette einen chemischen Reiniger verwenden?',
        'Davon raten Fachleute ab. Die Mittel lösen Feuchttücher oder Hygieneartikel nicht auf, können aber Dichtungen angreifen und machen die weitere Arbeit an der Toilette gefährlich.',
      ),
      faq(
        'Wer bezahlt die Beseitigung einer WC-Verstopfung in der Mietwohnung?',
        'Das hängt davon ab, wo und warum die Verstopfung entstanden ist. Liegt sie in einer gemeinsamen Leitung oder lässt sich keinem Haushalt zuordnen, ist meist der Vermieter zuständig. Bei Unsicherheit hilft ein Blick in den Mietvertrag oder eine Beratung durch einen Mieterverein.',
      ),
      faq(
        'Kann eine WC-Verstopfung auch ohne Abbau der Toilette gelöst werden?',
        'In den meisten Fällen ja. Gereinigt wird durch die Schüssel oder über eine Revisionsöffnung der Leitung. Ein Ausbau der Toilette ist nur selten nötig, etwa wenn ein Gegenstand im Siphon der Keramik festsitzt.',
      ),
    ],
    related: ['abflussreinigung', 'rohrreinigung'],
    isEmergency: false,
    order: 50,
    seoTitle: 'WC verstopft in Nürnberg? Hilfe bei verstopfter Toilette',
    metaDescription:
      'WC verstopft: Was Sie sofort tun sollten, welche Ursachen typisch sind und wann die Fallleitung betroffen ist. Praktische Hinweise ohne Chemie.',
    status: 'in_review',
  },
  {
    slug: 'notdienst',
    title: '24-Stunden-Notdienst für Nürnberg und Umgebung',
    shortTitle: '24-h-Notdienst',
    summary:
      'Rückstau im Keller, überlaufende Toilette oder mehrere blockierte Abläufe: Unser Notdienst ist rund um die Uhr telefonisch erreichbar, in Nürnberg und den umliegenden Orten.',
    icon: 'alert',
    heroTitle: 'Akuter Rückstau: was Sie sofort tun können',
    heroIntro:
      'Wenn Abwasser im Keller austritt oder Toiletten und Abläufe überlaufen, rufen Sie uns an. Unser Notdienst für Nürnberg und Umgebung ist 24 Stunden am Tag erreichbar. Was Sie bis zum Einsatz selbst tun können, lesen Sie auf dieser Seite.',
    symptoms: [
      'Abwasser tritt aus Bodenabläufen oder Toiletten im Keller aus',
      'Mehrere Abläufe im Haus sind gleichzeitig blockiert',
      'Wasser steht im Revisionsschacht bis knapp unter den Deckel',
      'Starker Abwassergeruch im ganzen Gebäude',
    ],
    sections: [
      section(
        'Sofortmaßnahmen bei Rückstau',
        ul([
          'Kein Wasser mehr nutzen: nicht spülen, nicht duschen, keine Wasch- oder Spülmaschine laufen lassen.',
          'Ist eine Rückstauklappe oder Hebeanlage vorhanden, deren Verschluss prüfen beziehungsweise manuell schließen.',
          'Elektrische Geräte und Steckdosen im betroffenen Bereich meiden; bei Wasser in der Nähe von Stromanschlüssen die Sicherung ausschalten.',
          'Wertgegenstände und Dokumente aus dem Keller nach oben bringen.',
          'Bei Wasser aus dem öffentlichen Kanal, etwa nach Starkregen, den Kanalnetzbetreiber der Gemeinde informieren.',
        ]),
        p(
          'Diese Maßnahmen begrenzen den Schaden, bis die Ursache gefunden ist. Fotos vom Schaden helfen später bei der Abstimmung mit der Gebäudeversicherung.',
        ),
      ),
      section(
        'So erreichen Sie den Notdienst',
        p(
          'Rufen Sie im Notfall an, statt das Rückrufformular zu nutzen. Sie erreichen uns Tag und Nacht unter der Telefonnummer auf dieser Seite. Nennen Sie die genaue Adresse, wo das Wasser austritt und seit wann, und ob Strom oder bewohnte Räume betroffen sind. In einem Mehrfamilienhaus ist außerdem wichtig, ob weitere Wohnungen betroffen sind und wer den Keller aufschließen kann.',
        ),
        p(
          'Anfahrtszeiten und Pauschalen nennen wir hier nicht, weil beides vom Ort und vom Schaden abhängt. Am Telefon erklären wir Ihnen, wie sich die Kosten aus Anfahrt, Arbeitszeit und möglichen Zuschlägen zusammensetzen, bevor Sie den Einsatz beauftragen.',
        ),
      ),
      section(
        'Was unser Notdienst für Sie erledigt',
        p('Zuerst muss das Wasser wieder abfließen. Was wir dafür tun, hängt davon ab, wo es sich staut:'),
        ul([
          '**Die Toilette läuft über:** Wir beseitigen die [WC-Verstopfung](intern:service/wc-verstopfung) und schauen, ob die Leitung dahinter frei ist.',
          '**Mehrere Abläufe stehen still:** Bei der [Rohrreinigung](intern:service/rohrreinigung) arbeiten wir uns mit Spirale oder Hochdruck bis zum Hindernis vor, auch in der Fallleitung eines Mehrfamilienhauses.',
          '**Abwasser kommt im Keller hoch:** Sitzt die Verstopfung in Ihrer Grundleitung, machen wir sie mit der [Kanalreinigung](intern:service/kanalreinigung) wieder durchgängig.',
          '**Der Straßenkanal ist voll:** Dann hilft eine Reinigung im Haus nicht. Wir sagen Ihnen das offen und besprechen, wie Sie den Keller so lange schützen.',
        ]),
        p(
          'Vor Beginn erfahren Sie, welche Arbeiten nötig sind und wie wir abrechnen. Wir legen erst los, wenn Sie zustimmen. Auf der Rechnung stehen die Arbeiten einzeln, das hilft Ihnen auch bei der Versicherung. Ist die Ursache danach noch unklar, zeigt eine [Kanalinspektion](intern:service/kanalinspektion), ob im Rohr ein Schaden steckt.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Gibt es einen Notdienst rund um die Uhr?',
        'Ja, unser Notdienst ist 24 Stunden am Tag telefonisch erreichbar. Rufen Sie bei austretendem Abwasser oder einem Rückstau direkt an und warten Sie nicht auf einen Rückruf. Weniger dringende Fälle können Sie jederzeit über das Rückrufformular schildern.',
      ),
      faq(
        'Was ist eine Rückstauklappe?',
        'Eine Rückstauklappe ist ein Verschluss in der Abwasserleitung, der verhindert, dass Wasser aus dem Kanal zurück ins Haus drückt. Abläufe unterhalb der Rückstauebene, meist der Straßenoberkante, sollten so gesichert sein.',
      ),
      faq(
        'Zahlt die Versicherung bei einem Rückstauschaden?',
        'Das hängt vom Vertrag ab. Rückstauschäden sind häufig nur über eine Elementarschadenversicherung oder eine Zusatzklausel abgedeckt. Dokumentieren Sie den Schaden und informieren Sie Ihre Versicherung frühzeitig.',
      ),
    ],
    related: ['rohrreinigung', 'kanalreinigung'],
    isEmergency: true,
    order: 60,
    seoTitle: '24-h-Notdienst Rohrreinigung Nürnberg & Umgebung',
    metaDescription:
      'Notdienst für Nürnberg und Umgebung, 24 Stunden erreichbar: Hilfe bei Rückstau oder überlaufender Toilette, dazu Sofortmaßnahmen.',
    status: 'in_review',
  },
  rohrerneuerung,
  hochdruckspuelung,
  rohrwartung,
]
