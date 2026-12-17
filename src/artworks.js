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
//  room         photo of the painting in a room ("In a room" view)
//  shape        'round' for round works such as plates
//  Anything left empty is simply hidden on the site.
// ─────────────────────────────────────────────────────────────
export const artworks = [
  {
    id: 'adiyogi',
    image: 'artworks/adiyogi.jpg',
    room: 'artworks/rooms/adiyogi.jpg',
    title: 'Adiyogi',
    year: '',
    medium: '',
    size: '',
    price: '',
    description: 'Shiva in deep meditation beneath a sky full of stars, with the crescent moon resting in his hair.',
    available: true,
    featured: true,
  },
  {
    id: 'banaras-ghats',
    image: 'artworks/banaras-ghats.jpg',
    room: 'artworks/rooms/banaras-ghats.jpg',
    title: 'Banaras at Sunset',
    year: '',
    medium: '',
    size: '',
    price: '',
    description: 'The ghats of Varanasi at dusk, with temple spires, the evening aarti and lamps glowing on the Ganga.',
    available: true,
    featured: true,
  },
  {
    id: 'shrinathji',
    image: 'artworks/shrinathji.jpg',
    room: 'artworks/rooms/shrinathji.jpg',
    title: 'Shrinathji',
    year: '',
    medium: '',
    size: '',
    price: '',
    description: 'Shrinathji in the Pichwai tradition, with a peacock-feather crown, lotuses and jewelled garlands on a glowing saffron ground.',
    available: true,
    featured: true,
  },
  {
    id: 'forest-train',
    image: 'artworks/forest-train.jpg',
    room: 'artworks/rooms/forest-train.jpg',
    title: 'Through the Forest',
    year: '',
    medium: '',
    size: '',
    price: '',
    description: 'A steam train crossing a wooden trestle bridge through a deep green forest.',
    available: true,
    featured: true,
  },
  {
    id: 'krishna-calf',
    image: 'artworks/krishna-calf.jpg',
    room: 'artworks/rooms/krishna-calf.jpg',
    title: 'Krishna and the Calf',
    year: '',
    medium: '',
    size: '',
    price: '',
    description: 'Krishna holding a calf close, crowned with flowers and a peacock feather.',
    available: true,
    featured: true,
  },
  {
    id: 'butterfly',
    image: 'artworks/butterfly.jpg',
    room: 'artworks/rooms/butterfly.jpg',
    title: 'Blue Butterfly',
    year: '',
    medium: '',
    size: '',
    price: '',
    description: 'A textured blue butterfly emerging from a spray of white blossoms.',
    available: true,
  },
  {
    id: 'khatu-shyam',
    image: 'artworks/khatu-shyam.jpg',
    room: 'artworks/rooms/khatu-shyam.jpg',
    title: 'Khatu Shyam Ji',
    year: '',
    medium: '',
    size: '',
    price: '',
    description: 'Shyam Baba adorned with marigold and rose garlands, a jewelled turban and a peacock feather.',
    available: true,
    featured: true,
  },
  {
    id: 'devi-trishul',
    image: 'artworks/devi-trishul.jpg',
    room: 'artworks/rooms/devi-trishul.jpg',
    title: 'Shakti',
    year: '',
    medium: '',
    size: '',
    price: '',
    description: 'The Devi in black, white and gold, beside her trishul.',
    available: true,
  },
  {
    id: 'shiv-parvati',
    image: 'artworks/shiv-parvati.jpg',
    room: 'artworks/rooms/shiv-parvati.jpg',
    title: 'Shiva and Parvati',
    year: '',
    medium: '',
    size: '',
    price: '',
    description: 'Shiva and Parvati in a quiet embrace, painted in soft, flowing colour.',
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
    { image: 'artworks/shiv-parvati.jpg', url: '', alt: 'Shiva and Parvati' },
    { image: 'artworks/banaras-ghats.jpg', url: '', alt: 'Banaras at Sunset' },
    { image: 'artworks/adiyogi.jpg', url: '', alt: 'Adiyogi' },
    { image: 'artworks/mandala-plate.webp', url: '', alt: 'A mandala plate in deep blue' },
    { image: 'artworks/forest-train.jpg', url: '', alt: 'Through the Forest' },
    { image: 'artworks/krishna-calf.jpg', url: '', alt: 'Krishna and the Calf' },
  ],
};
