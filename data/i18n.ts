import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { formatINR } from "@/lib/format";

export type Locale = "en" | "hi";

export interface Dictionary {
  announcementDesktop: string;
  announcementMobile: string;
  nav: {
    shop: string;
    attars: string;
    discoverySet: string;
    quiz: string;
    wishlist: string;
    gifting: string;
    ingredients: string;
  };
  searchPlaceholder: string;
  hero: {
    pill: string;
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    ctaDiscovery: string;
    floatingChip: string;
    ratingSuffix: string;
    trustItems: [string, string, string, string];
  };
  pickedForYou: {
    eyebrow: string;
    title: string;
    updatePrefs: string;
    takeQuiz: string;
    badge: string;
  };
  homeSections: {
    discoverySteps: string;
    giftingTitle: string;
    giftingTags: [string, string, string];
    farmEyebrow: string;
    farmTitle: string;
    farmSteps: [
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string },
    ];
    exploreIngredients: string;
    quizBandEyebrow: string;
    quizBandTitle: string;
    quizBandDesc: string;
    quizBandCta: string;
    faqTitle: string;
    faqItems: Array<{ q: string; a: string }>;
  };
  whatsappUs: string;
  badges: {
    bestseller: string;
    new: string;
    soldOut: string;
    notifyMe: string;
    onlyLeftPrefix: string;
    onlyLeftSuffix: string;
    addShort: string;
  };
  categoryLabels: Record<string, string>;
  scentFamilies: {
    title: string;
    subtitle: string;
    viewAll: string;
  };
  bestSellers: {
    title: string;
    subtitle: string;
    viewAll: string;
    inclTaxes: string;
    addToBag: string;
    added: string;
    soldOut: string;
    addedToast: string;
  };
  quizCard: {
    eyebrow: string;
    title: string;
    description: string;
    cta: string;
  };
  discoveryCard: {
    eyebrow: string;
    title: string;
    description: string;
    cta: string;
    mobileCta: string;
  };
  giftingBanner: {
    eyebrow: string;
    title: string;
    description: string;
    chips: [string, string, string];
    cta: string;
  };
  craftStory: {
    eyebrow: string;
    title: string;
    description: string;
    stats: [
      { title: string; subtitle: string },
      { title: string; subtitle: string },
      { title: string; subtitle: string },
    ];
  };
  ingredientsPage: {
    processEyebrow: string;
    processTitle: string;
    processSteps: [
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string },
    ];
    shopWithThis: string;
  };
  reviews: {
    title: string;
  };
  trustStrip: [string, string, string, string];
  newsletter: {
    placeholder: string;
    cta: string;
    consent: string;
    emptyError: string;
    invalidError: string;
    success: string;
  };
  footer: {
    blurb: string;
    shopTitle: string;
    careTitle: string;
    policiesTitle: string;
    links: {
      trackOrder: string;
      shipping: string;
      faq: string;
      contact: string;
      privacy: string;
      terms: string;
      refunds: string;
      grievance: string;
      ourStory: string;
    };
    copyright: string;
    backToTop: string;
    newsletterSuccess: string;
    trustItems: [string, string, string, string];
  };
  pdp: {
    home: string;
    unisex: string;
    reviewsCountSuffix: string;
    inclTaxes: string;
    selectSize: string;
    soldOut: string;
    notifyMe: string;
    addToBag: string;
    added: string;
    perfectForLabel: string;
    giftWrapTitle: string;
    giftWrapSub: string;
    freeLabel: string;
    giftNotePlaceholder: string;
    ingredientsTitle: string;
    shippingTitle: string;
    shippingBody: string;
    customerReviews: string;
    writeReview: string;
    viewAllReviews: string;
    youMayAlsoLike: string;
    layeringEyebrow: string;
    layeringTitlePrefix: string;
    layeringWith: string;
    layeringDesc: string;
    layeringMobileTitle: string;
    addDuo: string;
    duoAdded: string;
    deliveryCheckTitle: string;
    deliveryTo: string;
    arrives: string;
    estimatedBy: string;
    freeAndCod: string;
    codUnavailable: string;
    deliveryUnavailable: string;
    invalidPin: string;
    check: string;
    checking: string;
    change: string;
    changePinTitle: string;
    apply: string;
    notesPyramidTitle: string;
    notesPyramidMobileTitle: string;
    top: string;
    heart: string;
    base: string;
    longevity: string;
    sillage: string;
    longevityTooltip: string;
    sillageTooltip: string;
    hoursSuffix: string;
    wearSuffix: string;
    noReviews: string;
    backAria: string;
    blushLinenBox: string;
    withCottonRibbon: string;
    lavenderMistBox: string;
    withPressedJasmine: string;
    handwrittenMessageLabel: string;
    defaultGiftMessage: string;
    buildFullGiftBox: string;
    viewAllScents: string;
    shopByScentFamily: string;
    floralTitle: string;
    floralSub: string;
    woodyTitle: string;
    woodySub: string;
    pureAttarTitle: string;
    pureAttarSub: string;
    discoveryBannerMeta: string;
    discoveryBannerTitle: string;
    discoveryBannerDesc: string;
    discoveryBannerSteps: string;
    addSet: string;
    scentsCountSuffix: string;
    savePrefix: string;
    trustAlcoholFree: string;
    trustHandBlended: string;
    trustCrueltyFree: string;
    trustCod: string;
    verifiedBuyer: string;
    estimatedToPrefix: string;
    toCity: string;
    byDate: string;
  };
  pdpTags: Record<string, string>;
  pdpSillage: Record<string, string>;
}

