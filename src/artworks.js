// ─────────────────────────────────────────────────────────────
//  THE COLLECTION: Mahima's paintings
//  To add or change a piece: put the painting's image in /public/artworks/
//  (and optionally a photo of it in a room in /public/artworks/rooms/),
//  then edit or add an entry below. Order = order on the gallery walls.
//
//  title        the painting's name
//  year         e.g. 2025 (leave '' if you'd rather not show it)
//  medium       e.g. 'Acrylic on canvas', 'Mixed media with stones'
//  size         real size, e.g. '60 × 75 cm'. Used for "See it on your wall"
//               to show the painting at true size, so please fill it in.
//  price        e.g. '₹18,000'. Empty shows "Price on request".
//  available    true = for sale, false = sold / in a private collection
//  featured     true = shown on the home page
//  story        a few short paragraphs, shown under the painting in the detail view
//  room         photo of the painting in a room ("In a room" view)
//  shape        'round' for round works such as plates
//  Anything left empty is simply hidden on the site.
// ─────────────────────────────────────────────────────────────
export const artworks = [
  {
    id: 'adiyogi',
    image: 'artworks/adiyogi.jpg',
    room: 'artworks/rooms/adiyogi.jpg',
    title: 'Infinite Gaze',
    year: '',
    medium: 'Acrylic',
    size: '14 × 18 in',
    price: '',
    description: 'Adiyogi in deep meditation beneath a sky full of stars, with the crescent moon resting in his hair.',
    story: [
      'अनंत दृष्टि, the infinite gaze. The sky behind Mahadev is not just a sky full of stars: it is the whole of creation, held in his presence. However vast the universe seems, his compassion reaches further still.',
      'Two streams of light fall from above, his blessings flowing to everyone who keeps faith. The star above the crescent moon stands for destiny, lighting the path of those who walk with truth and devotion. The white tilak holds purity, peace and the calm that comes when we let our worries go.',
      'It is a painting about hope: the universe is not working against us, but with us. Every prayer is heard, and every sincere wish finds its way at the right time.',
    ],
    available: true,
    featured: true,
  },
  {
    id: 'banaras-ghats',
    image: 'artworks/banaras-ghats.jpg',
    room: 'artworks/rooms/banaras-ghats.jpg',
    title: 'Ghats of Eternity',
    year: '',
    medium: 'Acrylic on canvas',
    size: '18 × 14 in',
    price: '',
    description: 'The ghats of Varanasi at dusk, with temple spires, the evening aarti and lamps glowing on the Ganga.',
    story: [
      'Varanasi at the hour when the day lets go. The sun sinks into the Ganga, the temple spires catch the last of the light, and on the ghats the evening aarti begins beneath its white umbrellas.',
      'These steps have met the river for thousands of years. Pilgrims come and go, but the ghats remain. The water is laid on in thick, shimmering strokes, with lamps floating on it like small prayers, so the painting holds the moment itself: warm, unhurried and timeless.',
    ],
    available: true,
    featured: true,
  },
  {
    id: 'shrinathji',
    image: 'artworks/shrinathji.jpg',
    room: 'artworks/rooms/shrinathji.jpg',
    title: 'Blessings of Abundance',
    year: '',
    medium: 'Acrylic and diamond work',
    size: '30 × 36 in',
    price: '',
    description: 'Shrinathji on a glowing saffron ground, with a peacock-feather crown, lotuses and jewelled garlands.',
    story: [
      'Shrinathji is Krishna as a child of seven, who lifted Govardhan hill on one finger to shelter the people of Braj from a great storm. Here he stands on a glowing saffron ground, one arm raised, crowned with peacock feathers, with lotuses in bloom and garlands that catch the light.',
      'Saffron is the colour of auspicious beginnings, and this painting is made to bring that feeling into a home: a quiet promise that there will always be enough, and that whoever keeps faith will be sheltered, just as Braj was.',
    ],
    available: true,
    featured: true,
  },
  {
    id: 'forest-train',
    image: 'artworks/forest-train.jpg',
    room: 'artworks/rooms/forest-train.jpg',
    title: 'Puffing Billy',
    year: '',
    medium: '',
    size: '',
    price: '',
    description: 'A steam train crossing a wooden trestle bridge through a deep green forest.',
    story: [
      'Puffing Billy is a little steam train that has wound through the forests of the Dandenong Ranges, near Melbourne, for more than a hundred years. Its best-loved moment is the crossing of an old wooden trestle bridge, high above the ferns.',
      'The painting catches exactly that: the engine sending white smoke up into the tall trees, the red carriages following behind. It is a painting about journeys, and the joy of travelling slowly enough to notice the world around you.',
    ],
    available: true,
    featured: true,
  },
  {
    id: 'krishna-calf',
    image: 'artworks/krishna-calf.jpg',
    room: 'artworks/rooms/krishna-calf.jpg',
    title: 'Krishna’s Love for the Calf',
    year: '',
    medium: 'Acrylic and texture',
    size: '14 × 18 in',
    price: '',
    description: 'Krishna holding a calf close, crowned with flowers and a peacock feather.',
    story: [
      'गोवत्सस्नेह, Krishna’s love for the calf. As a boy in Vrindavan, Krishna grew up among the cows, and it is said the calves would run to him whenever they heard his flute.',
      'Here he holds a calf close, eyes closed, cheek to cheek, with a crown of flowers and a peacock feather in his hair. The flowers are raised in thick texture so they rise from the canvas. It is a painting of the simplest kind of love: gentle, protective and asking for nothing in return.',
    ],
    available: true,
    featured: true,
  },
  {
    id: 'butterfly',
    image: 'artworks/butterfly.jpg',
    room: 'artworks/rooms/butterfly.jpg',
    title: 'Blooming Wings',
    year: '',
    medium: 'Texture and acrylic',
    size: '12 × 10 in',
    price: '',
    description: 'A textured blue butterfly emerging from a spray of white blossoms.',
    story: [
      'A butterfly begins as something small and quiet, and one day discovers it has wings. Blooming Wings places that moment beside a spray of white blossoms: the deep blue wing on one side, the flowers on the other, with a body of gold between them.',
      'The petals and wings are built up in texture, so they lift from the canvas like the real thing. Painted as a commission, it is about growth, new beginnings and the courage to open your wings.',
    ],
    available: false,
  },
  {
    id: 'khatu-shyam',
    image: 'artworks/khatu-shyam.jpg',
    room: 'artworks/rooms/khatu-shyam.jpg',
    title: 'The Divine King',
    year: '',
    medium: 'Acrylic and diamond work',
    size: '12 × 16 in',
    price: '',
    description: 'Khatu Shyam Ji adorned with marigold and rose garlands, a jewelled turban and a peacock feather.',
    story: [
      'Khatu Shyam Ji is Barbarika, grandson of Bhima, who offered his own head to Shri Krishna before the battle of Kurukshetra. Moved by the sacrifice, Krishna blessed him to be worshipped by his own name, Shyam, in the age to come. Today he is called Haare ka Sahara: the support of those who have lost hope.',
      'Here the Divine King is adorned as he is at Khatu in Rajasthan, with a jewelled turban and peacock feather, and garlands of marigold and rose all around him, set with stones that sparkle as the light moves.',
    ],
    available: false,
    featured: true,
  },
  {
    id: 'devi-trishul',
    image: 'artworks/devi-trishul.jpg',
    room: 'artworks/rooms/devi-trishul.jpg',
    title: 'The Power Within',
    year: '',
    medium: 'Acrylic and texture',
    size: '20 × 24 in',
    price: '',
    description: 'The Devi in black, silver and gold, beside her trishul.',
    story: [
      'Shakti is the energy that moves the whole universe, and the same strength lives in each of us. In The Power Within, the Devi’s face is half light and half shadow, calm and fierce at once, with her trishul rising in gold beside her.',
      'The black ground, the silver of her face and the raised gold of her ornaments are kept simple on purpose, so nothing takes you away from her gaze. It is a reminder that strength is not always loud. Sometimes it is quiet, steady, and already within you.',
    ],
    available: true,
  },
  {
    id: 'shiv-parvati',
    image: 'artworks/shiv-parvati.jpg',
    room: 'artworks/rooms/shiv-parvati.jpg',
    title: 'The Divine Embrace',
    year: '',
    medium: 'Acrylic on canvas',
    size: '30 × 36 in',
    price: '',
    description: 'Shiva and Parvati in a quiet embrace, painted in soft, flowing colour.',
    story: [
      'Parvati’s devotion was so steadfast that she won Shiva’s heart through years of patience and penance, and together they became Shiv-Shakti: two halves of one whole. Here she rests against him with her eyes closed, and he holds her calmly, his trishul behind them.',
      'Painted in soft, flowing colour on a pale ground, it is a painting about love that feels like peace: being held, being safe and being completely understood.',
    ],
    available: true,
  },
  {
    id: 'mandala-plate',
    image: 'artworks/mandala-plate.webp',
    room: 'artworks/rooms/mandala-plate.jpg',
    title: 'Mandala Plate',
    year: '',
    medium: '',
    size: '',
    price: '',
    description: 'A hand-decorated mandala plate in deep blue, with mirror work and pearl detailing.',
    story: [
      'A mandala begins at a single point and grows outward, ring by ring, the way a life grows from its centre. This plate is decorated by hand in deep blue and lilac, with petals that open like a lotus, small mirrors that catch the light and pearls set around the rim.',
      'Hung on a wall, or placed where the morning light can reach it, it is a small piece of calm: something to rest your eyes on, and breathe.',
    ],
    available: true,
    shape: 'round',
  },
];

