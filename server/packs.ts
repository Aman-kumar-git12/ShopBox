import type { Pack } from "../shared/types.js";

/**
 * Topic packs. The first four follow the most common impromptu-speaking formats:
 * single-word prompts (Table Topics / JAM rounds), interview questions,
 * group-discussion motions and student life.
 */
export const PACKS: Pack[] = [
  {
    id: "words", emoji: "🔤", label: "Power words",
    topics: ["Courage", "Trust", "Failure", "Freedom", "Time", "Home", "Change", "Fear", "Kindness", "Ambition", "Patience", "Luck", "Success", "Discipline", "Curiosity", "Silence", "Balance", "Respect", "Gratitude", "Honesty", "Empathy", "Resilience", "Leadership", "Teamwork", "Creativity", "Integrity", "Hope", "Choice", "Risk", "Growth", "Focus", "Legacy", "Purpose", "Compassion", "Confidence", "Simplicity", "Responsibility", "Perspective", "Excellence", "Belonging", "Forgiveness", "Humility", "Friendship", "Adventure", "Wisdom"],
  },
  {
    id: "interview", emoji: "🎤", label: "Interview questions",
    topics: ["Tell me about yourself", "What is your greatest strength?", "A weakness you're working on", "Why should we hire you?", "Where do you see yourself in five years?", "Tell me about a time you failed", "A conflict you resolved", "A time you led a team", "Your proudest achievement", "How do you handle pressure?", "Why do you want this role?", "A time you disagreed with your manager", "Describe a difficult decision you made", "How do you prioritise when everything is urgent?", "A mistake you learned from", "What motivates you?", "Describe your ideal workplace", "A time you went beyond what was asked", "How do you take criticism?", "A project you're proud of", "How do you learn something new quickly?", "What does success look like to you?", "A time you had to persuade someone", "How would your friends describe you?", "Do you have any questions for us?"],
  },
  {
    id: "gd", emoji: "💬", label: "Group discussion",
    topics: ["Social media does more harm than good", "Work from home vs the office", "AI will create more jobs than it destroys", "Online vs classroom learning", "College education should be free", "Startups vs corporate jobs", "Electric vehicles are the future", "Exams don't measure intelligence", "A cashless economy: boon or bane", "Is privacy dead in the digital age?", "Should voting be compulsory?", "Brain drain: loss or opportunity?", "Are degrees still worth it?", "Reservations in education and jobs", "Should junk food be taxed?", "Is a four-day work week practical?", "Space exploration is worth the cost", "Influencers are the new celebrities", "Should coding be taught in every school?", "Is fast fashion sustainable?", "Gig work: freedom or insecurity?", "Should social media require age checks?", "Is nuclear energy the answer to climate change?", "Rural vs urban development", "Do rankings help or hurt universities?"],
  },
  {
    id: "student", emoji: "🎓", label: "Student life",
    topics: ["Group projects", "Exam season", "Hostel life", "Choosing a major", "Internships", "Learning from YouTube", "Attendance rules", "Your favourite teacher", "Pulling an all-nighter", "Clubs and societies", "Campus food", "Coding contests", "Placement season", "Studying abroad", "The first day of college", "Making friends in a new city", "Balancing studies and hobbies", "Hackathons", "Online certificates", "Advice to your first-year self"],
  },
  {
    id: "everyday", emoji: "✦", label: "Everyday",
    topics: ["Umbrellas", "Elevator small talk", "The snooze button", "Lost socks", "Queues", "Houseplants", "Packing a suitcase", "Birthday candles", "Street food", "Old photographs", "Rainy Sundays", "Handwriting", "Public libraries", "Window seats", "Keys", "Board games", "Leftovers", "Bus stops", "Fridge magnets", "Haircuts", "Chai breaks", "Morning traffic", "Ceiling fans", "Power cuts", "Train journeys"],
  },
  {
    id: "ideas", emoji: "🧭", label: "Big ideas",
    topics: ["The tragedy of the commons", "Goodhart's law", "Survivorship bias", "The paradox of choice", "Occam's razor", "Chesterton's fence", "The bystander effect", "Parkinson's law", "The Dunning–Kruger effect", "Hanlon's razor", "The Overton window", "Regression to the mean", "The peak–end rule", "Loss aversion", "Second-order thinking", "The Streisand effect", "The Pareto principle", "Confirmation bias", "The spotlight effect", "Moral licensing", "The halo effect", "Anchoring", "The sunk cost fallacy", "First-principles thinking", "The butterfly effect"],
  },
  {
    id: "money", emoji: "💸", label: "Money",
    topics: ["Renting vs buying", "Budgeting", "Tipping culture", "Buy now, pay later", "Inflation", "Index funds", "Impulse purchases", "Splitting the bill", "Salary negotiation", "Frugality", "Credit cards", "Retiring early", "Paying for convenience", "Forgotten subscriptions", "Gift cards", "Saving vs investing", "Money and happiness", "Financial literacy in schools", "UPI and instant payments", "Your first salary", "Emergency funds", "Lending money to friends", "Insurance", "Lifestyle inflation", "Crypto"],
  },
  {
    id: "work", emoji: "💼", label: "Work & careers",
    topics: ["Remote work", "The four-day week", "Job hopping", "Your first job", "Meetings that could be emails", "Mentors", "Burnout", "Career pivots", "Asking for feedback", "Imposter syndrome", "Working at a startup", "Learning on the job", "Hiring for attitude", "Quitting well", "Side projects", "Office small talk", "Unpaid internships", "Job titles", "Personal branding", "Networking", "Work–life balance", "Freelancing", "Managing up", "Dream job vs good pay", "Saying no at work"],
  },
  {
    id: "tech", emoji: "💻", label: "Tech",
    topics: ["Screen time", "Smart homes", "Passwords", "Recommendation algorithms", "Self-driving cars", "Online privacy", "Video calls", "Open-source software", "Digital detox", "Wearables", "Group chats", "Notifications", "Learning to code", "Right to repair", "The cloud", "AI in classrooms", "Dark mode", "Online reviews", "Deepfakes", "Chatbots", "Cybersecurity", "Short-form video", "Electric scooters", "Virtual reality", "The future of search"],
  },
  {
    id: "health", emoji: "🌿", label: "Health",
    topics: ["Sleep", "Morning walks", "Hydration", "Cold showers", "Stretching", "Stress", "Standing desks", "Eating slowly", "Home workouts", "Rest days", "Sunlight", "Breathing", "Posture", "Running", "Caffeine", "Step counts", "Meal prep", "Loneliness", "Yoga", "Mental health days", "Sugar", "Gym culture", "Meditation", "Screen-free evenings", "Fitness trackers"],
  },
  {
    id: "culture", emoji: "🎭", label: "Culture",
    topics: ["Remakes and reboots", "Live concerts", "Museums", "Binge-watching", "Book clubs", "Fan culture", "Street art", "Podcasts", "Vinyl records", "Spoilers", "Award shows", "Video games as art", "Stand-up comedy", "Food trends", "Festivals", "Movie trailers", "Karaoke", "Fashion cycles", "Cricket", "Memes", "Weddings", "Regional cinema", "Anime", "Classical music", "Travel vlogs"],
  },
  {
    id: "science", emoji: "🔭", label: "Science & nature",
    topics: ["Black holes", "Bees", "Volcanoes", "The deep ocean", "Vaccines", "The placebo effect", "Dinosaurs", "Tides", "Living on Mars", "Antibiotics", "Earthquakes", "Photosynthesis", "Time zones", "The speed of light", "Recycling", "Octopuses", "Migration", "Dreams", "Monsoons", "Gravity", "Coral reefs", "The human brain", "Solar power", "Extinction", "Clouds"],
  },
  {
    id: "hot", emoji: "🔥", label: "Hot takes",
    topics: ["Breakfast is overrated", "Pineapple belongs on pizza", "Homework should be banned", "Cats are better than dogs", "Cash should disappear", "Every city needs more trees", "No phones in classrooms", "Weekends should be three days", "Summer is overrated", "Reality TV is actually good", "Tipping should end", "Sequels can beat originals", "Everyone should learn to cook", "Silence is underrated", "Voting should be mandatory", "Uniforms are a good idea", "Books beat movies", "Mornings are better than nights", "Group projects should be optional", "Everyone should take a gap year"],
  },
  {
    id: "personal", emoji: "🪞", label: "About you",
    topics: ["A skill you'd love to master", "Your favourite place", "A lesson learned the hard way", "Someone who shaped you", "Your ideal Sunday", "A risk worth taking", "Advice you ignored", "A habit you broke", "Your hometown", "Something you changed your mind about", "A small win this week", "A class you could teach", "Your comfort food", "A trip you'd take again", "What you'd do with a free year", "A book that stuck with you", "Your biggest fear", "A moment you felt proud", "Your role model", "A goal for this year"],
  },
];
