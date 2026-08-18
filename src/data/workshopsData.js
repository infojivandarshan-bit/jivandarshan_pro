// src/data/workshopsData.js

export const workshopsData = [

  {
    id: 4,
    title: "2-Day Diwali Desserts Workshop",
    subtitle: "Starting 18th Oct 2025",
    img: "i1.jpg",
    url: "/workshops/diwali-desserts",
    startDate: "2025-10-18",
    category: "Upcoming",
    duration: "2 Days",
    price: [
      { type: "Silver", amount: "$110" },
      { type: "Gold", amount: "$130" },
    ],
    description:
      "Make traditional Indian sweets with healthy Satvic ingredients.",
    details: {
      instructor: "Chef Priya Singh",
      mode: "Online (Live)",
      language: "Hindi",
      schedule: [
        { day: 1, date: "18th Oct 2025", time: "11:00 AM - 2:00 PM", topic: "Introduction to Diwali sweets & Satvic ingredients" },
        { day: 2, date: "19th Oct 2025", time: "11:00 AM - 2:00 PM", topic: "Advanced desserts & plating techniques" },
      ],
    },
  },
  {
    id: 5,
    title: "3-Day Healthy Champs Challenge",
    subtitle: "Starting 14th Nov 2025",
    img: "i4.jpg",
    url: "/workshops/healthy-champs",
    startDate: "2025-11-14",
    category: "Upcoming",
    duration: "3 Days",
    price: [
      { type: "Silver", amount: "$110" },
      { type: "Gold", amount: "$140" },
    ],
    description:
      "Fun and educational health challenge designed for kids and parents together.",
    details: {
      instructor: "Team Satvic",
      mode: "Online (Interactive)",
      language: "Gujarati",
      schedule: [
        { day: 1, date: "14th Nov 2025", time: "10:00 AM - 12:00 PM", topic: "Healthy snacks & activities for kids" },
        { day: 2, date: "15th Nov 2025", time: "10:00 AM - 12:00 PM", topic: "Mindful eating & fun fitness games" },
        { day: 3, date: "16th Nov 2025", time: "10:00 AM - 12:00 PM", topic: "Parent-child interactive challenge & awards" },
      ],
    },
  },
  
  {
    id: 7,
    title: "5-Day Mind Detox Challenge",
    subtitle: "Happening Now",
    img: "i3.jpg",
    url: "/workshops/mind-detox",
    startDate: "2025-10-05",
    category: "Ongoing",
    duration: "5 Days",
    price: [
      { type: "Silver", amount: "$100" },
      { type: "Gold", amount: "$130" },
    ],
    description:
      "Cleanse your mind, reduce stress, and reconnect with inner peace through guided meditations.",
    details: {
      instructor: "Yogi Neel",
      mode: "Online (Live)",
      language: "English",
      schedule: [
        { day: 1, date: "5th Oct", time: "7:00 AM - 9:00 AM", topic: "Meditation basics" },
        { day: 2, date: "6th Oct", time: "7:00 AM - 9:00 AM", topic: "Mindfulness practice" },
        { day: 3, date: "7th Oct", time: "7:00 AM - 9:00 AM", topic: "Breathing & stress relief" },
        { day: 4, date: "8th Oct", time: "7:00 AM - 9:00 AM", topic: "Mental clarity & focus" },
        { day: 5, date: "9th Oct", time: "7:00 AM - 9:00 AM", topic: "Integration & Q&A" },
      ],
    },
  },

  {
    id: 9,
    title: "7-Day Raw Food Challenge",
    subtitle: "Ended 10th Aug 2025",
    img: "i5.jpg",
    url: "/workshops/raw-food-challenge",
    startDate: "2025-08-10",
    category: "Past",
    duration: "7 Days",
    price: [
      { type: "Gold", amount: "$120" },
    ],
    description:
      "Experience the benefits of a raw food diet through daily meal plans and live sessions.",
    details: {
      instructor: "Nutritionist Karan Singh",
      mode: "Online (Recorded)",
      language: "English/Hindi",
      schedule: Array.from({ length: 7 }, (_, i) => ({
        day: i + 1,
        topic: `Raw food preparation & guidance Day ${i + 1}`,
      })),
    },
  },
  {
    id: 10,
    title: "10-Day Yoga for Energy Program",
    subtitle: "Ended 20th July 2025",
    img: "i6.jpg",
    url: "/workshops/yoga-energy",
    startDate: "2025-07-10",
    category: "Past",
    duration: "10 Days",
    price: [
      { type: "Platinum", amount: "$200" },
    ],
    description:
      "Rebuild your energy levels through powerful yoga and breathing routines.",
    details: {
      instructor: "Swami Arjun",
      mode: "Online (Recorded)",
      language: "English",
      schedule: Array.from({ length: 10 }, (_, i) => ({
        day: i + 1,
        topic: `Yoga & pranayama routine Day ${i + 1}`,
      })),
    },
  },    

    {
    id: 1,
    title: "2-Day Bread & Sandwiches Workshop",
    subtitle: "Starting 11th Oct 2025",
    img: "i2.jpg",
    url: "/workshops/bread-sandwiches",
    startDate: "2025-10-11",
    category: "Upcoming",
    duration: "2 Days",
    price: [
      { type: "Silver", amount: "$100" },
      { type: "Gold", amount: "$120" },
      { type: "Platinum", amount: "$150" },
    ],
    description:
      "Learn to bake healthy breads and sandwiches using natural Satvic ingredients.",
    details: {
      instructor: "Chef Radhika Mehta",
      mode: "Online (Live)",
      language: "English",
      schedule: [
        { day: 1, date: "11th Oct 2025", time: "10:00 AM - 1:00 PM", topic: "Introduction to Satvic breads & basic sandwiches" },
        { day: 2, date: "12th Oct 2025", time: "10:00 AM - 1:00 PM", topic: "Advanced recipes & interactive Q&A" },
      ],
    },
  },
  {
    id: 2,
    title: "3-Day Juice Fast",
    subtitle: "Starting 31st Oct 2025",
    img: "i7.jpg",
    url: "/workshops/juice-fast",
    startDate: "2025-10-31",
    category: "Upcoming",
    duration: "3 Days",
    price: [
      { type: "Silver", amount: "$130" },
      { type: "Gold", amount: "$150" },
      { type: "Platinum", amount: "$180" },
    ],
    description:
      "Cleanse and rejuvenate your body through a guided juice fasting program.",
    details: {
      instructor: "Dr. Anjali Khanna",
      mode: "Online + Support Group",
      language: "Hindi",
      schedule: [
        { day: 1, date: "31st Oct 2025", time: "8:00 AM - 10:00 AM", topic: "Detox basics & juice recipes" },
        { day: 2, date: "1st Nov 2025", time: "8:00 AM - 10:00 AM", topic: "Advanced fasting tips & wellness Q&A" },
        { day: 3, date: "2nd Nov 2025", time: "8:00 AM - 10:00 AM", topic: "Closing session & personalized guidance" },
      ],
    },
  },
  {
    id: 3,
    title: "21-Day Ultimate Health Challenge",
    subtitle: "Starting 13th Oct 2025",
    img: "i8.jpg",
    url: "/workshops/ultimate-health",
    startDate: "2025-10-13",
    category: "Upcoming",
    duration: "21 Days",
    price: [
      { type: "Gold", amount: "$400" },
      { type: "Platinum", amount: "$500" },
    ],
    description:
      "A transformative 21-day program to reboot your lifestyle and eating habits.",
    details: {
      instructor: "Satvic Team",
      mode: "Online (Self-paced + Live Q&A)",
      language: "English",
      schedule: Array.from({ length: 21 }, (_, i) => ({
        day: i + 1,
        date: `Day ${i + 1}`,
        time: "Flexible",
        topic: "Daily nutrition, exercise & mindfulness plan",
      })),
    },
  },
  // ======================
  // 🔥 ONGOING WORKSHOPS
  // ======================
  {
    id: 6,
    title: "7-Day Heal Yourself Challenge",
    subtitle: "Happening Now",
    img: "i9.jpg",
    url: "/workshops/heal-yourself",
    startDate: "2025-11-17",
    category: "Ongoing",
    duration: "7 Days",
    price: [
      { type: "Silver", amount: "$180" },
      { type: "Premium", amount: "$220" },
    ],
    description:
      "Detoxify and strengthen your immune system naturally through daily guidance.",
    details: {
      instructor: "Dr. Meena Rao",
      mode: "Online (Guided)",
      language: "Hindi",
      schedule: [
        { day: 1, date: "17th Nov", time: "8:00 AM - 10:00 AM", topic: "Morning detox & meditation" },
        { day: 2, date: "18th Nov", time: "8:00 AM - 10:00 AM", topic: "Immune-boosting nutrition" },
        { day: 3, date: "19th Nov", time: "8:00 AM - 10:00 AM", topic: "Yoga & pranayama" },
        { day: 4, date: "20th Nov", time: "8:00 AM - 10:00 AM", topic: "Mindful eating workshop" },
        { day: 5, date: "21st Nov", time: "8:00 AM - 10:00 AM", topic: "Detox smoothie recipes" },
        { day: 6, date: "22nd Nov", time: "8:00 AM - 10:00 AM", topic: "Stress relief techniques" },
        { day: 7, date: "23rd Nov", time: "8:00 AM - 10:00 AM", topic: "Integration & Q&A" },
      ],
    },
  },
  // ======================
  // ⏳ PAST WORKSHOPS
  // ======================
  {
    id: 8,
    title: "Detox & Rejuvenate Challenge",
    subtitle: "Ended 15th Sept 2025",
    img: "i9.jpg",
    url: "/workshops/detox-rejuvenate",
    startDate: "2025-09-10",
    category: "Past",
    duration: "5 Days",
    price: [
      { type: "Silver", amount: "$90" },
    ],
    description:
      "A full-body detox plan to restore your natural vitality and cleanse your system.",
    details: {
      instructor: "Dr. Nisha Sharma",
      mode: "Online (Recorded)",
      language: "English",
      schedule: [
        { day: 1, date: "10th Sept 2025", time: "9:00 AM - 11:00 AM", topic: "Detox basics & morning routine" },
        { day: 2, date: "11th Sept 2025", time: "9:00 AM - 11:00 AM", topic: "Satvic diet recipes" },
        { day: 3, date: "12th Sept 2025", time: "9:00 AM - 11:00 AM", topic: "Mindful meditation & yoga" },
        { day: 4, date: "13th Sept 2025", time: "9:00 AM - 11:00 AM", topic: "Gut cleansing and nutrition tips" },
        { day: 5, date: "14th Sept 2025", time: "9:00 AM - 11:00 AM", topic: "Integration & lifestyle plan" },
      ],
    },
  },
];
