// Photographs supplied by WEDDINGGAMA in LocalGallery, optimized without EXIF.
// Original filename mapping: scripts/image-sources.json. Collections are
// thematic edits, not invented wedding reports or named client commissions.
export const photos = {
  'courtyard-steps': { width: 1482, height: 2400, alt: 'A couple in pale wedding clothes outside a red-roofed building with arched doorways', caption: 'A new chapter, side by side.', position: '50% 68%' },
  'heritage-courtyard': { width: 2400, height: 1600, alt: 'A couple standing beneath a spreading tree in a courtyard of traditional tiered temples', caption: 'Something timeless. Something entirely yours.', position: '36% 50%' },
  'veil-in-motion': { width: 1819, height: 2400, alt: 'A monochrome overhead portrait of a couple with an embroidered veil sweeping across stone steps', caption: 'The world slows down, just a little.', position: '50% 42%' },
  'temple-steps': { width: 1895, height: 2400, alt: 'A couple holding hands on stone steps between intricately carved brick temples', caption: 'Old streets. A new beginning.', position: '50% 58%' },
  'hand-in-hand': { width: 1600, height: 2400, alt: 'A couple in white and pale gray holding hands beneath carved wooden beams against a brick wall', caption: 'Right here, with you.', position: '50% 40%' },
  'quiet-architecture': { width: 1599, height: 2400, alt: 'A couple in black and orange beside a doorway framed by tall ochre and brick walls', caption: 'In our own little world.', position: '50% 64%' },
  'carved-doorway': { width: 2400, height: 1600, alt: 'A smiling couple in white and pale gray beside an intricately carved wooden doorway', caption: 'The way you look at each other.', position: '50% 45%' },
  'temple-portrait': { width: 1600, height: 2400, alt: 'A couple in white and pale gray framed by a tall stone temple and its carved doorway', caption: 'A love that belongs in every lifetime.', position: '50% 65%' },
  'orange-and-ivory': { width: 1600, height: 2400, alt: 'A couple sharing a quiet embrace in a courtyard, with an orange embroidered veil flowing behind', caption: 'Nothing else, for a moment.', position: '50% 61%' },
  'garden-vows': { width: 1600, height: 2400, alt: 'A couple wearing white flower garlands beneath a garden arch filled with white blossoms', caption: 'A whole world of yes.', position: '50% 48%' },
  'courtyard-walk': { width: 1600, height: 2400, alt: 'A couple in pale wedding clothes walking together across a sunlit temple courtyard', caption: 'No hurry. Just us.', position: '50% 58%' },
  'joy-in-color': { width: 1600, height: 2400, alt: 'A couple in green celebration clothes surrounded by cheering friends and bright flowers', caption: 'Let the joy take up all the space.', position: '50% 45%' },
  'red-veil': { width: 1600, height: 2400, alt: 'A bride in a flowing red veil standing before an ornate golden temple roof', caption: 'A little red. A little forever.', position: '50% 58%' },
  'forehead-kiss': { width: 2400, height: 1601, alt: 'A groom kissing his bride on the forehead between weathered stone walls as she holds a bouquet', caption: 'Some feelings need no words.', position: '32% 52%' },
  'temple-embrace': { width: 1600, height: 2400, alt: 'A bride in red resting against her groom in a traditional waistcoat and cap on carved temple steps', caption: 'A love with roots.', position: '50% 55%' },
  'stone-stairway': { width: 1878, height: 2400, alt: 'A groom in a pale suit leading his bride in a flowing white veil up stone steps between traditional temples', caption: 'Every step, together.', position: '50% 55%' },
  'under-the-veil': { width: 1643, height: 2400, alt: 'An intimate portrait of a couple leaning close beneath a translucent embroidered bridal veil', caption: 'A world only we know.', position: '50% 37%' },
  'carved-colonnade': { width: 2400, height: 1600, alt: 'A bride and groom smiling at each other as they walk past an intricately carved wooden colonnade', caption: 'The old world. Our new beginning.', position: '50% 45%' },
  'courtyard-smile': { width: 1750, height: 2400, alt: 'A bride in white and a groom in pale gray smiling together in a brick temple courtyard', caption: 'My favorite place is beside you.', position: '50% 65%' },
};

