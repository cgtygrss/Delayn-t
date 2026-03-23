/**
 * Delayn't - Discover Section Data
 * Content for Meditation, Explore the World, Study, and Career sections
 */

// ===========================================
// COUNTRIES DATA - Explore the World
// ===========================================

export interface Country {
  id: string;
  name: string;
  flag: string;
  capital: string;
  language: string;
  currency: string;
  description: string;
  famousFor: string[];
  placesToVisit: PlaceToVisit[];
  foodsToTry: FoodItem[];
  culturalTips: string[];
  bestTimeToVisit: string;
  averageBudget: string;
}

export interface PlaceToVisit {
  name: string;
  description: string;
  type: 'landmark' | 'nature' | 'city' | 'beach' | 'museum' | 'historical';
}

export interface FoodItem {
  name: string;
  description: string;
  isVegetarian: boolean;
}

export const COUNTRIES: Country[] = [
  {
    id: 'turkey',
    name: 'Turkey',
    flag: '🇹🇷',
    capital: 'Ankara',
    language: 'Turkish',
    currency: 'Turkish Lira (₺)',
    description: 'Where East meets West - a land of ancient history, stunning landscapes, and incredible hospitality.',
    famousFor: [
      'Hagia Sophia & Blue Mosque',
      'Cappadocia hot air balloons',
      'Turkish cuisine & kebabs',
      'Grand Bazaar shopping',
      'Turkish baths (hammam)',
      'Whirling dervishes',
      'Turkish tea & coffee culture'
    ],
    placesToVisit: [
      { name: 'Istanbul', description: 'The magical city spanning two continents with Hagia Sophia, Blue Mosque, and the Grand Bazaar', type: 'city' },
      { name: 'Cappadocia', description: 'Surreal landscape of fairy chimneys, cave hotels, and magical hot air balloon rides', type: 'nature' },
      { name: 'Pamukkale', description: 'Stunning white travertine terraces and ancient Roman ruins of Hierapolis', type: 'nature' },
      { name: 'Ephesus', description: 'One of the best-preserved ancient cities with the Library of Celsus', type: 'historical' },
      { name: 'Antalya', description: 'Beautiful Mediterranean beaches and the charming old town Kaleiçi', type: 'beach' },
      { name: 'Bodrum', description: 'Aegean paradise with crystal waters, ancient castle, and vibrant nightlife', type: 'beach' }
    ],
    foodsToTry: [
      { name: 'Kebab varieties', description: 'İskender, Adana, Urfa - each region has its special kebab', isVegetarian: false },
      { name: 'Turkish Breakfast', description: 'Lavish spread with cheeses, olives, eggs, honey, and fresh bread', isVegetarian: true },
      { name: 'Baklava', description: 'Layers of filo pastry with pistachios or walnuts soaked in syrup', isVegetarian: true },
      { name: 'Lahmacun', description: 'Thin crispy flatbread topped with minced meat and herbs', isVegetarian: false },
      { name: 'Mantı', description: 'Turkish dumplings served with yogurt and garlic sauce', isVegetarian: false },
      { name: 'Simit', description: 'Circular bread covered in sesame seeds - perfect street snack', isVegetarian: true },
      { name: 'Turkish Delight', description: 'Sweet confection in many flavors - rose, pistachio, pomegranate', isVegetarian: true }
    ],
    culturalTips: [
      'Remove shoes when entering homes',
      'Tea is a symbol of hospitality - never refuse!',
      'Bargaining is expected at bazaars',
      'Dress modestly when visiting mosques',
      'Turks are very hospitable - embrace it!'
    ],
    bestTimeToVisit: 'April to May or September to November',
    averageBudget: '$50-100/day'
  },
  {
    id: 'japan',
    name: 'Japan',
    flag: '🇯🇵',
    capital: 'Tokyo',
    language: 'Japanese',
    currency: 'Japanese Yen (¥)',
    description: 'A fascinating blend of ancient traditions and cutting-edge technology in the Land of the Rising Sun.',
    famousFor: [
      'Cherry blossoms (Sakura)',
      'Ancient temples & shrines',
      'Mount Fuji',
      'Sushi & ramen',
      'Anime & manga culture',
      'Bullet trains (Shinkansen)',
      'Traditional tea ceremonies'
    ],
    placesToVisit: [
      { name: 'Tokyo', description: 'Ultra-modern metropolis with ancient temples, neon lights, and incredible food', type: 'city' },
      { name: 'Kyoto', description: 'Cultural heart of Japan with thousands of temples, geishas, and bamboo forests', type: 'historical' },
      { name: 'Mount Fuji', description: 'Iconic sacred mountain and UNESCO World Heritage Site', type: 'nature' },
      { name: 'Osaka', description: 'Japan\'s kitchen - famous for street food and vibrant nightlife', type: 'city' },
      { name: 'Hiroshima', description: 'Peace Memorial Park and the resilient spirit of the city', type: 'historical' },
      { name: 'Nara', description: 'Ancient capital with friendly deer roaming freely among temples', type: 'historical' }
    ],
    foodsToTry: [
      { name: 'Sushi', description: 'Fresh raw fish on seasoned rice - an art form in Japan', isVegetarian: false },
      { name: 'Ramen', description: 'Hearty noodle soup with various regional styles', isVegetarian: false },
      { name: 'Tempura', description: 'Light, crispy battered and fried vegetables or seafood', isVegetarian: true },
      { name: 'Okonomiyaki', description: 'Savory pancake filled with various ingredients', isVegetarian: true },
      { name: 'Matcha desserts', description: 'Green tea flavored sweets and ice cream', isVegetarian: true },
      { name: 'Wagyu beef', description: 'Premium marbled beef that melts in your mouth', isVegetarian: false }
    ],
    culturalTips: [
      'Bow when greeting people',
      'Remove shoes before entering homes and some restaurants',
      'Don\'t tip - it can be considered rude',
      'Be quiet on public transport',
      'Learn basic phrases: Arigatou (thank you), Sumimasen (excuse me)'
    ],
    bestTimeToVisit: 'March to May (cherry blossoms) or October to November (autumn colors)',
    averageBudget: '$100-150/day'
  },
  {
    id: 'italy',
    name: 'Italy',
    flag: '🇮🇹',
    capital: 'Rome',
    language: 'Italian',
    currency: 'Euro (€)',
    description: 'The birthplace of the Renaissance, offering unparalleled art, history, and the world\'s best cuisine.',
    famousFor: [
      'Ancient Roman ruins',
      'Renaissance art',
      'Pizza & pasta',
      'Fashion (Milan)',
      'Venice canals',
      'Tuscan countryside',
      'Espresso culture'
    ],
    placesToVisit: [
      { name: 'Rome', description: 'The Eternal City with Colosseum, Vatican, and ancient ruins everywhere', type: 'historical' },
      { name: 'Florence', description: 'Renaissance masterpiece with Uffizi Gallery and Duomo', type: 'city' },
      { name: 'Venice', description: 'Magical city of canals, gondolas, and St. Mark\'s Square', type: 'city' },
      { name: 'Amalfi Coast', description: 'Stunning Mediterranean coastline with colorful cliffside villages', type: 'beach' },
      { name: 'Tuscany', description: 'Rolling hills, vineyards, and charming medieval towns', type: 'nature' },
      { name: 'Cinque Terre', description: 'Five picturesque coastal villages connected by hiking trails', type: 'nature' }
    ],
    foodsToTry: [
      { name: 'Pizza Napoletana', description: 'The original pizza from Naples - simple and perfect', isVegetarian: true },
      { name: 'Fresh pasta', description: 'Each region has its specialty - carbonara, bolognese, pesto', isVegetarian: true },
      { name: 'Gelato', description: 'Italian ice cream that\'s creamier and more flavorful', isVegetarian: true },
      { name: 'Risotto', description: 'Creamy rice dish - try it in Milan', isVegetarian: true },
      { name: 'Tiramisu', description: 'Coffee-soaked ladyfingers with mascarpone cream', isVegetarian: true },
      { name: 'Aperitivo', description: 'Pre-dinner drinks with snacks - a social ritual', isVegetarian: true }
    ],
    culturalTips: [
      'Dinner is late (8-9 PM) - embrace the leisurely pace',
      'Don\'t order cappuccino after 11 AM',
      'Cover shoulders and knees in churches',
      'Learn to say "Ciao" and "Grazie"',
      'Enjoy the passeggiata (evening stroll)'
    ],
    bestTimeToVisit: 'April to June or September to October',
    averageBudget: '$80-120/day'
  },
  {
    id: 'france',
    name: 'France',
    flag: '🇫🇷',
    capital: 'Paris',
    language: 'French',
    currency: 'Euro (€)',
    description: 'The country of romance, art, wine, and unmatched culinary excellence.',
    famousFor: [
      'Eiffel Tower',
      'Louvre Museum',
      'French cuisine & wine',
      'Fashion & luxury brands',
      'Lavender fields of Provence',
      'French Riviera beaches',
      'Palace of Versailles'
    ],
    placesToVisit: [
      { name: 'Paris', description: 'City of Light with Eiffel Tower, Louvre, and charming neighborhoods', type: 'city' },
      { name: 'French Riviera', description: 'Glamorous coastline including Nice, Cannes, and Monaco', type: 'beach' },
      { name: 'Provence', description: 'Lavender fields, hilltop villages, and Mediterranean lifestyle', type: 'nature' },
      { name: 'Loire Valley', description: 'Fairy-tale castles and excellent wine regions', type: 'historical' },
      { name: 'Mont Saint-Michel', description: 'Magical island abbey rising from the sea', type: 'landmark' },
      { name: 'Bordeaux', description: 'World-renowned wine capital with beautiful architecture', type: 'city' }
    ],
    foodsToTry: [
      { name: 'Croissant', description: 'Flaky, buttery pastry - essential for breakfast', isVegetarian: true },
      { name: 'Coq au Vin', description: 'Chicken braised in wine with mushrooms', isVegetarian: false },
      { name: 'French cheeses', description: 'Brie, Camembert, Roquefort - hundreds to try', isVegetarian: true },
      { name: 'Crêpes', description: 'Thin pancakes - sweet or savory', isVegetarian: true },
      { name: 'Macarons', description: 'Colorful almond meringue cookies with various fillings', isVegetarian: true },
      { name: 'Escargot', description: 'Snails in garlic butter - a French delicacy', isVegetarian: false }
    ],
    culturalTips: [
      'Always say "Bonjour" when entering a shop',
      'Lunch is important - don\'t rush it',
      'Learn basic French - locals appreciate the effort',
      'Dress well - the French value style',
      'Don\'t ask for ketchup with your food!'
    ],
    bestTimeToVisit: 'April to June or September to October',
    averageBudget: '$100-150/day'
  },
  {
    id: 'spain',
    name: 'Spain',
    flag: '🇪🇸',
    capital: 'Madrid',
    language: 'Spanish',
    currency: 'Euro (€)',
    description: 'A passionate country of flamenco, fiestas, and a rich artistic heritage.',
    famousFor: [
      'Flamenco dancing',
      'Tapas culture',
      'Gaudí architecture',
      'Beautiful beaches',
      'La Tomatina festival',
      'Running of the bulls',
      'Siesta tradition'
    ],
    placesToVisit: [
      { name: 'Barcelona', description: 'Gaudí\'s masterpieces, beaches, and vibrant culture', type: 'city' },
      { name: 'Madrid', description: 'World-class museums, Royal Palace, and lively nightlife', type: 'city' },
      { name: 'Seville', description: 'Flamenco heartland with stunning Moorish architecture', type: 'historical' },
      { name: 'Granada', description: 'The magnificent Alhambra palace and Moorish heritage', type: 'historical' },
      { name: 'Ibiza', description: 'World-famous party island with beautiful beaches', type: 'beach' },
      { name: 'San Sebastián', description: 'Culinary capital with pintxos bars and gorgeous bay', type: 'beach' }
    ],
    foodsToTry: [
      { name: 'Tapas', description: 'Small plates meant for sharing - a social way to eat', isVegetarian: true },
      { name: 'Paella', description: 'Saffron rice dish with seafood or meat from Valencia', isVegetarian: false },
      { name: 'Jamón ibérico', description: 'Premium cured ham - Spain\'s pride', isVegetarian: false },
      { name: 'Gazpacho', description: 'Cold tomato soup perfect for hot summers', isVegetarian: true },
      { name: 'Churros con chocolate', description: 'Fried dough with thick hot chocolate for dipping', isVegetarian: true },
      { name: 'Sangria', description: 'Red wine punch with fruits - refreshing!', isVegetarian: true }
    ],
    culturalTips: [
      'Embrace the late schedule - dinner at 9-10 PM is normal',
      'Siesta is real - many shops close 2-5 PM',
      'Spaniards are warm and love to talk',
      'Learn "Hola" and "Gracias"',
      'Don\'t rush - enjoy the moment'
    ],
    bestTimeToVisit: 'April to June or September to October',
    averageBudget: '$70-100/day'
  },
  {
    id: 'greece',
    name: 'Greece',
    flag: '🇬🇷',
    capital: 'Athens',
    language: 'Greek',
    currency: 'Euro (€)',
    description: 'The cradle of Western civilization with ancient ruins, stunning islands, and Mediterranean charm.',
    famousFor: [
      'Ancient Greek ruins',
      'Santorini sunsets',
      'Greek mythology',
      'Mediterranean cuisine',
      'Island hopping',
      'Olive oil & feta cheese',
      'Hospitality (philoxenia)'
    ],
    placesToVisit: [
      { name: 'Athens', description: 'Ancient Acropolis, Parthenon, and vibrant modern neighborhoods', type: 'historical' },
      { name: 'Santorini', description: 'Iconic white-washed buildings and spectacular sunsets', type: 'beach' },
      { name: 'Mykonos', description: 'Cosmopolitan island with windmills and beach clubs', type: 'beach' },
      { name: 'Crete', description: 'Largest island with Minoan ruins and beautiful beaches', type: 'beach' },
      { name: 'Meteora', description: 'Monasteries perched on dramatic rock pillars', type: 'landmark' },
      { name: 'Delphi', description: 'Ancient sanctuary of Apollo in stunning mountain setting', type: 'historical' }
    ],
    foodsToTry: [
      { name: 'Moussaka', description: 'Layered eggplant and meat casserole with béchamel', isVegetarian: false },
      { name: 'Souvlaki', description: 'Grilled meat skewers - the Greek fast food', isVegetarian: false },
      { name: 'Greek salad', description: 'Tomatoes, cucumbers, olives, feta - simple perfection', isVegetarian: true },
      { name: 'Tzatziki', description: 'Creamy yogurt dip with cucumber and garlic', isVegetarian: true },
      { name: 'Baklava', description: 'Sweet pastry with nuts and honey syrup', isVegetarian: true },
      { name: 'Fresh seafood', description: 'Grilled octopus, calamari, and fish by the sea', isVegetarian: false }
    ],
    culturalTips: [
      'Greeks love to share food - expect generous portions',
      'Opa! is said during celebrations',
      'Afternoon nap (mesimeri) is common',
      'Learn "Yia sou" (hello) and "Efharisto" (thank you)',
      'Bargaining is acceptable at markets'
    ],
    bestTimeToVisit: 'May to June or September to October',
    averageBudget: '$70-100/day'
  },
  {
    id: 'usa',
    name: 'United States',
    flag: '🇺🇸',
    capital: 'Washington D.C.',
    language: 'English',
    currency: 'US Dollar ($)',
    description: 'A vast land of diversity - from bustling cities to stunning national parks and everything in between.',
    famousFor: [
      'Statue of Liberty',
      'Grand Canyon',
      'Hollywood & movies',
      'Jazz & blues music',
      'National parks',
      'Diverse food scene',
      'Road trip culture'
    ],
    placesToVisit: [
      { name: 'New York City', description: 'The city that never sleeps - Times Square, Central Park, Broadway', type: 'city' },
      { name: 'Grand Canyon', description: 'Awe-inspiring natural wonder carved by the Colorado River', type: 'nature' },
      { name: 'Los Angeles', description: 'Hollywood, beaches, and entertainment capital', type: 'city' },
      { name: 'San Francisco', description: 'Golden Gate Bridge, cable cars, and tech hub', type: 'city' },
      { name: 'Las Vegas', description: 'Entertainment capital with casinos and shows', type: 'city' },
      { name: 'Yellowstone', description: 'First national park with geysers and wildlife', type: 'nature' }
    ],
    foodsToTry: [
      { name: 'Burger', description: 'American classic - try regional variations', isVegetarian: false },
      { name: 'BBQ', description: 'Slow-smoked meats - each region has its style', isVegetarian: false },
      { name: 'New York pizza', description: 'Large foldable slices with thin crust', isVegetarian: true },
      { name: 'Tex-Mex', description: 'Tacos, burritos, and nachos fusion cuisine', isVegetarian: true },
      { name: 'Clam chowder', description: 'Creamy soup from New England', isVegetarian: false },
      { name: 'Apple pie', description: 'As American as it gets - classic dessert', isVegetarian: true }
    ],
    culturalTips: [
      'Tipping is expected (15-20%)',
      'Distances are huge - plan accordingly',
      'Americans are friendly and talkative',
      'Tax is added at checkout (not included in price)',
      'Free refills are common at restaurants'
    ],
    bestTimeToVisit: 'Depends on region - generally spring or fall',
    averageBudget: '$100-200/day'
  },
  {
    id: 'thailand',
    name: 'Thailand',
    flag: '🇹🇭',
    capital: 'Bangkok',
    language: 'Thai',
    currency: 'Thai Baht (฿)',
    description: 'The Land of Smiles offers ancient temples, tropical beaches, and some of the world\'s best street food.',
    famousFor: [
      'Buddhist temples',
      'Thai massage',
      'Street food',
      'Tropical islands',
      'Elephant sanctuaries',
      'Muay Thai boxing',
      'Full Moon parties'
    ],
    placesToVisit: [
      { name: 'Bangkok', description: 'Vibrant capital with grand temples, markets, and incredible food', type: 'city' },
      { name: 'Chiang Mai', description: 'Cultural hub with temples, night markets, and elephant sanctuaries', type: 'city' },
      { name: 'Phuket', description: 'Popular beach destination with crystal-clear waters', type: 'beach' },
      { name: 'Krabi', description: 'Stunning limestone cliffs and island-hopping adventures', type: 'beach' },
      { name: 'Koh Samui', description: 'Tropical island with palm-fringed beaches', type: 'beach' },
      { name: 'Ayutthaya', description: 'Ancient temple ruins of the former capital', type: 'historical' }
    ],
    foodsToTry: [
      { name: 'Pad Thai', description: 'Stir-fried rice noodles with shrimp and peanuts', isVegetarian: false },
      { name: 'Tom Yum Goong', description: 'Spicy and sour shrimp soup', isVegetarian: false },
      { name: 'Green Curry', description: 'Aromatic coconut curry with Thai basil', isVegetarian: true },
      { name: 'Mango Sticky Rice', description: 'Sweet dessert with coconut cream', isVegetarian: true },
      { name: 'Som Tam', description: 'Spicy green papaya salad', isVegetarian: true },
      { name: 'Street food', description: 'Night markets offer endless delicious options', isVegetarian: true }
    ],
    culturalTips: [
      'Remove shoes before entering temples and homes',
      'Don\'t touch people\'s heads - it\'s sacred',
      'Respect the royal family',
      'Wai greeting (palms together) shows respect',
      'Dress modestly at temples (cover shoulders and knees)'
    ],
    bestTimeToVisit: 'November to February (dry season)',
    averageBudget: '$30-50/day'
  },
  {
    id: 'australia',
    name: 'Australia',
    flag: '🇦🇺',
    capital: 'Canberra',
    language: 'English',
    currency: 'Australian Dollar (A$)',
    description: 'A land of unique wildlife, stunning beaches, the Outback, and the Great Barrier Reef.',
    famousFor: [
      'Great Barrier Reef',
      'Sydney Opera House',
      'Unique wildlife (kangaroos, koalas)',
      'Uluru (Ayers Rock)',
      'Beautiful beaches',
      'Surfing culture',
      'Laid-back lifestyle'
    ],
    placesToVisit: [
      { name: 'Sydney', description: 'Iconic harbor city with Opera House and Bondi Beach', type: 'city' },
      { name: 'Great Barrier Reef', description: 'World\'s largest coral reef system - a diving paradise', type: 'nature' },
      { name: 'Melbourne', description: 'Cultural capital with coffee, street art, and sports', type: 'city' },
      { name: 'Uluru', description: 'Sacred red rock in the heart of the Outback', type: 'landmark' },
      { name: 'Great Ocean Road', description: 'Scenic coastal drive with the Twelve Apostles', type: 'nature' },
      { name: 'Cairns', description: 'Gateway to the reef and tropical rainforests', type: 'nature' }
    ],
    foodsToTry: [
      { name: 'Vegemite on toast', description: 'Aussie breakfast spread - an acquired taste!', isVegetarian: true },
      { name: 'Meat pie', description: 'Classic Australian comfort food', isVegetarian: false },
      { name: 'Barramundi', description: 'Popular Australian fish - grilled or fried', isVegetarian: false },
      { name: 'Lamington', description: 'Sponge cake covered in chocolate and coconut', isVegetarian: true },
      { name: 'Flat white', description: 'The coffee Aussies are proud of', isVegetarian: true },
      { name: 'Pavlova', description: 'Meringue dessert with cream and fresh fruits', isVegetarian: true }
    ],
    culturalTips: [
      'Aussies are casual and friendly - no need for formality',
      'Slip, slop, slap - sun protection is essential',
      'Don\'t underestimate distances',
      'Learn some slang: "G\'day mate", "No worries"',
      'Respect indigenous culture and sacred sites'
    ],
    bestTimeToVisit: 'September to November or March to May',
    averageBudget: '$100-150/day'
  },
  {
    id: 'mexico',
    name: 'Mexico',
    flag: '🇲🇽',
    capital: 'Mexico City',
    language: 'Spanish',
    currency: 'Mexican Peso (MXN)',
    description: 'A vibrant country of ancient civilizations, colorful traditions, and world-renowned cuisine.',
    famousFor: [
      'Ancient Mayan ruins',
      'Tacos & Mexican cuisine',
      'Day of the Dead (Día de los Muertos)',
      'Beautiful beaches',
      'Tequila & mezcal',
      'Mariachi music',
      'Frida Kahlo'
    ],
    placesToVisit: [
      { name: 'Mexico City', description: 'Massive capital with museums, food, and ancient Aztec ruins', type: 'city' },
      { name: 'Cancún', description: 'Caribbean beaches and nearby Mayan ruins', type: 'beach' },
      { name: 'Chichén Itzá', description: 'One of the New Seven Wonders of the World', type: 'historical' },
      { name: 'Oaxaca', description: 'Cultural gem known for mezcal and traditional crafts', type: 'city' },
      { name: 'Tulum', description: 'Clifftop ruins overlooking turquoise Caribbean waters', type: 'beach' },
      { name: 'Guanajuato', description: 'Colorful colonial city with underground streets', type: 'city' }
    ],
    foodsToTry: [
      { name: 'Tacos al pastor', description: 'Spit-roasted pork tacos with pineapple', isVegetarian: false },
      { name: 'Mole', description: 'Complex sauce with chiles and chocolate', isVegetarian: true },
      { name: 'Guacamole', description: 'Fresh avocado dip - better than anywhere else', isVegetarian: true },
      { name: 'Tamales', description: 'Corn dough stuffed with meat wrapped in corn husks', isVegetarian: false },
      { name: 'Churros', description: 'Fried dough with cinnamon sugar', isVegetarian: true },
      { name: 'Elote', description: 'Grilled corn with mayo, cheese, and chili', isVegetarian: true }
    ],
    culturalTips: [
      'Family is extremely important in Mexican culture',
      'Don\'t drink tap water - stick to bottled',
      'Punctuality is relaxed - "Mexican time" is real',
      'Learn basic Spanish - it goes a long way',
      'Try mezcal, not just tequila!'
    ],
    bestTimeToVisit: 'December to April (dry season)',
    averageBudget: '$40-70/day'
  }
];

