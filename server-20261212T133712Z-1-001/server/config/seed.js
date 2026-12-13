import bcrypt from "bcrypt";
import { Admin, Product, User } from "../models/Schema.js";

const DEFAULT_BANNER =
  "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1600&q=80";

const DEFAULT_CATEGORIES = [
  "Fashion",
  "Electronics",
  "mobiles",
  "Groceries",
  "Sports-Equipment",
];

const SEED_PRODUCTS = [
  {
    title: "Urban Loom Classic Linen Overshirt",
    description:
      "Breathable European-flax linen overshirt tailored with corozo buttons, dual chest pockets, and a relaxed everyday silhouette.",
    mainImg:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["S", "M", "L", "XL"],
    category: "Fashion",
    gender: "Men",
    price: 2499,
    discount: 28,
    rating: 4.6,
    ratingCount: 142,
    stock: 34,
    brand: "Urban Loom",
  },
  {
    title: "Aurelia Tailored Midi Trench Coat",
    description:
      "Water-repellent cotton-gabardine trench with storm flaps, waist tie belt, and satin lining for effortless transitional layering.",
    mainImg:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["S", "M", "L", "XL"],
    category: "Fashion",
    gender: "Women",
    price: 5499,
    discount: 35,
    rating: 4.8,
    ratingCount: 98,
    stock: 19,
    brand: "Aurelia Studio",
  },
  {
    title: "StridePro Knit Cloud Runners",
    description:
      "Ultra-lightweight engineered mesh sneakers with responsive dual-density EVA midsole and high-grip carbon rubber outsole.",
    mainImg:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["S", "M", "L", "XL"],
    category: "Fashion",
    gender: "Unisex",
    price: 4299,
    discount: 40,
    rating: 4.7,
    ratingCount: 310,
    stock: 42,
    brand: "StridePro",
  },
  {
    title: "Nordic Merino Ribbed Crewneck",
    description:
      "100% extra-fine Australian merino wool sweater with reinforced collar and soft brushed finish for crisp mornings.",
    mainImg:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["S", "M", "L", "XL"],
    category: "Fashion",
    gender: "Women",
    price: 3199,
    discount: 22,
    rating: 4.5,
    ratingCount: 74,
    stock: 28,
    brand: "Nordic Knit",
  },
  {
    title: "SoundSphere ANC Wireless Headphones",
    description:
      "Hybrid active noise cancellation up to 42dB, 40mm custom titanium drivers, multipoint Bluetooth 5.3, and 45-hour battery life.",
    mainImg:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["Standard"],
    category: "Electronics",
    gender: "Unisex",
    price: 8999,
    discount: 38,
    rating: 4.8,
    ratingCount: 412,
    stock: 27,
    brand: "SoundSphere",
  },
  {
    title: "ChronoPulse AMOLED Smartwatch",
    description:
      "1.43-inch sapphire AMOLED display, dual-band GPS, continuous SpO2 and heart-rate tracking, and 10-day fast-charge battery.",
    mainImg:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["41mm", "45mm"],
    category: "Electronics",
    gender: "Unisex",
    price: 11999,
    discount: 33,
    rating: 4.6,
    ratingCount: 229,
    stock: 21,
    brand: "ChronoPulse",
  },
  {
    title: "KeyCraft Tactile Mechanical Keyboard",
    description:
      "75% wireless hot-swappable aluminum mechanical keyboard with lubricated tactile switches, PBT keycaps, and Mac/Windows support.",
    mainImg:
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["Standard"],
    category: "Electronics",
    gender: "Unisex",
    price: 6499,
    discount: 25,
    rating: 4.9,
    ratingCount: 184,
    stock: 16,
    brand: "KeyCraft",
  },
  {
    title: "Lumix Studio 4K Creator Webcam",
    description:
      "Ultra-sharp 4K Sony STARVIS sensor with AI auto-framing, dual beamforming mics, and USB-C plug-and-play streaming.",
    mainImg:
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["Standard"],
    category: "Electronics",
    gender: "Unisex",
    price: 7499,
    discount: 18,
    rating: 4.5,
    ratingCount: 63,
    stock: 15,
    brand: "Lumix Studio",
  },
  {
    title: "ApexOne Pro 5G Smartphone (256GB)",
    description:
      "6.7-inch 120Hz LTPO OLED display, flagship 50MP OIS triple camera system, 5000mAh battery with 80W hyper-charging.",
    mainImg:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["128GB", "256GB", "512GB"],
    category: "mobiles",
    gender: "Unisex",
    price: 49999,
    discount: 16,
    rating: 4.8,
    ratingCount: 520,
    stock: 22,
    brand: "ApexOne",
  },
  {
    title: "NovaLite 5G Essential (128GB)",
    description:
      "Featherlight glass-back 5G smartphone with clean OS, 90Hz vivid display, stereo speakers, and all-day adaptive battery.",
    mainImg:
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["128GB", "256GB"],
    category: "mobiles",
    gender: "Unisex",
    price: 22999,
    discount: 30,
    rating: 4.5,
    ratingCount: 287,
    stock: 35,
    brand: "NovaTech",
  },
  {
    title: "PixelWave Fold Edition 5G",
    description:
      "Pocketable dual-screen foldable smartphone engineered with zero-gap titanium hinge and pro-grade computational photography.",
    mainImg:
      "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1605236453806-6ff36851218e?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["256GB", "512GB"],
    category: "mobiles",
    gender: "Unisex",
    price: 79999,
    discount: 12,
    rating: 4.7,
    ratingCount: 112,
    stock: 10,
    brand: "PixelWave",
  },
  {
    title: "Highland Estate Single-Origin Arabica Beans",
    description:
      "Medium-dark roasted Chikmagalur Arabica whole beans with velvety dark chocolate, toasted hazelnut, and caramel tasting notes (500g).",
    mainImg:
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["250g", "500g", "1kg"],
    category: "Groceries",
    gender: "Unisex",
    price: 899,
    discount: 20,
    rating: 4.9,
    ratingCount: 340,
    stock: 80,
    brand: "Highland Estate",
  },
  {
    title: "PureHarvest Cold-Pressed Extra Virgin Olive Oil",
    description:
      "First cold-pressed Mediterranean extra virgin olive oil bottled in UV-protected dark glass for salads, roasting, and finishing (1L).",
    mainImg:
      "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["500ml", "1L"],
    category: "Groceries",
    gender: "Unisex",
    price: 1450,
    discount: 32,
    rating: 4.7,
    ratingCount: 194,
    stock: 60,
    brand: "PureHarvest",
  },
  {
    title: "Artisan Trail Mix & Roasted Almonds Pack",
    description:
      "Slow-roasted California almonds, Kashmiri walnuts, organic cranberries, and pumpkin seeds in a resealable freshness pouch (750g).",
    mainImg:
      "https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["500g", "750g"],
    category: "Groceries",
    gender: "Unisex",
    price: 799,
    discount: 15,
    rating: 4.6,
    ratingCount: 121,
    stock: 90,
    brand: "NatureCraft",
  },
  {
    title: "ApexGrip Pro Cork & Natural Rubber Yoga Mat",
    description:
      "6mm high-density natural tree rubber base topped with antimicrobial sustainable cork for unbeatable wet-or-dry traction.",
    mainImg:
      "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["Standard"],
    category: "Sports-Equipment",
    gender: "Unisex",
    price: 2699,
    discount: 36,
    rating: 4.8,
    ratingCount: 165,
    stock: 40,
    brand: "ApexGrip",
  },
  {
    title: "IronCore Adjustable Dumbbell Pair (24kg)",
    description:
      "Space-saving quick-dial cast-iron dumbbells shifting smoothly from 2.5kg to 24kg with ergonomic knurled chrome handles.",
    mainImg:
      "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80",
    carousel: [
      "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80",
    ],
    sizes: ["12kg", "24kg"],
    category: "Sports-Equipment",
    gender: "Unisex",
    price: 9499,
    discount: 29,
    rating: 4.9,
    ratingCount: 204,
    stock: 18,
    brand: "IronCore",
  },
];

