/**
 * Delayn't - Random Goals Data
 * A collection of inspiring random goals with subtasks
 */

export interface RandomGoalTemplate {
  title: string;
  description: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  subtasks: string[];
}

export const RANDOM_GOALS: RandomGoalTemplate[] = [
  // Travel Goals
  {
    title: "Visit Japan in 2026",
    description: "Experience the perfect blend of ancient traditions and cutting-edge technology in the Land of the Rising Sun.",
    category: "travel",
    priority: "medium",
    subtasks: [
      "Save $3,000 for the trip",
      "Get a valid passport",
      "Book round-trip flights",
      "Reserve hotels in Tokyo and Kyoto",
      "Learn 50 basic Japanese phrases",
      "Create a 2-week itinerary"
    ]
  },
  {
    title: "Explore Italy for 2 weeks",
    description: "Wander through ancient ruins, indulge in authentic pasta, and witness Renaissance masterpieces.",
    category: "travel",
    priority: "medium",
    subtasks: [
      "Save $4,000 for the trip",
      "Book flights to Rome",
      "Plan visits to Rome, Florence, and Venice",
      "Learn basic Italian phrases",
      "Book accommodations in each city",
      "Reserve tickets for the Colosseum and Vatican"
    ]
  },
  {
    title: "Road trip across America",
    description: "Hit the open road and discover the diverse landscapes and cultures of the United States.",
    category: "travel",
    priority: "low",
    subtasks: [
      "Save $2,500 for gas and accommodations",
      "Plan your route (East to West or vice versa)",
      "Get your car serviced",
      "Create a playlist for the road",
      "Book key hotels along the route",
      "List must-see landmarks"
    ]
  },
  {
    title: "Backpack through Southeast Asia",
    description: "Discover ancient temples, pristine beaches, and incredible street food across Thailand, Vietnam, and Cambodia.",
    category: "travel",
    priority: "medium",
    subtasks: [
      "Save $2,000 for 1 month",
      "Get necessary vaccinations",
      "Buy a quality backpack",
      "Research visa requirements",
      "Book first week accommodation",
      "Learn about local customs"
    ]
  },
  {
    title: "Explore Turkey's wonders",
    description: "From the magical landscapes of Cappadocia to the ancient ruins of Ephesus, discover Turkey's rich history and stunning beauty.",
    category: "travel",
    priority: "medium",
    subtasks: [
      "Save $2,500 for the trip",
      "Book flights to Istanbul",
      "Plan visits to Istanbul, Cappadocia, and Pamukkale",
      "Book a hot air balloon ride in Cappadocia",
      "Reserve a cave hotel in Göreme",
      "Learn basic Turkish phrases (Merhaba, Teşekkürler)",
      "Try authentic Turkish breakfast and kebabs"
    ]
  },
  {
    title: "Experience Istanbul like a local",
    description: "Explore the city where East meets West - from the Grand Bazaar to hidden gems in Kadıköy and Balat.",
    category: "travel",
    priority: "medium",
    subtasks: [
      "Visit Hagia Sophia and Blue Mosque",
      "Get lost in the Grand Bazaar",
      "Take a Bosphorus ferry cruise",
      "Explore the colorful streets of Balat",
      "Try street simit and Turkish tea",
      "Watch sunset from Galata Tower",
      "Experience a traditional Turkish hammam"
    ]
  },
  {
    title: "Turkish Riviera beach vacation",
    description: "Relax on pristine beaches along Turkey's stunning turquoise coast - Antalya, Fethiye, and Bodrum await!",
    category: "travel",
    priority: "low",
    subtasks: [
      "Save $1,800 for 10-day trip",
      "Book beachfront hotel in Antalya",
      "Plan a boat trip to Ölüdeniz",
      "Visit the ancient city of Phaselis",
      "Try paragliding in Fethiye",
      "Explore Kaleiçi old town",
      "Swim in the blue lagoon"
    ]
  },
  {
    title: "Cappadocia adventure trip",
    description: "Witness the surreal fairy chimneys, stay in a cave hotel, and float above the magical landscape in a hot air balloon.",
    category: "travel",
    priority: "high",
    subtasks: [
      "Book early morning balloon flight",
      "Reserve a cave hotel in Göreme",
      "Hike through Love Valley and Red Valley",
      "Explore Derinkuyu underground city",
      "Visit Uçhisar Castle for panoramic views",
      "Try pottery making in Avanos",
      "Watch sunset at Rose Valley"
    ]
  },
  {
    title: "Learn Turkish cuisine",
    description: "Master the art of Turkish cooking - from perfect kebabs to baklava, bring the flavors of Turkey to your kitchen.",
    category: "creativity",
    priority: "medium",
    subtasks: [
      "Learn to make authentic Turkish breakfast (kahvaltı)",
      "Master making Turkish coffee",
      "Cook lahmacun from scratch",
      "Make homemade baklava",
      "Perfect your İskender kebab recipe",
      "Learn to make mantı (Turkish dumplings)",
      "Host a Turkish dinner party for friends"
    ]
  },

  // Health & Fitness Goals
  {
    title: "Run a marathon",
    description: "Push your limits and cross the finish line of a 26.2-mile marathon. You're stronger than you think!",
    category: "health",
    priority: "high",
    subtasks: [
      "Get a health check-up",
      "Buy proper running shoes",
      "Follow a 16-week training plan",
      "Run a 5K first",
      "Run a half-marathon",
      "Register for a marathon event",
      "Prepare race day nutrition"
    ]
  },
  {
    title: "Lose 20 pounds healthily",
    description: "Transform your body and boost your confidence through sustainable lifestyle changes.",
    category: "health",
    priority: "high",
    subtasks: [
      "Consult a nutritionist",
      "Calculate your daily calorie needs",
      "Meal prep for the week",
      "Exercise 4 times per week",
      "Track your progress weekly",
      "Cut out sugary drinks",
      "Get 7-8 hours of sleep"
    ]
  },
  {
    title: "Learn to swim confidently",
    description: "Conquer your fear of water and open up a world of aquatic adventures.",
    category: "health",
    priority: "medium",
    subtasks: [
      "Find a local swimming pool",
      "Sign up for beginner lessons",
      "Buy swimwear and goggles",
      "Practice floating first",
      "Learn freestyle stroke",
      "Swim 10 laps without stopping"
    ]
  },
  {
    title: "Do 100 push-ups in a row",
    description: "Build incredible upper body strength with this classic fitness challenge.",
    category: "health",
    priority: "medium",
    subtasks: [
      "Test your current max",
      "Follow a progressive program",
      "Do push-ups 5 days a week",
      "Reach 25 push-ups milestone",
      "Reach 50 push-ups milestone",
      "Reach 75 push-ups milestone",
      "Achieve 100 push-ups!"
    ]
  },

  // Education & Learning Goals
  {
    title: "Learn a new language",
    description: "Open doors to new cultures and opportunities by becoming bilingual or multilingual.",
    category: "education",
    priority: "high",
    subtasks: [
      "Choose your target language",
      "Download Duolingo or similar app",
      "Study 30 minutes daily",
      "Watch movies in that language",
      "Find a conversation partner",
      "Read a children's book in that language",
      "Have a 5-minute conversation"
    ]
  },
  {
    title: "Read 24 books this year",
    description: "Expand your mind and escape into new worlds by reading 2 books per month.",
    category: "education",
    priority: "medium",
    subtasks: [
      "Create a reading list",
      "Set aside 30 min daily for reading",
      "Join a book club",
      "Mix fiction and non-fiction",
      "Track books on Goodreads",
      "Complete first 6 books",
      "Complete 12 books (halfway!)"
    ]
  },
  {
    title: "Get a professional certification",
    description: "Boost your career prospects with an industry-recognized certification.",
    category: "education",
    priority: "high",
    subtasks: [
      "Research relevant certifications",
      "Choose the right certification",
      "Enroll in a prep course",
      "Create a study schedule",
      "Complete practice exams",
      "Schedule the exam",
      "Pass the certification exam!"
    ]
  },
  {
    title: "Learn to code",
    description: "Join the digital revolution and create your own apps, websites, or automate your life.",
    category: "education",
    priority: "high",
    subtasks: [
      "Choose a programming language",
      "Complete an online course",
      "Code for 1 hour daily",
      "Build your first small project",
      "Join coding communities",
      "Contribute to open source",
      "Build a portfolio project"
    ]
  },

  // Creative Goals
  {
    title: "Learn to play guitar",
    description: "Express yourself through music and impress everyone at the next campfire!",
    category: "creativity",
    priority: "medium",
    subtasks: [
      "Buy or borrow a guitar",
      "Learn basic chords (G, C, D, Em)",
      "Practice 20 minutes daily",
      "Learn your first song",
      "Learn 5 songs you love",
      "Play for friends or family"
    ]
  },
  {
    title: "Write a novel",
    description: "Tell your story! Everyone has a book inside them waiting to be written.",
    category: "creativity",
    priority: "low",
    subtasks: [
      "Brainstorm your story idea",
      "Create an outline",
      "Develop your characters",
      "Write 500 words daily",
      "Complete first draft",
      "Edit and revise",
      "Share with beta readers"
    ]
  },
  {
    title: "Start a YouTube channel",
    description: "Share your passion with the world and build an audience around what you love.",
    category: "creativity",
    priority: "medium",
    subtasks: [
      "Choose your niche/topic",
      "Create channel branding",
      "Get basic recording equipment",
      "Script your first video",
      "Upload your first video",
      "Upload 10 videos consistently",
      "Reach 100 subscribers"
    ]
  },
  {
    title: "Learn to paint",
    description: "Discover your inner artist and create beautiful works of art.",
    category: "creativity",
    priority: "low",
    subtasks: [
      "Buy basic art supplies",
      "Watch beginner tutorials",
      "Practice basic techniques",
      "Copy a painting you like",
      "Create your first original piece",
      "Paint for 30 min weekly"
    ]
  },
  {
    title: "Learn photography",
    description: "Capture life's beautiful moments and see the world through a new lens.",
    category: "creativity",
    priority: "medium",
    subtasks: [
      "Learn camera basics",
      "Understand composition rules",
      "Practice daily for a month",
      "Edit photos with Lightroom",
      "Create an Instagram portfolio",
      "Do a themed photo project"
    ]
  },

  // Career & Finance Goals
  {
    title: "Start a side business",
    description: "Turn your passion into profit and create an additional income stream.",
    category: "career",
    priority: "high",
    subtasks: [
      "Identify your business idea",
      "Research the market",
      "Create a simple business plan",
      "Set up social media presence",
      "Make your first sale",
      "Get 10 paying customers",
      "Earn first $1,000"
    ]
  },
  {
    title: "Build an emergency fund",
    description: "Create financial security with 6 months of expenses saved.",
    category: "finance",
    priority: "high",
    subtasks: [
      "Calculate monthly expenses",
      "Set a savings target",
      "Open a high-yield savings account",
      "Automate monthly transfers",
      "Save first $1,000",
      "Reach 3 months of expenses",
      "Complete 6 months fund"
    ]
  },
  {
    title: "Get a promotion at work",
    description: "Take your career to the next level and earn the recognition you deserve.",
    category: "career",
    priority: "high",
    subtasks: [
      "Document your achievements",
      "Take on extra responsibilities",
      "Improve a key skill",
      "Build relationships with leadership",
      "Ask for feedback regularly",
      "Prepare your case",
      "Schedule a meeting with your manager"
    ]
  },
  {
    title: "Start investing",
    description: "Make your money work for you and build long-term wealth.",
    category: "finance",
    priority: "high",
    subtasks: [
      "Learn investing basics",
      "Open a brokerage account",
      "Start with index funds",
      "Invest your first $100",
      "Set up automatic investments",
      "Diversify your portfolio",
      "Review quarterly"
    ]
  },

  // Personal & Lifestyle Goals
  {
    title: "Wake up at 6 AM daily",
    description: "Join the 5 AM club and supercharge your productivity with early mornings.",
    category: "personal",
    priority: "medium",
    subtasks: [
      "Set a consistent bedtime",
      "Put phone away 1 hour before bed",
      "Prepare clothes night before",
      "Create a morning routine",
      "Wake up early for 7 days straight",
      "Maintain for 30 days",
      "Make it a permanent habit"
    ]
  },
  {
    title: "Declutter your entire home",
    description: "Create a peaceful, organized living space that sparks joy.",
    category: "personal",
    priority: "low",
    subtasks: [
      "Start with one drawer",
      "Declutter your closet",
      "Organize kitchen cabinets",
      "Clean out garage/storage",
      "Digitize important papers",
      "Donate unused items",
      "Create maintenance system"
    ]
  },
  {
    title: "Meditate for 30 days straight",
    description: "Find inner peace and clarity through the practice of daily meditation.",
    category: "personal",
    priority: "medium",
    subtasks: [
      "Download a meditation app",
      "Start with 5 minutes daily",
      "Find your ideal time",
      "Complete 7 days",
      "Increase to 10 minutes",
      "Complete 14 days",
      "Reach 30 days!"
    ]
  },
  {
    title: "Learn to cook 10 great dishes",
    description: "Become a home chef and never wonder 'what's for dinner' again.",
    category: "personal",
    priority: "low",
    subtasks: [
      "Choose 10 recipes to master",
      "Buy essential kitchen tools",
      "Master dish #1-2",
      "Master dish #3-4",
      "Master dish #5-6",
      "Master dish #7-8",
      "Master dish #9-10",
      "Host a dinner party!"
    ]
  },

  // Relationship Goals
  {
    title: "Reconnect with old friends",
    description: "Nurture meaningful friendships that have faded over time.",
    category: "relationships",
    priority: "medium",
    subtasks: [
      "Make a list of 5 old friends",
      "Send a message to each one",
      "Schedule a call or video chat",
      "Plan to meet in person",
      "Set up a regular catch-up routine"
    ]
  },
  {
    title: "Plan the perfect date night weekly",
    description: "Keep the spark alive with intentional quality time with your partner.",
    category: "relationships",
    priority: "medium",
    subtasks: [
      "Brainstorm 10 date ideas",
      "Set a weekly date night",
      "Take turns planning",
      "Try something new each month",
      "Complete 4 consecutive weeks"
    ]
  },

  // Adventure Goals
  {
    title: "Go skydiving",
    description: "Feel the ultimate rush and conquer your fears by jumping out of a plane!",
    category: "personal",
    priority: "low",
    subtasks: [
      "Research skydiving locations",
      "Save $300 for tandem jump",
      "Book your jump date",
      "Watch training videos",
      "Take the leap!",
      "Get your photo/video package"
    ]
  },
  {
    title: "Learn to surf",
    description: "Ride the waves and experience the ocean like never before.",
    category: "health",
    priority: "low",
    subtasks: [
      "Find a surf school",
      "Book beginner lessons",
      "Buy/rent a wetsuit",
      "Master standing up",
      "Catch your first wave",
      "Surf independently"
    ]
  },
  {
    title: "Climb a mountain",
    description: "Challenge yourself physically and enjoy breathtaking views from the summit.",
    category: "health",
    priority: "medium",
    subtasks: [
      "Choose your mountain",
      "Get proper hiking gear",
      "Train with practice hikes",
      "Study the route",
      "Check weather conditions",
      "Summit the peak!",
      "Document your achievement"
    ]
  },
  {
    title: "Learn scuba diving",
    description: "Explore the underwater world and discover marine life up close.",
    category: "travel",
    priority: "medium",
    subtasks: [
      "Find a PADI certified school",
      "Complete online theory",
      "Do pool training sessions",
      "Complete open water dives",
      "Get certified",
      "Plan a dive trip"
    ]
  },

  // ============================================
  // LOW-KEY GOALS - Quick wins & Simple tasks
  // ============================================

  // Quick Health & Wellness
  {
    title: "Drink 8 glasses of water today",
    description: "Stay hydrated! Your body will thank you for this simple but powerful habit.",
    category: "health",
    priority: "low",
    subtasks: [
      "Drink a glass when you wake up",
      "Drink before lunch",
      "Drink after lunch",
      "Drink in the afternoon",
      "Drink before dinner"
    ]
  },
  {
    title: "Take a 20-minute walk",
    description: "Clear your mind and get some fresh air. No gym required!",
    category: "health",
    priority: "low",
    subtasks: [
      "Put on comfortable shoes",
      "Step outside",
      "Walk for 10 minutes one direction",
      "Turn around and walk back",
      "Enjoy the moment!"
    ]
  },
  {
    title: "Do a 10-minute stretch routine",
    description: "Loosen up those muscles and improve your flexibility.",
    category: "health",
    priority: "low",
    subtasks: [
      "Stretch your neck",
      "Stretch your shoulders",
      "Stretch your back",
      "Stretch your legs",
      "Take 5 deep breaths"
    ]
  },
  {
    title: "Get 8 hours of sleep tonight",
    description: "Give your body the rest it deserves. Good sleep = good life!",
    category: "health",
    priority: "low",
    subtasks: [
      "Set a bedtime alarm",
      "Put away screens 30 min before bed",
      "Make your room dark and cool",
      "Get into bed on time"
    ]
  },
  {
    title: "Try one new healthy recipe",
    description: "Cook something nutritious at home. It's easier than you think!",
    category: "health",
    priority: "low",
    subtasks: [
      "Find a simple healthy recipe",
      "Buy the ingredients",
      "Follow the recipe",
      "Enjoy your creation!"
    ]
  },

  // Quick Personal Tasks
  {
    title: "Organize your desk",
    description: "A clean workspace = a clear mind. Takes just 15 minutes!",
    category: "personal",
    priority: "low",
    subtasks: [
      "Remove everything from desk",
      "Wipe down the surface",
      "Throw away trash",
      "Organize items neatly",
      "Put only essentials back"
    ]
  },
  {
    title: "Unsubscribe from 10 emails",
    description: "Declutter your inbox and reduce daily distractions.",
    category: "personal",
    priority: "low",
    subtasks: [
      "Open your email",
      "Find promotional emails",
      "Unsubscribe from 5 newsletters",
      "Unsubscribe from 5 more",
      "Empty your trash folder"
    ]
  },
  {
    title: "Delete unused apps from your phone",
    description: "Free up space and reduce screen time temptations.",
    category: "personal",
    priority: "low",
    subtasks: [
      "Go through your home screen",
      "Delete apps you haven't used in a month",
      "Organize remaining apps into folders",
      "Move time-wasting apps off home screen"
    ]
  },
  {
    title: "Write in a journal for 10 minutes",
    description: "Express your thoughts and feelings. No judgment, just writing.",
    category: "personal",
    priority: "low",
    subtasks: [
      "Find a quiet spot",
      "Write about your day",
      "Write 3 things you're grateful for",
      "Write one goal for tomorrow"
    ]
  },
  {
    title: "Make your bed every morning this week",
    description: "Start each day with a small win. It sets the tone!",
    category: "personal",
    priority: "low",
    subtasks: [
      "Day 1: Make your bed",
      "Day 2: Make your bed",
      "Day 3: Make your bed",
      "Day 4: Make your bed",
      "Day 5: Make your bed",
      "Day 6: Make your bed",
      "Day 7: You did it!"
    ]
  },
  {
    title: "Watch a documentary",
    description: "Learn something new while relaxing. Education meets entertainment!",
    category: "personal",
    priority: "low",
    subtasks: [
      "Pick a topic you're curious about",
      "Find a documentary on Netflix/YouTube",
      "Watch it without distractions",
      "Share one fact you learned"
    ]
  },

  // Quick Social & Relationships
  {
    title: "Call a friend or family member",
    description: "Reconnect with someone you care about. A simple call means a lot.",
    category: "relationships",
    priority: "low",
    subtasks: [
      "Think of someone you miss",
      "Find a good time to call",
      "Make the call",
      "Talk for at least 10 minutes",
      "Plan to catch up again"
    ]
  },
  {
    title: "Send a thank you message",
    description: "Express gratitude to someone who helped you. Make their day!",
    category: "relationships",
    priority: "low",
    subtasks: [
      "Think of someone who helped you recently",
      "Write a heartfelt message",
      "Send it via text/email/card",
      "Feel good about spreading kindness!"
    ]
  },
  {
    title: "Compliment 3 people today",
    description: "Spread positivity! Genuine compliments brighten everyone's day.",
    category: "relationships",
    priority: "low",
    subtasks: [
      "Compliment person #1",
      "Compliment person #2",
      "Compliment person #3",
      "Notice how it makes you feel"
    ]
  },
  {
    title: "Have a device-free dinner",
    description: "Put away phones and really connect during a meal.",
    category: "relationships",
    priority: "low",
    subtasks: [
      "Plan a meal time",
      "Put all devices in another room",
      "Cook or order food",
      "Have a real conversation",
      "Enjoy being present"
    ]
  },

  // Quick Learning & Creativity
  {
    title: "Learn 5 words in a new language",
    description: "Start small! Just 5 words is a great beginning.",
    category: "education",
    priority: "low",
    subtasks: [
      "Choose a language",
      "Learn how to say 'Hello'",
      "Learn how to say 'Thank you'",
      "Learn how to say 'Please'",
      "Learn how to say 'Goodbye'",
      "Learn one more word you like"
    ]
  },
  {
    title: "Read for 15 minutes",
    description: "Pick up that book you've been meaning to read. Just 15 minutes!",
    category: "education",
    priority: "low",
    subtasks: [
      "Find a quiet spot",
      "Set a 15-minute timer",
      "Read without distractions",
      "Bookmark your page"
    ]
  },
  {
    title: "Watch a TED talk",
    description: "Get inspired by brilliant ideas in under 20 minutes.",
    category: "education",
    priority: "low",
    subtasks: [
      "Go to ted.com or YouTube",
      "Find a talk that interests you",
      "Watch the full talk",
      "Think about the key message"
    ]
  },
  {
    title: "Draw something - anything!",
    description: "You don't have to be an artist. Just put pen to paper and see what happens.",
    category: "creativity",
    priority: "low",
    subtasks: [
      "Get paper and pencil",
      "Draw for 10 minutes",
      "Don't judge yourself",
      "Sign your artwork!"
    ]
  },
  {
    title: "Listen to a new music genre",
    description: "Expand your musical horizons. Try jazz, classical, K-pop, or anything new!",
    category: "creativity",
    priority: "low",
    subtasks: [
      "Pick a genre you've never explored",
      "Find a playlist on Spotify/YouTube",
      "Listen to at least 5 songs",
      "Save any songs you liked"
    ]
  },
  {
    title: "Take 10 photos of things that make you happy",
    description: "Practice seeing the beauty in everyday life.",
    category: "creativity",
    priority: "low",
    subtasks: [
      "Grab your phone",
      "Look around your space",
      "Photo 1-3: Things you see",
      "Photo 4-6: Colors you like",
      "Photo 7-10: Random beauty",
      "Pick your favorite photo"
    ]
  },

  // Quick Finance Tasks
  {
    title: "Check your bank balance",
    description: "Stay aware of your finances. Knowledge is power!",
    category: "finance",
    priority: "low",
    subtasks: [
      "Log into your bank app",
      "Check your checking account",
      "Check your savings account",
      "Note any upcoming bills"
    ]
  },
  {
    title: "Cancel one subscription you don't use",
    description: "Stop paying for things you forgot about!",
    category: "finance",
    priority: "low",
    subtasks: [
      "Check your bank statements",
      "List all subscriptions",
      "Identify one you don't use",
      "Cancel it today"
    ]
  },
  {
    title: "Set a budget for this week",
    description: "Plan your spending and take control of your money.",
    category: "finance",
    priority: "low",
    subtasks: [
      "Check how much money you have",
      "List essential expenses",
      "Set a spending limit",
      "Track spending for 7 days"
    ]
  },
  {
    title: "Save $5 today",
    description: "Small amounts add up! Start your savings habit with just $5.",
    category: "finance",
    priority: "low",
    subtasks: [
      "Transfer $5 to savings",
      "That's it - you did it!",
      "Consider doing this weekly"
    ]
  },

  // Quick Self-Care
  {
    title: "Take a relaxing bath or shower",
    description: "Give yourself 20 minutes of pure relaxation.",
    category: "personal",
    priority: "low",
    subtasks: [
      "Set aside 20 minutes",
      "Play relaxing music",
      "Use nice soap or bath products",
      "Just relax and breathe"
    ]
  },
  {
    title: "Meditate for 5 minutes",
    description: "Just 5 minutes of calm. You can do this!",
    category: "personal",
    priority: "low",
    subtasks: [
      "Find a quiet spot",
      "Sit comfortably",
      "Close your eyes",
      "Focus on your breath for 5 minutes",
      "Open your eyes slowly"
    ]
  },
  {
    title: "Do one thing that makes you happy",
    description: "You deserve joy today. What makes you smile?",
    category: "personal",
    priority: "low",
    subtasks: [
      "Think of something that brings you joy",
      "Make time for it today",
      "Do it without guilt",
      "Enjoy the moment!"
    ]
  },
  {
    title: "Go outside for 10 minutes",
    description: "Fresh air and sunlight do wonders for your mood!",
    category: "health",
    priority: "low",
    subtasks: [
      "Step outside",
      "Take a few deep breaths",
      "Look at the sky",
      "Feel the sun or breeze",
      "Appreciate nature around you"
    ]
  },
  {
    title: "Eat a piece of fruit",
    description: "Simple nutrition win! Grab an apple, banana, or whatever you have.",
    category: "health",
    priority: "low",
    subtasks: [
      "Find a fruit",
      "Wash it if needed",
      "Eat it mindfully",
      "Feel good about your choice!"
    ]
  },

  // Quick Productivity Tasks
  {
    title: "Reply to that email you've been avoiding",
    description: "Just do it! It probably won't take as long as you think.",
    category: "career",
    priority: "low",
    subtasks: [
      "Open your email",
      "Find the email you've been avoiding",
      "Write a response",
      "Hit send!",
      "Feel the relief"
    ]
  },
  {
    title: "Make a to-do list for tomorrow",
    description: "Set yourself up for a productive day.",
    category: "career",
    priority: "low",
    subtasks: [
      "Think about tomorrow's priorities",
      "Write down 3-5 tasks",
      "Order them by importance",
      "Feel prepared!"
    ]
  },
  {
    title: "Learn one keyboard shortcut",
    description: "Small efficiency gains add up over time!",
    category: "career",
    priority: "low",
    subtasks: [
      "Google 'useful keyboard shortcuts'",
      "Pick one that seems helpful",
      "Practice it 5 times",
      "Use it today"
    ]
  },
  {
    title: "Clean your computer desktop",
    description: "A tidy desktop helps you think clearly.",
    category: "career",
    priority: "low",
    subtasks: [
      "Look at your desktop",
      "Delete files you don't need",
      "Organize remaining files into folders",
      "Enjoy the clean look!"
    ]
  }
];

/**
 * Get a random goal from the collection
 */
export const getRandomGoal = (): RandomGoalTemplate => {
  const randomIndex = Math.floor(Math.random() * RANDOM_GOALS.length);
  return RANDOM_GOALS[randomIndex];
};

/**
 * Get a random goal from a specific category
 */
export const getRandomGoalByCategory = (category: string): RandomGoalTemplate | null => {
  const categoryGoals = RANDOM_GOALS.filter(g => g.category === category);
  if (categoryGoals.length === 0) return null;
  const randomIndex = Math.floor(Math.random() * categoryGoals.length);
  return categoryGoals[randomIndex];
};