// ===========================================
// MEDITATION DATA
// ===========================================

export interface MeditationSession {
  id: string;
  title: string;
  description: string;
  duration: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  category: 'breathing' | 'mindfulness' | 'sleep' | 'stress' | 'focus' | 'gratitude';
  emoji: string;
  steps: string[];
  benefits: string[];
}

export const MEDITATION_SESSIONS: MeditationSession[] = [
  {
    id: 'box-breathing',
    title: 'Box Breathing',
    description: 'A simple yet powerful technique used by Navy SEALs to stay calm under pressure.',
    duration: '5 minutes',
    level: 'beginner',
    category: 'breathing',
    emoji: '📦',
    steps: [
      'Find a comfortable seated position',
      'Breathe in slowly for 4 seconds',
      'Hold your breath for 4 seconds',
      'Exhale slowly for 4 seconds',
      'Hold empty for 4 seconds',
      'Repeat 4-6 times'
    ],
    benefits: ['Reduces stress', 'Improves focus', 'Lowers blood pressure', 'Calms the nervous system']
  },
  {
    id: '4-7-8-breathing',
    title: '4-7-8 Breathing',
    description: 'A natural tranquilizer for the nervous system, perfect before sleep.',
    duration: '3 minutes',
    level: 'beginner',
    category: 'sleep',
    emoji: '😴',
    steps: [
      'Sit or lie down comfortably',
      'Place tongue tip behind upper front teeth',
      'Exhale completely through mouth',
      'Inhale through nose for 4 seconds',
      'Hold breath for 7 seconds',
      'Exhale through mouth for 8 seconds',
      'Repeat 3-4 times'
    ],
    benefits: ['Promotes sleep', 'Reduces anxiety', 'Manages cravings', 'Controls anger responses']
  },
  {
    id: 'body-scan',
    title: 'Body Scan Meditation',
    description: 'Systematically focus on different parts of your body to release tension.',
    duration: '10 minutes',
    level: 'beginner',
    category: 'mindfulness',
    emoji: '🧘',
    steps: [
      'Lie down in a comfortable position',
      'Close your eyes and take 3 deep breaths',
      'Focus attention on your feet - notice any sensations',
      'Slowly move attention up through legs, hips, abdomen',
      'Continue to chest, arms, hands, neck, and head',
      'Notice areas of tension and breathe into them',
      'End with awareness of your whole body'
    ],
    benefits: ['Releases physical tension', 'Increases body awareness', 'Reduces stress', 'Improves sleep']
  },
  {
    id: 'gratitude-meditation',
    title: 'Gratitude Meditation',
    description: 'Cultivate appreciation and positivity by focusing on what you\'re thankful for.',
    duration: '7 minutes',
    level: 'beginner',
    category: 'gratitude',
    emoji: '🙏',
    steps: [
      'Sit comfortably and close your eyes',
      'Take 5 deep breaths to center yourself',
      'Think of 3 things you\'re grateful for today',
      'Visualize each one clearly in your mind',
      'Feel the warmth of gratitude in your heart',
      'Send silent thanks to people who helped you',
      'Open your eyes with a smile'
    ],
    benefits: ['Increases happiness', 'Improves relationships', 'Better sleep', 'Reduces negative emotions']
  },
  {
    id: 'stress-relief',
    title: 'Quick Stress Relief',
    description: 'A rapid technique to calm down when you\'re feeling overwhelmed.',
    duration: '5 minutes',
    level: 'beginner',
    category: 'stress',
    emoji: '🌊',
    steps: [
      'Stop what you\'re doing',
      'Place one hand on your chest, one on your belly',
      'Take a slow, deep breath - feel belly rise',
      'Hold for 2 seconds',
      'Exhale slowly, letting tension melt away',
      'Say to yourself: "I am calm, I am in control"',
      'Repeat 5-6 times'
    ],
    benefits: ['Immediate calm', 'Reduces cortisol', 'Clears mind', 'Restores focus']
  },
  {
    id: 'focus-meditation',
    title: 'Focus Enhancement',
    description: 'Sharpen your concentration before important work or study sessions.',
    duration: '8 minutes',
    level: 'intermediate',
    category: 'focus',
    emoji: '🎯',
    steps: [
      'Sit upright in a comfortable position',
      'Set your intention for what needs focus',
      'Close eyes and breathe naturally',
      'Count each exhale from 1 to 10',
      'If mind wanders, gently return to counting',
      'Visualize completing your task successfully',
      'Open eyes, feeling alert and focused'
    ],
    benefits: ['Improved concentration', 'Better productivity', 'Mental clarity', 'Reduced procrastination']
  },
  {
    id: 'loving-kindness',
    title: 'Loving-Kindness Meditation',
    description: 'Develop compassion for yourself and others through positive affirmations.',
    duration: '10 minutes',
    level: 'intermediate',
    category: 'mindfulness',
    emoji: '💝',
    steps: [
      'Sit comfortably with eyes closed',
      'Begin with self-compassion: "May I be happy, may I be healthy"',
      'Extend to loved ones: "May you be happy, may you be healthy"',
      'Extend to neutral people',
      'Extend to difficult people',
      'Finally, extend to all beings everywhere',
      'Rest in the feeling of universal love'
    ],
    benefits: ['Increases empathy', 'Reduces self-criticism', 'Improves relationships', 'Boosts positive emotions']
  },
  {
    id: 'morning-energy',
    title: 'Morning Energy Boost',
    description: 'Start your day with intention and positive energy.',
    duration: '6 minutes',
    level: 'beginner',
    category: 'mindfulness',
    emoji: '🌅',
    steps: [
      'Sit on the edge of your bed',
      'Take 3 energizing breaths - quick inhale, slow exhale',
      'Set 3 intentions for the day',
      'Visualize your ideal day unfolding',
      'Smile and feel excitement for the day',
      'Stretch arms overhead and take a final deep breath',
      'Say: "Today is going to be a great day!"'
    ],
    benefits: ['Positive mindset', 'Clear intentions', 'Increased motivation', 'Better mood']
  }
];

