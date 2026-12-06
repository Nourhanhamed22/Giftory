// Initial gift records for MongoDB.
// Copied from frontend/js/data.js (GIFTS_DATA) - the same 9 gifts, same fields and values.
// The seed script (backend/seed.js) inserts these using the Gift model.

const gifts = [
  {
    id: 1,
    name: "Kraft Gift Box",
    description: "A hand-packed gift box in kraft paper with a satin ribbon.",
    price: 750,
    image: "gift-1.jpg",
    featured: true,
    category: "Gift Boxes",
    occasions: ["birthday", "thank-you"],
    interests: ["beauty"],
    recipients: ["her", "mother", "friend"]
  },
  {
    id: 2,
    name: "Peach Rose Bouquet",
    description: "Fresh peach roses wrapped in soft pink paper.",
    price: 1200,
    image: "gift-2.jpg",
    featured: true,
    category: "Flowers",
    occasions: ["anniversary", "wedding"],
    interests: ["beauty"],
    recipients: ["her", "mother"]
  },
  {
    id: 3,
    name: "Heart Candle Trio",
    description: "Three heart-shaped soy candles in a pastel gift box.",
    price: 450,
    image: "gift-3.jpg",
    featured: true,
    category: "Home",
    occasions: ["graduation", "birthday"],
    interests: ["beauty"],
    recipients: ["her", "friend"]
  },
  {
    id: 4,
    name: "Luxury Gift Hamper",
    description: "A hamper of chocolates, tea and biscuits for any thank-you.",
    price: 300,
    image: "gift-4.jpg",
    category: "Gift Boxes",
    occasions: ["thank-you"],
    interests: ["fashion"],
    recipients: ["mother", "father", "friend"]
  },
  {
    id: 5,
    name: "Leather Journal",
    description: "A handbound journal with 200 cream pages.",
    price: 350,
    image: "gift-5.jpg",
    category: "Books",
    occasions: ["graduation", "birthday"],
    interests: ["books"],
    recipients: ["him", "her", "friend"]
  },
  {
    id: 6,
    name: "Classic Watch",
    description: "A slim everyday watch with a soft leather strap.",
    price: 2400,
    image: "gift-6.jpg",
    category: "Accessories",
    occasions: ["anniversary", "graduation"],
    interests: ["fashion"],
    recipients: ["him", "her"]
  },
  {
    id: 7,
    name: "Wireless Earbuds",
    description: "Bluetooth earbuds with a slim charging case.",
    price: 1800,
    image: "gift-7.jpg",
    featured: true,
    category: "Technology",
    occasions: ["birthday", "graduation"],
    interests: ["technology"],
    recipients: ["him", "friend"]
  },
  {
    id: 8,
    name: "Illustrated Storybook Set",
    description: "Three illustrated storybooks for young readers.",
    price: 380,
    image: "gift-8.jpg",
    category: "Books",
    occasions: ["birthday"],
    interests: ["books"],
    recipients: ["kids"]
  },
  {
    id: 9,
    name: "Leather Wallet",
    description: "A slim leather wallet in a gift box.",
    price: 900,
    image: "gift-9.jpg",
    category: "Accessories",
    occasions: ["birthday", "thank-you"],
    interests: ["fashion"],
    recipients: ["father", "him"]
  }
];

module.exports = gifts;
