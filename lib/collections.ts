/** Landing pages for what people in Lahore search for ("gift baskets Lahore", "cake delivery Lahore", …).
 *  Each one has its own address, title, wording and questions, so search engines can match it to that search. */
export type Collection = {
  slug: string;
  /** Shown as the page heading; `italic` is set in the wine colour after it. */
  title: string;
  italic: string;
  metaTitle: string;
  description: string;
  intro: string;
  /** Product types to show. Leave out for every type. */
  types?: string[];
  /** Words to look for in product names (any of them), e.g. "money". Falls back to `types` when none match. */
  match?: string[];
  faqs: [string, string][];
};

export const COLLECTIONS: Collection[] = [
  {
    slug: "flower-delivery",
    title: "Flower delivery in",
    italic: "Lahore",
    metaTitle: "Flower delivery in Lahore | Fresh bouquets",
    description: "Send fresh flowers anywhere in Lahore. Hand-tied bouquets of roses, tulips, lilies and more, made to order by The Bouquets and delivered to the door.",
    intro: "Fresh flowers, hand-tied to order and delivered anywhere in Lahore. Pick a bouquet below or tell us the colours and the person, and we will make something just for them.",
    types: ["BOUQUET", "FLOWERS"],
    faqs: [
      ["Do you deliver flowers anywhere in Lahore?", "Yes. We deliver to every area of Lahore, including DHA, Gulberg, Johar Town, Model Town, Bahria Town and Cantt."],
      ["How fresh are the flowers?", "Every bouquet is made to order with fresh flowers, so it arrives looking its best."],
      ["Can I add a card message?", "Yes. Add your message at checkout and we will hand-write it on a card with the flowers."],
    ],
  },
  {
    slug: "bouquets",
    title: "Bouquets in",
    italic: "Lahore",
    metaTitle: "Bouquets in Lahore | Rose, chocolate and money bouquets",
    description: "Rose bouquets, chocolate bouquets, money bouquets and custom bouquets in Lahore. Hand-made to order by The Bouquets with delivery across the city.",
    intro: "Rose bouquets, chocolate bouquets, money bouquets and everything in between, wrapped by hand in Lahore. Every bouquet is made to order, so it can be changed to suit them.",
    types: ["BOUQUET"],
    faqs: [
      ["Can you make a custom bouquet?", "Yes. Use Make your own to pick flowers, wrap and ribbon, or send us a picture on WhatsApp and we will match it as closely as the season allows."],
      ["Can I add chocolates or a gift to a bouquet?", "Yes. We can add chocolates, a soft toy, perfume or cash. You can also send us your own items to include."],
      ["How do I pay?", "By bank transfer, or any other way shown at checkout. We confirm every order with you on WhatsApp."],
    ],
  },
  {
    slug: "cakes",
    title: "Cakes in",
    italic: "Lahore",
    metaTitle: "Cake delivery in Lahore | Birthday and custom cakes",
    description: "Birthday cakes and custom cakes in Lahore, made to order and delivered with or without flowers by The Bouquets.",
    intro: "Birthday cakes and custom cakes with your message on top, made fresh for the day and delivered in Lahore. Pair one with flowers for the full surprise.",
    types: ["CAKE"],
    faqs: [
      ["Can you write a name or message on the cake?", "Yes. Tell us the wording at checkout or on WhatsApp and it will be piped on the cake."],
      ["Can I send a cake and flowers together?", "Yes. Add both to your bag and they arrive together, or choose one of our cake and flower combos."],
      ["Do your cakes contain nuts or eggs?", "Some do. If anyone has an allergy, tell us before you order and we will tell you what is in it."],
    ],
  },
  {
    slug: "gift-baskets",
    title: "Gift baskets in",
    italic: "Lahore",
    metaTitle: "Gift baskets in Lahore | Hampers delivered",
    description: "Gift baskets and hampers in Lahore with flowers, chocolates, snacks and keepsakes. Made to order by The Bouquets and delivered across Lahore.",
    intro: "Baskets filled with flowers, chocolates, treats and little keepsakes, put together by hand for birthdays, Eid, thank-yous and new babies. Delivered across Lahore.",
    types: ["BASKET"],
    faqs: [
      ["Can I choose what goes in the basket?", "Yes. Tell us their favourites and a budget, and we will build the basket around them."],
      ["Do you make corporate or bulk gift baskets?", "Yes. Message us on WhatsApp with the number of baskets, budget and date, and we will send a quote."],
      ["Do you deliver anywhere in Lahore?", "Yes, to every area of the city."],
    ],
  },
  {
    slug: "gift-boxes",
    title: "Gift boxes in",
    italic: "Lahore",
    metaTitle: "Gift boxes in Lahore | Flower and chocolate boxes",
    description: "Flower boxes, chocolate boxes and personalised gift boxes in Lahore. Hand-made by The Bouquets and delivered anywhere in Lahore.",
    intro: "Flower boxes, chocolate boxes and keepsake boxes, filled and wrapped by hand. A gift that arrives looking just as good as it did when we closed the lid.",
    types: ["BOX"],
    faqs: [
      ["Can a gift box be personalised?", "Yes. We can add a name, a card message, their favourite chocolates or your own items."],
      ["Are gift boxes good for Eid and weddings?", "Yes. Message us for larger orders and matching boxes for guests."],
      ["How is delivery charged?", "One flat delivery charge anywhere in Lahore, shown at checkout."],
    ],
  },
  {
    slug: "cake-and-flowers",
    title: "Cake and flowers in",
    italic: "Lahore",
    metaTitle: "Cake and flowers delivery in Lahore | Combo gifts",
    description: "Send cake and flowers together in Lahore. Combos of bouquets, cakes, balloons and chocolates, delivered as one surprise by The Bouquets.",
    intro: "A bouquet, a cake and sometimes balloons, arriving together as one surprise. Our combos are the easiest way to make a birthday or anniversary feel big.",
    types: ["COMBO"],
    faqs: [
      ["Do the cake and flowers arrive at the same time?", "Yes. Combos are delivered together in one delivery."],
      ["Can I swap the cake flavour or the flowers?", "Usually yes. Leave a note at checkout or message us on WhatsApp."],
      ["Can you add balloons?", "Yes, ask us and we will add them to the order."],
    ],
  },
  {
    slug: "birthday-gifts",
    title: "Birthday gifts in",
    italic: "Lahore",
    metaTitle: "Birthday gifts in Lahore | Flowers, cakes and gift boxes",
    description: "Birthday flowers, birthday cakes, gift baskets and surprise boxes in Lahore. Made to order by The Bouquets and delivered to their door.",
    intro: "Flowers, a cake with their name on it, a basket of their favourite things, or all three. Birthday gifts made by hand and delivered across Lahore, with a surprise mode that keeps your name a secret until they open it.",
    faqs: [
      ["Can the gift be a surprise?", "Yes. Turn on surprise mode at checkout and we will not tell them who it is from."],
      ["Can I add a birthday card?", "Yes. Write your message at checkout and we will add a hand-written card."],
      ["Can you make something completely custom?", "Yes. Start a custom order and tell us about them, or message us on WhatsApp."],
    ],
  },
  {
    slug: "anniversary-gifts",
    title: "Anniversary gifts in",
    italic: "Lahore",
    metaTitle: "Anniversary gifts in Lahore | Roses, cakes and gifts",
    description: "Anniversary roses, cakes and gift boxes in Lahore for husbands, wives and parents. Hand-made by The Bouquets and delivered across Lahore.",
    intro: "Red roses, a cake for two, a box of their favourite things. Anniversary gifts for partners and parents, wrapped by hand and delivered anywhere in Lahore.",
    faqs: [
      ["Can you deliver at a specific time?", "Tell us the time you have in mind and we will confirm it with you on WhatsApp."],
      ["Do you make large rose bouquets?", "Yes. Ask us for 50, 100 or more roses and we will send a quote."],
      ["Can I include my own gift?", "Yes. Send us the item and we will build the arrangement around it."],
    ],
  },
  {
    slug: "money-bouquets",
    title: "Money bouquets in",
    italic: "Lahore",
    metaTitle: "Money bouquets in Lahore | Cash bouquets for Eid and weddings",
    description: "Money bouquets and cash bouquets in Lahore for Eid, weddings, birthdays and graduations. Made by hand by The Bouquets with your notes.",
    intro: "Folded notes arranged with flowers and ribbon, for Eidi, weddings, graduations and birthdays. Send us the cash or let us arrange it, and we will make it look beautiful.",
    match: ["money", "cash", "eidi", "note"],
    types: ["BOUQUET"],
    faqs: [
      ["How does a money bouquet work?", "You choose the amount. You can transfer it with your order, and we fold the notes into the bouquet."],
      ["Can you use new notes?", "Tell us and we will use fresh notes where we can."],
      ["Is it good for Eid?", "Yes, it is one of our most popular Eid gifts. Order early before Eid, as dates fill up."],
    ],
  },
  {
    slug: "chocolate-bouquets",
    title: "Chocolate bouquets in",
    italic: "Lahore",
    metaTitle: "Chocolate bouquets in Lahore | Ferrero and roses",
    description: "Chocolate bouquets in Lahore with Ferrero Rocher, Kinder, Snickers and roses. Hand-made to order by The Bouquets and delivered across Lahore.",
    intro: "Ferrero Rocher, Kinder, Dairy Milk and their favourite bars, arranged with roses and wrapped by hand. A sweet gift that looks as good as it tastes.",
    match: ["chocolate", "ferrero", "kinder", "snickers", "dairy milk"],
    types: ["BOUQUET", "BOX"],
    faqs: [
      ["Can I choose the chocolates?", "Yes. Tell us their favourites and we will build the bouquet around them."],
      ["Can it be delivered as a surprise?", "Yes. Turn on surprise mode at checkout and we will not tell them who it is from."],
      ["Can I add flowers?", "Yes. Most chocolate bouquets have roses, and we can add more."],
    ],
  },
  {
    slug: "gifts",
    title: "Online gifts in",
    italic: "Lahore",
    metaTitle: "Online gift delivery in Lahore | Flowers, cakes, baskets",
    description: "Order gifts online in Lahore: bouquets, cakes, gift baskets, gift boxes and combos. Hand-made by The Bouquets and delivered anywhere in Lahore.",
    intro: "Everything we make, in one place. Bouquets, cakes, gift baskets, gift boxes and combos, hand-made to order and delivered anywhere in Lahore. Ordering from abroad? We deliver to your family in Lahore.",
    faqs: [
      ["Can I order from outside Pakistan?", "Yes. Order online and pay by bank transfer, and we deliver to your family or friends in Lahore."],
      ["How do I know my order is confirmed?", "Once we receive your transfer, we confirm the order on WhatsApp."],
      ["Do you deliver outside Lahore?", "Not at the moment. We deliver within Lahore only."],
    ],
  },
];

/** Shop categories that have their own Lahore landing page. /shop?type=… points search engines there. */
export const CATEGORY_LANDING: Record<string, string> = {
  BOUQUET: "/lahore/bouquets",
  CAKE: "/lahore/cakes",
  BASKET: "/lahore/gift-baskets",
  BOX: "/lahore/gift-boxes",
  COMBO: "/lahore/cake-and-flowers",
};

export const collectionBySlug = (slug: string) => COLLECTIONS.find((c) => c.slug === slug);