// ===========================================
// STUDY RESOURCES DATA
// ===========================================

export interface StudyTopic {
  id: string;
  title: string;
  description: string;
  emoji: string;
  category: 'languages' | 'science' | 'math' | 'arts' | 'technology' | 'business' | 'personal-development';
  resources: StudyResource[];
  tips: string[];
  timeToLearn: string;
}

export interface StudyResource {
  title: string;
  type: 'book' | 'course' | 'practice' | 'community';
  description: string;
}

export const STUDY_TOPICS: StudyTopic[] = [
  {
    id: 'learn-programming',
    title: 'Learn Programming',
    description: 'Start your coding journey and unlock endless possibilities in tech.',
    emoji: '💻',
    category: 'technology',
    resources: [
      { title: 'Start with Python', type: 'course', description: 'Best beginner-friendly language' },
      { title: 'Build small projects', type: 'practice', description: 'Learn by doing - create a calculator, to-do app' },
      { title: 'Join coding communities', type: 'community', description: 'Learn from others and get help' },
      { title: 'Read documentation', type: 'book', description: 'Official docs are your best friend' }
    ],
    tips: [
      'Code every day, even if just 30 minutes',
      'Don\'t just watch tutorials - type the code yourself',
      'Build projects that interest you',
      'Embrace errors - they teach you the most',
      'Ask questions - no question is too basic'
    ],
    timeToLearn: '3-6 months for basics'
  },
  {
    id: 'learn-english',
    title: 'Master English',
    description: 'Improve your English skills for better opportunities worldwide.',
    emoji: '🇬🇧',
    category: 'languages',
    resources: [
      { title: 'Daily conversation practice', type: 'practice', description: 'Speak with native speakers online' },
      { title: 'Watch movies without subtitles', type: 'practice', description: 'Train your ear for natural speech' },
      { title: 'Read books in English', type: 'book', description: 'Start with simple books, level up gradually' },
      { title: 'Language exchange partners', type: 'community', description: 'Find conversation partners' }
    ],
    tips: [
      'Immerse yourself - change phone language to English',
      'Think in English, don\'t translate',
      'Learn phrases, not just words',
      'Don\'t fear mistakes - they\'re part of learning',
      'Make it fun - watch shows you enjoy'
    ],
    timeToLearn: '6-12 months to fluency'
  },
  {
    id: 'learn-data-science',
    title: 'Data Science',
    description: 'Learn to analyze data and make data-driven decisions.',
    emoji: '📊',
    category: 'technology',
    resources: [
      { title: 'Learn Python & pandas', type: 'course', description: 'Essential tools for data analysis' },
      { title: 'Statistics fundamentals', type: 'book', description: 'Understand the math behind data' },
      { title: 'Practice with real datasets', type: 'practice', description: 'Work on real-world problems' },
      { title: 'Machine learning basics', type: 'course', description: 'Take it to the next level' }
    ],
    tips: [
      'Start with Excel, then move to Python',
      'Learn SQL - it\'s essential',
      'Focus on one tool at a time',
      'Work on projects you can showcase',
      'Join data science communities'
    ],
    timeToLearn: '6-9 months for fundamentals'
  },
  {
    id: 'learn-design',
    title: 'Graphic Design',
    description: 'Create stunning visuals and bring ideas to life.',
    emoji: '🎨',
    category: 'arts',
    resources: [
      { title: 'Learn design principles', type: 'book', description: 'Color theory, typography, composition' },
      { title: 'Master design tools', type: 'course', description: 'Learn Figma or similar software' },
      { title: 'Daily design challenges', type: 'practice', description: 'Create something every day' },
      { title: 'Build a portfolio', type: 'practice', description: 'Showcase your best work' }
    ],
    tips: [
      'Study designs you admire - analyze why they work',
      'Start with fundamentals before tools',
      'Get feedback on your work',
      'Follow design trends but develop your style',
      'Recreate designs to learn techniques'
    ],
    timeToLearn: '3-6 months for basics'
  },
  {
    id: 'learn-finance',
    title: 'Personal Finance',
    description: 'Take control of your money and build wealth.',
    emoji: '💰',
    category: 'business',
    resources: [
      { title: 'Budgeting basics', type: 'book', description: 'Track income and expenses' },
      { title: 'Investment fundamentals', type: 'course', description: 'Stocks, bonds, and index funds' },
      { title: 'Create a financial plan', type: 'practice', description: 'Set goals and track progress' },
      { title: 'Learn about taxes', type: 'book', description: 'Optimize your tax situation' }
    ],
    tips: [
      'Pay yourself first - automate savings',
      'Start investing early - compound interest is powerful',
      'Avoid lifestyle inflation',
      'Build an emergency fund first',
      'Learn to differentiate wants vs needs'
    ],
    timeToLearn: 'Ongoing journey'
  },
  {
    id: 'learn-public-speaking',
    title: 'Public Speaking',
    description: 'Overcome fear and become a confident speaker.',
    emoji: '🎤',
    category: 'personal-development',
    resources: [
      { title: 'Practice in front of mirror', type: 'practice', description: 'Build confidence gradually' },
      { title: 'Record yourself speaking', type: 'practice', description: 'Identify areas to improve' },
      { title: 'Join speaking clubs', type: 'community', description: 'Practice in supportive environment' },
      { title: 'Study great speakers', type: 'book', description: 'Learn from the best' }
    ],
    tips: [
      'Start small - speak up in meetings',
      'Know your material inside out',
      'Focus on the message, not yourself',
      'Practice, practice, practice',
      'Nervousness is normal - channel it'
    ],
    timeToLearn: '3-6 months to build confidence'
  }
];

