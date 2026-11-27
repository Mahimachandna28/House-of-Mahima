// ─────────────────────────────────────────────────────────────
//  THE COLLECTION
//  To add or change a piece: put the image in /public/artworks/
//  and edit (or add) an entry below. Order = order on the walls.
//  `size` is the real-world size in cm, used only for display text.
//  `price` is shown in the shop for works that are `available`.
//  `featured: true` puts a work in the home page's selected works.
// ─────────────────────────────────────────────────────────────
export const artworks = [
  {
    image: 'artworks/01-dawn.jpg',
    title: 'First Light',
    featured: true,
    price: '₹18,000', // shown in the shop while available
    year: 2025,
    medium: 'Acrylic on canvas',
    size: '60 × 75 cm',
    description:
      'Morning arrives slowly — a study of the warm hush before the day begins.',
    available: true,
  },
  {
    image: 'artworks/02-river.jpg',
    title: 'Where the River Rests',
    featured: true,
    price: '₹32,000', // shown in the shop while available
    year: 2025,
    medium: 'Oil on canvas',
    size: '90 × 60 cm',
    description: 'Blue on blue, the stillness of water that has stopped hurrying.',
    available: true,
  },
  {
    image: 'artworks/03-marigold.jpg',
    title: 'Marigold',
    featured: true,
    year: 2024,
    medium: 'Acrylic on board',
    size: '50 × 50 cm',
    description: 'Festival colours remembered from childhood doorways.',
    available: false,
  },
  {
    image: 'artworks/04-monsoon.jpg',
    title: 'Monsoon Garden',
    price: '₹24,000', // shown in the shop while available
    year: 2024,
    medium: 'Mixed media',
    size: '55 × 80 cm',
    description: 'Wet leaves, warm earth, and the smell of the first rain.',
    available: true,
  },
  {
    image: 'artworks/05-dusk.jpg',
    title: 'Dusk, Unspoken',
    featured: true,
    price: '₹38,000', // shown in the shop while available
    year: 2024,
    medium: 'Oil on canvas',
    size: '100 × 62 cm',
    description: 'A single red note in a quiet evening sky.',
    available: true,
  },
  {
    image: 'artworks/06-bloom.jpg',
    title: 'Bloom',
    year: 2023,
    medium: 'Watercolour',
    size: '40 × 50 cm',
    description: 'Soft petals, softer edges — letting the water decide.',
    available: false,
  },
  {
    image: 'artworks/07-indigo.jpg',
    title: 'Indigo Dreams',
    featured: true,
    price: '₹26,000', // shown in the shop while available
    year: 2023,
    medium: 'Acrylic on canvas',
    size: '70 × 70 cm',
    description: 'Deep sea, deep sleep, and everything in between.',
    available: true,
  },
  {
    image: 'artworks/08-earth.jpg',
    title: 'Terracotta',
    price: '₹30,000', // shown in the shop while available
    year: 2023,
    medium: 'Oil on linen',
    size: '90 × 65 cm',
    description: 'The colours of clay, hands, and old village walls.',
    available: true,
  },
  {
    image: 'artworks/09-silence.jpg',
    title: 'Silence',
    year: 2022,
    medium: 'Charcoal & acrylic',
    size: '50 × 70 cm',
    description: 'What remains when colour leaves the room.',
    available: false,
  },
  {
    image: 'artworks/10-festival.jpg',
    title: 'Festival Night',
    featured: true,
    price: '₹28,000', // shown in the shop while available
    year: 2022,
    medium: 'Acrylic on canvas',
    size: '80 × 60 cm',
    description: 'Lights, music, and a crowd that becomes one colour.',
    available: true,
  },
];

export const artist = {
  name: 'Mahima Chandna',
  studio: 'House of Mahima',
  tagline: 'Works by Mahima',
  email: 'hello@houseofmahima.com', // ← change to the real email
  instagram: 'https://instagram.com/', // ← change to the real handle
  instagramHandle: '@houseofmahima', // ← change
  city: 'India', // ← e.g. 'New Delhi, India'
  // Optional: paste a Formspree / Web3Forms endpoint here and the forms send
  // straight to your inbox. Left empty, forms open the visitor's email app.
  formEndpoint: '',
};

// ── About page ───────────────────────────────────────────────
// Sample text: replace with Mahima's own words.
export const about = {
  intro:
    'Mahima Chandna is a painter working in acrylic, oil and mixed media. Her canvases hold the quiet moments most people walk past: the light before morning, the smell of first rain, the colour of a festival night.',
  story: [
    'She began painting as a child, filling notebooks with the colours of the markets and courtyards around her. What started as a habit became a practice, and House of Mahima is the home she built for it.',
    'Her process is slow and layered. Each piece starts as a memory or a feeling rather than a picture, and is built up over many sittings until the colour feels true.',
  ],
  statement:
    'I paint the feeling of a place more than the place itself. If a painting makes you stop for a moment and remember something of your own, it has done its work.',
  timeline: [
    { year: '2026', text: 'Launch of House of Mahima and the online walk-through exhibition' },
    { year: '2025', text: 'First Light series: new works in acrylic' },
    { year: '2024', text: 'Group exhibition (add venue and city)' },
    { year: '2023', text: 'First commissioned works for private collectors' },
  ],
};

// ── Shop page ────────────────────────────────────────────────
// Sample prices: set your own.
export const prints = {
  note: 'Giclée prints on 310gsm archival cotton paper, signed by the artist. Unframed, shipped flat or rolled in a tube.',
  sizes: [
    { size: 'A4', dims: '21 × 30 cm', price: '₹1,800' },
    { size: 'A3', dims: '30 × 42 cm', price: '₹2,800' },
    { size: 'A2', dims: '42 × 59 cm', price: '₹4,200' },
  ],
};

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
  { q: 'Can I see a painting in person?', a: 'Studio visits can be arranged by appointment. Get in touch and mention which work you would like to see.' },
  { q: 'Do you accept returns?', a: 'Prints can be returned within 7 days if they arrive damaged. Originals are final sale, but every work is carefully checked before it ships.' },
];