export const artist = {
  name: 'Mahima Chandna',
  studio: 'House of Mahima',
  tagline: 'Works by Mahima',
  email: 'hello@houseofmahima.com', // ← change to the real email
  instagram: 'https://instagram.com/mahima.chandna',
  instagramHandle: '@mahima.chandna',
  phone: '+91 74891 93158', // shown on the site
  whatsapp: '917489193158', // country code + number, digits only: contact and enquiry forms send here
  city: 'India', // ← e.g. 'New Delhi, India'
};

// ── About page ───────────────────────────────────────────────
// Sample text: replace with Mahima's own words.
export const about = {
  intro:
    'Mahima Chandna is an artist who explores the beauty of expression through acrylic, oil, texture and mandala art. Each artwork reflects a different part of her creative journey, shaped by imagination, patience and a love for creating.',
  story: [
    "Painting has always been my little escape from the world. It's the one place where I feel completely calm, safe and at peace. When I paint, everything else seems to fade away. I don't think about time, expectations or anything happening around me. I simply get lost in colours, textures and the feelings I want to express.",
    "What started as a way to find comfort slowly became a part of who I am. I began turning my thoughts, emotions, memories and little things that caught my eye into paintings. Every canvas became a piece of me, holding feelings that I sometimes couldn't put into words.",
    "House of Mahima grew from this very feeling, my love for painting and the little world I found within it. A space where I can be myself, feel everything and turn those feelings into something beautiful.",
  ],
  statement:
    'I paint the feeling of a place more than the place itself. If a painting makes you stop for a moment and remember something of your own, it has done its work.',
};