// ===========================================
// CAREER RESOURCES DATA
// ===========================================

export interface CareerPath {
  id: string;
  title: string;
  description: string;
  emoji: string;
  salaryRange: string;
  demandLevel: 'high' | 'medium' | 'growing';
  skills: string[];
  steps: CareerStep[];
  dayInLife: string[];
}

export interface CareerStep {
  step: number;
  title: string;
  description: string;
  timeframe: string;
}

export const CAREER_PATHS: CareerPath[] = [
  {
    id: 'software-developer',
    title: 'Software Developer',
    description: 'Build applications and systems that power the modern world.',
    emoji: '👨‍💻',
    salaryRange: '$60,000 - $150,000+',
    demandLevel: 'high',
    skills: ['Programming languages', 'Problem-solving', 'Git version control', 'Database management', 'API development', 'Testing'],
    steps: [
      { step: 1, title: 'Learn a programming language', description: 'Start with Python, JavaScript, or Java', timeframe: '3-6 months' },
      { step: 2, title: 'Build projects', description: 'Create portfolio projects to showcase skills', timeframe: '3-6 months' },
      { step: 3, title: 'Learn frameworks', description: 'React, Node.js, Django, etc.', timeframe: '2-4 months' },
      { step: 4, title: 'Contribute to open source', description: 'Gain real-world experience', timeframe: 'Ongoing' },
      { step: 5, title: 'Apply for junior positions', description: 'Start your professional journey', timeframe: '1-3 months' }
    ],
    dayInLife: [
      'Morning standup meeting with team',
      'Write code and fix bugs',
      'Code review with colleagues',
      'Research solutions to problems',
      'Collaborate with designers and product managers'
    ]
  },
  {
    id: 'ux-designer',
    title: 'UX/UI Designer',
    description: 'Design beautiful, intuitive experiences for digital products.',
    emoji: '🎨',
    salaryRange: '$50,000 - $120,000+',
    demandLevel: 'high',
    skills: ['User research', 'Wireframing', 'Prototyping', 'Visual design', 'Design tools (Figma)', 'User testing'],
    steps: [
      { step: 1, title: 'Learn design fundamentals', description: 'Color theory, typography, layout', timeframe: '2-3 months' },
      { step: 2, title: 'Master design tools', description: 'Figma, Sketch, or Adobe XD', timeframe: '2-3 months' },
      { step: 3, title: 'Study UX principles', description: 'User research, personas, journey maps', timeframe: '2-3 months' },
      { step: 4, title: 'Build a portfolio', description: 'Create case studies of design projects', timeframe: '3-6 months' },
      { step: 5, title: 'Get certified', description: 'Google UX Design Certificate recommended', timeframe: '3-6 months' }
    ],
    dayInLife: [
      'User research and interviews',
      'Create wireframes and prototypes',
      'Present designs to stakeholders',
      'Collaborate with developers',
      'Iterate based on feedback'
    ]
  },
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    description: 'Turn data into insights that drive business decisions.',
    emoji: '📈',
    salaryRange: '$50,000 - $100,000+',
    demandLevel: 'high',
    skills: ['SQL', 'Excel', 'Python/R', 'Data visualization', 'Statistics', 'Business intelligence tools'],
    steps: [
      { step: 1, title: 'Master Excel', description: 'Pivot tables, VLOOKUP, formulas', timeframe: '1-2 months' },
      { step: 2, title: 'Learn SQL', description: 'Query databases effectively', timeframe: '2-3 months' },
      { step: 3, title: 'Learn Python or R', description: 'For advanced analysis', timeframe: '3-4 months' },
      { step: 4, title: 'Data visualization', description: 'Tableau, Power BI, or similar', timeframe: '2-3 months' },
      { step: 5, title: 'Build portfolio with real data', description: 'Showcase your analytical skills', timeframe: '2-3 months' }
    ],
    dayInLife: [
      'Extract and clean data from various sources',
      'Analyze trends and patterns',
      'Create dashboards and reports',
      'Present findings to stakeholders',
      'Collaborate with business teams'
    ]
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing Specialist',
    description: 'Help businesses grow through online marketing strategies.',
    emoji: '📱',
    salaryRange: '$40,000 - $90,000+',
    demandLevel: 'high',
    skills: ['SEO', 'Social media marketing', 'Content creation', 'Analytics', 'Email marketing', 'Paid advertising'],
    steps: [
      { step: 1, title: 'Learn marketing fundamentals', description: 'Understand the digital landscape', timeframe: '1-2 months' },
      { step: 2, title: 'Get certified', description: 'Google Analytics, Ads certifications', timeframe: '2-3 months' },
      { step: 3, title: 'Practice with real projects', description: 'Run campaigns for small businesses', timeframe: '3-6 months' },
      { step: 4, title: 'Build case studies', description: 'Document your results', timeframe: 'Ongoing' },
      { step: 5, title: 'Specialize', description: 'Focus on SEO, social media, or paid ads', timeframe: '3-6 months' }
    ],
    dayInLife: [
      'Analyze campaign performance',
      'Create content for social media',
      'Optimize ad campaigns',
      'Research market trends',
      'Report on KPIs and ROI'
    ]
  },
  {
    id: 'product-manager',
    title: 'Product Manager',
    description: 'Lead product strategy and bring ideas to life.',
    emoji: '🚀',
    salaryRange: '$80,000 - $160,000+',
    demandLevel: 'growing',
    skills: ['Strategic thinking', 'Communication', 'Data analysis', 'User empathy', 'Prioritization', 'Technical understanding'],
    steps: [
      { step: 1, title: 'Understand the role', description: 'Learn what PMs do day-to-day', timeframe: '1 month' },
      { step: 2, title: 'Build foundational skills', description: 'Data analysis, communication, strategy', timeframe: '3-6 months' },
      { step: 3, title: 'Get product experience', description: 'Lead side projects or internal initiatives', timeframe: '6-12 months' },
      { step: 4, title: 'Learn product frameworks', description: 'OKRs, roadmapping, user stories', timeframe: '2-3 months' },
      { step: 5, title: 'Transition or get APM role', description: 'Start your PM journey', timeframe: '3-6 months' }
    ],
    dayInLife: [
      'Define product strategy and vision',
      'Work with engineering and design teams',
      'Prioritize features and backlog',
      'Analyze user feedback and metrics',
      'Communicate with stakeholders'
    ]
  },
  {
    id: 'freelancer',
    title: 'Freelancer / Consultant',
    description: 'Be your own boss and work on diverse projects.',
    emoji: '🏠',
    salaryRange: 'Variable - $30,000 - $200,000+',
    demandLevel: 'growing',
    skills: ['Your specialty skill', 'Self-marketing', 'Client management', 'Time management', 'Invoicing', 'Networking'],
    steps: [
      { step: 1, title: 'Define your service', description: 'What will you offer? Writing, design, development?', timeframe: '1-2 weeks' },
      { step: 2, title: 'Build a portfolio', description: 'Showcase your best work', timeframe: '1-2 months' },
      { step: 3, title: 'Set up business basics', description: 'Contracts, invoicing, pricing', timeframe: '1 month' },
      { step: 4, title: 'Find first clients', description: 'Network, freelance platforms, cold outreach', timeframe: '1-3 months' },
      { step: 5, title: 'Build and scale', description: 'Get referrals, raise rates, specialize', timeframe: 'Ongoing' }
    ],
    dayInLife: [
      'Work on client projects',
      'Communicate with clients',
      'Market your services',
      'Manage invoices and contracts',
      'Learn and improve your skills'
    ]
  }
];