export const DICTIONARY: Record<Locale, Dictionary> = {
  en: {
    announcementDesktop: `Free shipping above ${formatINR(FREE_SHIPPING_THRESHOLD)} · Cash on Delivery available · Inclusive of all taxes`,
    announcementMobile: `Free shipping above ${formatINR(FREE_SHIPPING_THRESHOLD)} · COD available`,
    nav: {
      shop: "Shop",
      attars: "Attars",
      discoverySet: "Discovery Set",
      quiz: "Quiz",
      wishlist: "Wishlist",
      gifting: "Gifting",
      ingredients: "Our Ingredients",
    },
    searchPlaceholder: "Search scents, notes, or attars…",
    hero: {
      pill: "Hand-blended botanicals",
      title: "Scents of India, bottled with care.",
      subtitle:
        "Light, unisex Eau de Parfum and alcohol-free attars rooted in mogra, gulab, chandan, and khus—crafted for Indian weather.",
      ctaPrimary: "Shop Fragrances",
      ctaSecondary: "Find Your Signature Scent",
      ctaDiscovery: "Try the 6 × 5 ml Discovery Set →",
      floatingChip: "Alcohol-free · Hand-blended in Mumbai",
      ratingSuffix: "from 2,000+ happy customers",
      trustItems: [
        "Alcohol-free attars",
        "Hand-blended in Mumbai",
        `Free shipping above ${formatINR(FREE_SHIPPING_THRESHOLD)}`,
        "COD available",
      ],
    },
    pickedForYou: {
      eyebrow: "Personalised for your shelf",
      title: "Picked for you",
      updatePrefs: "Update preferences",
      takeQuiz: "Take the scent quiz",
      badge: "Picked for you",
    },
    homeSections: {
      discoverySteps: "Try → Find your favorite → Get ₹999 credit",
      giftingTitle: "Build Your Festive Gift Box",
      giftingTags: ["Diwali", "Raksha Bandhan", "Weddings"],
      farmEyebrow: "FROM FARM TO BOTTLE",
      farmTitle: "Three unhurried steps from harvest to your shelf",
      farmSteps: [
        {
          title: "Grow",
          desc: "Dawn-picked mogra from Madurai, crimson saffron from Pampore, and wild vetiver roots from North India.",
        },
        {
          title: "Distill",
          desc: "Slow copper deg-bhapka hydro-distillation into aged Mysore sandalwood oil with zero synthetic shortcuts.",
        },
        {
          title: "Bottle",
          desc: "Cold-macerated for 60 days and hand-bottled in small batches in Mumbai for humid Indian weather.",
        },
      ],
      exploreIngredients: "Explore all ingredients →",
      quizBandEyebrow: "3 QUICK QUESTIONS",
      quizBandTitle: "Not sure where to start? Take the scent quiz",
      quizBandDesc:
        "Answer 3 quick questions about your mood, climate, and favourite notes to get 3 tailored matches.",
      quizBandCta: "Take the Scent Quiz →",
      faqTitle: "Frequently Asked Questions",
      faqItems: [
        {
          q: "Are your attars really alcohol-free?",
          a: "Yes. Every Itrika attar is hydro-distilled into pure aged Mysore sandalwood oil with zero alcohol.",
        },
        {
          q: "How does the ₹999 Discovery Set credit work?",
          a: "Order the 6 × 5 ml Discovery Set for ₹999 and redeem ₹999 toward your next full-size 50 ml or 100 ml bottle.",
        },
        {
          q: "How long does pan-India delivery take?",
          a: "Metros arrive in 2–3 days and the rest of India in 4–6 days. Shipping is free above ₹999 and ₹99 below it.",
        },
        {
          q: "Do I need an account to place an order?",
          a: "Never. Itrika is 100% guest-only—track any order using your order ID and phone number.",
        },
      ],
    },
    whatsappUs: "WhatsApp Us",
    badges: {
      bestseller: "Bestseller",
      new: "New",
      soldOut: "Sold Out",
      notifyMe: "Notify Me",
      onlyLeftPrefix: "Only",
      onlyLeftSuffix: "left",
      addShort: "Add",
    },
    categoryLabels: {
      Floral: "Floral",
      Woody: "Woody",
      Fresh: "Fresh",
      Spicy: "Spicy",
      Gourmand: "Gourmand",
      "Rose & Oud": "Rose & Oud",
      "Attar · Alcohol-Free": "Attar · Alcohol-Free",
      Sampler: "Sampler",
    },
    scentFamilies: {
      title: "Shop by scent family",
      subtitle: "Explore six distinct botanical moods, from dewy florals to spiced woods.",
      viewAll: "View all",
    },
    bestSellers: {
      title: "Best sellers",
      subtitle: "Loved across India, blended in small batches for warm-weather wear.",
      viewAll: "View all",
      inclTaxes: "incl. all taxes",
      addToBag: "Add to Bag",
      added: "Added ✓",
      soldOut: "Sold out",
      addedToast: "Added to bag",
    },
    quizCard: {
      eyebrow: "2-MINUTE SCENT QUIZ",
      title: "Find your signature scent",
      description:
        "Answer four quick questions about climate, mood, and notes you love. We’ll match you with the top three botanical blends.",
      cta: "Start Scent Quiz →",
    },
    discoveryCard: {
      eyebrow: "6 × 5 ML VIALS",
      title: "The Discovery Set",
      description:
        "Try all six signature blends at home before committing to a full bottle: Mogra Mist, Gulab Dusk, Chandan Noon, Khus Rain, Kesar Nights, and Elaichi Chai.",
      cta: "Order Set",
      mobileCta: "Add Discovery Set",
    },
    giftingBanner: {
      eyebrow: "CURATED GIFT BOXES",
      title: "Festive gifting, wrapped in linen & care",
      description:
        "Thoughtful botanical sets for Diwali, Raksha Bandhan, and intimate weddings—ready to gift in hand-loomed linen sleeves.",
      chips: ["Diwali Hampers", "Raksha Bandhan", "Wedding Favours"],
      cta: "Explore Gift Sets",
    },
    craftStory: {
      eyebrow: "SOURCED IN INDIA · KANNAUJ",
      title: "From Kannauj stills to your shelf",
      description:
        "We partner directly with third-generation distillers in Kannauj and spice growers in Malabar, using slow copper-deg hydro-distillation to preserve delicate floral and resinous notes.",
      stats: [
        { title: "Mogra", subtitle: "Hand-picked, Madurai" },
        { title: "Kesar", subtitle: "Pampore, Kashmir" },
        { title: "Khus", subtitle: "Wild vetiver, North India" },
      ],
    },
    ingredientsPage: {
      processEyebrow: "THE PROCESS",
      processTitle: "From harvest to bottle",
      processSteps: [
        {
          title: "Harvest",
          desc: "Dawn-picked mogra, rose, roots, and spice, gathered at peak aroma from Madurai, Pushkar, Pampore, and the Malabar hills.",
        },
        {
          title: "Hydro-distillation in copper deg",
          desc: "Petals and roots are slowly hydro-distilled in Kannauj copper deg-bhapka stills—no synthetic shortcuts.",
        },
        {
          title: "Resting",
          desc: "The distillate is cold-macerated and left to rest for 60 days so floral and resinous notes settle and round.",
        },
        {
          title: "Bottling",
          desc: "Small batches are hand-filled in Mumbai, then sealed for humid Indian weather.",
        },
      ],
      shopWithThis: "Shop scents with this",
    },
    reviews: {
      title: "Notes from our community",
    },
    trustStrip: [
      "100% Botanical Extracts",
      "IFRA-Safe Blends",
      "Cruelty-Free",
      "Small-Batch Craft",
    ],
    newsletter: {
      placeholder: "Your email for seasonal releases & notes",
      cta: "Subscribe",
      consent: "No spam. Only new harvests and small-batch drops.",
      emptyError: "Please enter your email address.",
      invalidError: "Please enter a valid email address.",
      success: "Thank you — you’re on the list for our next harvest.",
    },
    footer: {
      blurb:
        "Scents of India, bottled with care. Guest checkout always — no account needed.",
      shopTitle: "Shop",
      careTitle: "Customer Care",
      policiesTitle: "Policies",
      links: {
        trackOrder: "Track Order",
        shipping: "Shipping & Returns",
        faq: "FAQ",
        contact: "Contact",
        privacy: "Privacy Policy",
        terms: "Terms",
        refunds: "Refund Policy",
        grievance: "Grievance Officer",
        ourStory: "Our Story",
      },
      copyright: "All rights reserved.",
      backToTop: "Back to top ↑",
      newsletterSuccess: "Thanks! Check your inbox for your 10% code.",
      trustItems: [
        "100% Authentic Botanicals",
        "Free Shipping ₹999+",
        "Easy 14-Day Returns",
        "Secure Payments",
      ],
    },
    pdp: {
      home: "Home",
      unisex: "Unisex",
      reviewsCountSuffix: "reviews",
      inclTaxes: "Inclusive of all taxes",
      selectSize: "Select Size",
      soldOut: "Sold Out",
      notifyMe: "Notify Me",
      addToBag: "Add to Bag",
      added: "Added ✓",
      perfectForLabel: "Perfect for:",
      giftWrapTitle: "Add linen gift wrap & handwritten card",
      giftWrapSub: "Complimentary · Write your note",
      freeLabel: "Free",
      giftNotePlaceholder: "Write a short message for the recipient…",
      ingredientsTitle: "Ingredients & Craft",
      shippingTitle: "Shipping & Easy Returns",
      shippingBody:
        "Complimentary shipping across India on orders above ₹999 (₹99 below ₹999). Cash on Delivery available. Unopened bottles may be returned within 14 days of delivery.",
      customerReviews: "Customer Reviews",
      writeReview: "Write a review",
      viewAllReviews: "View all reviews",
      youMayAlsoLike: "You may also like",
      layeringEyebrow: "Scent Layering Ritual",
      layeringTitlePrefix: "Pair",
      layeringWith: "with Chandan Noon Attar",
      layeringDesc:
        "Dab 10 ml Chandan Noon oil on wrists, then mist over your collar for 12-hour warmth.",
      layeringMobileTitle: "+ Chandan Noon Attar",
      addDuo: "Add Duo",
      duoAdded: "Duo Added ✓",
      deliveryCheckTitle: "Check delivery & COD availability",
      deliveryTo: "Delivery to",
      arrives: "Arrives",
      estimatedBy: "Estimated delivery by",
      freeAndCod: "Free shipping & COD available",
      codUnavailable: "Free shipping · COD unavailable at this pincode",
      deliveryUnavailable: "Delivery not available at this pincode",
      invalidPin: "Enter a valid 6-digit Indian pincode.",
      check: "Check",
      checking: "Checking…",
      change: "Change",
      changePinTitle: "Change Delivery Pincode",
      apply: "Apply",
      notesPyramidTitle: "Fragrance Notes Pyramid",
      notesPyramidMobileTitle: "Notes Pyramid",
      top: "Top",
      heart: "Heart",
      base: "Base",
      longevity: "Longevity",
      sillage: "Sillage",
      longevityTooltip: "How long the fragrance stays noticeable on skin.",
      sillageTooltip: "How far the scent trail projects around you.",
      hoursSuffix: "hours",
      wearSuffix: "wear",
      noReviews: "No customer reviews yet.",
      backAria: "Go back",
      blushLinenBox: "Blush Linen Box",
      withCottonRibbon: "With cotton ribbon",
      lavenderMistBox: "Lavender Mist Box",
      withPressedJasmine: "With pressed jasmine card",
      handwrittenMessageLabel: "Handwritten Gift Message",
      defaultGiftMessage: "Wishing you a luminous Diwali filled with calm mornings and fresh jasmine.",
      buildFullGiftBox: "Build a full gift box",
      viewAllScents: "View all scents",
      shopByScentFamily: "Shop by scent family",
      floralTitle: "Floral",
      floralSub: "Mogra & Gulab",
      woodyTitle: "Woody",
      woodySub: "Chandan & Oud",
      pureAttarTitle: "Pure Attar",
      pureAttarSub: "10 ml from ₹799",
      discoveryBannerMeta: "6 × 5 ml Vials · ₹999",
      discoveryBannerTitle: "The Discovery Set",
      discoveryBannerDesc:
        "Explore all six signature Indian scents at home before choosing a full bottle.",
      discoveryBannerSteps:
        "Try 6 vials → Find your favorite → Get ₹999 credit on a full bottle",
      addSet: "Add Set",
      scentsCountSuffix: "scents",
      savePrefix: "Save",
      trustAlcoholFree: "Alcohol-free",
      trustHandBlended: "Hand-blended in Mumbai",
      trustCrueltyFree: "Cruelty-free",
      trustCod: "COD available",
      verifiedBuyer: "Verified buyer",
      estimatedToPrefix: "Estimated delivery",
      toCity: "to",
      byDate: "by",
    },
    pdpTags: {
      "Daily Wear": "Daily Wear",
      "Monsoon Evenings": "Monsoon Evenings",
      "Daytime Weddings": "Daytime Weddings",
      "Sensitive Skin": "Sensitive Skin",
      "Close-Skin Wear": "Close-Skin Wear",
      "Daily Ritual": "Daily Ritual",
      Evenings: "Evenings",
      Gifting: "Gifting",
    },
    pdpSillage: {
      Intimate: "Intimate",
      "Soft & Airy": "Soft & Airy",
      Moderate: "Moderate",
      Strong: "Strong",
    },
  },
  hi: {
    announcementDesktop: `${formatINR(FREE_SHIPPING_THRESHOLD)} से ऊपर मुफ़्त शिपिंग · कैश ऑन डिलीवरी उपलब्ध · सभी कर सहित`,
    announcementMobile: `${formatINR(FREE_SHIPPING_THRESHOLD)} से ऊपर मुफ़्त शिपिंग · COD उपलब्ध`,
    nav: {
      shop: "शॉप",
      attars: "अत्तर",
      discoverySet: "डिस्कवरी सेट",
      quiz: "क्विज़",
      wishlist: "पसंद",
      gifting: "गिफ़्टिंग",
      ingredients: "हमारी सामग्री",
    },
    searchPlaceholder: "खुशबू, नोट्स या अत्तर खोजें…",
    hero: {
      pill: "हस्त-निर्मित वनस्पति इत्र",
      title: "भारत की सुगंध, सहेजकर बोतल में।",
      subtitle:
        "मोगरा, गुलाब, चंदन और खस से बने हल्के, यूनिसेक्स इत्र और अल्कोहल-मुक्त अत्तर—भारतीय मौसम के लिए रचे गए।",
      ctaPrimary: "खुशबू देखें",
      ctaSecondary: "अपनी सिग्नेचर सुगंध खोजें",
      ctaDiscovery: "6 × 5 ml डिस्कवरी सेट आज़माएं →",
      floatingChip: "अल्कोहल-मुक्त · मुंबई में हस्त-निर्मित",
      ratingSuffix: "2,000+ खुश ग्राहकों से",
      trustItems: [
        "अल्कोहल-मुक्त अत्तर",
        "मुंबई में हस्त-निर्मित",
        `${formatINR(FREE_SHIPPING_THRESHOLD)} से ऊपर मुफ़्त शिपिंग`,
        "COD उपलब्ध",
      ],
    },
    pickedForYou: {
      eyebrow: "आपकी पसंद के अनुसार",
      title: "आपके लिए चुने गए",
      updatePrefs: "पसंद बदलें",
      takeQuiz: "सुगंध क्विज़ लें",
      badge: "आपके लिए",
    },
    homeSections: {
      discoverySteps: "आज़माएं → पसंदीदा चुनें → ₹999 क्रेडिट पाएं",
      giftingTitle: "अपना उत्सव गिफ़्ट बॉक्स बनाएं",
      giftingTags: ["दिवाली", "रक्षाबंधन", "शादी"],
      farmEyebrow: "खेत से बोतल तक",
      farmTitle: "फसल से आपकी शेल्फ़ तक तीन सधे हुए कदम",
      farmSteps: [
        {
          title: "उगाना",
          desc: "मदुरै का ताज़ा मोगरा, पाम्पोर का केसर और उत्तर भारत की जंगली खस जड़ें।",
        },
        {
          title: "आसवन",
          desc: "तांबे के देग-भपका में धीमा जल-आसवन, बिना किसी सिंथेटिक रसायन के शुद्ध चंदन तेल में।",
        },
        {
          title: "बोतलीकरण",
          desc: "60 दिनों तक ठंडा विश्राम और मुंबई में छोटे बैच में हाथ से पैकिंग।",
        },
      ],
      exploreIngredients: "सभी सामग्री देखें →",
      quizBandEyebrow: "3 आसान सवाल",
      quizBandTitle: "कहाँ से शुरू करें? सुगंध क्विज़ लें",
      quizBandDesc:
        "अपने मूड, मौसम और पसंदीदा नोट्स पर 3 छोटे सवालों के जवाब दें और 3 सटीक सुगंध पाएं।",
      quizBandCta: "सुगंध क्विज़ लें →",
      faqTitle: "अक्सर पूछे जाने वाले प्रश्न",
      faqItems: [
        {
          q: "क्या आपके अत्तर वास्तव में अल्कोहल-मुक्त हैं?",
          a: "हाँ। इत्रिका के हर अत्तर को शुद्ध मैसूर चंदन तेल में तैयार किया जाता है, जिसमें बिल्कुल अल्कोहल नहीं होता।",
        },
        {
          q: "₹999 डिस्कवरी सेट क्रेडिट कैसे काम करता है?",
          a: "₹999 में 6 × 5 ml डिस्कवरी सेट ऑर्डर करें और अपनी अगली पूरी बोतल पर ₹999 का क्रेडिट पाएं।",
        },
        {
          q: "पूरे भारत में डिलीवरी में कितना समय लगता है?",
          a: "मेट्रो शहरों में 2–3 दिन और बाकी भारत में 4–6 दिन। ₹999 से ऊपर शिपिंग मुफ़्त है।",
        },
        {
          q: "क्या ऑर्डर करने के लिए खाता बनाना ज़रूरी है?",
          a: "बिल्कुल नहीं। इत्रिका पूरी तरह गेस्ट-ओनली है—ऑर्डर आईडी और फ़ोन नंबर से कभी भी ट्रैक करें।",
        },
      ],
    },
    whatsappUs: "व्हाट्सएप करें",
    badges: {
      bestseller: "बेस्टसेलर",
      new: "नया",
      soldOut: "स्टॉक समाप्त",
      notifyMe: "सूचित करें",
      onlyLeftPrefix: "केवल",
      onlyLeftSuffix: "शेष",
      addShort: "जोड़ें",
    },
    categoryLabels: {
      Floral: "फ्लोरल",
      Woody: "वुडी",
      Fresh: "फ़्रेश",
      Spicy: "मसालेदार",
      Gourmand: "गोरमैंड",
      "Rose & Oud": "रोज़ और ऊद",
      "Attar · Alcohol-Free": "अत्तर · अल्कोहल-मुक्त",
      Sampler: "सैम्पलर",
    },
    scentFamilies: {
      title: "सुगंध परिवार से चुनें",
      subtitle: "ताज़ा फूलों से लेकर मसालेदार लकड़ी तक, छह अनूठे वनस्पति मूड।",
      viewAll: "सभी देखें",
    },
    bestSellers: {
      title: "लोकप्रिय सुगंध",
      subtitle: "पूरे भारत में पसंद किए गए, छोटे बैच में तैयार।",
      viewAll: "सभी देखें",
      inclTaxes: "सभी कर सहित",
      addToBag: "बैग में जोड़ें",
      added: "जोड़ा गया ✓",
      soldOut: "स्टॉक समाप्त",
      addedToast: "बैग में जोड़ा गया",
    },
    quizCard: {
      eyebrow: "2-मिनट सुगंध क्विज़",
      title: "अपनी सिग्नेचर सुगंध खोजें",
      description:
        "मौसम, मूड और पसंदीदा नोट्स पर चार सरल सवालों के जवाब दें और पाएं तीन सटीक सुझाव।",
      cta: "क्विज़ शुरू करें →",
    },
    discoveryCard: {
      eyebrow: "6 × 5 ML सैंपल",
      title: "द डिस्कवरी सेट",
      description:
        "पूरी बोतल लेने से पहले घर पर छहों सुगंध आज़माएं: Mogra Mist, Gulab Dusk, Chandan Noon, Khus Rain, Kesar Nights और Elaichi Chai।",
      cta: "सेट ऑर्डर करें",
      mobileCta: "डिस्कवरी सेट जोड़ें",
    },
    giftingBanner: {
      eyebrow: "क्यूरेटेड गिफ़्ट बॉक्स",
      title: "उत्सव के उपहार, लिनेन और स्नेह में लिपटे",
      description:
        "दिवाली, रक्षाबंधन और पारिवारिक उत्सवों के लिए हाथ से बुने लिनेन में सजे विशेष सुगंध उपहार।",
      chips: ["दिवाली हैम्पर्स", "रक्षाबंधन", "वेडिंग फ़ेवर्स"],
      cta: "गिफ़्ट सेट देखें",
    },
    craftStory: {
      eyebrow: "कन्नौज से सीधे आप तक",
      title: "कन्नौज की भट्ठियों से आपकी शेल्फ़ तक",
      description:
        "हम कन्नौज के पारंपरिक कारीगरों और मालाबार के मसाला उत्पादकों के साथ सीधे काम करते हैं ताकि हर फूल और जड़ की शुद्ध सुगंध सुरक्षित रहे।",
      stats: [
        { title: "मोगरा", subtitle: "मदुरै से ताज़ा चुना हुआ" },
        { title: "केसर", subtitle: "पाम्पोर, कश्मीर" },
        { title: "खस", subtitle: "उत्तर भारत की जड़ें" },
      ],
    },
    ingredientsPage: {
      processEyebrow: "प्रक्रिया",
      processTitle: "फसल से बोतल तक",
      processSteps: [
        {
          title: "फसल",
          desc: "भोर में चुना मोगरा, गुलाब, जड़ें और मसाले—जब सुगंध सबसे गहरी होती है, मदुरै, पुष्कर, पाम्पोर और मालाबार से।",
        },
        {
          title: "तांबे के देग में जल-आसवन",
          desc: "फूल और जड़ें कन्नौज की धीमी देग-भपका विधि से आसवित होती हैं, बिना किसी सिंथेटिक शॉर्टकट के।",
        },
        {
          title: "विश्राम",
          desc: "आसवन को 60 दिनों तक ठंडा रखा जाता है ताकि फूलों और राल की सुगंध बैठे और गोल हो जाए।",
        },
        {
          title: "बोतलीकरण",
          desc: "मुंबई में छोटे बैच हाथ से भरे जाते हैं, भारतीय मौसम के लिए सील करके।",
        },
      ],
      shopWithThis: "इस सामग्री वाली सुगंध देखें",
    },
    reviews: {
      title: "हमारे समुदाय के अनुभव",
    },
    trustStrip: [
      "100% वनस्पति अर्क",
      "IFRA-सुरक्षित मिश्रण",
      "क्रूरता-मुक्त",
      "छोटे बैच की कारीगरी",
    ],
    newsletter: {
      placeholder: "नए सीज़न और सुगंध की जानकारी के लिए ईमेल",
      cta: "सदस्य बनें",
      consent: "कोई स्पैम नहीं। केवल नई फसल और सीमित बैच की सूचना।",
      emptyError: "कृपया अपना ईमेल पता दर्ज करें।",
      invalidError: "कृपया एक मान्य ईमेल पता दर्ज करें।",
      success: "धन्यवाद — अगली सूचना के लिए आपका नाम जुड़ गया है।",
    },
    footer: {
      blurb:
        "भारत की सुगंध, सहेजकर बोतल में। हमेशा गेस्ट चेकआउट — किसी खाते की आवश्यकता नहीं।",
      shopTitle: "शॉप",
      careTitle: "ग्राहक सेवा",
      policiesTitle: "नीतियाँ",
      links: {
        trackOrder: "ऑर्डर ट्रैक करें",
        shipping: "शिपिंग और रिटर्न",
        faq: "सामान्य प्रश्न",
        contact: "संपर्क करें",
        privacy: "गोपनीयता नीति",
        terms: "नियम और शर्तें",
        refunds: "रिफ़ंड नीति",
        grievance: "शिकायत अधिकारी",
        ourStory: "हमारी कहानी",
      },
      copyright: "सर्वाधिकार सुरक्षित।",
      backToTop: "ऊपर जाएं ↑",
      newsletterSuccess: "धन्यवाद! 10% कोड के लिए अपना इनबॉक्स देखें।",
      trustItems: [
        "100% शुद्ध वनस्पति",
        "₹999+ पर मुफ़्त शिपिंग",
        "14-दिन आसान रिटर्न",
        "सुरक्षित भुगतान",
      ],
    },
    pdp: {
      home: "होम",
      unisex: "यूनिसेक्स",
      reviewsCountSuffix: "समीक्षाएं",
      inclTaxes: "सभी कर सहित",
      selectSize: "आकार चुनें",
      soldOut: "स्टॉक समाप्त",
      notifyMe: "सूचित करें",
      addToBag: "बैग में जोड़ें",
      added: "जोड़ा गया ✓",
      perfectForLabel: "उपयुक्त अवसर:",
      giftWrapTitle: "लिनेन गिफ़्ट रैप और हस्तलिखित कार्ड जोड़ें",
      giftWrapSub: "निःशुल्क · अपना संदेश लिखें",
      freeLabel: "निःशुल्क",
      giftNotePlaceholder: "प्राप्तकर्ता के लिए एक छोटा संदेश लिखें…",
      ingredientsTitle: "सामग्री और कारीगरी",
      shippingTitle: "शिपिंग और आसान रिटर्न",
      shippingBody:
        "₹999 से अधिक के ऑर्डर पर पूरे भारत में मुफ़्त शिपिंग (₹999 से कम पर ₹99)। कैश ऑन डिलीवरी उपलब्ध। बिना खुली बोतलें 14 दिनों के भीतर वापस की जा सकती हैं।",
      customerReviews: "ग्राहक समीक्षाएं",
      writeReview: "समीक्षा लिखें",
      viewAllReviews: "सभी समीक्षाएं देखें",
      youMayAlsoLike: "आपको यह भी पसंद आ सकता है",
      layeringEyebrow: "सुगंध लेयरिंग अनुष्ठान",
      layeringTitlePrefix: "जोड़ी बनाएं",
      layeringWith: "चंदन नून अत्तर के साथ",
      layeringDesc:
        "कलाई पर 10 ml चंदन नून तेल लगाएं, फिर 12 घंटे की गर्माहट के लिए कॉलर पर मिस्ट करें।",
      layeringMobileTitle: "+ चंदन नून अत्तर",
      addDuo: "डुओ जोड़ें",
      duoAdded: "डुओ जोड़ा गया ✓",
      deliveryCheckTitle: "डिलीवरी और COD उपलब्धता जांचें",
      deliveryTo: "डिलीवरी पिनकोड",
      arrives: "अनुमानित डिलीवरी",
      estimatedBy: "अनुमानित डिलीवरी:",
      freeAndCod: "मुफ़्त शिपिंग और COD उपलब्ध",
      codUnavailable: "मुफ़्त शिपिंग · इस पिनकोड पर COD उपलब्ध नहीं",
      deliveryUnavailable: "इस पिनकोड पर डिलीवरी उपलब्ध नहीं है",
      invalidPin: "कृपया मान्य 6-अंकीय भारतीय पिनकोड दर्ज करें।",
      check: "जांचें",
      checking: "जांच रहे हैं…",
      change: "बदलें",
      changePinTitle: "डिलीवरी पिनकोड बदलें",
      apply: "लागू करें",
      notesPyramidTitle: "सुगंध नोट्स पिरामिड",
      notesPyramidMobileTitle: "नोट्स पिरामिड",
      top: "टॉप",
      heart: "हार्ट",
      base: "बेस",
      longevity: "टिकाव",
      sillage: "प्रसार",
      longevityTooltip: "त्वचा पर सुगंध कितने समय तक टिकी रहती है।",
      sillageTooltip: "आपके चारों ओर सुगंध का प्रसार कितना रहता है।",
      hoursSuffix: "घंटे",
      wearSuffix: "टिकाव",
      noReviews: "अभी तक कोई समीक्षा नहीं है।",
      backAria: "वापस जाएं",
      blushLinenBox: "ब्लश लिनेन बॉक्स",
      withCottonRibbon: "सूती रिबन के साथ",
      lavenderMistBox: "लैवेंडर मिस्ट बॉक्स",
      withPressedJasmine: "चमेली कार्ड के साथ",
      handwrittenMessageLabel: "हस्तलिखित उपहार संदेश",
      defaultGiftMessage: "शांत सुबह और ताज़ा मोगरे की महक से भरी उज्ज्वल शुभकामनाएं।",
      buildFullGiftBox: "पूरा गिफ़्ट बॉक्स बनाएं",
      viewAllScents: "सभी सुगंध देखें",
      shopByScentFamily: "सुगंध परिवार से चुनें",
      floralTitle: "फ्लोरल",
      floralSub: "मोगरा और गुलाब",
      woodyTitle: "वुडी",
      woodySub: "चंदन और ऊद",
      pureAttarTitle: "शुद्ध अत्तर",
      pureAttarSub: "10 ml ₹799 से शुरू",
      discoveryBannerMeta: "6 × 5 ml शीशियाँ · ₹999",
      discoveryBannerTitle: "द डिस्कवरी सेट",
      discoveryBannerDesc:
        "पूरी बोतल चुनने से पहले घर पर छहों भारतीय सिग्नेचर सुगंध आज़माएं।",
      discoveryBannerSteps:
        "6 शीशियाँ आज़माएं → अपनी पसंदीदा चुनें → पूरी बोतल पर ₹999 क्रेडिट पाएं",
      addSet: "सेट जोड़ें",
      scentsCountSuffix: "सुगंध",
      savePrefix: "बचाएं",
      trustAlcoholFree: "अल्कोहल-मुक्त",
      trustHandBlended: "मुंबई में हस्त-निर्मित",
      trustCrueltyFree: "क्रूरता-मुक्त",
      trustCod: "COD उपलब्ध",
      verifiedBuyer: "सत्यापित खरीदार",
      estimatedToPrefix: "अनुमानित डिलीवरी",
      toCity: "शहर",
      byDate: "तारीख़",
    },
    pdpTags: {
      "Daily Wear": "दैनिक उपयोग",
      "Monsoon Evenings": "मानसून की शामें",
      "Daytime Weddings": "दिन के विवाह समारोह",
      "Sensitive Skin": "संवेदनशील त्वचा",
      "Close-Skin Wear": "त्वचा के करीब सुगंध",
      "Daily Ritual": "दैनिक दिनचर्या",
      Evenings: "शाम के समय",
      Gifting: "उपहार के लिए",
    },
    pdpSillage: {
      Intimate: "कोमल (त्वचा के करीब)",
      "Soft & Airy": "हल्का और हवादार",
      Moderate: "संतुलित",
      Strong: "तीव्र और गहरा",
    },
  },
};
