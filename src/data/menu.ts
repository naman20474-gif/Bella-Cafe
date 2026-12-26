import type { MenuCategory, MenuItem } from "@/types/cafe";

export const MENU_CATEGORIES: MenuCategory[] = [
  "Signature Coffee",
  "Cold Beverages",
  "Breakfast",
  "Pasta & Pizza",
  "Snacks",
  "Desserts",
];

/**
 * Sample / Conceptual Menu Data for Bella Cafe, Gomti Nagar, Lucknow.
 * Replace or manage live items via the Admin Dashboard or Supabase `menu_items` table.
 */
export const SAMPLE_MENU_ITEMS: MenuItem[] = [
  // Signature Coffee
  {
    id: "sig-cappuccino",
    name: "Classic Cappuccino",
    category: "Signature Coffee",
    description:
      "Double-shot Chikmagalur Arabica espresso folded into velvety steamed microfoam with a cocoa-dusted finish.",
    priceInr: 240,
    isVeg: true,
    isAvailable: true,
    isFeatured: true,
    imageUrl: "/images/menu/cappuccino.jpg",
    isSampleData: true,
    sortOrder: 1,
  },
  {
    id: "sig-hazelnut-latte",
    name: "Roasted Hazelnut Latte",
    category: "Signature Coffee",
    description:
      "House-made Piedmont hazelnut praline steeped with rich espresso, silky textured milk, and toasted nut crumble.",
    priceInr: 280,
    isVeg: true,
    isAvailable: true,
    isFeatured: false,
    imageUrl: "/images/menu/hazelnut-latte.jpg",
    isSampleData: true,
    sortOrder: 2,
  },
  {
    id: "sig-pour-over",
    name: "Single-Origin Pour Over",
    category: "Signature Coffee",
    description:
      "Hand-brewed V60 filter coffee highlighting bright stone-fruit notes, floral aromatics, and a clean honeyed finish.",
    priceInr: 290,
    isVeg: true,
    isAvailable: true,
    isFeatured: false,
    imageUrl: "/images/menu/pour-over.jpg",
    isSampleData: true,
    sortOrder: 3,
  },

  // Cold Beverages
  {
    id: "cold-vietnamese",
    name: "Iced Vietnamese Coffee",
    category: "Cold Beverages",
    description:
      "Slow-dripped dark roast poured over crystal ice and rich sweetened condensed milk for a bold, caramelised chill.",
    priceInr: 270,
    isVeg: true,
    isAvailable: true,
    isFeatured: true,
    imageUrl: "/images/menu/iced-vietnamese.jpg",
    isSampleData: true,
    sortOrder: 4,
  },
  {
    id: "cold-espresso-tonic",
    name: "Rosemary Espresso Tonic",
    category: "Cold Beverages",
    description:
      "Bright double espresso layered gently over botanical tonic water, dehydrated Seville orange, and fresh rosemary.",
    priceInr: 290,
    isVeg: true,
    isAvailable: true,
    isFeatured: false,
    imageUrl: "/images/menu/espresso-tonic.jpg",
    isSampleData: true,
    sortOrder: 5,
  },
  {
    id: "cold-peach-tea",
    name: "Orchard Peach & Mint Iced Tea",
    category: "Cold Beverages",
    description:
      "Slow-steeped Nilgiri black tea shaken with ripe summer peach purée, garden mint, and crisp lemon.",
    priceInr: 230,
    isVeg: true,
    isAvailable: true,
    isFeatured: false,
    imageUrl: "/images/menu/peach-iced-tea.jpg",
    isSampleData: true,
    sortOrder: 6,
  },

  // Breakfast
  {
    id: "brk-avocado-tartine",
    name: "Sourdough Avocado Tartine",
    category: "Breakfast",
    description:
      "Country sourdough toasted in cultured butter, topped with smashed Hass avocado, poached farm egg, and chili-sesame.",
    priceInr: 420,
    isVeg: false,
    isAvailable: true,
    isFeatured: true,
    imageUrl: "/images/menu/avocado-toast.jpg",
    isSampleData: true,
    sortOrder: 7,
  },
  {
    id: "brk-butter-croissant",
    name: "French Butter Croissant",
    category: "Breakfast",
    description:
      "Laminated 27-layer pastry baked each morning until golden and flaky, served with whipped sea-salt butter and berry compote.",
    priceInr: 210,
    isVeg: true,
    isAvailable: true,
    isFeatured: false,
    imageUrl: "/images/menu/butter-croissant.jpg",
    isSampleData: true,
    sortOrder: 8,
  },
  {
    id: "brk-shakshuka",
    name: "Skillet Baked Shakshuka",
    category: "Breakfast",
    description:
      "Two free-range eggs gently poached in roasted San Marzano tomato, bell pepper, cumin, and charred sourdough.",
    priceInr: 440,
    isVeg: false,
    isAvailable: true,
    isFeatured: false,
    imageUrl: "/images/menu/shakshuka.jpg",
    isSampleData: true,
    sortOrder: 9,
  },

  // Pasta & Pizza
  {
    id: "pp-margherita",
    name: "Neapolitan Margherita Pizza",
    category: "Pasta & Pizza",
    description:
      "48-hour fermented sourdough crust blistered in stone heat with crushed tomato, fresh buffalo mozzarella, and sweet basil.",
    priceInr: 490,
    isVeg: true,
    isAvailable: true,
    isFeatured: true,
    imageUrl: "/images/menu/margherita-pizza.jpg",
    isSampleData: true,
    sortOrder: 10,
  },
  {
    id: "pp-farmhouse",
    name: "Wood-Fired Farmhouse Pizza",
    category: "Pasta & Pizza",
    description:
      "Charred bell peppers, cremini mushrooms, Kalamata olives, caramelized onions, and aged mozzarella on crisp crust.",
    priceInr: 540,
    isVeg: true,
    isAvailable: true,
    isFeatured: false,
    imageUrl: "/images/menu/farmhouse-pizza.jpg",
    isSampleData: true,
    sortOrder: 11,
  },
  {
    id: "pp-truffle-alfredo",
    name: "Wild Mushroom & Truffle Fettuccine",
    category: "Pasta & Pizza",
    description:
      "Silky handmade ribbon pasta tossed with sautéed forest mushrooms, aged parmesan cream, thyme, and white truffle oil.",
    priceInr: 520,
    isVeg: true,
    isAvailable: true,
    isFeatured: false,
    imageUrl: "/images/menu/truffle-alfredo.jpg",
    isSampleData: true,
    sortOrder: 12,
  },

  // Snacks
  {
    id: "snk-paneer-tikka",
    name: "Charred Herb Paneer",
    category: "Snacks",
    description:
      "Smoked cottage cheese marinated in garden herbs and Kashmiri chili, served with pickled red onion and fresh lime.",
    priceInr: 360,
    isVeg: true,
    isAvailable: true,
    isFeatured: false,
    imageUrl: "/images/menu/paneer-crostini.jpg",
    isSampleData: true,
    sortOrder: 13,
  },
  {
    id: "snk-truffle-fries",
    name: "Rosemary & Parmesan Fries",
    category: "Snacks",
    description:
      "Twice-cooked hand-cut potatoes tossed in sea salt, crispy rosemary needles, grated grana padano, and roasted garlic aioli.",
    priceInr: 290,
    isVeg: true,
    isAvailable: true,
    isFeatured: false,
    imageUrl: "/images/menu/truffle-fries.jpg",
    isSampleData: true,
    sortOrder: 14,
  },
  {
    id: "snk-bruschetta",
    name: "Heirloom Tomato Bruschetta",
    category: "Snacks",
    description:
      "Vine-ripened tomatoes, cold-pressed olive oil, torn basil, and aged balsamic reduction on garlic-rubbed sourdough.",
    priceInr: 320,
    isVeg: true,
    isAvailable: true,
    isFeatured: false,
    imageUrl: "/images/menu/bruschetta.jpg",
    isSampleData: true,
    sortOrder: 15,
  },

  // Desserts
  {
    id: "des-tiramisu",
    name: "Classic Espresso Tiramisu",
    category: "Desserts",
    description:
      "Savoiardi biscuits soaked in Bella house espresso, layered with whipped mascarpone cream and dark Dutch cocoa.",
    priceInr: 360,
    isVeg: false,
    isAvailable: true,
    isFeatured: true,
    imageUrl: "/images/menu/tiramisu.jpg",
    isSampleData: true,
    sortOrder: 16,
  },
  {
    id: "des-brownie",
    name: "Warm Belgian Chocolate Brownie",
    category: "Desserts",
    description:
      "70% dark couverture chocolate fudge brownie finished with flaky Maldon sea salt and a scoop of Madagascar vanilla gelato.",
    priceInr: 340,
    isVeg: false,
    isAvailable: true,
    isFeatured: false,
    imageUrl: "/images/menu/chocolate-brownie.jpg",
    isSampleData: true,
    sortOrder: 17,
  },
  {
    id: "des-cheesecake",
    name: "Burnt Basque Cheesecake",
    category: "Desserts",
    description:
      "Caramelized crust giving way to a custardy vanilla-bean center, served alongside warm seasonal berry compote.",
    priceInr: 390,
    isVeg: false,
    isAvailable: true,
    isFeatured: false,
    imageUrl: "/images/menu/basque-cheesecake.jpg",
    isSampleData: true,
    sortOrder: 18,
  },
];