// ===========================================
// FITNESS WORKOUTS DATA
// ===========================================

export interface FitnessWorkout {
  id: string;
  title: string;
  emoji: string;
  category: 'strength' | 'cardio' | 'flexibility' | 'hiit' | 'yoga';
  duration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  caloriesBurn: string;
  equipment: string[];
  description: string;
  exercises: { name: string; reps: string; rest: string }[];
  benefits: string[];
}

export const FITNESS_WORKOUTS: FitnessWorkout[] = [
  {
    id: 'full-body-beginner',
    title: 'Full Body Starter',
    emoji: '💪',
    category: 'strength',
    duration: '20 min',
    difficulty: 'beginner',
    caloriesBurn: '150-200 cal',
    equipment: ['None'],
    description: 'Perfect full-body workout for beginners. No equipment needed!',
    exercises: [
      { name: 'Jumping Jacks', reps: '30 sec', rest: '10 sec' },
      { name: 'Bodyweight Squats', reps: '15 reps', rest: '30 sec' },
      { name: 'Push-ups (modified)', reps: '10 reps', rest: '30 sec' },
      { name: 'Lunges', reps: '10 each leg', rest: '30 sec' },
      { name: 'Plank', reps: '30 sec', rest: '30 sec' },
      { name: 'Mountain Climbers', reps: '20 reps', rest: '30 sec' },
    ],
    benefits: ['Build foundational strength', 'Improve cardiovascular health', 'Burn calories', 'Boost energy levels']
  },
  {
    id: 'hiit-fat-burner',
    title: 'HIIT Fat Burner',
    emoji: '🔥',
    category: 'hiit',
    duration: '15 min',
    difficulty: 'intermediate',
    caloriesBurn: '200-300 cal',
    equipment: ['None'],
    description: 'High-intensity interval training to maximize fat burning in minimal time.',
    exercises: [
      { name: 'Burpees', reps: '45 sec', rest: '15 sec' },
      { name: 'High Knees', reps: '45 sec', rest: '15 sec' },
      { name: 'Jump Squats', reps: '45 sec', rest: '15 sec' },
      { name: 'Mountain Climbers', reps: '45 sec', rest: '15 sec' },
      { name: 'Tuck Jumps', reps: '45 sec', rest: '15 sec' },
    ],
    benefits: ['Maximum calorie burn', 'Boost metabolism', 'Time-efficient', 'Improve endurance']
  },
  {
    id: 'morning-stretch',
    title: 'Morning Stretch Routine',
    emoji: '🌅',
    category: 'flexibility',
    duration: '10 min',
    difficulty: 'beginner',
    caloriesBurn: '30-50 cal',
    equipment: ['Yoga mat (optional)'],
    description: 'Start your day right with this energizing stretch routine.',
    exercises: [
      { name: 'Neck Rolls', reps: '30 sec each direction', rest: 'None' },
      { name: 'Cat-Cow Stretch', reps: '10 reps', rest: 'None' },
      { name: 'Standing Forward Fold', reps: '30 sec', rest: 'None' },
      { name: 'Hip Circles', reps: '10 each direction', rest: 'None' },
      { name: 'Shoulder Stretch', reps: '20 sec each arm', rest: 'None' },
    ],
    benefits: ['Reduce stiffness', 'Improve flexibility', 'Boost circulation', 'Start day energized']
  },
  {
    id: 'core-crusher',
    title: 'Core Crusher',
    emoji: '🎯',
    category: 'strength',
    duration: '12 min',
    difficulty: 'intermediate',
    caloriesBurn: '100-150 cal',
    equipment: ['Yoga mat'],
    description: 'Target your core with this intense ab workout.',
    exercises: [
      { name: 'Plank', reps: '45 sec', rest: '15 sec' },
      { name: 'Bicycle Crunches', reps: '20 reps', rest: '15 sec' },
      { name: 'Leg Raises', reps: '15 reps', rest: '15 sec' },
      { name: 'Russian Twists', reps: '20 reps', rest: '15 sec' },
      { name: 'Dead Bug', reps: '10 each side', rest: '15 sec' },
      { name: 'Side Plank', reps: '30 sec each side', rest: '15 sec' },
    ],
    benefits: ['Stronger core', 'Better posture', 'Reduced back pain', 'Improved balance']
  },
  {
    id: 'cardio-blast',
    title: 'Cardio Blast',
    emoji: '❤️',
    category: 'cardio',
    duration: '25 min',
    difficulty: 'intermediate',
    caloriesBurn: '250-350 cal',
    equipment: ['None'],
    description: 'Get your heart pumping with this intense cardio session.',
    exercises: [
      { name: 'Jogging in Place', reps: '2 min', rest: '30 sec' },
      { name: 'Jumping Jacks', reps: '1 min', rest: '30 sec' },
      { name: 'Butt Kicks', reps: '1 min', rest: '30 sec' },
      { name: 'Skaters', reps: '1 min', rest: '30 sec' },
      { name: 'Box Jumps (or step-ups)', reps: '1 min', rest: '30 sec' },
    ],
    benefits: ['Improved heart health', 'Increased stamina', 'Better mood', 'Weight management']
  }
];