export const seedDatabaseIfEmpty = async () => {
  try {
    let admin = await Admin.findOne();
    if (!admin) {
      admin = new Admin({
        banner: DEFAULT_BANNER,
        categories: DEFAULT_CATEGORIES,
      });
      await admin.save();
    } else {
      let changed = false;
      if (!admin.banner) {
        admin.banner = DEFAULT_BANNER;
        changed = true;
      }
      if (!Array.isArray(admin.categories) || admin.categories.length === 0) {
        admin.categories = DEFAULT_CATEGORIES;
        changed = true;
      }
      if (changed) await admin.save();
    }

    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      await Product.insertMany(SEED_PRODUCTS);
      console.log(`Seeded ${SEED_PRODUCTS.length} initial ShopEZ products`);
    }

    const userCount = await User.countDocuments();
    if (userCount === 0) {
      const customerPassword = await bcrypt.hash("customer123", 10);
      const adminPassword = await bcrypt.hash("admin123", 10);
      await User.insertMany([
        {
          username: "Aarav Sharma",
          email: "customer@shopez.com",
          password: customerPassword,
          usertype: "customer",
          mobile: "9876543210",
          address: "221B Indiranagar 100ft Road, Bengaluru",
          pincode: "560038",
        },
        {
          username: "ShopEZ Admin",
          email: "admin@shopez.com",
          password: adminPassword,
          usertype: "admin",
        },
      ]);
      console.log("Seeded demo customer and admin accounts");
    }
  } catch (err) {
    console.error("Database seeding error:", err.message);
  }
};