export const collections = [
  {
    slug: 'weddings', name: 'Weddings', title: 'All the feeling.', cover: 'hand-in-hand', hero: 'carved-doorway', heroPosition: '50% 25%', color: '#d6c9b8',
    focus: 'The day, the promises, the people.',
    description: 'Your people. Your promises. The way it felt to be right there, together. Photographs for a day you will always carry with you.',
    intro: 'A day you can come back to.',
    note: 'A hand held on the steps. A glance across the courtyard. That little pause before everything begins. We look for the moments that make the day unmistakably yours.',
    photoIds: ['stone-stairway', 'hand-in-hand', 'courtyard-steps', 'carved-doorway', 'garden-vows', 'courtyard-walk', 'courtyard-smile', 'forehead-kiss'],
    ending: 'Every frame, a way back.',
  },
  {
    slug: 'rituals', name: 'Heritage', title: 'Love, rooted.', cover: 'temple-embrace', hero: 'heritage-courtyard', color: '#cbb895',
    focus: 'Tradition, architecture & belonging.',
    description: 'Old courtyards, carved doorways, and the stories we carry forward. A meeting of enduring places and entirely new beginnings.',
    intro: 'Something old. Something always.',
    note: 'Some places hold more than their own history. They become part of yours. This collection follows the quiet conversation between architecture, tradition, and the two of you.',
    photoIds: ['temple-embrace', 'heritage-courtyard', 'temple-steps', 'temple-portrait', 'carved-colonnade'],
    ending: 'Rooted in something real.',
  },
  {
    slug: 'portraits', name: 'Portraits', title: 'Just be here.', cover: 'red-veil', hero: 'carved-colonnade', color: '#c8c6ab',
    focus: 'Beautiful light. Completely yourselves.',
    description: 'A little breathing room. Gentle direction. A portrait that feels less like a performance and more like a moment you get to keep.',
    intro: 'Nothing to perform. Everything to feel.',
    note: 'A sweep of fabric, beautiful light, and your own way of being together. There is no one right way to look in a photograph. There is only you.',
    photoIds: ['red-veil', 'carved-colonnade', 'orange-and-ivory', 'hand-in-hand', 'courtyard-smile'],
    ending: 'Completely, beautifully yourselves.',
  },
  {
    slug: 'celebrations', name: 'Celebrations', title: 'Joy, out loud.', cover: 'joy-in-color', color: '#d0c69b',
    focus: 'Color, laughter & all your people.',
    description: 'The color, the flowers, the people who make it all feel like home. A little wonderful, a little wild, and entirely worth remembering.',
    intro: 'Let the happy take over.',
    note: 'Some feelings are too big to keep to yourselves. We make room for all of it: the gathering, the laughter, and the joy of having your people close.',
    photoIds: ['joy-in-color', 'garden-vows', 'heritage-courtyard'],
    ending: 'The kind of happy you can keep.',
  },
  {
    slug: 'details', name: 'Quiet moments', title: 'Just us.', cover: 'under-the-veil', hero: 'forehead-kiss', color: '#cfbfa9',
    focus: 'Soft embraces & the in-between.',
    description: 'Away from the noise, a small world of your own. A forehead kiss, a gentle embrace, and the comfort of being exactly where you belong.',
    intro: 'The world can wait a little.',
    note: 'Not every photograph needs a grand moment. Sometimes it is the space between everything else: a pause, a familiar touch, the way you settle into each other.',
    photoIds: ['under-the-veil', 'forehead-kiss', 'quiet-architecture', 'orange-and-ivory', 'veil-in-motion'],
    ending: 'The quiet things stay with us.',
  },
];

export const viewingRoomOrder = ['rituals', 'details', 'weddings', 'portraits', 'celebrations'];

export const homeSelection = [
  { id: 'courtyard-walk', category: 'weddings', label: 'WEDDINGS / SIDE BY SIDE', title: 'No hurry. Just us.' },
  { id: 'red-veil', category: 'portraits', label: 'PORTRAITS / A LITTLE FOREVER', title: 'A moment, just yours.' },
  { id: 'under-the-veil', category: 'details', label: 'QUIET MOMENTS / IN BETWEEN', title: 'A world only we know.' },
  { id: 'garden-vows', category: 'weddings', label: 'WEDDINGS / A NEW CHAPTER', title: 'A whole world of yes.' },
  { id: 'forehead-kiss', category: 'details', label: 'QUIET MOMENTS / JUST THE TWO OF YOU', title: 'Some feelings need no words.' },
  { id: 'temple-steps', category: 'rituals', label: 'HERITAGE / LOVE, ROOTED', title: 'Old streets. New beginnings.' },
  { id: 'temple-embrace', category: 'rituals', label: 'HERITAGE / SOMETHING TIMELESS', title: 'A love with roots.' },
  { id: 'stone-stairway', category: 'weddings', label: 'WEDDINGS / SIDE BY SIDE', title: 'Every step, together.' },
  { id: 'joy-in-color', category: 'celebrations', label: 'CELEBRATIONS / JOY, OUT LOUD', title: 'Let the happy take over.' },
];