// ===========================================
// PERSONAL FINANCE DATA
// ===========================================

export interface FinanceTip {
  id: string;
  title: string;
  emoji: string;
  category: 'budgeting' | 'investing' | 'saving' | 'debt' | 'income';
  readTime: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  description: string;
  keyPoints: string[];
  actionItems: string[];
  resources: string[];
}

export const FINANCE_TIPS: FinanceTip[] = [
  {
    id: 'budget-basics',
    title: 'Budgeting 101',
    emoji: '📊',
    category: 'budgeting',
    readTime: '5 min',
    difficulty: 'beginner',
    description: 'Master the fundamentals of personal budgeting with the 50/30/20 rule.',
    keyPoints: [
      '50% for needs (rent, utilities, groceries)',
      '30% for wants (entertainment, dining out)',
      '20% for savings and debt repayment',
      'Track every expense for 30 days first',
      'Use budgeting apps for automation'
    ],
    actionItems: [
      'Calculate your monthly after-tax income',
      'List all fixed and variable expenses',
      'Categorize expenses into needs, wants, savings',
      'Set up automatic transfers to savings'
    ],
    resources: ['YNAB', 'Mint', 'Personal Capital']
  },
  {
    id: 'emergency-fund',
    title: 'Build Your Emergency Fund',
    emoji: '🛟',
    category: 'saving',
    readTime: '4 min',
    difficulty: 'beginner',
    description: 'Create a financial safety net for unexpected expenses.',
    keyPoints: [
      'Start with $1,000 starter emergency fund',
      'Goal: 3-6 months of living expenses',
      'Keep it in a high-yield savings account',
      'Only use for true emergencies',
      'Replenish immediately after use'
    ],
    actionItems: [
      'Open a separate savings account',
      'Set up automatic weekly transfers',
      'Start with just $25-50 per week',
      'Define what counts as an "emergency"'
    ],
    resources: ['Ally Bank', 'Marcus', 'Discover Savings']
  },
  {
    id: 'investing-basics',
    title: 'Start Investing Today',
    emoji: '📈',
    category: 'investing',
    readTime: '7 min',
    difficulty: 'beginner',
    description: 'Begin your investment journey with simple, proven strategies.',
    keyPoints: [
      'Start with your employer 401(k) match',
      'Open a Roth IRA for tax-free growth',
      'Index funds beat most active managers',
      'Time in market beats timing the market',
      'Diversify across stocks, bonds, real estate'
    ],
    actionItems: [
      'Max out employer 401(k) match',
      'Open a brokerage account',
      'Invest in total market index fund',
      'Set up automatic monthly investments'
    ],
    resources: ['Vanguard', 'Fidelity', 'Charles Schwab']
  },
  {
    id: 'debt-payoff',
    title: 'Crush Your Debt',
    emoji: '💳',
    category: 'debt',
    readTime: '6 min',
    difficulty: 'intermediate',
    description: 'Strategic approaches to becoming debt-free faster.',
    keyPoints: [
      'List all debts with interest rates',
      'Avalanche: Pay highest interest first (saves money)',
      'Snowball: Pay smallest balance first (wins momentum)',
      'Always pay minimums on all debts',
      'Consider balance transfer for high-interest debt'
    ],
    actionItems: [
      'Create a complete debt inventory',
      'Choose avalanche or snowball method',
      'Find extra money in your budget',
      'Celebrate each debt paid off'
    ],
    resources: ['Undebt.it', 'Debt Payoff Planner', 'Dave Ramsey']
  },
  {
    id: 'side-income',
    title: 'Build Side Income',
    emoji: '💰',
    category: 'income',
    readTime: '5 min',
    difficulty: 'intermediate',
    description: 'Create additional income streams to accelerate financial goals.',
    keyPoints: [
      'Turn skills into freelance services',
      'Start small, grow over time',
      'Invest in yourself and your skills',
      'Multiple income streams = security',
      'Passive income takes time to build'
    ],
    actionItems: [
      'List your marketable skills',
      'Create profiles on freelance platforms',
      'Dedicate 5-10 hours/week to side hustle',
      'Reinvest initial earnings for growth'
    ],
    resources: ['Upwork', 'Fiverr', 'Skillshare']
  }
];