// ── Shop page ────────────────────────────────────────────────
export const commissions = {
  from: '₹15,000',
  intro:
    'A painting made just for you: for a home, a gift or a memory you want to keep. Commissions open a few times a year so each one gets full attention.',
  steps: [
    { title: 'Share your idea', text: 'Tell Mahima about the space, the feeling or the memory, plus any photos and colours you love.' },
    { title: 'Sketch & quote', text: 'You receive a concept sketch, size options and a fixed price. Work begins with a 50% deposit.' },
    { title: 'The painting', text: 'Usually 3–6 weeks, with progress photos along the way so you can see it come to life.' },
    { title: 'Delivered to you', text: 'Signed, varnished and carefully packed, with a certificate of authenticity.' },
  ],
};

// ── Contact page FAQs ────────────────────────────────────────
export const faqs = [
  { q: 'Do you ship outside India?', a: 'Yes. Originals and prints ship worldwide, fully insured. Shipping is quoted at checkout depending on size and destination.' },
  { q: 'How do I buy an original?', a: 'Send an enquiry from the shop. You will get a reply with photos in daylight, shipping cost and payment options (UPI, bank transfer or card).' },
  { q: 'Do you accept returns?', a: 'Prints can be returned within 7 days if they arrive damaged. Originals are final sale, but every work is carefully checked before it ships.' },
];

// ── Home page: "On Instagram" strip ──────────────────────────
// Six squares that link to Mahima's Instagram. To show real posts: save a
// post's photo in /public/instagram/ (square is best), put its file name in
// `image` and paste the post's link (Share → Copy link) into `url`.
// An empty `url` links to the profile. Until then, paintings stand in.
export const instagram = {
  posts: [
    { image: 'artworks/shiv-parvati.jpg', url: '', alt: 'The Divine Embrace' },
    { image: 'artworks/banaras-ghats.jpg', url: '', alt: 'Ghats of Eternity' },
    { image: 'artworks/adiyogi.jpg', url: '', alt: 'Infinite Gaze' },
    { image: 'artworks/mandala-plate.webp', url: '', alt: 'A mandala plate in deep blue' },
    { image: 'artworks/forest-train.jpg', url: '', alt: 'Puffing Billy' },
    { image: 'artworks/krishna-calf.jpg', url: '', alt: 'Krishna’s Love for the Calf' },
  ],
};
