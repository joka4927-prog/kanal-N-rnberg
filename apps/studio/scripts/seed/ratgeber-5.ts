import type { PostSeed } from './blog'
import { callout, faq, h2, ol, p, pt, source, table, ul } from './pt'

/**
 * Example story for „wie läuft eine Rohrreinigung ab“. Anna is invented, and the page says so in
 * the title, the teaser and the first box. It contains no price, no arrival time and no quote
 * praising us. A real job belongs in `caseStudy`.
 */
export const beispielEinsatz: PostSeed = {
  slug: 'wie-laeuft-eine-rohrreinigung-ab',
  title: 'Wie läuft eine Rohrreinigung ab? Eine Beispielgeschichte',
  excerpt:
    'Samstagabend, die Waschmaschine pumpt ab, und im Keller steht das Wasser. Unsere erfundene Geschichte zeigt Schritt für Schritt, was nach einem Anruf bei uns passiert.',
  categorySlug: 'rohrreinigung',
  publishedAt: '2026-12-04T11:10:00Z',
  serviceSlugs: ['kanalreinigung', 'kanalinspektion', 'notdienst'],
  citySlugs: ['nuernberg'],
  seoTitle: 'Wie läuft eine Rohrreinigung ab? Beispiel mit Ablauf',
  metaDescription:
    'Wie läuft eine Rohrreinigung ab? Unsere Beispielgeschichte führt Sie vom Anruf am Samstagabend bis zur freien Leitung, Schritt für Schritt.',
  body: pt(
    callout(
      'tip',
      'Das ist eine Beispielgeschichte',
      'Anna und ihr Haus sind erfunden. Der Fall ist typisch, und die Schritte sind die, in denen wir arbeiten.',
    ),
    p('Samstag, kurz nach acht. Anna hat die letzte Maschine Wäsche angestellt und will nur noch aufs Sofa.'),
    p('Da gluckert es unten. Einmal, zweimal. Dann wird es still.'),
    p(
      'Als sie die Kellertür öffnet, spiegelt sich das Licht im Boden. **Aus dem Ablauf neben der Waschmaschine kommt graues Wasser**, und es hat schon die unterste Kiste erreicht. Die mit den Fotoalben.',
    ),
    p('Was Anna in diesem Moment nicht weiß: Das Problem liegt gar nicht im Keller. Es steht im Vorgarten und ist zwölf Meter hoch.'),
    h2('Der Anruf: drei Fragen, eine Anweisung'),
    p(
      'Anna ruft an. Am Telefon ist ein Fachmann, der drei Dinge wissen will: Woher kommt das Wasser? Läuft es woanders noch ab? Wie alt ist das Haus?',
    ),
    p(
      'Dann sagt er den wichtigsten Satz des Abends: **„Schalten Sie die Waschmaschine aus, und lassen Sie im ganzen Haus kein Wasser mehr laufen.“**',
    ),
    p('Das Wasser im Keller steigt nicht weiter. Anna trägt die Alben nach oben.'),
    h2('Die Suche: Warum der Monteur zuerst in den Garten geht'),
    p(
      'Der Monteur schaut kurz auf den Ablauf und fragt dann nach dem Schacht im Vorgarten. Er hebt den Deckel an. Der Schacht ist **trocken**.',
    ),
    p(
      'Das klingt harmlos, verrät aber alles. Im Keller staut es sich, im Schacht kommt nichts an. Also sitzt die Verstopfung dazwischen, in der Grundleitung unter dem Vorgarten.',
    ),
    p('Er erklärt Anna, was er vorhat und wie sich die Kosten zusammensetzen. Erst als sie zustimmt, rollt er den Schlauch aus.'),
    h2('Die Reinigung: Was aus dem Rohr kommt'),
    p(
      'Mit der [Hochdruckspülung](intern:service/hochdruckspuelung) arbeitet er sich vom Schacht aus in Richtung Haus vor. Nach einigen Metern wird es zäh. Dann rauscht es, und der Keller läuft leer.',
    ),
    p('Im Schacht liegt ein dunkler Filz, so lang wie ein Unterarm. **Feine Wurzeln, dazwischen Papier.**'),
    p(
      'Sie stammen von der Birke, die Annas Vater gepflanzt hat, als das Haus neu war. Ein Fräskopf schneidet ab, was noch an der Rohrwand sitzt.',
    ),
    h2('Die Kamera: Anna sieht ihr Rohr zum ersten Mal'),
    p('Jetzt kommt der Teil, den viele weglassen würden. Das Wasser läuft ja wieder.'),
    p(
      'Bei der [Kanalinspektion](intern:service/kanalinspektion) steht Anna neben dem Bildschirm. Das Tonrohr ist in Ordnung, bis auf eine Verbindung. Dort ist die Fuge offen, und genau dort ist die Wurzel hineingewachsen.',
    ),
    p(
      'Der Monteur sagt ihr offen: Die Wurzel ist weg, **die Öffnung ist geblieben**. Wird sie nicht abgedichtet, wächst die Birke wieder hinein. Anna bekommt die Aufnahmen und kann die Reparatur in Ruhe planen.',
    ),
    source(
      'Quellen: [Bayerisches Landesamt für Umwelt: Private Abwasserleitungen prüfen und sanieren](https://www.lfu.bayern.de/buerger/doc/uw_110_private_abwasserleitungen_pruefen_sanieren.pdf), [Münchner Stadtentwässerung: Häufige Schadensarten am Anschlusskanal](https://lhm.muenchen.swm.de/dam/jcr:b74fda86-52e8-4f72-9120-376e6de287d5/Schadensarten_am_AK.pdf)',
    ),
    h2('Der Abend im Überblick'),
    table(
      'Ablauf einer Rohrreinigung am Beispiel',
      ['Schritt', 'Was passiert', 'Was Sie davon haben'],
      [
        ['1. Anruf', 'Drei Fragen, erste Anweisung', 'Der Schaden wächst nicht weiter'],
        ['2. Suche', 'Ablauf und Schacht prüfen', 'Gearbeitet wird an der richtigen Stelle'],
        ['3. Absprache', 'Vorgehen und Kosten erklären', 'Sie entscheiden, bevor es losgeht'],
        ['4. Reinigung', 'Spülen, fräsen, herausholen', 'Das Wasser läuft wieder ab'],
        ['5. Kamera', 'Ursache im Rohr ansehen', 'Sie wissen, ob es wiederkommt'],
        ['6. Abschluss', 'Probelauf und aufräumen', 'Ein sauberer Arbeitsplatz'],
      ],
    ),
    h2('Drei Zeichen, die Anna vorher übersehen hat'),
    p('Im Nachhinein fällt ihr einiges ein. Vielleicht kommt es Ihnen bekannt vor.'),
    ul([
      '**Das Gluckern.** Seit dem Sommer, immer wenn die Waschmaschine abpumpte. Man gewöhnt sich daran.',
      '**Die Spirale aus dem Baumarkt.** Zweimal hat sie geholfen, jedes Mal nur für ein paar Wochen.',
      '**Die Birke.** Ein schöner Baum, genau über der Leitung.',
    ]),
    p(
      'Wäre die Maschine nachts gelaufen, hätte Anna das Wasser erst am Morgen entdeckt. Dann wären die Alben verloren gewesen, und im Boden hätte stundenlang Abwasser gestanden.',
    ),
    p('Warum Wurzeln immer den Weg ins Rohr finden, steht unter [Wurzeln im Abwasserrohr](intern:post/wurzeln-im-abwasserrohr).'),
    h2('Sonntagmorgen'),
    p('Anna stellt eine Maschine an und bleibt im Keller stehen. Sie hört, wie das Wasser abgepumpt wird.'),
    p('Es rauscht kurz. **Kein Gluckern.** Sie macht das Licht aus und geht frühstücken.'),
    h2('Und bei Ihnen?'),
    p('Ihr Haus ist ein anderes, die Schritte bleiben gleich. Sie können sich so vorbereiten:'),
    ol([
      '**Merken Sie sich,** welcher Abfluss zuerst gegluckert hat.',
      '**Suchen Sie den Schacht,** im Hof, im Vorgarten oder im Keller.',
      '**Machen Sie den Weg frei,** damit Schlauch und Kamera herankommen.',
    ]),
    callout(
      'tip',
      'Geben Sie es an unser Team ab',
      'Beschreiben Sie uns, was Sie sehen und hören. Unsere erfahrenen Monteure finden die Stelle, und Sie sprechen rund um die Uhr direkt mit einem Fachmann.',
    ),
  ),
  faqs: [
    faq(
      'Wie läuft eine Rohrreinigung ab?',
      'Zuerst klären wir am Telefon, was passiert ist. Vor Ort suchen wir die Stelle und besprechen Vorgehen und Kosten. Danach reinigen wir mit Spirale, Fräse oder Hochdruck, machen einen Probelauf und räumen auf.',
    ),
    faq(
      'Wie lange dauert eine Rohrreinigung?',
      'Das hängt von der Stelle und der Ursache ab. Ein einzelner Abfluss ist meist schnell frei. Eine Grundleitung mit Wurzeln und anschließender Kamerafahrt braucht deutlich mehr Zeit.',
    ),
    faq(
      'Muss ich bei der Rohrreinigung zu Hause sein?',
      'Ja, Sie oder jemand, der entscheiden darf. Wir brauchen Zugang zu den Abflüssen und besprechen die Kosten, bevor wir anfangen.',
    ),
    faq(
      'Macht eine Rohrreinigung viel Schmutz?',
      'In der Regel nicht. Wenn es möglich ist, arbeiten wir über den Schacht oder eine Reinigungsöffnung. Unsere Monteure hinterlassen Ihre Räume sauber.',
    ),
  ],
}