// ===========================================
// GENERIC DISCOVER ITEM (used by new categories)
// ===========================================

export interface DiscoverItem {
  id: string;
  title: string;
  emoji: string;
  subtitle: string;
  meta: string;
}

// ===========================================
// COOKING DATA
// ===========================================

export const COOKING_ITEMS: DiscoverItem[] = [
  { id: 'cooking_1', title: 'Italian Pasta', emoji: '🍝', subtitle: 'Master fresh handmade pasta', meta: '45 min' },
  { id: 'cooking_2', title: 'Sushi Rolling', emoji: '🍣', subtitle: 'Learn the art of sushi making', meta: '60 min' },
  { id: 'cooking_3', title: 'French Pastry', emoji: '🥐', subtitle: 'Croissants, tarts & éclairs', meta: '90 min' },
  { id: 'cooking_4', title: 'Indian Curry', emoji: '🍛', subtitle: 'Aromatic spices & rich flavors', meta: '40 min' },
  { id: 'cooking_5', title: 'Thai Stir-Fry', emoji: '🥘', subtitle: 'Quick wok cooking techniques', meta: '25 min' },
  { id: 'cooking_6', title: 'Mexican Tacos', emoji: '🌮', subtitle: 'Authentic street-style tacos', meta: '30 min' },
  { id: 'cooking_7', title: 'Korean BBQ', emoji: '🥩', subtitle: 'Marinades & grilling mastery', meta: '50 min' },
  { id: 'cooking_8', title: 'Bread Baking', emoji: '🍞', subtitle: 'From sourdough to focaccia', meta: '120 min' },
  { id: 'cooking_9', title: 'Smoothie Bowls', emoji: '🥣', subtitle: 'Healthy colorful breakfast bowls', meta: '10 min' },
  { id: 'cooking_10', title: 'Mediterranean', emoji: '🫒', subtitle: 'Healthy olive oil based dishes', meta: '35 min' },
];

// ===========================================
// LANGUAGES DATA
// ===========================================

export const LANGUAGE_ITEMS: DiscoverItem[] = [
  { id: 'lang_1', title: 'Spanish', emoji: '🇪🇸', subtitle: '580M+ speakers worldwide', meta: '24 weeks' },
  { id: 'lang_2', title: 'Japanese', emoji: '🇯🇵', subtitle: 'Learn Kanji, Hiragana & more', meta: '88 weeks' },
  { id: 'lang_3', title: 'French', emoji: '🇫🇷', subtitle: 'The language of love & diplomacy', meta: '30 weeks' },
  { id: 'lang_4', title: 'Korean', emoji: '🇰🇷', subtitle: 'K-culture & Hangul alphabet', meta: '88 weeks' },
  { id: 'lang_5', title: 'German', emoji: '🇩🇪', subtitle: "Europe's economic powerhouse", meta: '36 weeks' },
  { id: 'lang_6', title: 'Mandarin', emoji: '🇨🇳', subtitle: 'Most spoken language globally', meta: '88 weeks' },
  { id: 'lang_7', title: 'Italian', emoji: '🇮🇹', subtitle: 'Art, food & musical heritage', meta: '24 weeks' },
  { id: 'lang_8', title: 'Portuguese', emoji: '🇧🇷', subtitle: 'Spoken across 4 continents', meta: '24 weeks' },
  { id: 'lang_9', title: 'Arabic', emoji: '🇸🇦', subtitle: 'Rich calligraphy & history', meta: '88 weeks' },
  { id: 'lang_10', title: 'Dutch', emoji: '🇳🇱', subtitle: 'Gateway to Germanic languages', meta: '24 weeks' },
];

// ===========================================
// CREATIVITY DATA
// ===========================================

export const CREATIVITY_ITEMS: DiscoverItem[] = [
  { id: 'creative_1', title: 'Watercolor', emoji: '🎨', subtitle: 'Flowing colors & wet techniques', meta: 'Beginner' },
  { id: 'creative_2', title: 'Digital Art', emoji: '🖌️', subtitle: 'Create with tablets & software', meta: 'All levels' },
  { id: 'creative_3', title: 'Photography', emoji: '📷', subtitle: 'Capture moments beautifully', meta: 'Beginner' },
  { id: 'creative_4', title: 'Creative Writing', emoji: '✍️', subtitle: 'Stories, poetry & journaling', meta: 'All levels' },
  { id: 'creative_5', title: 'Pottery', emoji: '🏺', subtitle: 'Shape clay into functional art', meta: 'Beginner' },
  { id: 'creative_6', title: 'Calligraphy', emoji: '🖋️', subtitle: 'The art of beautiful writing', meta: 'Beginner' },
  { id: 'creative_7', title: 'Origami', emoji: '🦢', subtitle: 'Paper folding into 3D shapes', meta: 'All levels' },
  { id: 'creative_8', title: 'Knitting', emoji: '🧶', subtitle: 'Create cozy handmade items', meta: 'Beginner' },
  { id: 'creative_9', title: 'Graphic Design', emoji: '💻', subtitle: 'Visual communication mastery', meta: 'Intermediate' },
  { id: 'creative_10', title: 'Music Production', emoji: '🎵', subtitle: 'Compose beats & melodies', meta: 'Intermediate' },
];

// ===========================================
// BOOKS & READING DATA
// ===========================================

export const BOOK_ITEMS: DiscoverItem[] = [
  { id: 'book_1', title: 'Atomic Habits', emoji: '⚛️', subtitle: 'Tiny changes, remarkable results', meta: '5h read' },
  { id: 'book_2', title: 'Sapiens', emoji: '🌍', subtitle: 'Brief history of humankind', meta: '15h read' },
  { id: 'book_3', title: 'Think Fast & Slow', emoji: '🧠', subtitle: 'Two systems of thinking', meta: '20h read' },
  { id: 'book_4', title: 'The Alchemist', emoji: '✨', subtitle: 'Follow your personal legend', meta: '4h read' },
  { id: 'book_5', title: 'Deep Work', emoji: '🎯', subtitle: 'Focus in a distracted world', meta: '7h read' },
  { id: 'book_6', title: 'Mindset', emoji: '🌱', subtitle: 'Growth vs. fixed mindset', meta: '8h read' },
  { id: 'book_7', title: 'The 7 Habits', emoji: '7️⃣', subtitle: 'Highly effective people', meta: '13h read' },
  { id: 'book_8', title: 'Rich Dad Poor Dad', emoji: '💵', subtitle: 'Financial literacy basics', meta: '6h read' },
  { id: 'book_9', title: "Man's Search", emoji: '🕊️', subtitle: 'Finding meaning in suffering', meta: '4h read' },
  { id: 'book_10', title: 'Power of Now', emoji: '🧘', subtitle: 'Living in the present moment', meta: '7h read' },
];

// ===========================================
// MINDFULNESS DATA
// ===========================================

export const MINDFULNESS_ITEMS: DiscoverItem[] = [
  { id: 'mind_1', title: 'Journaling', emoji: '📓', subtitle: 'Write to process thoughts', meta: '15 min/day' },
  { id: 'mind_2', title: 'Gratitude Practice', emoji: '🙏', subtitle: 'Appreciate the good things', meta: '5 min/day' },
  { id: 'mind_3', title: 'Deep Breathing', emoji: '🌬️', subtitle: 'Box breathing & 4-7-8 method', meta: '10 min' },
  { id: 'mind_4', title: 'Body Scan', emoji: '🫁', subtitle: 'Progressive muscle awareness', meta: '20 min' },
  { id: 'mind_5', title: 'Digital Detox', emoji: '📵', subtitle: 'Unplug to recharge your mind', meta: '1 day/wk' },
  { id: 'mind_6', title: 'Nature Walks', emoji: '🌿', subtitle: 'Mindful walking in nature', meta: '30 min' },
  { id: 'mind_7', title: 'Sleep Hygiene', emoji: '😴', subtitle: 'Better sleep habits & routines', meta: 'Daily' },
  { id: 'mind_8', title: 'Affirmations', emoji: '💬', subtitle: 'Positive self-talk practices', meta: '5 min/day' },
  { id: 'mind_9', title: 'Mindful Eating', emoji: '🍽️', subtitle: 'Savor every bite with focus', meta: 'Every meal' },
  { id: 'mind_10', title: 'Stress Relief', emoji: '🧊', subtitle: 'Techniques to manage stress', meta: '15 min' },
];

// ===========================================  
// PRODUCTIVITY DATA
// ===========================================

export const PRODUCTIVITY_ITEMS: DiscoverItem[] = [
  { id: 'prod_1', title: 'Pomodoro', emoji: '🍅', subtitle: '25 min focus, 5 min breaks', meta: 'Easy' },
  { id: 'prod_2', title: 'Time Blocking', emoji: '📅', subtitle: 'Schedule every hour of your day', meta: 'Medium' },
  { id: 'prod_3', title: 'Eisenhower Matrix', emoji: '📊', subtitle: 'Urgent vs. important tasks', meta: 'Easy' },
  { id: 'prod_4', title: 'GTD Method', emoji: '✅', subtitle: 'Getting Things Done system', meta: 'Advanced' },
  { id: 'prod_5', title: 'Habit Stacking', emoji: '🔗', subtitle: 'Chain new habits to existing ones', meta: 'Easy' },
  { id: 'prod_6', title: 'Morning Routine', emoji: '🌅', subtitle: 'Win the day before 9 AM', meta: 'Easy' },
  { id: 'prod_7', title: 'Weekly Reviews', emoji: '📋', subtitle: 'Reflect & plan each week', meta: '30 min/wk' },
  { id: 'prod_8', title: 'Inbox Zero', emoji: '📧', subtitle: 'Keep your inbox clean & organized', meta: 'Daily' },
  { id: 'prod_9', title: 'Goal Setting', emoji: '🎯', subtitle: 'SMART goals & OKR frameworks', meta: 'Medium' },
  { id: 'prod_10', title: 'Deep Focus', emoji: '🔕', subtitle: 'Eliminate distractions completely', meta: 'Easy' },
];

// ===========================================
// HELPER FUNCTIONS
// ===========================================

export const getCountryById = (id: string): Country | undefined => {
  return COUNTRIES.find(country => country.id === id);
};

export const getMeditationById = (id: string): MeditationSession | undefined => {
  return MEDITATION_SESSIONS.find(session => session.id === id);
};

export const getStudyTopicById = (id: string): StudyTopic | undefined => {
  return STUDY_TOPICS.find(topic => topic.id === id);
};

export const getCareerPathById = (id: string): CareerPath | undefined => {
  return CAREER_PATHS.find(career => career.id === id);
};

export const getMeditationsByCategory = (category: string): MeditationSession[] => {
  return MEDITATION_SESSIONS.filter(session => session.category === category);
};

export const getStudyTopicsByCategory = (category: string): StudyTopic[] => {
  return STUDY_TOPICS.filter(topic => topic.category === category);
};

export const getFitnessWorkoutById = (id: string): FitnessWorkout | undefined => {
  return FITNESS_WORKOUTS.find(workout => workout.id === id);
};

export const getFinanceTipById = (id: string): FinanceTip | undefined => {
  return FINANCE_TIPS.find(tip => tip.id === id);
};
