
import React, { useEffect, useMemo, useState, useRef } from "react";
import {
    BadgeCheck,
    ChevronLeft,
    ChevronRight,
    CirclePlay,
    Gift,
    HeartPulse,
    IndianRupee,
    Phone,
    ShieldCheck,
    X,
    Loader2,
    Plus,
    Minus,
    AlertCircle,
    ChevronDown,
    ChevronUp
} from "lucide-react";
// Images are now loaded from CDN
import { Link, useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../services/api";
import { Helmet } from "react-helmet-async";
const DEFAULT_VIDEO_URL =
    "https://cdn.shopify.com/videos/c/o/v/dac6b7f2cdea40a3953973e3954745be.mp4";
const DEFAULT_VIDEO_POSTER_URL = "";
const DEFAULT_ABOUT_URL = "/about";
const YOUTUBE_REGEX =
    /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtu\.be\/)([\w-]{6,})/i;

const benefitPoints = [
    "Detox Body & Natural Panchakarma की सही विधि",
    "आंतों और खून की शुद्धि — हर बीमारी जड़ से खत्म",
    "अस्पताल का भारी खर्च और जिंदगी भर की दवाइयों से छुटकारा",
    "बिना फालतू समय और पैसा गँवाए, नेचुरल रिकवरी",
    "श्री महेंद्र कोराट से LIVE सवाल पूछने का मौका",
];

const bonusItems = [
    "₹1230 के 8 श्री बी. वी. चौहान E-Books - बिल्कुल FREE",
    "₹2000 का Natural Health Report - बिल्कुल FREE",
];

const trustPoints = [
    "लोगों ने अपनी Health में Natural तरीके से बेहतरीन सुधार महसूस किया है",
    "यह Workshop Awareness, Understanding और सही दिशा देने के लिए है",
    "LIVE session में Practical Guidance मिलेगी, Overpromise नहीं",
];

const keyBenefits = [
    "100% Proven System & Recommended By Top Health Experts! 👨‍⚕️",
    "Flush Out Toxins & Rejuvenate Digestion & Kidneys! 🌿",
    "Reverse Diabetes & Balance Blood Sugar Naturally! 🍃",
    "Fix Digestion & Beat Bloating Instantly! 💪",
    "Melt Extra Fat, Boost Metabolism & Stay Fit! 🔥",
    "Supercharge Immunity & Boost Energy Levels! 🛡️",
];

const rootCauses = [
    {
        root: "Poor diet, processed food, and eating without hunger overload the digestion and cause toxin accumulation in the intestines.",
        solution: "Fasting (Langanam) and natural cleansing methods flush out old toxins, allowing the body's vital force to heal the organs.",
    },
    {
        root: "Modern lifestyle causes insulin resistance, poor glucose absorption, and unmanageable blood sugar levels.",
        solution: "A raw food diet and Green Juice provide active enzymes and raw nutrients, balancing the endocrine system to regulate blood sugar naturally.",
    },
    {
        root: "Slow metabolism, hormonal imbalance, and toxin buildup cause fat storage and stubborn weight gain.",
        solution: "The NDS routine speeds up metabolism, removes obstructions in the gut, and helps melt away stubborn fat without intense workouts.",
    },
    {
        root: "Toxins in blood, poor digestion, and oxidative stress cause joint pain, dull skin, and early ageing.",
        solution: "Deep cellular detoxification purifies the blood, restores natural skin glow, and drastically reduces inflammation in the joints.",
    }
];

const detoxInfographicRows = [
    {
        issue: "लिवर, किडनी और शरीर में टॉक्सिन्स का जमाव",
        badge: "🫀",
        rootCause: "गलत खान-पान, तनाव, दवाइयों का अधिक उपयोग और खराब दिनचर्या",
        help: "प्राकृतिक (रॉ) भोजन से शरीर का डिटॉक्स, सही खान-पान और उपवास से अंगों को आराम, शरीर की खुद साफ होने की शक्ति सक्रिय होती है",
    },
    {
        issue: "डायबिटीज (शुगर), BP और कोलेस्ट्रॉल असंतुलन",
        badge: "🩸",
        rootCause: "प्रोसेस्ड फूड, तनाव, निष्क्रिय जीवनशैली और खराब रक्त संचार",
        help: "प्राकृतिक आहार से शुगर संतुलित होती है, शरीर की इंसुलिन संवेदनशीलता बेहतर होती है, कोलेस्ट्रॉल और BP में सुधार आता है, जीवनशैली सुधार से धीरे-धीरे बेहतर कंट्रोल मिलता है",
    },
    {
        issue: "Weight Loss (वजन घटाना) और Metabolism",
        badge: "⚖️",
        rootCause: "धीमा मेटाबॉलिज्म, हार्मोन असंतुलन और गलत खाने की आदतें",
        help: "मेटाबॉलिज्म को प्राकृतिक रूप से सुधारता है, शरीर तेजी से अतिरिक्त फैट को बर्न करने लगता है, बिना क्रैश डाइट या जिम के वजन कम होता है",
    },
    {
        issue: "त्वचा की समस्याएँ और समय से पहले बुढ़ापा",
        badge: "🧴",
        rootCause: "खून में गंदगी, खराब पाचन और तनाव",
        help: "शरीर अंदर से साफ होता है, प्राकृतिक पोषण से त्वचा में निखार आता है, बिना केमिकल के अंदर से सुधार होता है",
    },
    {
        issue: "पाचन समस्याएँ (गैस, एसिडिटी, कब्ज)",
        badge: "🫃",
        rootCause: "गलत खान-पान, अनियमित दिनचर्या और कमजोर पाचन",
        help: "पाचन तंत्र को प्राकृतिक रूप से रीसेट करता है, खाने का सही तरीका और समय सिखाता है, एसिडिटी और कब्ज में राहत मिलती है",
    },
    {
        issue: "कमजोर इम्यूनिटी और बार-बार बीमार होना",
        badge: "🛡️",
        rootCause: "तनाव, खराब पोषण और शरीर में टॉक्सिन्स",
        help: "शरीर को प्राकृतिक पोषण मिलता है, ऊर्जा स्तर बढ़ता है, इम्यूनिटी मजबूत होती है",
    },
    {
        issue: "तनाव, चिंता, मानसिक असंतुलन और नशा मुक्ति",
        badge: "🧠",
        rootCause: "ओवरथिंकिंग, गलत संगत, भावनात्मक दबाव और असंतुलित जीवनशैली",
        help: "मन को शांत करने के तरीके सिखाए जाते हैं, नशे की आदतों से बाहर आने के लिए अनुशासित दिनचर्या अपनाई जाती है, सकारात्मक सोच और आत्मनियंत्रण मजबूत होता है",
    },
    {
        issue: "प्राकृतिक गर्भधारण और सामान्य प्रसव की तैयारी",
        badge: "🤰",
        rootCause: "पोषण की कमी, हार्मोन असंतुलन, तनाव और कमजोर दिनचर्या",
        help: "प्राकृतिक पोषण और सही रूटीन से शरीर की तैयारी बेहतर होती है, हार्मोनल बैलेंस को सपोर्ट मिलता है, सामान्य प्रसव के लिए शरीर और मन को संतुलित करने की दिशा मिलती है",
    },
    {
        issue: "गठिया, घुटने का दर्द और सर्वाइकल देखभाल",
        badge: "🦴",
        rootCause: "सूजन, खराब पाचन, गलत पोस्चर और शरीर में टॉक्सिन्स का जमाव",
        help: "प्राकृतिक डिटॉक्स और एंटी-इन्फ्लेमेटरी फूड से जॉइंट हेल्थ बेहतर होती है, घुटनों और गर्दन पर दबाव कम करने वाली दिनचर्या सिखाई जाती है, दर्द और जकड़न में धीरे-धीरे सुधार आता है",
    },
];

const detoxInfographicTags = [
    "लिवर, किडनी और खून की सफाई",
    "पाचन और गट बैलेंस",
    "त्वचा और एंटी-एजिंग सुधार",
    "वजन और मेटाबॉलिज्म संतुलन",
    "शुगर, BP और हृदय सुधार",
    "तनाव मुक्त और शांत मन",
];

// Updated expert reviews with scrolling layout
const expertReviews = [
    {
        name: "डॉ. श्री शंकर होतचंदानी",
        degree: "[MBBS.MD.Medicine, Dean, Baroda University]",
        clinic: "",
        summary:
            '"NDS(New Diet System) और नेचुरल पंचकर्मा किसी भी पैथी या दवा से बेहतर तरीका है। अस्पतालों में पैसा बर्बाद करने के बजाय इसे एक बार आजमाएं। एक मुलाकात, जीवनभर का साथ — यही NDS का सच है।"',
    },
    {

        name: "डॉ. वाधवाणी, जेतपुर",
        degree: "[M.D.Physician]",
        clinic: "",
        summary:
            '"डिटॉक्सिफिकेशन और मेटाबॉलिज्म बढ़ाने के लिए उत्कृष्ट। मेरे मरीजों को लगातार वजन घटाने और अंगों के स्वास्थ्य में सुधार देखने को मिला। अत्यधिक अनुशंसित।"',
    },
    {
        name: "डॉ. सुरेजा वी. जे., जूनागढ़",
        degree: "[स्त्री रोग विशेषज्ञ (गायनेकोलॉजिस्ट)]",
        clinic: "",
        summary:
            '"महिलाओं से जुड़ी समस्याओं जैसे PCOS, अनियमित पीरियड्स, हार्मोन असंतुलन और वजन बढ़ना में इस सिस्टम से अच्छे परिणाम देखने को मिले हैं।"',
    },
];

const ndsCelebrityFollowers = [
    {
        name: "Savjibhai Dholakia",
        note: "सूरत के डायमंड किंग और प्रसिद्ध व्यवसायी। अपनी अत्यधिक व्यस्त दिनचर्या के बावजूद ये NDS की प्राकृतिक जीवनशैली अपनाकर समाज को स्वस्थ और निरोगी रहने के लिए प्रेरित कर रहे हैं।",
        image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/BD5A3746.jpg?v=1776857555",
    },
    {
        name: "Radhanath Swami",
        note: "लाखों लोगों के प्रेरणास्रोत राधानाथ स्वामी जी भी सात्विक आहार और NDS के नियमों का समर्थन करते हैं। उनकी जीवनशैली हमें सिखाती है कि शरीर और मन का असली स्वास्थ्य प्रकृति से ही जुड़ा है।",
        image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/thumbnail_16.9_size_1_2.png?v=1776857554",
    },
    {
        name: "Mukesh Khanna",
        note: "'शक्तिमान' और 'भीष्म पितामह' के रूप में मशहूर दिग्गज अभिनेता। ये अपनी फिटनेस का राज प्राकृतिक जीवनशैली को मानते हैं और बिना दवाइयों के स्वस्थ रहने की इस NDS विचारधारा की खुलेआम सराहना करते हैं।",
        image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/muk.png?v=1776857606",
    },
];

const internationalNdsClients = [
    {
        country: "USA",
        title: "Patient from Chicago, USA",
        line: "शिकागो (Chicago) की एक पेशेंट की अद्भुत रिकवरी। NDS को फॉलो करके इन्होने दिखाया कि कैसे दुनिया के किसी भी कोने में रहकर आप खुद को बिना दवाइयों के पूरी तरह ठीक कर सकते हैं।",
        image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/usa1.jpg?v=1776856724",
    },
    {
        country: "UK",
        title: "NDS Community - United Kingdom",
        line: "Different lifestyle backgrounds ke log bhi NDS ke natural system se connected hain.",
        image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/fromuk.png?v=1776859110",
    },
    {
        country: "UK",
        title: "NDS Community - United Kingdom",
        line: "International clients ke results aur consistency NDS ki global acceptability ko show karte hain.",
        image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/uk2.png?v=1776859110",
    },
];

const whatsappChatScreens = [
    {

        image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/f3.jpg?v=1776856724",
        title: "Burns Extra Fat Increase Metabolism",
    },
    {
        image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/1f.jpg?v=1776856724",
        title: "Cleanse Liver, Lungs & Kidneys",
    },
    {
        image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/f4.jpg?v=1776856724",
        title: "Manage Blood Sugar Level",
    },
    {
        image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/f2.jpg?v=1776856724",
        title: "Improves Heart Health",
    },
    // {
    //     image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/NDS_Video_Thumbnail_15_1.png?v=1776676824",
    //     title: "Supports Better Digestion",
    // },
];

const keyBenefitData = [
    { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/transfrorm-your-health-naturally.png", title: "अपनी सेहत को प्राकृतिक तरीके से बदलें" },
    { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/manage-blood-sugar-level.png", title: "ब्लड शुगर स्तर को नियंत्रित करें" },
    { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/improves-heart-health.png", title: "हृदय स्वास्थ्य में सुधार करें" },
    { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/cleanse-liver-lunges-kidneys.png", title: "लिवर, फेफड़े और किडनी को साफ करें" },
    { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/boost-your-immunity.png", title: "इम्यूनिटी (प्रतिरोधक क्षमता) बढ़ाएं" },
    { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/glowing-skin-anti-ageing.png", title: "निखरी त्वचा और एंटी-एजिंग लाभ" },
];

const faqs = [
    {
        question: "1. जीवन दर्शन NDS क्या है?",
        answer: "जीवन दर्शन NDS (New Diet System) एक प्राकृतिक जीवनशैली पर आधारित सिस्टम है, जो बीमारी के लक्षण नहीं बल्कि उसके मूल कारण (रूट कॉज़) पर काम करता है।"
    },
    {
        question: "2. यह सिस्टम अन्य उपचारों से अलग कैसे है?",
        answer: "अधिकतर उपचार सिर्फ लक्षणों को कंट्रोल करते हैं, जबकि NDS समस्या की जड़ को समझकर उसे प्राकृतिक तरीके से ठीक करता है, जिससे परिणाम लंबे समय तक टिकाऊ रहते हैं।"
    },
    {
        question: "3. ₹9 के सेशन में क्या मिलेगा?",
        answer: "आपकी समस्या का असली कारण समझाया जाएगा। प्राकृतिक तरीके से ठीक होने का तरीका बताया जाएगा। घर बैठे अपनाने के आसान स्टेप्स मिलेंगे। खान-पान और लाइफस्टाइल की सही दिशा मिलेगी।"
    },
    {
        question: "4. यह सेशन सिर्फ ₹9 का ही क्यों है?",
        answer: "यह एक जागरूकता (Awareness) सेशन है, ताकि ज्यादा से ज्यादा लोग प्राकृतिक हेल्थ के बारे में जान सकें। इसलिए इसकी कीमत बहुत कम रखी गई है।"
    },
    {
        question: "5. क्या इसमें कोई प्रोडक्ट, पाउडर या दवा इस्तेमाल होती है?",
        answer: "नहीं। NDS में किसी भी प्रकार का पाउडर, सप्लीमेंट या दवा इस्तेमाल नहीं होती। यह पूरी तरह प्राकृतिक और रॉ फूड आधारित सिस्टम है।"
    },
    {
        question: "6. क्या मैं घर बैठे सेशन अटेंड कर सकता/सकती हूँ?",
        answer: "हाँ, यह एक ऑनलाइन लाइव सेशन है, जिसे आप मोबाइल या लैपटॉप से घर बैठे आसानी से जॉइन कर सकते हैं।"
    },
    {
        question: "7. NDS से कौन-कौन सी बीमारियों में लाभ देखा गया है?",
        answer: "NDS के माध्यम से कई लोगों ने निम्न समस्याओं में सुधार अनुभव किया है: डायबिटीज (Sugar), ब्लड प्रेशर (BP), कोलेस्ट्रॉल, स्किन समस्याएँ (जैसे सोरायसिस), वजन कम/ज्यादा होना (Weight Loss/Gain), रूमेटॉइड आर्थराइटिस, हार्ट से जुड़ी समस्याएँ (जैसे हार्ट अटैक के बाद रिकवरी, बायपास के बाद देखभाल)। 👉 ध्यान दें: हर व्यक्ति की स्थिति अलग होती है, इसलिए परिणाम व्यक्ति के शरीर और फॉलो करने पर निर्भर करते हैं।"
    },
    {
        question: "8. क्या सेशन के बाद कोर्स लेना जरूरी है?",
        answer: "नहीं, कोर्स लेना पूरी तरह वैकल्पिक (Optional) है। आप पहले सेशन देखकर खुद निर्णय ले सकते हैं।"
    },
    {
        question: "9. अगर मुझे आगे कोर्स करना हो तो प्रक्रिया क्या है?",
        answer: "यदि आपको सेशन अच्छा लगता है: आप सेंटर विजिट कर सकते हैं। वहाँ आपकी सही जांच/रिपोर्ट बनाई जाएगी। फिर बताया जाएगा कि आपकी समस्या NDS से ठीक हो सकती है या नहीं और कितने समय में परिणाम मिलेगा।"
    },
    {
        question: "10. परिणाम कितने समय में मिलते हैं?",
        answer: "सेशन के बाद आपको सही दिशा मिल जाएगी। वास्तविक परिणाम इस बात पर निर्भर करते हैं कि आप कितनी ईमानदारी से इसे फॉलो करते हैं।"
    },
    {
        question: "11. अगर परिणाम नहीं मिला तो क्या होगा?",
        answer: "यदि आपको अपेक्षित परिणाम नहीं मिलता, तो रिफंड की सुविधा भी उपलब्ध होती है (नियम और शर्तों के अनुसार)।"
    },
    {
        question: "12. जीवन दर्शन NDS का सेंटर कहाँ है? क्या विजिट कर सकते हैं?",
        answer: "हमारे सूरत में 2 सेंटर हैं — अडाजन और वराछा, आप वहाँ विजिट कर सकते हैं| इसके अलावा, हम पूरे भारत में धीरे-धीरे विस्तार कर रहे हैं। 👉आप ऑनलाइन सेशन से जुड़कर भी guidance ले सकते हैं 👉अगर आपको सही लगे, तो आगे Appointment लेकर Center Visit OR ONLINE कर सकते हैं।"
    }
];

const testimonialSlides = [
    {
        id: 1,
        title: "जयश्री बेन, Bangalore से",
        subtitle: "12 साल से Rheumatoid Arthritis से परेशान, चलना भी मुश्किल था",
        youtubeUrl: "https://youtube.com/shorts/xIY0PzaIuRQ?si=4T2zjAllW0bv7mIC",
    },
    {
        id: 2,
        title: "भरत परमार – 14 बीमारियों से 1 साथ संघर्ष",
        subtitle: "BP 180 तक, शरीर में 14 बीमारियाँ और हर दिन डर व घबराहट",
        youtubeUrl: "https://youtube.com/shorts/EJKj1CByQ-Y?si=Eja2on9I-pyOY4r6",
    },
    {
        id: 3,
        title: "पुरानी स्किन समस्या से राहत",
        subtitle: "कई सालों से स्किन की समस्या (Psoriasis) से परेशान थे, दवाइयों से भी खास फर्क नहीं पड़ा",
        youtubeUrl: "https://youtube.com/shorts/FWYIP5WcoSk?si=t1B4EAtFCmY9S3PR",
    },
    {
        id: 4,
        title: "उमेश जी – BP, वजन",
        subtitle: "डॉक्टरों ने कहा था BP की दवा कभी बंद नहीं होगी, लेकिन Jivan Darshan NDS से जुड़ने के बाद दवा से भी राहत मिली और वजन भी नियंत्रित हुआ।",
        youtubeUrl: "https://youtube.com/shorts/J-2KJ44V8bg?si=Dz4_PM_MudMsL25W",
    },
];

// Miracle Story Data
const miracleStory = {
    title: "डॉक्टर ने कह दिया था — 6 महीने से ज़्यादा नहीं",
    // quote: "डॉक्टर एडे कहिदु 6 माह नहीं काडो ए वात ने 6 वर्ष थई गया",
    story: "जब डॉक्टरों ने मरीज़ को सिर्फ 6 महीने का वक्त दिया था, तब उन्होंने NDS को अपनाया। आज 6 साल बीत चुके हैं और वो पूरी तरह स्वस्थ हैं। बिना किसी ऑपरेशन या कीमो के, सिर्फ प्राकृतिक जीवनशैली से। ये कोई चमत्कार नहीं, बल्कि NDS सिस्टम की ताकत है।",
    image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/WhatsApp_Image_2026-04-22_at_14.20.14_1.jpg?v=1776855977", // Added a placeholder, you need to replace with actual image URL
    alt: "Miracle Story - NDS Success"
};

const getVideoEmbed = (url, autoplay = true) => {
    if (!url) return null;

    const trimmed = url.trim();
    const youtubeMatch = trimmed.match(YOUTUBE_REGEX);

    if (youtubeMatch) {
        const autoplayParam = autoplay ? "&autoplay=1" : "";
        return {
            type: "iframe",
            src: `https://www.youtube.com/embed/${youtubeMatch[1]}?fs=0&playsinline=1&modestbranding=1&rel=0&showinfo=0&controls=1${autoplayParam}`,
        };
    }

    if (trimmed.includes("youtube.com/embed/")) {
        return { type: "iframe", src: trimmed };
    }

    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
        return { type: "video", src: trimmed };
    }

    return { type: "iframe", src: trimmed };
};

const SessionCourse = () => {
    const location = useLocation();
    const [activeSlide, setActiveSlide] = useState(0);
    const [activeWhatsappSlide, setActiveWhatsappSlide] = useState(0);
    const [activeBenefitSlide, setActiveBenefitSlide] = useState(0);
    const [activeCelebritySlide, setActiveCelebritySlide] = useState(0);
    const [activeGlobalSlide, setActiveGlobalSlide] = useState(0);
    const [activeExpertSlide, setActiveExpertSlide] = useState(0);
    const [showRegisterModal, setShowRegisterModal] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showIntroVideo, setShowIntroVideo] = useState(false);
    const [activeVideo, setActiveVideo] = useState(null);
    const [openFaqIndex, setOpenFaqIndex] = useState(null);
    const [openMobileRows, setOpenMobileRows] = useState({});
    const [registerForm, setRegisterForm] = useState({
        firstName: "",
        phone: "",
    });
    const partialLeadTimerRef = useRef(null);
    const [workshopDetails, setWorkshopDetails] = useState({
        title: '2 घंटे का LIVE Detox Workshop',
        date: null,
        startTime: '7:00 PM',
        endTime: '9:00 PM'
    });
    const [loadingWorkshop, setLoadingWorkshop] = useState(true);

    const toggleFaq = (index) => {
        setOpenFaqIndex(openFaqIndex === index ? null : index);
    };

    const toggleMobileRow = (index) => {
        setOpenMobileRows(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    const searchParams = useMemo(
        () => new URLSearchParams(location.search),
        [location.search]
    );

    const videoUrl = searchParams.get("video") || DEFAULT_VIDEO_URL;
    const videoPosterUrl =
        searchParams.get("poster") || DEFAULT_VIDEO_POSTER_URL;
    const aboutUrl = searchParams.get("about") || DEFAULT_ABOUT_URL;
    const sessionTitle =
        searchParams.get("title") || "Jivan Darshan NDS LIVE Workshop";
    const sessionPrice = Number(searchParams.get("price") || 9);
    const embeddedVideo = useMemo(() => getVideoEmbed(videoUrl), [videoUrl]);

    useEffect(() => {
        document.title = "Jivan Darshan NDS LIVE Workshop | ₹9";
    }, []);

    // Fetch workshop details from API
    // useEffect(() => {
    //     const fetchWorkshopDetails = async () => {
    //         try {
    //             setLoadingWorkshop(true);
    //             const response = await api.get('admin/session-course-title');
                
    //             if (response.data.success && response.data.data) {
    //                 const data = response.data.data;
    //                 setWorkshopDetails({
    //                     title: data.title || workshopDetails.title,
    //                     date: data.date ? new Date(data.date) : null,
    //                     startTime: data.startTime || workshopDetails.startTime,
    //                     endTime: data.endTime || workshopDetails.endTime
    //                 });
    //             }
    //         } catch (error) {
    //             console.error('Error fetching workshop details:', error);
    //             // Keep default values if fetch fails
    //         } finally {
    //             setLoadingWorkshop(false);
    //         }
    //     };

    //     fetchWorkshopDetails();
    // }, []);
    // Fetch workshop details from PUBLIC Site API
useEffect(() => {
    const fetchWorkshopDetails = async () => {
        try {
            setLoadingWorkshop(true);
            
            // ✅ Correct Public Endpoint — session-course specific
            const response = await api.get('/site/session-course-title?page=session-course');

            if (response.data?.success) {
                if (response.data.data) {
                    const data = response.data.data;
                    setWorkshopDetails({
                        title: data.title || '2 घंटे का LIVE Detox Workshop',
                        date: data.date ? new Date(data.date) : null,
                        startTime: data.startTime || '7:00 PM',
                        endTime: data.endTime || '9:00 PM',
                        price: data.price && data.price > 0 ? data.price : null,
                    });
                } else {
                    setWorkshopDetails({
                        title: '2 घंटे का LIVE Detox Workshop',
                        date: null,
                        startTime: '7:00 PM',
                        endTime: '9:00 PM',
                        price: null,
                    });
                }
            }
        } catch (error) {
            console.error('Error fetching workshop details:', error);
            // Keep default values on error
        } finally {
            setLoadingWorkshop(false);
        }
    };

    fetchWorkshopDetails();
}, []);


    useEffect(() => {
        setShowIntroVideo(embeddedVideo?.type !== "iframe" || !videoPosterUrl);
    }, [embeddedVideo?.type, videoPosterUrl, videoUrl]);

    // Cleanup partial lead timer on unmount
    useEffect(() => {
        return () => {
            if (partialLeadTimerRef.current) {
                clearTimeout(partialLeadTimerRef.current);
            }
        };
    }, []);

    const effectiveTitle = sessionTitle;
    // Price: from admin API (workshopDetails.price) → URL param → hardcoded 9
    const effectivePrice = (workshopDetails?.price && workshopDetails.price > 0)
        ? workshopDetails.price
        : (Number.isNaN(sessionPrice) ? 9 : sessionPrice);

    const nextSlide = () => {
        setActiveSlide((prev) => (prev + 1) % testimonialSlides.length);
    };

    const prevSlide = () => {
        setActiveSlide((prev) =>
            prev === 0 ? testimonialSlides.length - 1 : prev - 1
        );
    };

    const nextWhatsappSlide = () => {
        const nextIndex = (activeWhatsappSlide + 1) % whatsappChatScreens.length;
        setActiveWhatsappSlide(nextIndex);
        const container = document.getElementById('whatsapp-scroll-container');
        if (container) {
            const cardWidth = container.scrollWidth / whatsappChatScreens.length;
            container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
        }
    };

    const prevWhatsappSlide = () => {
        const prevIndex = activeWhatsappSlide === 0 ? whatsappChatScreens.length - 1 : activeWhatsappSlide - 1;
        setActiveWhatsappSlide(prevIndex);
        const container = document.getElementById('whatsapp-scroll-container');
        if (container) {
            const cardWidth = container.scrollWidth / whatsappChatScreens.length;
            container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
        }
    };

    const nextBenefitSlide = () => {
        const nextIndex = (activeBenefitSlide + 1) % keyBenefitData.length;
        setActiveBenefitSlide(nextIndex);
        const container = document.getElementById('benefit-scroll-container');
        if (container) {
            const cardWidth = container.scrollWidth / keyBenefitData.length;
            container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
        }
    };

    const prevBenefitSlide = () => {
        const prevIndex = activeBenefitSlide === 0 ? keyBenefitData.length - 1 : activeBenefitSlide - 1;
        setActiveBenefitSlide(prevIndex);
        const container = document.getElementById('benefit-scroll-container');
        if (container) {
            const cardWidth = container.scrollWidth / keyBenefitData.length;
            container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
        }
    };

    const nextCelebritySlide = () => {
        const nextIndex = (activeCelebritySlide + 1) % ndsCelebrityFollowers.length;
        setActiveCelebritySlide(nextIndex);
        const container = document.getElementById('celebrity-scroll-container');
        if (container) {
            const cardWidth = container.scrollWidth / ndsCelebrityFollowers.length;
            container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
        }
    };

    const prevCelebritySlide = () => {
        const prevIndex = activeCelebritySlide === 0 ? ndsCelebrityFollowers.length - 1 : activeCelebritySlide - 1;
        setActiveCelebritySlide(prevIndex);
        const container = document.getElementById('celebrity-scroll-container');
        if (container) {
            const cardWidth = container.scrollWidth / ndsCelebrityFollowers.length;
            container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
        }
    };

    const nextGlobalSlide = () => {
        const nextIndex = (activeGlobalSlide + 1) % internationalNdsClients.length;
        setActiveGlobalSlide(nextIndex);
        const container = document.getElementById('global-scroll-container');
        if (container) {
            const cardWidth = container.scrollWidth / internationalNdsClients.length;
            container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
        }
    };

    const prevGlobalSlide = () => {
        const prevIndex = activeGlobalSlide === 0 ? internationalNdsClients.length - 1 : activeGlobalSlide - 1;
        setActiveGlobalSlide(prevIndex);
        const container = document.getElementById('global-scroll-container');
        if (container) {
            const cardWidth = container.scrollWidth / internationalNdsClients.length;
            container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
        }
    };

    const nextExpertSlide = () => {
        const nextIndex = (activeExpertSlide + 1) % expertReviews.length;
        setActiveExpertSlide(nextIndex);
        const container = document.getElementById('expert-scroll-container');
        if (container) {
            const cardWidth = container.scrollWidth / expertReviews.length;
            container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
        }
    };

    const prevExpertSlide = () => {
        const prevIndex = activeExpertSlide === 0 ? expertReviews.length - 1 : activeExpertSlide - 1;
        setActiveExpertSlide(prevIndex);
        const container = document.getElementById('expert-scroll-container');
        if (container) {
            const cardWidth = container.scrollWidth / expertReviews.length;
            container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
        }
    };

    const visibleSlides = [
        testimonialSlides[
        activeSlide === 0 ? testimonialSlides.length - 1 : activeSlide - 1
        ],
        testimonialSlides[activeSlide],
        testimonialSlides[(activeSlide + 1) % testimonialSlides.length],
    ];

    const visibleWhatsappCards = [
        whatsappChatScreens[
        activeWhatsappSlide === 0 ? whatsappChatScreens.length - 1 : activeWhatsappSlide - 1
        ],
        whatsappChatScreens[activeWhatsappSlide],
        whatsappChatScreens[(activeWhatsappSlide + 1) % whatsappChatScreens.length],
    ];

    const openRegisterModal = () => {
        setShowRegisterModal(true);
    };

    const closeRegisterModal = () => {
        if (isProcessing) return;
        setShowRegisterModal(false);
        setRegisterForm({
            firstName: "",
            phone: "",
        });
    };

    const handleRegisterInputChange = (e) => {
        const { name, value } = e.target;
        const newValue = name === "phone" ? value.replace(/\D/g, "") : value;

        const updatedForm = {
            ...registerForm,
            [name]: newValue,
        };

        setRegisterForm(updatedForm);

        if (partialLeadTimerRef.current) {
            clearTimeout(partialLeadTimerRef.current);
        }

        partialLeadTimerRef.current = setTimeout(() => {
            const trimmedName = updatedForm.firstName.trim();
            const trimmedPhone = updatedForm.phone.trim();

            if (trimmedPhone.length === 10) {
                api.post("/site/session-course-registrations/partial-lead", {
                    fullName: trimmedName || "",
                    phone: trimmedPhone || "",
                    sessionTitle: effectiveTitle,
                    paymentAmount: effectivePrice,
                    sourcePage: "session-course",
                }).catch(() => { });
            }
        }, 2500);
    };

    const loadCashfree = async () => {
        if (window.Cashfree) return window.Cashfree;
        return new Promise((resolve) => {
            const script = document.createElement("script");
            script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
            script.onload = () => resolve(window.Cashfree);
            script.onerror = () => resolve(null);
            document.body.appendChild(script);
        });
    };

    const handleOnlinePayment = async ({
        paymentSessionId,
        cashfreeOrderId,
        registrationId,
        cashfreeMode,
    }) => {
        try {
            if (!paymentSessionId) {
                toast.error("Payment session id is missing.");
                setIsProcessing(false);
                return false;
            }

            const CashfreeInit = await loadCashfree();
            if (!CashfreeInit) {
                toast.error("Failed to load Cashfree");
                setIsProcessing(false);
                return false;
            }

            const cashfree = CashfreeInit({
                mode: cashfreeMode || "sandbox",
            });

            const checkoutOptions = {
                paymentSessionId,
                redirectTarget: "_modal",
            };

            return cashfree.checkout(checkoutOptions).then(async (result) => {
                if (result.error) {
                    toast.error(result.error.message || "Payment Failed");
                    setIsProcessing(false);
                    return false;
                }

                if (result.redirect) {
                    setIsProcessing(false);
                    return false;
                }

                try {
                    const verifyPayload = {
                        registrationId,
                        order_id: cashfreeOrderId,
                        cashfree_order_id: cashfreeOrderId,
                        cashfree_payment_id:
                            result.paymentDetails?.paymentId ||
                            result.paymentDetails?.cf_payment_id ||
                            null,
                        cashfree_signature:
                            result.paymentDetails?.signature ||
                            result.paymentDetails?.cf_signature ||
                            null,
                    };

                    const verifyRes = await api.post(
                        "/site/session-course-registrations/verify-payment",
                        verifyPayload
                    );

                    if (verifyRes.data?.success) {
                        toast.success("Payment successful!");
                        return true;
                    }

                    toast.error("Verification failed");
                    setIsProcessing(false);
                    return false;
                } catch (err) {
                    toast.error(
                        err.response?.data?.message || "Payment verification failed"
                    );
                    setIsProcessing(false);
                    return false;
                }

                setIsProcessing(false);
                return false;
            });
        } catch (error) {
            toast.error("Failed to start online payment");
            setIsProcessing(false);
            return false;
        }
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();

        const trimmedName = registerForm.firstName.trim();
        const trimmedPhone = registerForm.phone.trim();

        if (trimmedPhone.length < 10) {
            toast.error("Please enter a valid 10 digit mobile number");
            return;
        }

        setIsProcessing(true);

        try {
            const response = await api.post("/site/session-course-registrations", {
                fullName: trimmedName,
                phone: trimmedPhone,
                sessionTitle: effectiveTitle,
                paymentAmount: effectivePrice,
                notes: `Session Course Registration: ${effectiveTitle}`,
                sourcePage: "session-course",
            });

            if (!response.data?.success) {
                toast.error(response.data?.message || "Registration save nahi ho saka");
                return;
            }

            if (effectivePrice > 0) {
                if (
                    !response.data?.paymentSessionId ||
                    !response.data?.cashfreeOrderId ||
                    !response.data?.data?._id
                ) {
                    toast.error("Payment session start nahi ho saka");
                    return;
                }

                const paymentStarted = await handleOnlinePayment({
                    paymentSessionId: response.data?.paymentSessionId,
                    cashfreeOrderId: response.data?.cashfreeOrderId,
                    registrationId: response.data?.data?._id,
                    cashfreeMode: response.data?.cashfreeMode,
                });

                if (!paymentStarted) {
                    return;
                }
            }

            toast.success("Registration successful");
            setRegisterForm({
                firstName: "",
                phone: "",
            });
            setShowRegisterModal(false);
        } catch (error) {
            const message =
                error.response?.data?.message ||
                error.message ||
                "Registration save karne me problem aayi";
            toast.error(message);
        } finally {
            setIsProcessing(false);
        }
    };

    return (

        <div className="min-h-screen bg-[linear-gradient(180deg,#fffaf4_0%,#fffef9_36%,#f2f7f2_100%)] text-stone-900">

             <Helmet>
                <title>Jivan Darshan NDS LIVE Workshop | ₹9</title>
                <meta name="description" content="2 घंटे का LIVE Detox Workshop - Jivan Darshan NDS LIVE Workshop. 2-Hour LIVE Detox Workshop by Jivan Darshan NDS. Natural detox for weight loss, diabetes (sugar) & BP. Cleanse gut & purify blood without medicines." />
                <link rel="canonical" href={`https://jivandarshan.com${location.pathname}`} />
            </Helmet>
            
            <section className="relative overflow-hidden py-2">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(21,128,61,0.10),transparent_30%),radial-gradient(circle_at_top_right,rgba(245,158,11,0.12),transparent_34%)]" />
                <div className="relative mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
                    <div className="mb-2 rounded-[22px] border border-amber-200 bg-[linear-gradient(135deg,#fff5cf_0%,#fff9eb_100%)] px-5 py-2 shadow-[0_12px_30px_rgba(180,132,20,0.18)]">
                        <div className="text-center text-sm font-extrabold tracking-[0.14em] text-amber-900 uppercase sm:text-base">
                            {loadingWorkshop ? (
                                <span className="animate-pulse">Loading workshop details...</span>
                            ) : (
                                <>
                                    Workshop Timing: {' '}
                                    {workshopDetails.date 
                                        ? workshopDetails.date.toLocaleDateString('hi-IN', { 
                                            day: 'numeric', 
                                            month: 'long', 
                                            year: 'numeric' 
                                        })
                                        : '23 May 2026'
                                    }, {workshopDetails.startTime} to {workshopDetails.endTime}
                                </>
                            )}
                        </div>
                    </div>
                    <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
                        <div>
                            <h1 className="mt-2 text-[1.55rem] leading-tight font-bold text-green-950 sm:text-4xl lg:text-5xl">
                                {workshopDetails.title || '2 घंटे का LIVE Detox Workshop'}
                            </h1>

                            <p className="mt-3 text-sm leading-6 text-stone-700 sm:text-base sm:leading-7">
                                <strong className="text-red-700">अस्पताल का भारी खर्चा बचेगा!</strong> किसी भी पैथी में जाने पर समय के साथ दवाइयाँ और खर्चा बढ़ता ही है (Life-time दवाइयाँ BP, Sugar, Cholesterol के लिए)।
                                <strong> NDS</strong> में <strong className="bg-yellow-100 px-1 rounded">बिना दवा, बिना समय और पैसा गँवाए</strong>, आंतों और खून की शुद्धि करके हर बीमारी <strong>जड़ से खत्म</strong> होती है।

                            </p>

                            <div className="mt-5 rounded-[24px] border border-green-200 bg-green-50 p-4 shadow-sm">
                                <p className="text-base font-bold text-green-900">🌿 NDS क्यों अलग है?</p>
                                <ul className="mt-3 space-y-2 text-sm text-stone-800">
                                    <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>यहाँ बीमारी नहीं — शरीर को ठीक किया जाता है</span></li>
                                    <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>Detox + Natural Panchkarma से Body साफ होती है</span></li>
                                    <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>खून (Blood), आंत (Gut) और Cells की शुद्धि पर काम होता है</span></li>
                                    <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>शरीर खुद Healing शुरू करता है</span></li>
                                </ul>
                                <div className="mt-3 border-t border-green-200 pt-3 flex flex-wrap gap-4 text-sm font-bold text-red-700">
                                    <span>❌ कोई दवा नहीं</span>
                                    <span>❌ कोई Supplement नहीं</span>
                                    <span>❌ कोई Gym / कसरत नहीं</span>
                                    <span>❌ कोई Extra खर्च नहीं</span>
                                </div>
                                <p className="mt-3 font-bold text-green-900 text-center">👉 सिर्फ सही आहार + सही Lifestyle + सही दिशा</p>
                            </div>

                            <div className="mt-4 rounded-[24px] border border-red-100 bg-white/95 p-4 shadow-sm">
                                <div className="space-y-3">
                                    <p className="text-sm font-bold text-red-700 leading-6">❌ सालों से दवाइयाँ चल रही हैं… फिर भी बीमारी खत्म नहीं?</p>
                                    <p className="text-sm font-bold text-red-700 leading-6">❌ हर महीने अस्पताल और टेस्ट का खर्च बढ़ता जा रहा है?</p>
                                    <p className="text-sm font-bold text-stone-800 border-l-4 border-amber-400 pl-3 py-1 bg-amber-50">👉 सच ये है: दवाइयाँ बीमारी को दबाती हैं, खत्म नहीं करती</p>

                                    <div className="pt-2">
                                        <p className="font-bold text-green-800">🌿 इस LIVE Detox Workshop में जानिए —</p>
                                        <p className="text-sm text-stone-700 mt-1 leading-6 font-medium">
                                            कैसे शरीर को अंदर से Detox करके<br />
                                            बिना दवा, बिना पाउडर, Natural तरीके से<br />
                                            बीमारी की जड़ पर काम किया जाता है
                                        </p>
                                    </div>
                                    <p className="text-[13px] font-bold text-green-800 bg-green-50 p-2 rounded">💰 दवाइयों और अस्पताल के खर्च से छुटकारा पाने की सही दिशा</p>
                                </div>
                            </div>

                            <div className="mt-5 flex flex-col gap-3">
                                <button
                                    type="button"
                                    onClick={openRegisterModal}
                                    className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-3 text-white shadow-[0_14px_28px_rgba(22,101,52,0.24)] transition hover:bg-green-900"
                                >
                                    <span className="text-[15px] font-bold">👉 ₹9 में अभी खुद के डॉक्टर खुद बनें</span>
                                    <span className="text-xs font-medium mt-0.5 opacity-90">👉 दवाइयों पर खर्च बंद करने की दिशा शुरू करें</span>
                                </button>
                                <a
                                    href="#testimonials"
                                    className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-6 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-50"
                                >
                                    लोगों के असली परिणाम और अनुभव देखें
                                </a>
                            </div>
                        </div>

                        <div className="rounded-[28px] border border-amber-100 bg-[linear-gradient(180deg,#fffdf8_0%,#fff6e2_100%)] p-3 shadow-[0_20px_60px_rgba(62,47,18,0.10)] sm:p-4">
                            <div className="grid gap-3">
                                <div className="rounded-[22px] border border-white/70 bg-white p-3 shadow-sm">
                                    <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900">
                                        <Gift size={14} />
                                        फ्री बोनस
                                    </p>

                                    <div className="mt-3 space-y-2.5">
                                        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-3.5 py-3">
                                            <div className="flex items-start gap-3">
                                                <BadgeCheck
                                                    size={16}
                                                    className="mt-0.5 shrink-0 text-green-700"
                                                />
                                                <div>
                                                    <p className="text-[13px] font-extrabold tracking-[0.16em] text-green-800 uppercase">
                                                        FREE E-Books
                                                    </p>
                                                    <p className="mt-1 text-sm leading-5.5 font-medium text-stone-700">
                                                        {bonusItems[0]}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="rounded-2xl border border-amber-100 bg-amber-50 px-3.5 py-3">
                                            <div className="flex items-start gap-3">
                                                <BadgeCheck
                                                    size={16}
                                                    className="mt-0.5 shrink-0 text-green-700"
                                                />
                                                <div>
                                                    <p className="text-[13px] font-extrabold tracking-[0.16em] text-amber-800 uppercase">
                                                        FREE Natural Report
                                                    </p>
                                                    <p className="mt-1 text-sm leading-5.5 font-medium text-stone-700">
                                                        {bonusItems[1]}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 rounded-[20px] border border-rose-100 bg-white p-3 shadow-sm">
                                        <p className="text-[13px] font-bold text-red-700">💸 आपने अब तक कितना खर्च किया?</p>
                                        <ul className="mt-2 space-y-1 text-xs font-medium text-stone-600">
                                            <li>• दवाइयाँ (हर महीने)</li>
                                            <li>• Doctor Consultation</li>
                                            <li>• Tests & रिपोर्ट</li>
                                            <li>• Emergency Hospital Visits</li>
                                        </ul>
                                        <p className="mt-2 text-[13px] font-bold text-stone-800">👉 Total = हजारों से लाखों रुपये</p>
                                        <p className="text-xs text-red-600 font-medium">और फिर भी Permanent Relief नहीं...</p>
                                    </div>

                                    <div className="mt-3 text-center text-[13px] leading-5 font-bold text-green-800 bg-green-50 p-2 rounded-[16px]">
                                        🔥 आज सिर्फ ₹9 में —<br />आपको सही दिशा मिलेगी जो Lifetime खर्च बचा सकती है
                                    </div>

                                    <div className="mt-3 rounded-2xl border border-dashed border-rose-200 bg-rose-50 px-3.5 py-2.5">
                                        <div className="flex items-start gap-3">
                                            <BadgeCheck size={16} className="mt-0.5 shrink-0 text-green-700" />
                                            <div className="flex-1">
                                                <p className="text-xs text-stone-500 line-through">
                                                    Total Value: ₹3230
                                                </p>
                                                <p className="mt-1 flex items-center text-xl font-extrabold text-green-800">
                                                    <IndianRupee size={18} className="mr-1" />
                                                    9
                                                </p>
                                                <p className="text-sm font-semibold text-stone-700">
                                                    आज सिर्फ: ₹9
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={openRegisterModal}
                                    className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white transition hover:bg-green-900"
                                >
                                    <span className="text-sm font-bold">👉 ₹9 में NDS से जुड़ें</span>
                                    <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 LIVE Detox Workshop Join करें</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
                <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
                    <div className="rounded-[28px] border border-green-100 bg-white p-3 shadow-[0_18px_50px_rgba(36,61,40,0.08)] sm:p-4">
                        <p className="mb-2 px-1 text-sm leading-6 font-semibold text-stone-800">
                            देखिए श्री बी. वी. चौहान और श्री महेंद्र कोराट के Seminar की एक झलक
                        </p>
                        <div className="mx-auto max-w-[360px] overflow-hidden rounded-[24px] bg-stone-950 shadow-lg lg:max-w-[380px]">
                            <div className="aspect-[9/16]">
                                {embeddedVideo?.type === "video" ? (
                                    <video
                                        className="h-full w-full object-cover"
                                        controls
                                        autoPlay
                                        muted
                                        loop
                                        playsInline
                                        preload="auto"
                                        src={embeddedVideo.src}
                                        poster={videoPosterUrl || undefined}
                                    />
                                ) : embeddedVideo?.type === "iframe" &&
                                    !showIntroVideo &&
                                    videoPosterUrl ? (
                                    <button
                                        type="button"
                                        onClick={() => setShowIntroVideo(true)}
                                        className="group relative h-full w-full"
                                        aria-label="Play seminar intro video"
                                    >
                                        <img
                                            src={videoPosterUrl}
                                            alt="Seminar intro thumbnail"
                                            className="h-full w-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent transition group-hover:from-black/70" />
                                        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
                                            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/18 ring-1 ring-white/40 backdrop-blur">
                                                <CirclePlay size={34} className="text-white" />
                                            </span>
                                            <p className="mt-4 text-sm font-bold tracking-[0.12em] uppercase">
                                                Play Seminar Intro
                                            </p>
                                        </div>
                                    </button>
                                ) : embeddedVideo?.type === "iframe" ? (
                                    <iframe
                                        className="h-full w-full"
                                        src={embeddedVideo.src}
                                        title="Jivan Darshan Workshop Video"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                ) : (
                                    <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
                                        <CirclePlay size={48} className="text-amber-300" />
                                        <p className="mt-4 text-base font-semibold">
                                            Awareness video यहाँ दिखेगा
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="rounded-[28px] border border-green-100 bg-[linear-gradient(180deg,#f5fbf5_0%,#fffdf8_100%)] p-5 shadow-sm sm:p-6">

                        <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-green-900 shadow-sm">
                            <HeartPulse size={14} className="text-green-700" />
                            Proper Workshop Awareness
                        </p>

                        <h2 className="mt-3 text-2xl leading-tight font-bold text-green-950 sm:text-3xl">
                            सही समझ, सही दिशा, और Natural Health Awareness
                        </h2>

                        <p className="mt-3 text-sm leading-7 text-stone-700 sm:text-base">
                            इस workshop में आपको नई diet system के बारे में बताया जाएगा, बिना
                            दवाई कैसे बेहतर रहा जा सकता है यह समझाया जाएगा, और health को मूल
                            कारण से समझने की सही दिशा दी जाएगी.
                        </p>

                        <p className="mt-2 text-sm leading-7 text-stone-700 sm:text-base">
                            आपके सारे सवालों के जवाब श्री महेंद्र कोराट LIVE देंगे, ताकि आपको
                            Practical Clarity मिले और Workshop सिर्फ सुनने की चीज़ न रह जाए.
                        </p>

                        <p className="mt-2 text-sm leading-7 text-stone-700 sm:text-base">
                            इसमें किसी भी Product या Powder का Use बिल्कुल नहीं होता, केवल
                            Natural Food, Panchkarma और सही जीवनशैली की समझ पर Focus किया
                            जाता है.
                        </p>

                        <div className="mt-4 rounded-2xl bg-amber-50 p-4 border border-amber-200">
                            <p className="font-bold text-amber-900">सिर्फ ₹9 ही क्यों?</p>
                            <p className="mt-2 text-sm font-medium leading-6 text-stone-800">
                                जैसे हजारों लोग बिना दवाई के ठीक हुए हैं और अपना अस्पताल का खर्च बंद किया है, वैसे ही NDS का महत्व बताने के लिए यह एक Awareness Campaign है... जिससे यह सच सब लोगों के पास पहुँचे और जो हार चुके हैं उन्हें नया जीवन मिले।
                            </p>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                            <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900">
                                श्री बी. वी. चौहान - 34 वर्षों का अनुभव
                            </span>
                            <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-900">
                                श्री महेंद्र कोराट - 18 वर्षों का अनुभव
                            </span>
                        </div>
                        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                            <button
                                type="button"
                                onClick={openRegisterModal}
                                className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white transition hover:bg-green-900"
                            >
                                <span className="text-sm font-bold">👉 ₹9 में NDS से जुड़ें</span>
                                <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 LIVE Detox Workshop Join करें</span>
                            </button>
                            <a
                                href="#testimonials"
                                className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-6 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-50"
                            >
                                लोगों के असली परिणाम और अनुभव देखें
                            </a>
                        </div>
                    </div>
                </div>

                {/* <div className="mt-6 mb-2 rounded-[24px] border border-red-100 bg-red-50 p-4 shadow-sm max-w-3xl mx-auto">
                    <p className="text-base font-bold text-red-800 text-center">⚠️ अगर अभी ध्यान नहीं दिया तो क्या होगा?</p>
                    <ul className="mt-3 space-y-2 text-sm font-medium text-stone-800 flex flex-col items-center">
                        <li className="flex gap-2"><span>•</span><span>BP / Sugar की दवा हर साल बढ़ती जाएगी</span></li>
                        <li className="flex gap-2"><span>•</span><span>Lifetime दवा पर depend रहना पड़ेगा</span></li>
                        <li className="flex gap-2"><span>•</span><span>Body अंदर से और weak होती जाएगी</span></li>
                        <li className="flex gap-2"><span>•</span><span>Hospital visits और खर्च कभी खत्म नहीं होगा</span></li>
                    </ul>
                    <p className="mt-4 font-bold text-red-900 bg-red-100 p-2 rounded text-center">👉 क्या आप सच में पूरी जिंदगी दवाइयों पर रहना चाहते हैं?</p>
                </div> */}
            </section>

            <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
                <div className="overflow-hidden rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#f8fff6_0%,#fffdf7_100%)] shadow-[0_20px_60px_rgba(36,61,40,0.10)]">
                    <div className="bg-[linear-gradient(180deg,rgba(34,197,94,0.08)_0%,rgba(255,248,232,0.55)_100%)] px-5 py-4 text-center sm:px-8">
                        <h2 className="mx-auto max-w-5xl text-xl font-extrabold leading-tight text-green-900 sm:text-3xl">
                            🌿 जानिए आपके शरीर में रोग कैसे हुआ और उसकी असली वजह क्या है — Jivan Darshan NDS किसी भी बीमारी को जड़ से कैसे ठीक करता है?
                        </h2>
                        <div className="mx-auto mt-2 max-w-4xl space-y-1">
                            <p className="text-sm font-medium leading-6 text-stone-600 sm:text-base">
                                अधिकतर दवाई केवल लक्षणों को दबाते हैं… लेकिन सही उपचार तब होता है जब शरीर, मन और जीवनशैली को संतुलित किया जाता है।
                            </p>
                            <p className="text-[15px] font-bold text-green-800 sm:text-lg">
                                Jivan Darshan NDS आपके शरीर को प्राकृतिक तरीके से डिटॉक्स, संतुलित और मजबूत करता है — बिना किसी दवा या पाउडर के।
                            </p>
                        </div>
                    </div>

                    {/* Desktop View */}
                    <div className="hidden grid-cols-[1.05fr_1.3fr_1.65fr] bg-[linear-gradient(90deg,#166534_0%,#15803d_50%,#0f766e_100%)] text-white md:grid">
                        <div className="px-6 py-3 text-sm font-extrabold uppercase tracking-wide">
                            स्वास्थ्य समस्या
                        </div>
                        <div className="border-l border-white/15 px-6 py-3 text-sm font-extrabold uppercase tracking-wide">
                            कारण
                        </div>
                        <div className="border-l border-white/15 px-6 py-3 text-sm font-extrabold uppercase tracking-wide">
                            NDS कैसे मदद करता है
                        </div>
                    </div>

                    {/* Mobile View with Accordion */}
                    <div className="md:hidden">
                        {detoxInfographicRows.map((row, idx) => (
                            <div key={row.issue} className="border-b border-green-100">
                                <button
                                    onClick={() => toggleMobileRow(idx)}
                                    className="flex w-full items-center justify-between bg-white px-5 py-4 text-left"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#fef3c7_0%,#dcfce7_100%)] text-xl shadow-inner">
                                            {row.badge}
                                        </div>
                                        <p className="text-sm font-bold leading-5 text-stone-800">
                                            {row.issue}
                                        </p>
                                    </div>
                                    {openMobileRows[idx] ? (
                                        <ChevronUp size={20} className="text-green-700 shrink-0 ml-2" />
                                    ) : (
                                        <ChevronDown size={20} className="text-stone-500 shrink-0 ml-2" />
                                    )}
                                </button>

                                {openMobileRows[idx] && (
                                    <div className="bg-amber-50/30 px-5 py-4 border-t border-green-100">
                                        <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-stone-500">
                                            कारण
                                        </div>
                                        <p className="mt-1 text-sm font-medium leading-6 text-stone-700">
                                            {row.rootCause}
                                        </p>

                                        <div className="mt-3 pt-2">
                                            <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-green-700">
                                                NDS कैसे मदद करता है
                                            </div>
                                            <div className="mt-1 text-sm font-medium leading-6 text-stone-800">
                                                <ul className="list-inside list-disc space-y-1">
                                                    {row.help.split(',').map((point, pointIdx) => (
                                                        <li key={pointIdx}>{point.trim()}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Desktop Rows */}
                    <div className="hidden md:block">
                        {detoxInfographicRows.map((row) => (
                            <div
                                key={row.issue}
                                className="grid grid-cols-1 md:grid-cols-[1.05fr_1.3fr_1.65fr]"
                            >
                                <div className="bg-white px-5 py-4 md:px-6">
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#fef3c7_0%,#dcfce7_100%)] text-xl shadow-inner">
                                            {row.badge}
                                        </div>
                                        <div>
                                            <p className="text-[15px] font-bold leading-6 text-stone-800">
                                                {row.issue}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-amber-50/30 px-5 py-4 md:border-l md:border-green-100 md:px-6">
                                    <p className="text-sm font-medium leading-6 text-stone-700">
                                        {row.rootCause}
                                    </p>
                                </div>

                                <div className="bg-green-50/40 px-5 py-4 md:border-l md:border-green-100 md:px-6">
                                    <div className="text-sm font-medium leading-6 text-stone-800">
                                        <ul className="list-inside list-disc space-y-1">
                                            {row.help.split(',').map((point, idx) => (
                                                <li key={idx}>{point.trim()}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="bg-[linear-gradient(90deg,#166534_0%,#15803d_55%,#14532d_100%)] px-5 py-6 text-center text-white sm:px-8">
                        <p className="text-xl font-extrabold leading-tight sm:text-2xl">
                            💥 संक्षेप में:
                        </p>
                        <p className="mt-2 text-lg font-bold sm:text-xl">
                            👉 हम सिर्फ “अच्छा महसूस” नहीं करवाते… हम आपके शरीर को अंदर से रीसेट करते हैं
                        </p>
                        <p className="mt-2 text-base font-extrabold text-amber-200 sm:text-lg">
                            BP Sugar Cholesterol जड़ से समाप्त
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                            {detoxInfographicTags.map((tag) => (
                                <span
                                    key={tag}
                                    className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white shadow-sm ring-1 ring-white/20 backdrop-blur-sm sm:text-sm"
                                >
                                    ✓ {tag}
                                </span>
                            ))}
                        </div>

                        <div className="mt-6 space-y-2">
                            <h4 className="text-lg font-extrabold text-amber-300">
                                🌿 एक ही प्राकृतिक सिस्टम – 360° हीलिंग
                            </h4>
                            <p className="text-sm font-bold sm:text-base opacity-90">
                                कोई दवा नहीं ❌ कोई पाउडर नहीं ❌ कोई सप्लीमेंट नहीं ❌ कोई जिम/कसरत नहीं ❌ <br className="sm:hidden" />
                                सिर्फ प्राकृतिक भोजन ✔ सही जीवनशैली ✔ सही सोच ✔
                            </p>
                        </div>

                        <div className="mt-6 border-t border-white/10 pt-5">
                            <p className="italic text-green-50/80 text-sm sm:text-base">
                                "जब शरीर और मन को सही दिशा मिलती है, तो शरीर खुद ही ठीक होने लगता है।"
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Updated Doctor's Opinion Section with Scrolling */}
            <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
                <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#fffef8_0%,#f8fff6_100%)] px-5 py-4 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
                    <div className="text-center">
                        <h2 className="text-xl font-extrabold text-green-900 sm:text-2xl">
                            डॉक्टर्स की राय: Jivan Darshan NDS के बारे में क्या कहते हैं एक्सपर्ट्स?
                        </h2>
                    </div>

                    <div className="group relative mt-5">
                        <button
                            type="button"
                            onClick={prevExpertSlide}
                            className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
                            aria-label="Previous expert cards"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <button
                            type="button"
                            onClick={nextExpertSlide}
                            className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
                            aria-label="Next expert cards"
                        >
                            <ChevronRight size={20} />
                        </button>

                        <div
                            id="expert-scroll-container"
                            className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto px-2 pb-2 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
                        >
                            {expertReviews.map((expert, index) => (
                                <article
                                    key={expert.name}
                                    className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-[28px] border border-green-100 bg-white px-5 pb-6 pt-6 text-center shadow-[0_16px_40px_rgba(36,61,40,0.08)] transition-all duration-300 hover:shadow-[0_20px_50px_rgba(36,61,40,0.12)] sm:w-[calc(50%-8px)] lg:w-[calc(33.33%-11px)]"
                                >
                                    <div className="text-lg tracking-[0.22em] text-teal-500">
                                        ★★★★★
                                    </div>

                                    <h3 className="mt-2 text-xl font-bold text-stone-900">
                                        {expert.name}
                                    </h3>
                                    {expert.degree && (
                                        <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                                            {expert.degree}
                                        </p>
                                    )}
                                    {expert.clinic && (
                                        <p className="mt-1 text-sm font-bold text-green-800">
                                            {expert.clinic}
                                        </p>
                                    )}

                                    <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-[linear-gradient(90deg,#f59e0b_0%,#22c55e_100%)]" />

                                    <p className="mt-4 text-sm font-semibold leading-7 text-stone-700">
                                        {expert.summary}
                                    </p>
                                </article>
                            ))}
                        </div>

                        <div className="mt-5 flex items-center justify-center gap-2.5 sm:hidden">
                            {expertReviews.map((_, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => {
                                        setActiveExpertSlide(index);
                                        const container = document.getElementById('expert-scroll-container');
                                        if (container) {
                                            const cardWidth = container.scrollWidth / expertReviews.length;
                                            container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
                                        }
                                    }}
                                    className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeExpertSlide
                                        ? "w-6 bg-green-700"
                                        : "bg-stone-300 hover:bg-stone-400"
                                        }`}
                                    aria-label={`Go to expert slide ${index + 1}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Celebrity Followers Section */}
            <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
                <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#f8fff6_0%,#fffef8_100%)] px-5 py-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
                    <div className="text-center">
                        <p className="text-[11px] font-bold tracking-[0.22em] text-green-800 uppercase">
                            NDS In Public Life
                        </p>
                        <h2 className="mt-2 text-2xl font-extrabold leading-tight text-green-950 sm:text-3xl">
                            देखिए कौन-कौन NDS lifestyle को follow कर रहा है
                        </h2>
                        <p className="mx-auto mt-2 max-w-3xl text-sm font-medium leading-7 text-stone-700 sm:text-base">
                            बड़े नाम और wellness-focused लोग NDS की natural approach को अपनी routine का हिस्सा बना रहे हैं।
                        </p>
                    </div>

                    <div className="group relative mt-5">
                        <button
                            type="button"
                            onClick={prevCelebritySlide}
                            className="animate-blink absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
                            aria-label="Previous celebrity cards"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <button
                            type="button"
                            onClick={nextCelebritySlide}
                            className="animate-blink absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
                            aria-label="Next celebrity cards"
                        >
                            <ChevronRight size={20} />
                        </button>

                        <div
                            id="celebrity-scroll-container"
                            className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto px-2 pb-2 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
                        >
                            {ndsCelebrityFollowers.map((person) => (
                                <article
                                    key={person.name}
                                    className="relative w-[280px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_12px_32px_rgba(36,61,40,0.08)] transition-all duration-300 hover:shadow-[0_14px_45px_rgba(36,61,40,0.1)] sm:w-[calc(50%-8px)] lg:w-[calc(33.33%-11px)]"
                                >
                                    <div className="aspect-[16/10] overflow-hidden bg-stone-100">
                                        <img
                                            src={person.image}
                                            alt={person.name}
                                            className="h-full w-full object-cover"
                                            loading="lazy"
                                        />
                                    </div>
                                    <div className="p-4">
                                        <h3 className="text-base font-bold text-green-950">
                                            {person.name}
                                        </h3>
                                        <p className="mt-1 text-sm leading-6 text-stone-700">
                                            {person.note}
                                        </p>
                                    </div>
                                </article>
                            ))}
                        </div>

                        <div className="mt-5 flex items-center justify-center gap-2.5 sm:hidden">
                            {ndsCelebrityFollowers.map((_, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => {
                                        setActiveCelebritySlide(index);
                                        const container = document.getElementById('celebrity-scroll-container');
                                        if (container) {
                                            const cardWidth = container.scrollWidth / ndsCelebrityFollowers.length;
                                            container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
                                        }
                                    }}
                                    className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeCelebritySlide
                                        ? "w-6 bg-green-700"
                                        : "bg-stone-300 hover:bg-stone-400"
                                        }`}
                                    aria-label={`Go to celebrity slide ${index + 1}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </section>
            {/* Miracle Story Section */}
            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="rounded-[34px] border border-amber-200 bg-[linear-gradient(135deg,#fff8e7_0%,#ffffff_100%)] p-5 shadow-[0_20px_60px_rgba(120,80,20,0.12)] sm:p-8">
                    <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-8">

                        <div className="md:w-2/3">
                            <p className="inline-flex rounded-full bg-red-100 px-4 py-1.5 text-sm font-extrabold text-red-800 uppercase tracking-wider">
                                🔥 Miracle Story 🔥
                            </p>
                            <h3 className="mt-3 text-2xl font-extrabold text-stone-900 sm:text-3xl">
                                {miracleStory.title}
                            </h3>
                            <p className="mt-4 text-base leading-7 font-medium text-stone-700">
                                {miracleStory.story}
                            </p>
                            <div className="md:w-1/3">
                                <div className="overflow-hidden rounded-2xl shadow-xl">
                                    <img
                                        src={miracleStory.image}
                                        alt={miracleStory.alt}
                                        className="h-auto w-full object-cover"
                                        loading="lazy"
                                    />
                                </div>
                            </div>
                            <p className="mt-4 text-sm font-bold text-green-800">
                                👉 कोई भी ऑपरेशन या सर्जरी कराने से पहले एक बार NDS का प्राकृतिक तरीका जरूर आजमाएं। आप खुद ही चमत्कार देखेंगे।
                            </p>
                        </div>

                    </div>
                </div>
            </section>

            {/* YouTube Videos Section */}
            <section
                id="testimonials"
                className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8"
            >
                <div className="rounded-[32px] border border-green-100 bg-white p-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:p-6">
                    <div className="flex items-end justify-between gap-4">
                        <div>
                            <p className="text-[11px] font-bold tracking-[0.22em] text-green-800 uppercase">
                                Our Top Results
                            </p>
                            <h2 className="mt-2 text-2xl font-bold text-green-950 sm:text-3xl">
                                सच्ची घटना, नया जीवन
                            </h2>
                            <p className="mt-2 max-w-3xl text-sm leading-7 font-medium text-stone-800 sm:text-base">
                                ये सिर्फ बातें नहीं हैं. 18 साल से श्री महेंद्र कोराट हजारों लोगों को
                                बिना दवाई बेहतर जीवन की दिशा दिखा चुके हैं. जिनमें से कुछ झलक
                                नीचे है.
                            </p>
                        </div>
                    </div>

                    <div className="relative mt-5">
                        <button
                            type="button"
                            onClick={prevSlide}
                            className="absolute left-[-8px] top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-md transition hover:bg-green-50 sm:left-[-18px]"
                            aria-label="Previous testimonials"
                        >
                            <ChevronLeft size={18} />
                        </button>

                        <button
                            type="button"
                            onClick={nextSlide}
                            className="absolute right-[-8px] top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-md transition hover:bg-green-50 sm:right-[-18px]"
                            aria-label="Next testimonials"
                        >
                            <ChevronRight size={18} />
                        </button>

                        <div className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto px-2 pb-4 snap-x snap-mandatory sm:px-0 lg:justify-center">
                            {visibleSlides.map((slide, index) => {
                                const videoEmbed = getVideoEmbed(slide.youtubeUrl, false);
                                return (
                                    <article
                                        key={`${slide.id}-${index}`}
                                        className="relative w-[85vw] shrink-0 snap-center overflow-hidden rounded-[26px] border border-stone-200 bg-stone-50 shadow-sm sm:w-[340px] lg:w-[31%]"
                                    >
                                        <div className="relative aspect-[4/5] overflow-hidden bg-stone-950">
                                            {videoEmbed?.type === "iframe" ? (
                                                <iframe
                                                    className="h-full w-full"
                                                    src={videoEmbed.src}
                                                    title={slide.title}
                                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                    allowFullScreen
                                                />
                                            ) : videoEmbed?.type === "video" ? (
                                                <video
                                                    className="h-full w-full object-cover"
                                                    controls
                                                    playsInline
                                                    preload="metadata"
                                                    src={videoEmbed.src}
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center text-white">
                                                    <CirclePlay size={42} className="text-amber-300" />
                                                </div>
                                            )}
                                            <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2 justify-start">
                                                <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-green-900 shadow-sm">
                                                    <CirclePlay size={14} />
                                                    {/* <span>
                                                        Video Testimonial
                                                    </span> */}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="p-4">
                                            <h3 className="text-lg font-bold text-stone-900">
                                                {slide.title}
                                            </h3>
                                            <p className="mt-2 text-sm leading-6 text-stone-600">
                                                {slide.subtitle}
                                            </p>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
                <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#fffef8_0%,#f8fff6_100%)] px-4 py-4 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
                    <div className="mb-4 text-center">
                        <h2 className="text-xl font-extrabold text-green-900 sm:text-3xl">
                            Jivan Darshan NDS के बेहतरीन परिणाम
                        </h2>
                        <p className="mt-1 text-sm font-semibold text-stone-500">
                            देखिए कैसे लोग हमारे प्राकृतिक सिस्टम से अपना जीवन बदल रहे हैं
                        </p>
                    </div>

                    <div className="group relative">
                        <button
                            type="button"
                            onClick={prevWhatsappSlide}
                            className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
                            aria-label="Previous screenshots"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <button
                            type="button"
                            onClick={nextWhatsappSlide}
                            className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
                            aria-label="Next screenshots"
                        >
                            <ChevronRight size={20} />
                        </button>

                        <div
                            id="whatsapp-scroll-container"
                            className="scrollbar-hide flex items-stretch gap-3 overflow-x-auto px-2 pb-4 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
                        >
                            {whatsappChatScreens.map((card, index) => (
                                <article
                                    key={`${card.image}-${index}`}
                                    className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_10px_30px_rgba(36,61,40,0.06)] transition-all duration-300 hover:shadow-[0_14px_45px_rgba(36,61,40,0.1)] sm:w-[calc(33.33%-11px)] lg:w-[calc(20%-13px)]"
                                >
                                    <div className="bg-[linear-gradient(180deg,#f4fbf4_0%,#ffffff_100%)] p-2.5">
                                        <div className="overflow-hidden rounded-[18px] border border-green-100 bg-white">
                                            <img
                                                src={card.image}
                                                alt={card.title}
                                                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                                                loading="lazy"
                                            />
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>

                        <div className="mt-4 flex items-center justify-center gap-2.5 sm:hidden">
                            {whatsappChatScreens.map((_, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => {
                                        setActiveWhatsappSlide(index);
                                        const container = document.getElementById('whatsapp-scroll-container');
                                        if (container) {
                                            const cardWidth = container.scrollWidth / whatsappChatScreens.length;
                                            container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
                                        }
                                    }}
                                    className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeWhatsappSlide
                                        ? "w-6 bg-green-700"
                                        : "bg-stone-300 hover:bg-stone-400"
                                        }`}
                                    aria-label={`Go to screenshot ${index + 1}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
                <div className="rounded-[26px] border border-blue-100 bg-[linear-gradient(180deg,#f8fbff_0%,#ffffff_100%)] p-4 shadow-[0_18px_60px_rgba(27,63,110,0.08)] sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            {/* <p className="text-[11px] font-bold tracking-[0.2em] text-blue-700 uppercase">
                                Global Reach
                            </p> */}
                            <h3 className="mt-1 text-xl font-extrabold text-stone-900 sm:text-2xl">
                                सिर्फ India में नहीं, दूसरे देशों में भी लोग NDS follow कर रहे हैं
                            </h3>
                        </div>
                    </div>

                    <div className="group relative mt-4">
                        <button
                            type="button"
                            onClick={prevGlobalSlide}
                            className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-blue-200 bg-white/95 text-blue-900 shadow-lg transition hover:bg-blue-50 hover:scale-105 active:scale-95"
                            aria-label="Previous global cards"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <button
                            type="button"
                            onClick={nextGlobalSlide}
                            className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-blue-200 bg-white/95 text-blue-900 shadow-lg transition hover:bg-blue-50 hover:scale-105 active:scale-95"
                            aria-label="Next global cards"
                        >
                            <ChevronRight size={20} />
                        </button>

                        <div
                            id="global-scroll-container"
                            className="scrollbar-hide flex items-stretch gap-3 overflow-x-auto px-2 pb-2 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
                        >
                            {internationalNdsClients.map((client) => (
                                <article
                                    key={client.country}
                                    className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm transition-all duration-300 hover:shadow-md sm:w-[calc(50%-8px)] lg:w-[calc(33.33%-11px)]"
                                >
                                    <div className="aspect-[16/10] overflow-hidden bg-white flex items-center justify-center p-2 border-b border-blue-50">
                                        <img
                                            src={client.image}
                                            alt={client.title}
                                            className="h-full w-full object-contain"
                                            loading="lazy"
                                        />
                                    </div>
                                    <div className="p-4">
                                        <p className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold tracking-[0.12em] text-blue-800 uppercase">
                                            {client.country}
                                        </p>
                                        <h4 className="mt-2 text-base font-bold text-stone-900">
                                            {client.title}
                                        </h4>
                                        <p className="mt-1 text-sm leading-6 text-stone-600">
                                            {client.line}
                                        </p>
                                    </div>
                                </article>
                            ))}
                        </div>

                        <div className="mt-4 flex items-center justify-center gap-2.5 sm:hidden">
                            {internationalNdsClients.map((_, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => {
                                        setActiveGlobalSlide(index);
                                        const container = document.getElementById('global-scroll-container');
                                        if (container) {
                                            const cardWidth = container.scrollWidth / internationalNdsClients.length;
                                            container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
                                        }
                                    }}
                                    className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeGlobalSlide
                                        ? "w-6 bg-blue-700"
                                        : "bg-stone-300 hover:bg-stone-400"
                                        }`}
                                    aria-label={`Go to global slide ${index + 1}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
                <div className="mt-6 rounded-[24px] bg-green-50 border border-green-200 p-6 max-w-2xl mx-auto">
                    <p className="text-center text-lg font-bold text-green-800">🌿 NDS समझ तो लीजिए, पूरे जीवन का साथ मिल जाएगा</p>
                    <p className="mt-2 text-center text-sm font-bold text-stone-700">
                        ₹9 waste नहीं होंगे — कम से कम ₹200 का Free Natural Report और ₹1239 की NDS (बी. वी. चौहान) बुक तो Free मिलेगी ही...
                    </p>
                    <p className="mt-4 text-center text-base font-bold text-green-900">👉 अपनी Health के लिए आज ही पहला कदम बढ़ाएं!</p>
                </div>

                <div className="mt-6 flex justify-center">
                    <button
                        type="button"
                        onClick={openRegisterModal}
                        className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-8 py-3 text-white shadow-[0_14px_28px_rgba(22,101,52,0.24)] transition hover:bg-green-900"
                    >
                        <span className="text-[15px] font-bold">👉 ₹9 में NDS से जुड़ें</span>
                        <span className="text-xs font-medium mt-0.5 opacity-90">👉 LIVE Detox Workshop Join करें</span>
                    </button>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
                <div className="text-center mb-4">
                    <h2 className="text-2xl font-extrabold text-stone-900 sm:text-4xl">
                        Key Health Benefits
                    </h2>
                    <p className="mt-1 text-sm font-medium text-stone-500">
                        Jivan Darshan NDS आपके शरीर के लिए क्यों जरूरी है?
                    </p>
                </div>

                <div className="group relative px-2 sm:px-4">
                    <button
                        type="button"
                        onClick={prevBenefitSlide}
                        className="absolute left-[-10px] top-1/2 z-20 flex h-10 w-10 -translate-y-25 items-center justify-center rounded-full border border-stone-100 bg-white text-stone-600 shadow-xl transition hover:bg-stone-50 hover:text-stone-900 sm:left-[-15px]"
                        aria-label="Previous benefits"
                    >
                        <ChevronLeft size={20} />
                    </button>

                    <button
                        type="button"
                        onClick={nextBenefitSlide}
                        className="absolute right-[-10px] top-1/2 z-20 flex h-10 w-10 -translate-y-25 items-center justify-center rounded-full border border-stone-100 bg-white text-stone-600 shadow-xl transition hover:bg-stone-50 hover:text-stone-900 sm:right-[-15px]"
                        aria-label="Next benefits"
                    >
                        <ChevronRight size={20} />
                    </button>

                    <div
                        id="benefit-scroll-container"
                        className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto pb-4 snap-x snap-mandatory lg:gap-4 lg:overflow-x-hidden"
                    >
                        {keyBenefitData.map((card, index) => (
                            <article
                                key={`benefit-${index}`}
                                className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-3xl border border-stone-100 bg-white shadow-lg transition-all duration-500 hover:shadow-xl sm:w-[320px] lg:w-[calc(25%-12px)]"
                            >
                                <div className="aspect-square overflow-hidden bg-stone-50 sm:aspect-[4/5] lg:aspect-square">
                                    <img
                                        src={card.image}
                                        alt={card.title}
                                        className="h-full w-full object-contain transition-transform duration-700 hover:scale-105"
                                        loading="lazy"
                                    />
                                </div>
                                <div className="p-3 bg-white">
                                    <p className="text-center text-xs font-bold leading-5 text-teal-800 uppercase tracking-wide sm:text-sm lg:text-xs">
                                        {card.title}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className="mt-6 flex items-center justify-center gap-2">
                        {keyBenefitData.map((_, index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() => {
                                    setActiveBenefitSlide(index);
                                    const container = document.getElementById('benefit-scroll-container');
                                    if (container) {
                                        const cardWidth = container.scrollWidth / keyBenefitData.length;
                                        container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
                                    }
                                }}
                                className={`h-2.5 rounded-full transition-all duration-300 ${index === activeBenefitSlide
                                    ? "w-6 bg-teal-600"
                                    : "w-2.5 bg-stone-200 hover:bg-stone-300"
                                    }`}
                                aria-label={`Go to slide ${index + 1}`}
                            />
                        ))}
                    </div>

                    <div className="mt-8 flex justify-center">
                        <button
                            type="button"
                            onClick={openRegisterModal}
                            className="inline-flex items-center justify-center rounded-full bg-green-800 px-8 py-3 text-sm font-extrabold text-white shadow-xl transition hover:bg-green-900 hover:scale-105 active:scale-95"
                        >
                            Start Your Healing Journey
                        </button>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-4xl rounded-[32px] border border-green-100 bg-white p-5 shadow-[0_18px_60px_rgba(36,61,40,0.06)] sm:p-6">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-green-950 sm:text-3xl italic">
                            ❓ FAQ - आपके सवाल, हमारे जवाब
                        </h2>
                    </div>
                    <div className="mt-5 space-y-3">
                        {faqs.map((faq, index) => (
                            <div
                                key={index}
                                className={`overflow-hidden rounded-2xl border transition-all duration-300 ${openFaqIndex === index ? "border-green-200 bg-green-50/50 shadow-sm" : "border-stone-100 bg-white hover:border-green-100"}`}
                            >
                                <button
                                    type="button"
                                    onClick={() => toggleFaq(index)}
                                    className="flex w-full items-center justify-between p-4 text-left"
                                >
                                    <span className="text-sm font-semibold text-stone-900 pr-3">
                                        {faq.question}
                                    </span>
                                    {openFaqIndex === index ? (
                                        <Minus className="shrink-0 text-green-600" size={18} />
                                    ) : (
                                        <Plus className="shrink-0 text-stone-400" size={18} />
                                    )}
                                </button>
                                <div
                                    className={`px-4 pb-4 transition-all duration-300 ease-in-out ${openFaqIndex === index ? "block opacity-100" : "hidden opacity-0"}`}
                                >
                                    <p className="text-sm leading-6 text-stone-600">
                                        {faq.answer}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section
                id="register"
                className="mx-auto max-w-7xl px-4 py-2 pb-8 sm:px-6 lg:px-8"
            >
                {/* <div className="rounded-[34px] border border-amber-200 bg-[linear-gradient(180deg,#fff8e8_0%,#ffffff_100%)] px-4 py-4 shadow-[0_18px_60px_rgba(140,100,20,0.10)] sm:px-6 sm:py-5">
                    <div className="mt-3 grid gap-3 md:grid-cols-3">
                        {trustPoints.map((point) => (
                            <div
                                key={point}
                                className="rounded-3xl border border-white bg-white px-4 py-3 shadow-sm"
                            >
                                <ShieldCheck className="text-green-700" size={18} />
                                <p className="mt-2 text-sm leading-6 text-stone-700">{point}</p>
                            </div>
                        ))}
                    </div> */}

                <div className="mt-4 rounded-[28px] bg-green-950 px-5 py-5 text-white sm:px-6 sm:py-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <h3 className="text-xl font-bold sm:text-2xl">
                                आज सिर्फ ₹9 में अपनी सीट Secure करें
                            </h3>
                            <p className="mt-2 max-w-2xl text-sm leading-6 text-green-50/85 sm:text-base">
                                जो पैसे आप दवाओं और बार-बार के खर्च में लगाते हैं, उन्हें
                                बचाइए. सिर्फ ₹9 की workshop में जुड़िए और अपने शरीर, अपनी
                                health और अपनी सही दिशा के बारे में बहुत कुछ जानिए.
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:min-w-[250px]">
                            <button
                                type="button"
                                onClick={openRegisterModal}
                                className="inline-flex items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-bold text-green-950 transition hover:bg-green-50"
                            >
                                ₹9 में अभी सीट बुक करें
                            </button>
                        </div>
                    </div>
                </div>
                {/* </div> */}
            </section>

            <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
                <div className="rounded-[34px] border border-green-100 bg-white px-4 py-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-6 sm:py-5">
                    <h2 className="text-xl font-bold text-green-950 sm:text-2xl">
                        Contact Us
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-stone-700 sm:text-base">
                        अगर आपको workshop, registration या health guidance के बारे में कुछ
                        पूछना हो, तो हमसे सीधे जुड़ें.
                    </p>

                    <div className="mt-3 grid gap-3 md:grid-cols-2 mb-10">
                        <div className="rounded-3xl border border-amber-100 bg-amber-50 px-4 py-3">
                            <p className="text-xs font-extrabold tracking-[0.18em] text-amber-800 uppercase">
                                Mobile Number
                            </p>
                            <p className="mt-1 flex items-center gap-2 text-base font-bold text-stone-900 sm:text-lg">
                                <Phone size={16} className="text-amber-800" />
                                +91 98248 78118
                            </p>
                        </div>

                        <div className="rounded-3xl border border-green-100 bg-green-50 px-4 py-3">
                            <p className="text-xs font-extrabold tracking-[0.18em] text-green-800 uppercase">
                                Address
                            </p>
                            <p className="mt-1 text-sm leading-6 font-bold text-stone-900 sm:text-base">
                                Surat, Gujarat
                                <br />
                                पहली मंज़िल, ईश्वरकृपा सोसाइटी, बॉम्बे मार्केट–पुणागाम रोड,
                                त्रिकमनगर-2, लक्ष्मी कृपा सोसाइटी, वराछा, सूरत, गुजरात 395010
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Sticky Bottom CTA - clean without white line */}
            <div className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-white via-white to-white/95 p-3 pb-4 sm:pb-3 flex justify-center shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
                <button
                    type="button"
                    onClick={openRegisterModal}
                    className="flex w-full max-w-[90vw] sm:max-w-sm flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white shadow-lg transition hover:bg-green-900"
                >
                    <span className="text-[15px] font-bold">👉 ₹9 में अभी खुद के डॉक्टर खुद बनें</span>
                    <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 दवाइयों पर खर्च बंद करने की दिशा शुरू करें</span>
                </button>
            </div>

            {showRegisterModal && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
                    <button
                        type="button"
                        aria-label="Close register form"
                        onClick={closeRegisterModal}
                        className="absolute inset-0 bg-black/60"
                    />

                    <div className="relative z-[1] w-full max-w-md overflow-hidden rounded-[28px] border border-amber-100 bg-white shadow-2xl">
                        <div className="flex items-center justify-between bg-green-950 px-5 py-4 text-white">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-100">
                                    Register First
                                </p>
                                <h3 className="mt-1 text-xl font-bold">
                                    Payment se pehle details bhariye
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={closeRegisterModal}
                                className="rounded-full p-2 transition hover:bg-white/10"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleRegisterSubmit}
                            className="space-y-4 px-5 py-5 sm:px-6 sm:py-6"
                        >
                            <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-stone-700">
                                Details bharte waqt lead save ho jayegi. Final registration aur payment submit button par hi hoga.
                            </div>

                            <div>
                                <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    name="firstName"
                                    value={registerForm.firstName}
                                    onChange={handleRegisterInputChange}
                                    placeholder="Apna naam likhiye"
                                    disabled={isProcessing}
                                    className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
                                    Mobile Number
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={registerForm.phone}
                                    onChange={handleRegisterInputChange}
                                    placeholder="10 digit mobile number"
                                    disabled={isProcessing}
                                    required
                                    className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
                                />
                            </div>

                            <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-900">
                                {effectiveTitle}
                                <div className="mt-1 font-bold">
                                    Fee: {effectivePrice > 0 ? `Rs. ${effectivePrice}` : "Free"}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isProcessing}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-800 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {isProcessing ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    effectivePrice > 0 ? "Register & Pay Now" : "Register Now"
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SessionCourse;



// import React, { useEffect, useMemo, useState } from "react";
// import {
//     BadgeCheck,
//     ChevronLeft,
//     ChevronRight,
//     CirclePlay,
//     Gift,
//     HeartPulse,
//     IndianRupee,
//     Phone,
//     ShieldCheck,
//     X,
//     Loader2,
//     CheckCircle,
//     Plus,
//     Minus,
//     AlertCircle,
//     ChevronDown,
//     ChevronUp
// } from "lucide-react";
// // Images are now loaded from CDN
// import { Link, useLocation } from "react-router-dom";
// import { toast } from "react-hot-toast";
// import api from "../services/api";
// import { Helmet } from "react-helmet-async";
// const DEFAULT_VIDEO_URL =
//     "https://cdn.shopify.com/videos/c/o/v/dac6b7f2cdea40a3953973e3954745be.mp4";
// const DEFAULT_VIDEO_POSTER_URL = "";
// const DEFAULT_ABOUT_URL = "/about";
// const YOUTUBE_REGEX =
//     /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtu\.be\/)([\w-]{6,})/i;

// const benefitPoints = [
//     "Detox Body & Natural Panchakarma की सही विधि",
//     "आंतों और खून की शुद्धि — हर बीमारी जड़ से खत्म",
//     "अस्पताल का भारी खर्च और जिंदगी भर की दवाइयों से छुटकारा",
//     "बिना फालतू समय और पैसा गँवाए, नेचुरल रिकवरी",
//     "श्री महेंद्र कोराट से LIVE सवाल पूछने का मौका",
// ];

// const bonusItems = [
//     "₹1230 के 8 श्री बी. वी. चौहान E-Books - बिल्कुल FREE",
//     "₹2000 का Natural Health Report - बिल्कुल FREE",
// ];

// const trustPoints = [
//     "लोगों ने अपनी Health में Natural तरीके से बेहतरीन सुधार महसूस किया है",
//     "यह Workshop Awareness, Understanding और सही दिशा देने के लिए है",
//     "LIVE session में Practical Guidance मिलेगी, Overpromise नहीं",
// ];

// const keyBenefits = [
//     "100% Proven System & Recommended By Top Health Experts! 👨‍⚕️",
//     "Flush Out Toxins & Rejuvenate Digestion & Kidneys! 🌿",
//     "Reverse Diabetes & Balance Blood Sugar Naturally! 🍃",
//     "Fix Digestion & Beat Bloating Instantly! 💪",
//     "Melt Extra Fat, Boost Metabolism & Stay Fit! 🔥",
//     "Supercharge Immunity & Boost Energy Levels! 🛡️",
// ];

// const rootCauses = [
//     {
//         root: "Poor diet, processed food, and eating without hunger overload the digestion and cause toxin accumulation in the intestines.",
//         solution: "Fasting (Langanam) and natural cleansing methods flush out old toxins, allowing the body's vital force to heal the organs.",
//     },
//     {
//         root: "Modern lifestyle causes insulin resistance, poor glucose absorption, and unmanageable blood sugar levels.",
//         solution: "A raw food diet and Green Juice provide active enzymes and raw nutrients, balancing the endocrine system to regulate blood sugar naturally.",
//     },
//     {
//         root: "Slow metabolism, hormonal imbalance, and toxin buildup cause fat storage and stubborn weight gain.",
//         solution: "The NDS routine speeds up metabolism, removes obstructions in the gut, and helps melt away stubborn fat without intense workouts.",
//     },
//     {
//         root: "Toxins in blood, poor digestion, and oxidative stress cause joint pain, dull skin, and early ageing.",
//         solution: "Deep cellular detoxification purifies the blood, restores natural skin glow, and drastically reduces inflammation in the joints.",
//     }
// ];

// const detoxInfographicRows = [
//     {
//         issue: "लिवर, किडनी और शरीर में टॉक्सिन्स का जमाव",
//         badge: "🫀",
//         rootCause: "गलत खान-पान, तनाव, दवाइयों का अधिक उपयोग और खराब दिनचर्या",
//         help: "प्राकृतिक (रॉ) भोजन से शरीर का डिटॉक्स, सही खान-पान और उपवास से अंगों को आराम, शरीर की खुद साफ होने की शक्ति सक्रिय होती है",
//     },
//     {
//         issue: "डायबिटीज (शुगर), BP और कोलेस्ट्रॉल असंतुलन",
//         badge: "🩸",
//         rootCause: "प्रोसेस्ड फूड, तनाव, निष्क्रिय जीवनशैली और खराब रक्त संचार",
//         help: "प्राकृतिक आहार से शुगर संतुलित होती है, शरीर की इंसुलिन संवेदनशीलता बेहतर होती है, कोलेस्ट्रॉल और BP में सुधार आता है, जीवनशैली सुधार से धीरे-धीरे बेहतर कंट्रोल मिलता है",
//     },
//     {
//         issue: "Weight Loss (वजन घटाना) और Metabolism",
//         badge: "⚖️",
//         rootCause: "धीमा मेटाबॉलिज्म, हार्मोन असंतुलन और गलत खाने की आदतें",
//         help: "मेटाबॉलिज्म को प्राकृतिक रूप से सुधारता है, शरीर तेजी से अतिरिक्त फैट को बर्न करने लगता है, बिना क्रैश डाइट या जिम के वजन कम होता है",
//     },
//     {
//         issue: "त्वचा की समस्याएँ और समय से पहले बुढ़ापा",
//         badge: "🧴",
//         rootCause: "खून में गंदगी, खराब पाचन और तनाव",
//         help: "शरीर अंदर से साफ होता है, प्राकृतिक पोषण से त्वचा में निखार आता है, बिना केमिकल के अंदर से सुधार होता है",
//     },
//     {
//         issue: "पाचन समस्याएँ (गैस, एसिडिटी, कब्ज)",
//         badge: "🫃",
//         rootCause: "गलत खान-पान, अनियमित दिनचर्या और कमजोर पाचन",
//         help: "पाचन तंत्र को प्राकृतिक रूप से रीसेट करता है, खाने का सही तरीका और समय सिखाता है, एसिडिटी और कब्ज में राहत मिलती है",
//     },
//     {
//         issue: "कमजोर इम्यूनिटी और बार-बार बीमार होना",
//         badge: "🛡️",
//         rootCause: "तनाव, खराब पोषण और शरीर में टॉक्सिन्स",
//         help: "शरीर को प्राकृतिक पोषण मिलता है, ऊर्जा स्तर बढ़ता है, इम्यूनिटी मजबूत होती है",
//     },
//     {
//         issue: "तनाव, चिंता, मानसिक असंतुलन और नशा मुक्ति",
//         badge: "🧠",
//         rootCause: "ओवरथिंकिंग, गलत संगत, भावनात्मक दबाव और असंतुलित जीवनशैली",
//         help: "मन को शांत करने के तरीके सिखाए जाते हैं, नशे की आदतों से बाहर आने के लिए अनुशासित दिनचर्या अपनाई जाती है, सकारात्मक सोच और आत्मनियंत्रण मजबूत होता है",
//     },
//     {
//         issue: "प्राकृतिक गर्भधारण और सामान्य प्रसव की तैयारी",
//         badge: "🤰",
//         rootCause: "पोषण की कमी, हार्मोन असंतुलन, तनाव और कमजोर दिनचर्या",
//         help: "प्राकृतिक पोषण और सही रूटीन से शरीर की तैयारी बेहतर होती है, हार्मोनल बैलेंस को सपोर्ट मिलता है, सामान्य प्रसव के लिए शरीर और मन को संतुलित करने की दिशा मिलती है",
//     },
//     {
//         issue: "गठिया, घुटने का दर्द और सर्वाइकल देखभाल",
//         badge: "🦴",
//         rootCause: "सूजन, खराब पाचन, गलत पोस्चर और शरीर में टॉक्सिन्स का जमाव",
//         help: "प्राकृतिक डिटॉक्स और एंटी-इन्फ्लेमेटरी फूड से जॉइंट हेल्थ बेहतर होती है, घुटनों और गर्दन पर दबाव कम करने वाली दिनचर्या सिखाई जाती है, दर्द और जकड़न में धीरे-धीरे सुधार आता है",
//     },
// ];

// const detoxInfographicTags = [
//     "लिवर, किडनी और खून की सफाई",
//     "पाचन और गट बैलेंस",
//     "त्वचा और एंटी-एजिंग सुधार",
//     "वजन और मेटाबॉलिज्म संतुलन",
//     "शुगर, BP और हृदय सुधार",
//     "तनाव मुक्त और शांत मन",
// ];

// // Updated expert reviews with scrolling layout
// const expertReviews = [
//     {
//         name: "डॉ. श्री शंकर होतचंदानी",
//         degree: "[MBBS.MD.Medicine, Dean, Baroda University]",
//         clinic: "",
//         summary:
//             '"NDS(New Diet System) और नेचुरल पंचकर्मा किसी भी पैथी या दवा से बेहतर तरीका है। अस्पतालों में पैसा बर्बाद करने के बजाय इसे एक बार आजमाएं। एक मुलाकात, जीवनभर का साथ — यही NDS का सच है।"',
//     },
//     {

//         name: "डॉ. वाधवाणी, जेतपुर",
//         degree: "[M.D.Physician]",
//         clinic: "",
//         summary:
//             '"डिटॉक्सिफिकेशन और मेटाबॉलिज्म बढ़ाने के लिए उत्कृष्ट। मेरे मरीजों को लगातार वजन घटाने और अंगों के स्वास्थ्य में सुधार देखने को मिला। अत्यधिक अनुशंसित।"',
//     },
//     {
//         name: "डॉ. सुरेजा वी. जे., जूनागढ़",
//         degree: "[स्त्री रोग विशेषज्ञ (गायनेकोलॉजिस्ट)]",
//         clinic: "",
//         summary:
//             '"महिलाओं से जुड़ी समस्याओं जैसे PCOS, अनियमित पीरियड्स, हार्मोन असंतुलन और वजन बढ़ना में इस सिस्टम से अच्छे परिणाम देखने को मिले हैं।"',
//     },
// ];

// const ndsCelebrityFollowers = [
//     {
//         name: "Savjibhai Dholakia",
//         note: "सूरत के डायमंड किंग और प्रसिद्ध व्यवसायी। अपनी अत्यधिक व्यस्त दिनचर्या के बावजूद ये NDS की प्राकृतिक जीवनशैली अपनाकर समाज को स्वस्थ और निरोगी रहने के लिए प्रेरित कर रहे हैं।",
//         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/BD5A3746.jpg?v=1776857555",
//     },
//     {
//         name: "Radhanath Swami",
//         note: "लाखों लोगों के प्रेरणास्रोत राधानाथ स्वामी जी भी सात्विक आहार और NDS के नियमों का समर्थन करते हैं। उनकी जीवनशैली हमें सिखाती है कि शरीर और मन का असली स्वास्थ्य प्रकृति से ही जुड़ा है।",
//         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/thumbnail_16.9_size_1_2.png?v=1776857554",
//     },
//     {
//         name: "Mukesh Khanna",
//         note: "'शक्तिमान' और 'भीष्म पितामह' के रूप में मशहूर दिग्गज अभिनेता। ये अपनी फिटनेस का राज प्राकृतिक जीवनशैली को मानते हैं और बिना दवाइयों के स्वस्थ रहने की इस NDS विचारधारा की खुलेआम सराहना करते हैं।",
//         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/muk.png?v=1776857606",
//     },
// ];

// const internationalNdsClients = [
//     {
//         country: "USA",
//         title: "Patient from Chicago, USA",
//         line: "शिकागो (Chicago) की एक पेशेंट की अद्भुत रिकवरी। NDS को फॉलो करके इन्होने दिखाया कि कैसे दुनिया के किसी भी कोने में रहकर आप खुद को बिना दवाइयों के पूरी तरह ठीक कर सकते हैं।",
//         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/usa1.jpg?v=1776856724",
//     },
//     {
//         country: "UK",
//         title: "NDS Community - United Kingdom",
//         line: "Different lifestyle backgrounds ke log bhi NDS ke natural system se connected hain.",
//         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/fromuk.png?v=1776859110",
//     },
//     {
//         country: "UK",
//         title: "NDS Community - United Kingdom",
//         line: "International clients ke results aur consistency NDS ki global acceptability ko show karte hain.",
//         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/uk2.png?v=1776859110",
//     },
// ];

// const whatsappChatScreens = [
//     {

//         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/f3.jpg?v=1776856724",
//         title: "Burns Extra Fat Increase Metabolism",
//     },
//     {
//         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/1f.jpg?v=1776856724",
//         title: "Cleanse Liver, Lungs & Kidneys",
//     },
//     {
//         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/f4.jpg?v=1776856724",
//         title: "Manage Blood Sugar Level",
//     },
//     {
//         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/f2.jpg?v=1776856724",
//         title: "Improves Heart Health",
//     },
//     // {
//     //     image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/NDS_Video_Thumbnail_15_1.png?v=1776676824",
//     //     title: "Supports Better Digestion",
//     // },
// ];

// const keyBenefitData = [
//     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/transfrorm-your-health-naturally.png", title: "अपनी सेहत को प्राकृतिक तरीके से बदलें" },
//     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/manage-blood-sugar-level.png", title: "ब्लड शुगर स्तर को नियंत्रित करें" },
//     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/improves-heart-health.png", title: "हृदय स्वास्थ्य में सुधार करें" },
//     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/cleanse-liver-lunges-kidneys.png", title: "लिवर, फेफड़े और किडनी को साफ करें" },
//     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/boost-your-immunity.png", title: "इम्यूनिटी (प्रतिरोधक क्षमता) बढ़ाएं" },
//     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/glowing-skin-anti-ageing.png", title: "निखरी त्वचा और एंटी-एजिंग लाभ" },
// ];

// const faqs = [
//     {
//         question: "1. जीवन दर्शन NDS क्या है?",
//         answer: "जीवन दर्शन NDS (New Diet System) एक प्राकृतिक जीवनशैली पर आधारित सिस्टम है, जो बीमारी के लक्षण नहीं बल्कि उसके मूल कारण (रूट कॉज़) पर काम करता है।"
//     },
//     {
//         question: "2. यह सिस्टम अन्य उपचारों से अलग कैसे है?",
//         answer: "अधिकतर उपचार सिर्फ लक्षणों को कंट्रोल करते हैं, जबकि NDS समस्या की जड़ को समझकर उसे प्राकृतिक तरीके से ठीक करता है, जिससे परिणाम लंबे समय तक टिकाऊ रहते हैं।"
//     },
//     {
//         question: "3. ₹9 के सेशन में क्या मिलेगा?",
//         answer: "आपकी समस्या का असली कारण समझाया जाएगा। प्राकृतिक तरीके से ठीक होने का तरीका बताया जाएगा। घर बैठे अपनाने के आसान स्टेप्स मिलेंगे। खान-पान और लाइफस्टाइल की सही दिशा मिलेगी।"
//     },
//     {
//         question: "4. यह सेशन सिर्फ ₹9 का ही क्यों है?",
//         answer: "यह एक जागरूकता (Awareness) सेशन है, ताकि ज्यादा से ज्यादा लोग प्राकृतिक हेल्थ के बारे में जान सकें। इसलिए इसकी कीमत बहुत कम रखी गई है।"
//     },
//     {
//         question: "5. क्या इसमें कोई प्रोडक्ट, पाउडर या दवा इस्तेमाल होती है?",
//         answer: "नहीं। NDS में किसी भी प्रकार का पाउडर, सप्लीमेंट या दवा इस्तेमाल नहीं होती। यह पूरी तरह प्राकृतिक और रॉ फूड आधारित सिस्टम है।"
//     },
//     {
//         question: "6. क्या मैं घर बैठे सेशन अटेंड कर सकता/सकती हूँ?",
//         answer: "हाँ, यह एक ऑनलाइन लाइव सेशन है, जिसे आप मोबाइल या लैपटॉप से घर बैठे आसानी से जॉइन कर सकते हैं।"
//     },
//     {
//         question: "7. NDS से कौन-कौन सी बीमारियों में लाभ देखा गया है?",
//         answer: "NDS के माध्यम से कई लोगों ने निम्न समस्याओं में सुधार अनुभव किया है: डायबिटीज (Sugar), ब्लड प्रेशर (BP), कोलेस्ट्रॉल, स्किन समस्याएँ (जैसे सोरायसिस), वजन कम/ज्यादा होना (Weight Loss/Gain), रूमेटॉइड आर्थराइटिस, हार्ट से जुड़ी समस्याएँ (जैसे हार्ट अटैक के बाद रिकवरी, बायपास के बाद देखभाल)। 👉 ध्यान दें: हर व्यक्ति की स्थिति अलग होती है, इसलिए परिणाम व्यक्ति के शरीर और फॉलो करने पर निर्भर करते हैं।"
//     },
//     {
//         question: "8. क्या सेशन के बाद कोर्स लेना जरूरी है?",
//         answer: "नहीं, कोर्स लेना पूरी तरह वैकल्पिक (Optional) है। आप पहले सेशन देखकर खुद निर्णय ले सकते हैं।"
//     },
//     {
//         question: "9. अगर मुझे आगे कोर्स करना हो तो प्रक्रिया क्या है?",
//         answer: "यदि आपको सेशन अच्छा लगता है: आप सेंटर विजिट कर सकते हैं। वहाँ आपकी सही जांच/रिपोर्ट बनाई जाएगी। फिर बताया जाएगा कि आपकी समस्या NDS से ठीक हो सकती है या नहीं और कितने समय में परिणाम मिलेगा।"
//     },
//     {
//         question: "10. परिणाम कितने समय में मिलते हैं?",
//         answer: "सेशन के बाद आपको सही दिशा मिल जाएगी। वास्तविक परिणाम इस बात पर निर्भर करते हैं कि आप कितनी ईमानदारी से इसे फॉलो करते हैं।"
//     },
//     {
//         question: "11. अगर परिणाम नहीं मिला तो क्या होगा?",
//         answer: "यदि आपको अपेक्षित परिणाम नहीं मिलता, तो रिफंड की सुविधा भी उपलब्ध होती है (नियम और शर्तों के अनुसार)।"
//     },
//     {
//         question: "12. जीवन दर्शन NDS का सेंटर कहाँ है? क्या विजिट कर सकते हैं?",
//         answer: "हमारे सूरत में 2 सेंटर हैं — अडाजन और वराछा, आप वहाँ विजिट कर सकते हैं| इसके अलावा, हम पूरे भारत में धीरे-धीरे विस्तार कर रहे हैं। 👉आप ऑनलाइन सेशन से जुड़कर भी guidance ले सकते हैं 👉अगर आपको सही लगे, तो आगे Appointment लेकर Center Visit OR ONLINE कर सकते हैं।"
//     }
// ];

// const testimonialSlides = [
//     {
//         id: 1,
//         title: "जयश्री बेन, Bangalore से",
//         subtitle: "12 साल से Rheumatoid Arthritis से परेशान, चलना भी मुश्किल था",
//         youtubeUrl: "https://youtube.com/shorts/xIY0PzaIuRQ?si=4T2zjAllW0bv7mIC",
//     },
//     {
//         id: 2,
//         title: "भरत परमार – 14 बीमारियों से 1 साथ संघर्ष",
//         subtitle: "BP 180 तक, शरीर में 14 बीमारियाँ और हर दिन डर व घबराहट",
//         youtubeUrl: "https://youtube.com/shorts/EJKj1CByQ-Y?si=Eja2on9I-pyOY4r6",
//     },
//     {
//         id: 3,
//         title: "पुरानी स्किन समस्या से राहत",
//         subtitle: "कई सालों से स्किन की समस्या (Psoriasis) से परेशान थे, दवाइयों से भी खास फर्क नहीं पड़ा",
//         youtubeUrl: "https://youtube.com/shorts/FWYIP5WcoSk?si=t1B4EAtFCmY9S3PR",
//     },
//     {
//         id: 4,
//         title: "उमेश जी – BP, वजन",
//         subtitle: "डॉक्टरों ने कहा था BP की दवा कभी बंद नहीं होगी, लेकिन Jivan Darshan NDS से जुड़ने के बाद दवा से भी राहत मिली और वजन भी नियंत्रित हुआ।",
//         youtubeUrl: "https://youtube.com/shorts/J-2KJ44V8bg?si=Dz4_PM_MudMsL25W",
//     },
// ];

// // Miracle Story Data
// const miracleStory = {
//     title: "डॉक्टर ने कह दिया था — 6 महीने से ज़्यादा नहीं",
//     // quote: "डॉक्टर एडे कहिदु 6 माह नहीं काडो ए वात ने 6 वर्ष थई गया",
//     story: "जब डॉक्टरों ने मरीज़ को सिर्फ 6 महीने का वक्त दिया था, तब उन्होंने NDS को अपनाया। आज 6 साल बीत चुके हैं और वो पूरी तरह स्वस्थ हैं। बिना किसी ऑपरेशन या कीमो के, सिर्फ प्राकृतिक जीवनशैली से। ये कोई चमत्कार नहीं, बल्कि NDS सिस्टम की ताकत है।",
//     image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/WhatsApp_Image_2026-04-22_at_14.20.14_1.jpg?v=1776855977", // Added a placeholder, you need to replace with actual image URL
//     alt: "Miracle Story - NDS Success"
// };

// const getVideoEmbed = (url, autoplay = true) => {
//     if (!url) return null;

//     const trimmed = url.trim();
//     const youtubeMatch = trimmed.match(YOUTUBE_REGEX);

//     if (youtubeMatch) {
//         const autoplayParam = autoplay ? "&autoplay=1" : "";
//         return {
//             type: "iframe",
//             src: `https://www.youtube.com/embed/${youtubeMatch[1]}?fs=0&playsinline=1&modestbranding=1&rel=0&showinfo=0&controls=1${autoplayParam}`,
//         };
//     }

//     if (trimmed.includes("youtube.com/embed/")) {
//         return { type: "iframe", src: trimmed };
//     }

//     if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
//         return { type: "video", src: trimmed };
//     }

//     return { type: "iframe", src: trimmed };
// };

// const SessionCourse = () => {
//     const location = useLocation();
//     const [activeSlide, setActiveSlide] = useState(0);
//     const [activeWhatsappSlide, setActiveWhatsappSlide] = useState(0);
//     const [activeBenefitSlide, setActiveBenefitSlide] = useState(0);
//     const [activeCelebritySlide, setActiveCelebritySlide] = useState(0);
//     const [activeGlobalSlide, setActiveGlobalSlide] = useState(0);
//     const [activeExpertSlide, setActiveExpertSlide] = useState(0);
//     const [showRegisterModal, setShowRegisterModal] = useState(false);
//     const [isProcessing, setIsProcessing] = useState(false);
//     const [showIntroVideo, setShowIntroVideo] = useState(false);
//     const [activeVideo, setActiveVideo] = useState(null);
//     const [openFaqIndex, setOpenFaqIndex] = useState(null);
//     const [openMobileRows, setOpenMobileRows] = useState({});
//     const [registerForm, setRegisterForm] = useState({
//         firstName: "",
//         phone: "",
//     });

//     const toggleFaq = (index) => {
//         setOpenFaqIndex(openFaqIndex === index ? null : index);
//     };

//     const toggleMobileRow = (index) => {
//         setOpenMobileRows(prev => ({
//             ...prev,
//             [index]: !prev[index]
//         }));
//     };

//     const searchParams = useMemo(
//         () => new URLSearchParams(location.search),
//         [location.search]
//     );

//     const videoUrl = searchParams.get("video") || DEFAULT_VIDEO_URL;
//     const videoPosterUrl =
//         searchParams.get("poster") || DEFAULT_VIDEO_POSTER_URL;
//     const aboutUrl = searchParams.get("about") || DEFAULT_ABOUT_URL;
//     const sessionTitle =
//         searchParams.get("title") || "Jivan Darshan NDS LIVE Workshop";
//     const sessionPrice = Number(searchParams.get("price") || 9);
//     const embeddedVideo = useMemo(() => getVideoEmbed(videoUrl), [videoUrl]);

//     useEffect(() => {
//         document.title = "Jivan Darshan NDS LIVE Workshop | ₹9";
//     }, []);

//     useEffect(() => {
//         setShowIntroVideo(embeddedVideo?.type !== "iframe" || !videoPosterUrl);
//     }, [embeddedVideo?.type, videoPosterUrl, videoUrl]);

//     const effectiveTitle = sessionTitle;
//     const effectivePrice = Number.isNaN(sessionPrice) ? 0 : sessionPrice;

//     const nextSlide = () => {
//         setActiveSlide((prev) => (prev + 1) % testimonialSlides.length);
//     };

//     const prevSlide = () => {
//         setActiveSlide((prev) =>
//             prev === 0 ? testimonialSlides.length - 1 : prev - 1
//         );
//     };

//     const nextWhatsappSlide = () => {
//         const nextIndex = (activeWhatsappSlide + 1) % whatsappChatScreens.length;
//         setActiveWhatsappSlide(nextIndex);
//         const container = document.getElementById('whatsapp-scroll-container');
//         if (container) {
//             const cardWidth = container.scrollWidth / whatsappChatScreens.length;
//             container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
//         }
//     };

//     const prevWhatsappSlide = () => {
//         const prevIndex = activeWhatsappSlide === 0 ? whatsappChatScreens.length - 1 : activeWhatsappSlide - 1;
//         setActiveWhatsappSlide(prevIndex);
//         const container = document.getElementById('whatsapp-scroll-container');
//         if (container) {
//             const cardWidth = container.scrollWidth / whatsappChatScreens.length;
//             container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
//         }
//     };

//     const nextBenefitSlide = () => {
//         const nextIndex = (activeBenefitSlide + 1) % keyBenefitData.length;
//         setActiveBenefitSlide(nextIndex);
//         const container = document.getElementById('benefit-scroll-container');
//         if (container) {
//             const cardWidth = container.scrollWidth / keyBenefitData.length;
//             container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
//         }
//     };

//     const prevBenefitSlide = () => {
//         const prevIndex = activeBenefitSlide === 0 ? keyBenefitData.length - 1 : activeBenefitSlide - 1;
//         setActiveBenefitSlide(prevIndex);
//         const container = document.getElementById('benefit-scroll-container');
//         if (container) {
//             const cardWidth = container.scrollWidth / keyBenefitData.length;
//             container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
//         }
//     };

//     const nextCelebritySlide = () => {
//         const nextIndex = (activeCelebritySlide + 1) % ndsCelebrityFollowers.length;
//         setActiveCelebritySlide(nextIndex);
//         const container = document.getElementById('celebrity-scroll-container');
//         if (container) {
//             const cardWidth = container.scrollWidth / ndsCelebrityFollowers.length;
//             container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
//         }
//     };

//     const prevCelebritySlide = () => {
//         const prevIndex = activeCelebritySlide === 0 ? ndsCelebrityFollowers.length - 1 : activeCelebritySlide - 1;
//         setActiveCelebritySlide(prevIndex);
//         const container = document.getElementById('celebrity-scroll-container');
//         if (container) {
//             const cardWidth = container.scrollWidth / ndsCelebrityFollowers.length;
//             container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
//         }
//     };

//     const nextGlobalSlide = () => {
//         const nextIndex = (activeGlobalSlide + 1) % internationalNdsClients.length;
//         setActiveGlobalSlide(nextIndex);
//         const container = document.getElementById('global-scroll-container');
//         if (container) {
//             const cardWidth = container.scrollWidth / internationalNdsClients.length;
//             container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
//         }
//     };

//     const prevGlobalSlide = () => {
//         const prevIndex = activeGlobalSlide === 0 ? internationalNdsClients.length - 1 : activeGlobalSlide - 1;
//         setActiveGlobalSlide(prevIndex);
//         const container = document.getElementById('global-scroll-container');
//         if (container) {
//             const cardWidth = container.scrollWidth / internationalNdsClients.length;
//             container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
//         }
//     };

//     const nextExpertSlide = () => {
//         const nextIndex = (activeExpertSlide + 1) % expertReviews.length;
//         setActiveExpertSlide(nextIndex);
//         const container = document.getElementById('expert-scroll-container');
//         if (container) {
//             const cardWidth = container.scrollWidth / expertReviews.length;
//             container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
//         }
//     };

//     const prevExpertSlide = () => {
//         const prevIndex = activeExpertSlide === 0 ? expertReviews.length - 1 : activeExpertSlide - 1;
//         setActiveExpertSlide(prevIndex);
//         const container = document.getElementById('expert-scroll-container');
//         if (container) {
//             const cardWidth = container.scrollWidth / expertReviews.length;
//             container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
//         }
//     };

//     const visibleSlides = [
//         testimonialSlides[
//         activeSlide === 0 ? testimonialSlides.length - 1 : activeSlide - 1
//         ],
//         testimonialSlides[activeSlide],
//         testimonialSlides[(activeSlide + 1) % testimonialSlides.length],
//     ];

//     const visibleWhatsappCards = [
//         whatsappChatScreens[
//         activeWhatsappSlide === 0 ? whatsappChatScreens.length - 1 : activeWhatsappSlide - 1
//         ],
//         whatsappChatScreens[activeWhatsappSlide],
//         whatsappChatScreens[(activeWhatsappSlide + 1) % whatsappChatScreens.length],
//     ];

//     const openRegisterModal = () => {
//         setShowRegisterModal(true);
//     };

//     const closeRegisterModal = () => {
//         if (isProcessing) return;
//         setShowRegisterModal(false);
//     };

//     const handleRegisterInputChange = (e) => {
//         const { name, value } = e.target;
//         setRegisterForm((prev) => ({
//             ...prev,
//             [name]:

//                 name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value,
//         }));
//     };

//     const loadCashfree = async () => {
//         if (window.Cashfree) return window.Cashfree;
//         return new Promise((resolve) => {
//             const script = document.createElement("script");
//             script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
//             script.onload = () => resolve(window.Cashfree);
//             script.onerror = () => resolve(null);
//             document.body.appendChild(script);
//         });
//     };

//     const handleOnlinePayment = async ({
//         paymentSessionId,
//         cashfreeOrderId,
//         registrationId,
//         cashfreeMode,
//     }) => {
//         try {
//             if (!paymentSessionId) {
//                 toast.error("Payment session id is missing.");
//                 setIsProcessing(false);
//                 return false;
//             }

//             const CashfreeInit = await loadCashfree();
//             if (!CashfreeInit) {
//                 toast.error("Failed to load Cashfree");
//                 setIsProcessing(false);
//                 return false;
//             }

//             const cashfree = CashfreeInit({
//                 mode: cashfreeMode || "sandbox",
//             });

//             const checkoutOptions = {
//                 paymentSessionId,
//                 redirectTarget: "_modal",
//             };

//             return cashfree.checkout(checkoutOptions).then(async (result) => {
//                 if (result.error) {
//                     toast.error(result.error.message || "Payment Failed");
//                     setIsProcessing(false);
//                     return false;
//                 }

//                 if (result.redirect) {
//                     setIsProcessing(false);
//                     return false;
//                 }

//                 if (result.paymentDetails) {
//                     try {
//                         const verifyRes = await api.post(
//                             "/site/session-course-registrations/verify-payment",
//                             {
//                                 registrationId,
//                                 order_id: cashfreeOrderId,
//                             }
//                         );

//                         if (verifyRes.data?.success) {
//                             toast.success("Payment successful!");
//                             return true;
//                         }

//                         toast.error("Verification failed");
//                         setIsProcessing(false);
//                         return false;
//                     } catch (err) {
//                         toast.error("Payment verification failed");
//                         setIsProcessing(false);
//                         return false;
//                     }
//                 }

//                 setIsProcessing(false);
//                 return false;
//             });
//         } catch (error) {
//             toast.error("Failed to start online payment");
//             setIsProcessing(false);
//             return false;
//         }
//     };

//     const handleRegisterSubmit = async (e) => {
//         e.preventDefault();

//         const trimmedName = registerForm.firstName.trim();
//         const trimmedPhone = registerForm.phone.trim();

//         if (!trimmedName) {
//             toast.error("Please enter your name");
//             return;
//         }

//         if (trimmedPhone.length < 10) {
//             toast.error("Please enter a valid mobile number");
//             return;
//         }

//         setIsProcessing(true);

//         try {
//             const response = await api.post("/site/session-course-registrations", {
//                 fullName: trimmedName,
//                 phone: trimmedPhone,
//                 sessionTitle: effectiveTitle,
//                 paymentAmount: effectivePrice,
//                 notes: `Session Course Registration: ${effectiveTitle}`,
//                 sourcePage: "session-course",
//             });

//             if (!response.data?.success) {
//                 toast.error(response.data?.message || "Registration save nahi ho saka");
//                 return;
//             }

//             if (effectivePrice > 0) {
//                 if (
//                     !response.data?.paymentSessionId ||
//                     !response.data?.cashfreeOrderId ||
//                     !response.data?.data?._id
//                 ) {
//                     toast.error("Payment session start nahi ho saka");
//                     return;
//                 }

//                 const paymentStarted = await handleOnlinePayment({
//                     paymentSessionId: response.data?.paymentSessionId,
//                     cashfreeOrderId: response.data?.cashfreeOrderId,
//                     registrationId: response.data?.data?._id,
//                     cashfreeMode: response.data?.cashfreeMode,
//                 });

//                 if (!paymentStarted) {
//                     return;
//                 }
//             }

//             toast.success("Registration successful");
//             setRegisterForm({
//                 firstName: "",
//                 phone: "",
//             });
//             setShowRegisterModal(false);
//         } catch (error) {
//             const message =
//                 error.response?.data?.message ||
//                 error.message ||
//                 "Registration save karne me problem aayi";
//             toast.error(message);
//         } finally {
//             setIsProcessing(false);
//         }
//     };

//     return (

//         <div className="min-h-screen bg-[linear-gradient(180deg,#fffaf4_0%,#fffef9_36%,#f2f7f2_100%)] text-stone-900">

//              <Helmet>
//                 <title>Jivan Darshan NDS LIVE Workshop | ₹9</title>
//                 <meta name="description" content="2 घंटे का LIVE Detox Workshop - Jivan Darshan NDS LIVE Workshop. 2-Hour LIVE Detox Workshop by Jivan Darshan NDS. Natural detox for weight loss, diabetes (sugar) & BP. Cleanse gut & purify blood without medicines." />
//                 <link rel="canonical" href={`https://jivandarshan.com${location.pathname}`} />
//             </Helmet>
            
//             <section className="relative overflow-hidden py-2">
//                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(21,128,61,0.10),transparent_30%),radial-gradient(circle_at_top_right,rgba(245,158,11,0.12),transparent_34%)]" />
//                 <div className="relative mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
//                     <div className="mb-2 rounded-[22px] border border-amber-200 bg-[linear-gradient(135deg,#fff5cf_0%,#fff9eb_100%)] px-5 py-2 shadow-[0_12px_30px_rgba(180,132,20,0.18)]">
//                         <div
//                             className="text-center text-sm font-extrabold tracking-[0.14em] text-amber-900 uppercase sm:text-base"
//                         >
//                             Workshop Timing: 9 May , 7 PM to 9 PM
//                         </div>
//                     </div>
//                     <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
//                         <div>
//                             <h1 className="mt-2 text-[1.55rem] leading-tight font-bold text-green-950 sm:text-4xl lg:text-5xl">
//                                 2 घंटे का LIVE Detox Workshop
//                             </h1>

//                             <p className="mt-3 text-sm leading-6 text-stone-700 sm:text-base sm:leading-7">
//                                 <strong className="text-red-700">अस्पताल का भारी खर्चा बचेगा!</strong> किसी भी पैथी में जाने पर समय के साथ दवाइयाँ और खर्चा बढ़ता ही है (Life-time दवाइयाँ BP, Sugar, Cholesterol के लिए)।
//                                 <strong> NDS</strong> में <strong className="bg-yellow-100 px-1 rounded">बिना दवा, बिना समय और पैसा गँवाए</strong>, आंतों और खून की शुद्धि करके हर बीमारी <strong>जड़ से खत्म</strong> होती है।

//                             </p>

//                             <div className="mt-5 rounded-[24px] border border-green-200 bg-green-50 p-4 shadow-sm">
//                                 <p className="text-base font-bold text-green-900">🌿 NDS क्यों अलग है?</p>
//                                 <ul className="mt-3 space-y-2 text-sm text-stone-800">
//                                     <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>यहाँ बीमारी नहीं — शरीर को ठीक किया जाता है</span></li>
//                                     <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>Detox + Natural Panchkarma से Body साफ होती है</span></li>
//                                     <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>खून (Blood), आंत (Gut) और Cells की शुद्धि पर काम होता है</span></li>
//                                     <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>शरीर खुद Healing शुरू करता है</span></li>
//                                 </ul>
//                                 <div className="mt-3 border-t border-green-200 pt-3 flex flex-wrap gap-4 text-sm font-bold text-red-700">
//                                     <span>❌ कोई दवा नहीं</span>
//                                     <span>❌ कोई Supplement नहीं</span>
//                                     <span>❌ कोई Gym / कसरत नहीं</span>
//                                     <span>❌ कोई Extra खर्च नहीं</span>
//                                 </div>
//                                 <p className="mt-3 font-bold text-green-900 text-center">👉 सिर्फ सही आहार + सही Lifestyle + सही दिशा</p>
//                             </div>

//                             <div className="mt-4 rounded-[24px] border border-red-100 bg-white/95 p-4 shadow-sm">
//                                 <div className="space-y-3">
//                                     <p className="text-sm font-bold text-red-700 leading-6">❌ सालों से दवाइयाँ चल रही हैं… फिर भी बीमारी खत्म नहीं?</p>
//                                     <p className="text-sm font-bold text-red-700 leading-6">❌ हर महीने अस्पताल और टेस्ट का खर्च बढ़ता जा रहा है?</p>
//                                     <p className="text-sm font-bold text-stone-800 border-l-4 border-amber-400 pl-3 py-1 bg-amber-50">👉 सच ये है: दवाइयाँ बीमारी को दबाती हैं, खत्म नहीं करती</p>

//                                     <div className="pt-2">
//                                         <p className="font-bold text-green-800">🌿 इस LIVE Detox Workshop में जानिए —</p>
//                                         <p className="text-sm text-stone-700 mt-1 leading-6 font-medium">
//                                             कैसे शरीर को अंदर से Detox करके<br />
//                                             बिना दवा, बिना पाउडर, Natural तरीके से<br />
//                                             बीमारी की जड़ पर काम किया जाता है
//                                         </p>
//                                     </div>
//                                     <p className="text-[13px] font-bold text-green-800 bg-green-50 p-2 rounded">💰 दवाइयों और अस्पताल के खर्च से छुटकारा पाने की सही दिशा</p>
//                                 </div>
//                             </div>

//                             <div className="mt-5 flex flex-col gap-3">
//                                 <button
//                                     type="button"
//                                     onClick={openRegisterModal}
//                                     className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-3 text-white shadow-[0_14px_28px_rgba(22,101,52,0.24)] transition hover:bg-green-900"
//                                 >
//                                     <span className="text-[15px] font-bold">👉 ₹9 में अभी खुद के डॉक्टर खुद बनें</span>
//                                     <span className="text-xs font-medium mt-0.5 opacity-90">👉 दवाइयों पर खर्च बंद करने की दिशा शुरू करें</span>
//                                 </button>
//                                 <a
//                                     href="#testimonials"
//                                     className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-6 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-50"
//                                 >
//                                     लोगों के असली परिणाम और अनुभव देखें
//                                 </a>
//                             </div>
//                         </div>

//                         <div className="rounded-[28px] border border-amber-100 bg-[linear-gradient(180deg,#fffdf8_0%,#fff6e2_100%)] p-3 shadow-[0_20px_60px_rgba(62,47,18,0.10)] sm:p-4">
//                             <div className="grid gap-3">
//                                 <div className="rounded-[22px] border border-white/70 bg-white p-3 shadow-sm">
//                                     <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900">
//                                         <Gift size={14} />
//                                         फ्री बोनस
//                                     </p>

//                                     <div className="mt-3 space-y-2.5">
//                                         <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-3.5 py-3">
//                                             <div className="flex items-start gap-3">
//                                                 <BadgeCheck
//                                                     size={16}
//                                                     className="mt-0.5 shrink-0 text-green-700"
//                                                 />
//                                                 <div>
//                                                     <p className="text-[13px] font-extrabold tracking-[0.16em] text-green-800 uppercase">
//                                                         FREE E-Books
//                                                     </p>
//                                                     <p className="mt-1 text-sm leading-5.5 font-medium text-stone-700">
//                                                         {bonusItems[0]}
//                                                     </p>
//                                                 </div>
//                                             </div>
//                                         </div>

//                                         <div className="rounded-2xl border border-amber-100 bg-amber-50 px-3.5 py-3">
//                                             <div className="flex items-start gap-3">
//                                                 <BadgeCheck
//                                                     size={16}
//                                                     className="mt-0.5 shrink-0 text-green-700"
//                                                 />
//                                                 <div>
//                                                     <p className="text-[13px] font-extrabold tracking-[0.16em] text-amber-800 uppercase">
//                                                         FREE Natural Report
//                                                     </p>
//                                                     <p className="mt-1 text-sm leading-5.5 font-medium text-stone-700">
//                                                         {bonusItems[1]}
//                                                     </p>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                     </div>

//                                     <div className="mt-4 rounded-[20px] border border-rose-100 bg-white p-3 shadow-sm">
//                                         <p className="text-[13px] font-bold text-red-700">💸 आपने अब तक कितना खर्च किया?</p>
//                                         <ul className="mt-2 space-y-1 text-xs font-medium text-stone-600">
//                                             <li>• दवाइयाँ (हर महीने)</li>
//                                             <li>• Doctor Consultation</li>
//                                             <li>• Tests & रिपोर्ट</li>
//                                             <li>• Emergency Hospital Visits</li>
//                                         </ul>
//                                         <p className="mt-2 text-[13px] font-bold text-stone-800">👉 Total = हजारों से लाखों रुपये</p>
//                                         <p className="text-xs text-red-600 font-medium">और फिर भी Permanent Relief नहीं...</p>
//                                     </div>

//                                     <div className="mt-3 text-center text-[13px] leading-5 font-bold text-green-800 bg-green-50 p-2 rounded-[16px]">
//                                         🔥 आज सिर्फ ₹9 में —<br />आपको सही दिशा मिलेगी जो Lifetime खर्च बचा सकती है
//                                     </div>

//                                     <div className="mt-3 rounded-2xl border border-dashed border-rose-200 bg-rose-50 px-3.5 py-2.5">
//                                         <div className="flex items-start gap-3">
//                                             <BadgeCheck size={16} className="mt-0.5 shrink-0 text-green-700" />
//                                             <div className="flex-1">
//                                                 <p className="text-xs text-stone-500 line-through">
//                                                     Total Value: ₹3230
//                                                 </p>
//                                                 <p className="mt-1 flex items-center text-xl font-extrabold text-green-800">
//                                                     <IndianRupee size={18} className="mr-1" />
//                                                     9
//                                                 </p>
//                                                 <p className="text-sm font-semibold text-stone-700">
//                                                     आज सिर्फ: ₹9
//                                                 </p>
//                                             </div>
//                                         </div>
//                                     </div>
//                                 </div>

//                                 <button
//                                     type="button"
//                                     onClick={openRegisterModal}
//                                     className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white transition hover:bg-green-900"
//                                 >
//                                     <span className="text-sm font-bold">👉 ₹9 में NDS से जुड़ें</span>
//                                     <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 LIVE Detox Workshop Join करें</span>
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
//                 <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
//                     <div className="rounded-[28px] border border-green-100 bg-white p-3 shadow-[0_18px_50px_rgba(36,61,40,0.08)] sm:p-4">
//                         <p className="mb-2 px-1 text-sm leading-6 font-semibold text-stone-800">
//                             देखिए श्री बी. वी. चौहान और श्री महेंद्र कोराट के Seminar की एक झलक
//                         </p>
//                         <div className="mx-auto max-w-[360px] overflow-hidden rounded-[24px] bg-stone-950 shadow-lg lg:max-w-[380px]">
//                             <div className="aspect-[9/16]">
//                                 {embeddedVideo?.type === "video" ? (
//                                     <video
//                                         className="h-full w-full object-cover"
//                                         controls
//                                         autoPlay
//                                         muted
//                                         loop
//                                         playsInline
//                                         preload="auto"
//                                         src={embeddedVideo.src}
//                                         poster={videoPosterUrl || undefined}
//                                     />
//                                 ) : embeddedVideo?.type === "iframe" &&
//                                     !showIntroVideo &&
//                                     videoPosterUrl ? (
//                                     <button
//                                         type="button"
//                                         onClick={() => setShowIntroVideo(true)}
//                                         className="group relative h-full w-full"
//                                         aria-label="Play seminar intro video"
//                                     >
//                                         <img
//                                             src={videoPosterUrl}
//                                             alt="Seminar intro thumbnail"
//                                             className="h-full w-full object-cover"
//                                         />
//                                         <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent transition group-hover:from-black/70" />
//                                         <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
//                                             <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/18 ring-1 ring-white/40 backdrop-blur">
//                                                 <CirclePlay size={34} className="text-white" />
//                                             </span>
//                                             <p className="mt-4 text-sm font-bold tracking-[0.12em] uppercase">
//                                                 Play Seminar Intro
//                                             </p>
//                                         </div>
//                                     </button>
//                                 ) : embeddedVideo?.type === "iframe" ? (
//                                     <iframe
//                                         className="h-full w-full"
//                                         src={embeddedVideo.src}
//                                         title="Jivan Darshan Workshop Video"
//                                         allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
//                                         allowFullScreen
//                                     />
//                                 ) : (
//                                     <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
//                                         <CirclePlay size={48} className="text-amber-300" />
//                                         <p className="mt-4 text-base font-semibold">
//                                             Awareness video यहाँ दिखेगा
//                                         </p>
//                                     </div>
//                                 )}
//                             </div>
//                         </div>
//                     </div>

//                     <div className="rounded-[28px] border border-green-100 bg-[linear-gradient(180deg,#f5fbf5_0%,#fffdf8_100%)] p-5 shadow-sm sm:p-6">

//                         <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-green-900 shadow-sm">
//                             <HeartPulse size={14} className="text-green-700" />
//                             Proper Workshop Awareness
//                         </p>

//                         <h2 className="mt-3 text-2xl leading-tight font-bold text-green-950 sm:text-3xl">
//                             सही समझ, सही दिशा, और Natural Health Awareness
//                         </h2>

//                         <p className="mt-3 text-sm leading-7 text-stone-700 sm:text-base">
//                             इस workshop में आपको नई diet system के बारे में बताया जाएगा, बिना
//                             दवाई कैसे बेहतर रहा जा सकता है यह समझाया जाएगा, और health को मूल
//                             कारण से समझने की सही दिशा दी जाएगी.
//                         </p>

//                         <p className="mt-2 text-sm leading-7 text-stone-700 sm:text-base">
//                             आपके सारे सवालों के जवाब श्री महेंद्र कोराट LIVE देंगे, ताकि आपको
//                             Practical Clarity मिले और Workshop सिर्फ सुनने की चीज़ न रह जाए.
//                         </p>

//                         <p className="mt-2 text-sm leading-7 text-stone-700 sm:text-base">
//                             इसमें किसी भी Product या Powder का Use बिल्कुल नहीं होता, केवल
//                             Natural Food, Panchkarma और सही जीवनशैली की समझ पर Focus किया
//                             जाता है.
//                         </p>

//                         <div className="mt-4 rounded-2xl bg-amber-50 p-4 border border-amber-200">
//                             <p className="font-bold text-amber-900">सिर्फ ₹9 ही क्यों?</p>
//                             <p className="mt-2 text-sm font-medium leading-6 text-stone-800">
//                                 जैसे हजारों लोग बिना दवाई के ठीक हुए हैं और अपना अस्पताल का खर्च बंद किया है, वैसे ही NDS का महत्व बताने के लिए यह एक Awareness Campaign है... जिससे यह सच सब लोगों के पास पहुँचे और जो हार चुके हैं उन्हें नया जीवन मिले।
//                             </p>
//                         </div>

//                         <div className="mt-3 flex flex-wrap gap-2">
//                             <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900">
//                                 श्री बी. वी. चौहान - 34 वर्षों का अनुभव
//                             </span>
//                             <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-900">
//                                 श्री महेंद्र कोराट - 18 वर्षों का अनुभव
//                             </span>
//                         </div>
//                         <div className="mt-4 flex flex-col gap-2 sm:flex-row">
//                             <button
//                                 type="button"
//                                 onClick={openRegisterModal}
//                                 className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white transition hover:bg-green-900"
//                             >
//                                 <span className="text-sm font-bold">👉 ₹9 में NDS से जुड़ें</span>
//                                 <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 LIVE Detox Workshop Join करें</span>
//                             </button>
//                             <a
//                                 href="#testimonials"
//                                 className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-6 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-50"
//                             >
//                                 लोगों के असली परिणाम और अनुभव देखें
//                             </a>
//                         </div>
//                     </div>
//                 </div>

//                 {/* <div className="mt-6 mb-2 rounded-[24px] border border-red-100 bg-red-50 p-4 shadow-sm max-w-3xl mx-auto">
//                     <p className="text-base font-bold text-red-800 text-center">⚠️ अगर अभी ध्यान नहीं दिया तो क्या होगा?</p>
//                     <ul className="mt-3 space-y-2 text-sm font-medium text-stone-800 flex flex-col items-center">
//                         <li className="flex gap-2"><span>•</span><span>BP / Sugar की दवा हर साल बढ़ती जाएगी</span></li>
//                         <li className="flex gap-2"><span>•</span><span>Lifetime दवा पर depend रहना पड़ेगा</span></li>
//                         <li className="flex gap-2"><span>•</span><span>Body अंदर से और weak होती जाएगी</span></li>
//                         <li className="flex gap-2"><span>•</span><span>Hospital visits और खर्च कभी खत्म नहीं होगा</span></li>
//                     </ul>
//                     <p className="mt-4 font-bold text-red-900 bg-red-100 p-2 rounded text-center">👉 क्या आप सच में पूरी जिंदगी दवाइयों पर रहना चाहते हैं?</p>
//                 </div> */}
//             </section>

//             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
//                 <div className="overflow-hidden rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#f8fff6_0%,#fffdf7_100%)] shadow-[0_20px_60px_rgba(36,61,40,0.10)]">
//                     <div className="bg-[linear-gradient(180deg,rgba(34,197,94,0.08)_0%,rgba(255,248,232,0.55)_100%)] px-5 py-4 text-center sm:px-8">
//                         <h2 className="mx-auto max-w-5xl text-xl font-extrabold leading-tight text-green-900 sm:text-3xl">
//                             🌿 जानिए आपके शरीर में रोग कैसे हुआ और उसकी असली वजह क्या है — Jivan Darshan NDS किसी भी बीमारी को जड़ से कैसे ठीक करता है?
//                         </h2>
//                         <div className="mx-auto mt-2 max-w-4xl space-y-1">
//                             <p className="text-sm font-medium leading-6 text-stone-600 sm:text-base">
//                                 अधिकतर दवाई केवल लक्षणों को दबाते हैं… लेकिन सही उपचार तब होता है जब शरीर, मन और जीवनशैली को संतुलित किया जाता है।
//                             </p>
//                             <p className="text-[15px] font-bold text-green-800 sm:text-lg">
//                                 Jivan Darshan NDS आपके शरीर को प्राकृतिक तरीके से डिटॉक्स, संतुलित और मजबूत करता है — बिना किसी दवा या पाउडर के।
//                             </p>
//                         </div>
//                     </div>

//                     {/* Desktop View */}
//                     <div className="hidden grid-cols-[1.05fr_1.3fr_1.65fr] bg-[linear-gradient(90deg,#166534_0%,#15803d_50%,#0f766e_100%)] text-white md:grid">
//                         <div className="px-6 py-3 text-sm font-extrabold uppercase tracking-wide">
//                             स्वास्थ्य समस्या
//                         </div>
//                         <div className="border-l border-white/15 px-6 py-3 text-sm font-extrabold uppercase tracking-wide">
//                             कारण
//                         </div>
//                         <div className="border-l border-white/15 px-6 py-3 text-sm font-extrabold uppercase tracking-wide">
//                             NDS कैसे मदद करता है
//                         </div>
//                     </div>

//                     {/* Mobile View with Accordion */}
//                     <div className="md:hidden">
//                         {detoxInfographicRows.map((row, idx) => (
//                             <div key={row.issue} className="border-b border-green-100">
//                                 <button
//                                     onClick={() => toggleMobileRow(idx)}
//                                     className="flex w-full items-center justify-between bg-white px-5 py-4 text-left"
//                                 >
//                                     <div className="flex items-start gap-3">
//                                         <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#fef3c7_0%,#dcfce7_100%)] text-xl shadow-inner">
//                                             {row.badge}
//                                         </div>
//                                         <p className="text-sm font-bold leading-5 text-stone-800">
//                                             {row.issue}
//                                         </p>
//                                     </div>
//                                     {openMobileRows[idx] ? (
//                                         <ChevronUp size={20} className="text-green-700 shrink-0 ml-2" />
//                                     ) : (
//                                         <ChevronDown size={20} className="text-stone-500 shrink-0 ml-2" />
//                                     )}
//                                 </button>

//                                 {openMobileRows[idx] && (
//                                     <div className="bg-amber-50/30 px-5 py-4 border-t border-green-100">
//                                         <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-stone-500">
//                                             कारण
//                                         </div>
//                                         <p className="mt-1 text-sm font-medium leading-6 text-stone-700">
//                                             {row.rootCause}
//                                         </p>

//                                         <div className="mt-3 pt-2">
//                                             <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-green-700">
//                                                 NDS कैसे मदद करता है
//                                             </div>
//                                             <div className="mt-1 text-sm font-medium leading-6 text-stone-800">
//                                                 <ul className="list-inside list-disc space-y-1">
//                                                     {row.help.split(',').map((point, pointIdx) => (
//                                                         <li key={pointIdx}>{point.trim()}</li>
//                                                     ))}
//                                                 </ul>
//                                             </div>
//                                         </div>
//                                     </div>
//                                 )}
//                             </div>
//                         ))}
//                     </div>

//                     {/* Desktop Rows */}
//                     <div className="hidden md:block">
//                         {detoxInfographicRows.map((row) => (
//                             <div
//                                 key={row.issue}
//                                 className="grid grid-cols-1 md:grid-cols-[1.05fr_1.3fr_1.65fr]"
//                             >
//                                 <div className="bg-white px-5 py-4 md:px-6">
//                                     <div className="flex items-start gap-4">
//                                         <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#fef3c7_0%,#dcfce7_100%)] text-xl shadow-inner">
//                                             {row.badge}
//                                         </div>
//                                         <div>
//                                             <p className="text-[15px] font-bold leading-6 text-stone-800">
//                                                 {row.issue}
//                                             </p>
//                                         </div>
//                                     </div>
//                                 </div>

//                                 <div className="bg-amber-50/30 px-5 py-4 md:border-l md:border-green-100 md:px-6">
//                                     <p className="text-sm font-medium leading-6 text-stone-700">
//                                         {row.rootCause}
//                                     </p>
//                                 </div>

//                                 <div className="bg-green-50/40 px-5 py-4 md:border-l md:border-green-100 md:px-6">
//                                     <div className="text-sm font-medium leading-6 text-stone-800">
//                                         <ul className="list-inside list-disc space-y-1">
//                                             {row.help.split(',').map((point, idx) => (
//                                                 <li key={idx}>{point.trim()}</li>
//                                             ))}
//                                         </ul>
//                                     </div>
//                                 </div>
//                             </div>
//                         ))}
//                     </div>

//                     <div className="bg-[linear-gradient(90deg,#166534_0%,#15803d_55%,#14532d_100%)] px-5 py-6 text-center text-white sm:px-8">
//                         <p className="text-xl font-extrabold leading-tight sm:text-2xl">
//                             💥 संक्षेप में:
//                         </p>
//                         <p className="mt-2 text-lg font-bold sm:text-xl">
//                             👉 हम सिर्फ “अच्छा महसूस” नहीं करवाते… हम आपके शरीर को अंदर से रीसेट करते हैं
//                         </p>
//                         <p className="mt-2 text-base font-extrabold text-amber-200 sm:text-lg">
//                             BP Sugar Cholesterol जड़ से समाप्त
//                         </p>

//                         <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
//                             {detoxInfographicTags.map((tag) => (
//                                 <span
//                                     key={tag}
//                                     className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white shadow-sm ring-1 ring-white/20 backdrop-blur-sm sm:text-sm"
//                                 >
//                                     ✓ {tag}
//                                 </span>
//                             ))}
//                         </div>

//                         <div className="mt-6 space-y-2">
//                             <h4 className="text-lg font-extrabold text-amber-300">
//                                 🌿 एक ही प्राकृतिक सिस्टम – 360° हीलिंग
//                             </h4>
//                             <p className="text-sm font-bold sm:text-base opacity-90">
//                                 कोई दवा नहीं ❌ कोई पाउडर नहीं ❌ कोई सप्लीमेंट नहीं ❌ कोई जिम/कसरत नहीं ❌ <br className="sm:hidden" />
//                                 सिर्फ प्राकृतिक भोजन ✔ सही जीवनशैली ✔ सही सोच ✔
//                             </p>
//                         </div>

//                         <div className="mt-6 border-t border-white/10 pt-5">
//                             <p className="italic text-green-50/80 text-sm sm:text-base">
//                                 "जब शरीर और मन को सही दिशा मिलती है, तो शरीर खुद ही ठीक होने लगता है।"
//                             </p>
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             {/* Updated Doctor's Opinion Section with Scrolling */}
//             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
//                 <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#fffef8_0%,#f8fff6_100%)] px-5 py-4 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
//                     <div className="text-center">
//                         <h2 className="text-xl font-extrabold text-green-900 sm:text-2xl">
//                             डॉक्टर्स की राय: Jivan Darshan NDS के बारे में क्या कहते हैं एक्सपर्ट्स?
//                         </h2>
//                     </div>

//                     <div className="group relative mt-5">
//                         <button
//                             type="button"
//                             onClick={prevExpertSlide}
//                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
//                             aria-label="Previous expert cards"
//                         >
//                             <ChevronLeft size={20} />
//                         </button>

//                         <button
//                             type="button"
//                             onClick={nextExpertSlide}
//                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
//                             aria-label="Next expert cards"
//                         >
//                             <ChevronRight size={20} />
//                         </button>

//                         <div
//                             id="expert-scroll-container"
//                             className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto px-2 pb-2 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
//                         >
//                             {expertReviews.map((expert, index) => (
//                                 <article
//                                     key={expert.name}
//                                     className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-[28px] border border-green-100 bg-white px-5 pb-6 pt-6 text-center shadow-[0_16px_40px_rgba(36,61,40,0.08)] transition-all duration-300 hover:shadow-[0_20px_50px_rgba(36,61,40,0.12)] sm:w-[calc(50%-8px)] lg:w-[calc(33.33%-11px)]"
//                                 >
//                                     <div className="text-lg tracking-[0.22em] text-teal-500">
//                                         ★★★★★
//                                     </div>

//                                     <h3 className="mt-2 text-xl font-bold text-stone-900">
//                                         {expert.name}
//                                     </h3>
//                                     {expert.degree && (
//                                         <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-400">
//                                             {expert.degree}
//                                         </p>
//                                     )}
//                                     {expert.clinic && (
//                                         <p className="mt-1 text-sm font-bold text-green-800">
//                                             {expert.clinic}
//                                         </p>
//                                     )}

//                                     <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-[linear-gradient(90deg,#f59e0b_0%,#22c55e_100%)]" />

//                                     <p className="mt-4 text-sm font-semibold leading-7 text-stone-700">
//                                         {expert.summary}
//                                     </p>
//                                 </article>
//                             ))}
//                         </div>

//                         <div className="mt-5 flex items-center justify-center gap-2.5 sm:hidden">
//                             {expertReviews.map((_, index) => (
//                                 <button
//                                     key={index}
//                                     type="button"
//                                     onClick={() => {
//                                         setActiveExpertSlide(index);
//                                         const container = document.getElementById('expert-scroll-container');
//                                         if (container) {
//                                             const cardWidth = container.scrollWidth / expertReviews.length;
//                                             container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
//                                         }
//                                     }}
//                                     className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeExpertSlide
//                                         ? "w-6 bg-green-700"
//                                         : "bg-stone-300 hover:bg-stone-400"
//                                         }`}
//                                     aria-label={`Go to expert slide ${index + 1}`}
//                                 />
//                             ))}
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             {/* Celebrity Followers Section */}
//             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
//                 <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#f8fff6_0%,#fffef8_100%)] px-5 py-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
//                     <div className="text-center">
//                         <p className="text-[11px] font-bold tracking-[0.22em] text-green-800 uppercase">
//                             NDS In Public Life
//                         </p>
//                         <h2 className="mt-2 text-2xl font-extrabold leading-tight text-green-950 sm:text-3xl">
//                             देखिए कौन-कौन NDS lifestyle को follow कर रहा है
//                         </h2>
//                         <p className="mx-auto mt-2 max-w-3xl text-sm font-medium leading-7 text-stone-700 sm:text-base">
//                             बड़े नाम और wellness-focused लोग NDS की natural approach को अपनी routine का हिस्सा बना रहे हैं।
//                         </p>
//                     </div>

//                     <div className="group relative mt-5">
//                         <button
//                             type="button"
//                             onClick={prevCelebritySlide}
//                             className="animate-blink absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
//                             aria-label="Previous celebrity cards"
//                         >
//                             <ChevronLeft size={20} />
//                         </button>

//                         <button
//                             type="button"
//                             onClick={nextCelebritySlide}
//                             className="animate-blink absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
//                             aria-label="Next celebrity cards"
//                         >
//                             <ChevronRight size={20} />
//                         </button>

//                         <div
//                             id="celebrity-scroll-container"
//                             className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto px-2 pb-2 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
//                         >
//                             {ndsCelebrityFollowers.map((person) => (
//                                 <article
//                                     key={person.name}
//                                     className="relative w-[280px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_12px_32px_rgba(36,61,40,0.08)] transition-all duration-300 hover:shadow-[0_14px_45px_rgba(36,61,40,0.1)] sm:w-[calc(50%-8px)] lg:w-[calc(33.33%-11px)]"
//                                 >
//                                     <div className="aspect-[16/10] overflow-hidden bg-stone-100">
//                                         <img
//                                             src={person.image}
//                                             alt={person.name}
//                                             className="h-full w-full object-cover"
//                                             loading="lazy"
//                                         />
//                                     </div>
//                                     <div className="p-4">
//                                         <h3 className="text-base font-bold text-green-950">
//                                             {person.name}
//                                         </h3>
//                                         <p className="mt-1 text-sm leading-6 text-stone-700">
//                                             {person.note}
//                                         </p>
//                                     </div>
//                                 </article>
//                             ))}
//                         </div>

//                         <div className="mt-5 flex items-center justify-center gap-2.5 sm:hidden">
//                             {ndsCelebrityFollowers.map((_, index) => (
//                                 <button
//                                     key={index}
//                                     type="button"
//                                     onClick={() => {
//                                         setActiveCelebritySlide(index);
//                                         const container = document.getElementById('celebrity-scroll-container');
//                                         if (container) {
//                                             const cardWidth = container.scrollWidth / ndsCelebrityFollowers.length;
//                                             container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
//                                         }
//                                     }}
//                                     className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeCelebritySlide
//                                         ? "w-6 bg-green-700"
//                                         : "bg-stone-300 hover:bg-stone-400"
//                                         }`}
//                                     aria-label={`Go to celebrity slide ${index + 1}`}
//                                 />
//                             ))}
//                         </div>
//                     </div>
//                 </div>
//             </section>
//             {/* Miracle Story Section */}
//             <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
//                 <div className="rounded-[34px] border border-amber-200 bg-[linear-gradient(135deg,#fff8e7_0%,#ffffff_100%)] p-5 shadow-[0_20px_60px_rgba(120,80,20,0.12)] sm:p-8">
//                     <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-8">

//                         <div className="md:w-2/3">
//                             <p className="inline-flex rounded-full bg-red-100 px-4 py-1.5 text-sm font-extrabold text-red-800 uppercase tracking-wider">
//                                 🔥 Miracle Story 🔥
//                             </p>
//                             <h3 className="mt-3 text-2xl font-extrabold text-stone-900 sm:text-3xl">
//                                 {miracleStory.title}
//                             </h3>
//                             <p className="mt-4 text-base leading-7 font-medium text-stone-700">
//                                 {miracleStory.story}
//                             </p>
//                             <div className="md:w-1/3">
//                                 <div className="overflow-hidden rounded-2xl shadow-xl">
//                                     <img
//                                         src={miracleStory.image}
//                                         alt={miracleStory.alt}
//                                         className="h-auto w-full object-cover"
//                                         loading="lazy"
//                                     />
//                                 </div>
//                             </div>
//                             <p className="mt-4 text-sm font-bold text-green-800">
//                                 👉 कोई भी ऑपरेशन या सर्जरी कराने से पहले एक बार NDS का प्राकृतिक तरीका जरूर आजमाएं। आप खुद ही चमत्कार देखेंगे।
//                             </p>
//                         </div>

//                     </div>
//                 </div>
//             </section>

//             {/* YouTube Videos Section */}
//             <section
//                 id="testimonials"
//                 className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8"
//             >
//                 <div className="rounded-[32px] border border-green-100 bg-white p-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:p-6">
//                     <div className="flex items-end justify-between gap-4">
//                         <div>
//                             <p className="text-[11px] font-bold tracking-[0.22em] text-green-800 uppercase">
//                                 Our Top Results
//                             </p>
//                             <h2 className="mt-2 text-2xl font-bold text-green-950 sm:text-3xl">
//                                 सच्ची घटना, नया जीवन
//                             </h2>
//                             <p className="mt-2 max-w-3xl text-sm leading-7 font-medium text-stone-800 sm:text-base">
//                                 ये सिर्फ बातें नहीं हैं. 18 साल से श्री महेंद्र कोराट हजारों लोगों को
//                                 बिना दवाई बेहतर जीवन की दिशा दिखा चुके हैं. जिनमें से कुछ झलक
//                                 नीचे है.
//                             </p>
//                         </div>
//                     </div>

//                     <div className="relative mt-5">
//                         <button
//                             type="button"
//                             onClick={prevSlide}
//                             className="absolute left-[-8px] top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-md transition hover:bg-green-50 sm:left-[-18px]"
//                             aria-label="Previous testimonials"
//                         >
//                             <ChevronLeft size={18} />
//                         </button>

//                         <button
//                             type="button"
//                             onClick={nextSlide}
//                             className="absolute right-[-8px] top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-md transition hover:bg-green-50 sm:right-[-18px]"
//                             aria-label="Next testimonials"
//                         >
//                             <ChevronRight size={18} />
//                         </button>

//                         <div className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto px-2 pb-4 snap-x snap-mandatory sm:px-0 lg:justify-center">
//                             {visibleSlides.map((slide, index) => {
//                                 const videoEmbed = getVideoEmbed(slide.youtubeUrl, false);
//                                 return (
//                                     <article
//                                         key={`${slide.id}-${index}`}
//                                         className="relative w-[85vw] shrink-0 snap-center overflow-hidden rounded-[26px] border border-stone-200 bg-stone-50 shadow-sm sm:w-[340px] lg:w-[31%]"
//                                     >
//                                         <div className="relative aspect-[4/5] overflow-hidden bg-stone-950">
//                                             {videoEmbed?.type === "iframe" ? (
//                                                 <iframe
//                                                     className="h-full w-full"
//                                                     src={videoEmbed.src}
//                                                     title={slide.title}
//                                                     allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
//                                                     allowFullScreen
//                                                 />
//                                             ) : videoEmbed?.type === "video" ? (
//                                                 <video
//                                                     className="h-full w-full object-cover"
//                                                     controls
//                                                     playsInline
//                                                     preload="metadata"
//                                                     src={videoEmbed.src}
//                                                 />
//                                             ) : (
//                                                 <div className="flex h-full items-center justify-center text-white">
//                                                     <CirclePlay size={42} className="text-amber-300" />
//                                                 </div>
//                                             )}
//                                             <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2 justify-start">
//                                                 <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-green-900 shadow-sm">
//                                                     <CirclePlay size={14} />
//                                                     {/* <span>
//                                                         Video Testimonial
//                                                     </span> */}
//                                                 </span>
//                                             </div>
//                                         </div>

//                                         <div className="p-4">
//                                             <h3 className="text-lg font-bold text-stone-900">
//                                                 {slide.title}
//                                             </h3>
//                                             <p className="mt-2 text-sm leading-6 text-stone-600">
//                                                 {slide.subtitle}
//                                             </p>
//                                         </div>
//                                     </article>
//                                 );
//                             })}
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
//                 <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#fffef8_0%,#f8fff6_100%)] px-4 py-4 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
//                     <div className="mb-4 text-center">
//                         <h2 className="text-xl font-extrabold text-green-900 sm:text-3xl">
//                             Jivan Darshan NDS के बेहतरीन परिणाम
//                         </h2>
//                         <p className="mt-1 text-sm font-semibold text-stone-500">
//                             देखिए कैसे लोग हमारे प्राकृतिक सिस्टम से अपना जीवन बदल रहे हैं
//                         </p>
//                     </div>

//                     <div className="group relative">
//                         <button
//                             type="button"
//                             onClick={prevWhatsappSlide}
//                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
//                             aria-label="Previous screenshots"
//                         >
//                             <ChevronLeft size={20} />
//                         </button>

//                         <button
//                             type="button"
//                             onClick={nextWhatsappSlide}
//                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
//                             aria-label="Next screenshots"
//                         >
//                             <ChevronRight size={20} />
//                         </button>

//                         <div
//                             id="whatsapp-scroll-container"
//                             className="scrollbar-hide flex items-stretch gap-3 overflow-x-auto px-2 pb-4 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
//                         >
//                             {whatsappChatScreens.map((card, index) => (
//                                 <article
//                                     key={`${card.image}-${index}`}
//                                     className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_10px_30px_rgba(36,61,40,0.06)] transition-all duration-300 hover:shadow-[0_14px_45px_rgba(36,61,40,0.1)] sm:w-[calc(33.33%-11px)] lg:w-[calc(20%-13px)]"
//                                 >
//                                     <div className="bg-[linear-gradient(180deg,#f4fbf4_0%,#ffffff_100%)] p-2.5">
//                                         <div className="overflow-hidden rounded-[18px] border border-green-100 bg-white">
//                                             <img
//                                                 src={card.image}
//                                                 alt={card.title}
//                                                 className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
//                                                 loading="lazy"
//                                             />
//                                         </div>
//                                     </div>
//                                 </article>
//                             ))}
//                         </div>

//                         <div className="mt-4 flex items-center justify-center gap-2.5 sm:hidden">
//                             {whatsappChatScreens.map((_, index) => (
//                                 <button
//                                     key={index}
//                                     type="button"
//                                     onClick={() => {
//                                         setActiveWhatsappSlide(index);
//                                         const container = document.getElementById('whatsapp-scroll-container');
//                                         if (container) {
//                                             const cardWidth = container.scrollWidth / whatsappChatScreens.length;
//                                             container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
//                                         }
//                                     }}
//                                     className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeWhatsappSlide
//                                         ? "w-6 bg-green-700"
//                                         : "bg-stone-300 hover:bg-stone-400"
//                                         }`}
//                                     aria-label={`Go to screenshot ${index + 1}`}
//                                 />
//                             ))}
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
//                 <div className="rounded-[26px] border border-blue-100 bg-[linear-gradient(180deg,#f8fbff_0%,#ffffff_100%)] p-4 shadow-[0_18px_60px_rgba(27,63,110,0.08)] sm:p-5">
//                     <div className="flex flex-wrap items-center justify-between gap-3">
//                         <div>
//                             {/* <p className="text-[11px] font-bold tracking-[0.2em] text-blue-700 uppercase">
//                                 Global Reach
//                             </p> */}
//                             <h3 className="mt-1 text-xl font-extrabold text-stone-900 sm:text-2xl">
//                                 सिर्फ India में नहीं, दूसरे देशों में भी लोग NDS follow कर रहे हैं
//                             </h3>
//                         </div>
//                     </div>

//                     <div className="group relative mt-4">
//                         <button
//                             type="button"
//                             onClick={prevGlobalSlide}
//                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-blue-200 bg-white/95 text-blue-900 shadow-lg transition hover:bg-blue-50 hover:scale-105 active:scale-95"
//                             aria-label="Previous global cards"
//                         >
//                             <ChevronLeft size={20} />
//                         </button>

//                         <button
//                             type="button"
//                             onClick={nextGlobalSlide}
//                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-blue-200 bg-white/95 text-blue-900 shadow-lg transition hover:bg-blue-50 hover:scale-105 active:scale-95"
//                             aria-label="Next global cards"
//                         >
//                             <ChevronRight size={20} />
//                         </button>

//                         <div
//                             id="global-scroll-container"
//                             className="scrollbar-hide flex items-stretch gap-3 overflow-x-auto px-2 pb-2 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
//                         >
//                             {internationalNdsClients.map((client) => (
//                                 <article
//                                     key={client.country}
//                                     className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm transition-all duration-300 hover:shadow-md sm:w-[calc(50%-8px)] lg:w-[calc(33.33%-11px)]"
//                                 >
//                                     <div className="aspect-[16/10] overflow-hidden bg-white flex items-center justify-center p-2 border-b border-blue-50">
//                                         <img
//                                             src={client.image}
//                                             alt={client.title}
//                                             className="h-full w-full object-contain"
//                                             loading="lazy"
//                                         />
//                                     </div>
//                                     <div className="p-4">
//                                         <p className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold tracking-[0.12em] text-blue-800 uppercase">
//                                             {client.country}
//                                         </p>
//                                         <h4 className="mt-2 text-base font-bold text-stone-900">
//                                             {client.title}
//                                         </h4>
//                                         <p className="mt-1 text-sm leading-6 text-stone-600">
//                                             {client.line}
//                                         </p>
//                                     </div>
//                                 </article>
//                             ))}
//                         </div>

//                         <div className="mt-4 flex items-center justify-center gap-2.5 sm:hidden">
//                             {internationalNdsClients.map((_, index) => (
//                                 <button
//                                     key={index}
//                                     type="button"
//                                     onClick={() => {
//                                         setActiveGlobalSlide(index);
//                                         const container = document.getElementById('global-scroll-container');
//                                         if (container) {
//                                             const cardWidth = container.scrollWidth / internationalNdsClients.length;
//                                             container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
//                                         }
//                                     }}
//                                     className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeGlobalSlide
//                                         ? "w-6 bg-blue-700"
//                                         : "bg-stone-300 hover:bg-stone-400"
//                                         }`}
//                                     aria-label={`Go to global slide ${index + 1}`}
//                                 />
//                             ))}
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
//                 <div className="mt-6 rounded-[24px] bg-green-50 border border-green-200 p-6 max-w-2xl mx-auto">
//                     <p className="text-center text-lg font-bold text-green-800">🌿 NDS समझ तो लीजिए, पूरे जीवन का साथ मिल जाएगा</p>
//                     <p className="mt-2 text-center text-sm font-bold text-stone-700">
//                         ₹9 waste नहीं होंगे — कम से कम ₹200 का Free Natural Report और ₹1239 की NDS (बी. वी. चौहान) बुक तो Free मिलेगी ही...
//                     </p>
//                     <p className="mt-4 text-center text-base font-bold text-green-900">👉 अपनी Health के लिए आज ही पहला कदम बढ़ाएं!</p>
//                 </div>

//                 <div className="mt-6 flex justify-center">
//                     <button
//                         type="button"
//                         onClick={openRegisterModal}
//                         className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-8 py-3 text-white shadow-[0_14px_28px_rgba(22,101,52,0.24)] transition hover:bg-green-900"
//                     >
//                         <span className="text-[15px] font-bold">👉 ₹9 में NDS से जुड़ें</span>
//                         <span className="text-xs font-medium mt-0.5 opacity-90">👉 LIVE Detox Workshop Join करें</span>
//                     </button>
//                 </div>
//             </section>

//             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
//                 <div className="text-center mb-4">
//                     <h2 className="text-2xl font-extrabold text-stone-900 sm:text-4xl">
//                         Key Health Benefits
//                     </h2>
//                     <p className="mt-1 text-sm font-medium text-stone-500">
//                         Jivan Darshan NDS आपके शरीर के लिए क्यों जरूरी है?
//                     </p>
//                 </div>

//                 <div className="group relative px-2 sm:px-4">
//                     <button
//                         type="button"
//                         onClick={prevBenefitSlide}
//                         className="absolute left-[-10px] top-1/2 z-20 flex h-10 w-10 -translate-y-25 items-center justify-center rounded-full border border-stone-100 bg-white text-stone-600 shadow-xl transition hover:bg-stone-50 hover:text-stone-900 sm:left-[-15px]"
//                         aria-label="Previous benefits"
//                     >
//                         <ChevronLeft size={20} />
//                     </button>

//                     <button
//                         type="button"
//                         onClick={nextBenefitSlide}
//                         className="absolute right-[-10px] top-1/2 z-20 flex h-10 w-10 -translate-y-25 items-center justify-center rounded-full border border-stone-100 bg-white text-stone-600 shadow-xl transition hover:bg-stone-50 hover:text-stone-900 sm:right-[-15px]"
//                         aria-label="Next benefits"
//                     >
//                         <ChevronRight size={20} />
//                     </button>

//                     <div
//                         id="benefit-scroll-container"
//                         className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto pb-4 snap-x snap-mandatory lg:gap-4 lg:overflow-x-hidden"
//                     >
//                         {keyBenefitData.map((card, index) => (
//                             <article
//                                 key={`benefit-${index}`}
//                                 className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-3xl border border-stone-100 bg-white shadow-lg transition-all duration-500 hover:shadow-xl sm:w-[320px] lg:w-[calc(25%-12px)]"
//                             >
//                                 <div className="aspect-square overflow-hidden bg-stone-50 sm:aspect-[4/5] lg:aspect-square">
//                                     <img
//                                         src={card.image}
//                                         alt={card.title}
//                                         className="h-full w-full object-contain transition-transform duration-700 hover:scale-105"
//                                         loading="lazy"
//                                     />
//                                 </div>
//                                 <div className="p-3 bg-white">
//                                     <p className="text-center text-xs font-bold leading-5 text-teal-800 uppercase tracking-wide sm:text-sm lg:text-xs">
//                                         {card.title}
//                                     </p>
//                                 </div>
//                             </article>
//                         ))}
//                     </div>

//                     <div className="mt-6 flex items-center justify-center gap-2">
//                         {keyBenefitData.map((_, index) => (
//                             <button
//                                 key={index}
//                                 type="button"
//                                 onClick={() => {
//                                     setActiveBenefitSlide(index);
//                                     const container = document.getElementById('benefit-scroll-container');
//                                     if (container) {
//                                         const cardWidth = container.scrollWidth / keyBenefitData.length;
//                                         container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
//                                     }
//                                 }}
//                                 className={`h-2.5 rounded-full transition-all duration-300 ${index === activeBenefitSlide
//                                     ? "w-6 bg-teal-600"
//                                     : "w-2.5 bg-stone-200 hover:bg-stone-300"
//                                     }`}
//                                 aria-label={`Go to slide ${index + 1}`}
//                             />
//                         ))}
//                     </div>

//                     <div className="mt-8 flex justify-center">
//                         <button
//                             type="button"
//                             onClick={openRegisterModal}
//                             className="inline-flex items-center justify-center rounded-full bg-green-800 px-8 py-3 text-sm font-extrabold text-white shadow-xl transition hover:bg-green-900 hover:scale-105 active:scale-95"
//                         >
//                             Start Your Healing Journey
//                         </button>
//                     </div>
//                 </div>
//             </section>

//             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
//                 <div className="mx-auto max-w-4xl rounded-[32px] border border-green-100 bg-white p-5 shadow-[0_18px_60px_rgba(36,61,40,0.06)] sm:p-6">
//                     <div className="text-center">
//                         <h2 className="text-2xl font-bold text-green-950 sm:text-3xl italic">
//                             ❓ FAQ - आपके सवाल, हमारे जवाब
//                         </h2>
//                     </div>
//                     <div className="mt-5 space-y-3">
//                         {faqs.map((faq, index) => (
//                             <div
//                                 key={index}
//                                 className={`overflow-hidden rounded-2xl border transition-all duration-300 ${openFaqIndex === index ? "border-green-200 bg-green-50/50 shadow-sm" : "border-stone-100 bg-white hover:border-green-100"}`}
//                             >
//                                 <button
//                                     type="button"
//                                     onClick={() => toggleFaq(index)}
//                                     className="flex w-full items-center justify-between p-4 text-left"
//                                 >
//                                     <span className="text-sm font-semibold text-stone-900 pr-3">
//                                         {faq.question}
//                                     </span>
//                                     {openFaqIndex === index ? (
//                                         <Minus className="shrink-0 text-green-600" size={18} />
//                                     ) : (
//                                         <Plus className="shrink-0 text-stone-400" size={18} />
//                                     )}
//                                 </button>
//                                 <div
//                                     className={`px-4 pb-4 transition-all duration-300 ease-in-out ${openFaqIndex === index ? "block opacity-100" : "hidden opacity-0"}`}
//                                 >
//                                     <p className="text-sm leading-6 text-stone-600">
//                                         {faq.answer}
//                                     </p>
//                                 </div>
//                             </div>
//                         ))}
//                     </div>
//                 </div>
//             </section>

//             <section
//                 id="register"
//                 className="mx-auto max-w-7xl px-4 py-2 pb-8 sm:px-6 lg:px-8"
//             >
//                 {/* <div className="rounded-[34px] border border-amber-200 bg-[linear-gradient(180deg,#fff8e8_0%,#ffffff_100%)] px-4 py-4 shadow-[0_18px_60px_rgba(140,100,20,0.10)] sm:px-6 sm:py-5">
//                     <div className="mt-3 grid gap-3 md:grid-cols-3">
//                         {trustPoints.map((point) => (
//                             <div
//                                 key={point}
//                                 className="rounded-3xl border border-white bg-white px-4 py-3 shadow-sm"
//                             >
//                                 <ShieldCheck className="text-green-700" size={18} />
//                                 <p className="mt-2 text-sm leading-6 text-stone-700">{point}</p>
//                             </div>
//                         ))}
//                     </div> */}

//                 <div className="mt-4 rounded-[28px] bg-green-950 px-5 py-5 text-white sm:px-6 sm:py-6">
//                     <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
//                         <div>
//                             <h3 className="text-xl font-bold sm:text-2xl">
//                                 आज सिर्फ ₹9 में अपनी सीट Secure करें
//                             </h3>
//                             <p className="mt-2 max-w-2xl text-sm leading-6 text-green-50/85 sm:text-base">
//                                 जो पैसे आप दवाओं और बार-बार के खर्च में लगाते हैं, उन्हें
//                                 बचाइए. सिर्फ ₹9 की workshop में जुड़िए और अपने शरीर, अपनी
//                                 health और अपनी सही दिशा के बारे में बहुत कुछ जानिए.
//                             </p>
//                         </div>

//                         <div className="flex flex-col gap-2 sm:min-w-[250px]">
//                             <button
//                                 type="button"
//                                 onClick={openRegisterModal}
//                                 className="inline-flex items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-bold text-green-950 transition hover:bg-green-50"
//                             >
//                                 ₹9 में अभी सीट बुक करें
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//                 {/* </div> */}
//             </section>

//             <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
//                 <div className="rounded-[34px] border border-green-100 bg-white px-4 py-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-6 sm:py-5">
//                     <h2 className="text-xl font-bold text-green-950 sm:text-2xl">
//                         Contact Us
//                     </h2>
//                     <p className="mt-1 text-sm leading-6 text-stone-700 sm:text-base">
//                         अगर आपको workshop, registration या health guidance के बारे में कुछ
//                         पूछना हो, तो हमसे सीधे जुड़ें.
//                     </p>

//                     <div className="mt-3 grid gap-3 md:grid-cols-2 mb-10">
//                         <div className="rounded-3xl border border-amber-100 bg-amber-50 px-4 py-3">
//                             <p className="text-xs font-extrabold tracking-[0.18em] text-amber-800 uppercase">
//                                 Mobile Number
//                             </p>
//                             <p className="mt-1 flex items-center gap-2 text-base font-bold text-stone-900 sm:text-lg">
//                                 <Phone size={16} className="text-amber-800" />
//                                 +91 98248 78118
//                             </p>
//                         </div>

//                         <div className="rounded-3xl border border-green-100 bg-green-50 px-4 py-3">
//                             <p className="text-xs font-extrabold tracking-[0.18em] text-green-800 uppercase">
//                                 Address
//                             </p>
//                             <p className="mt-1 text-sm leading-6 font-bold text-stone-900 sm:text-base">
//                                 Surat, Gujarat
//                                 <br />
//                                 पहली मंज़िल, ईश्वरकृपा सोसाइटी, बॉम्बे मार्केट–पुणागाम रोड,
//                                 त्रिकमनगर-2, लक्ष्मी कृपा सोसाइटी, वराछा, सूरत, गुजरात 395010
//                             </p>
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             {/* Sticky Bottom CTA - clean without white line */}
//             {/* <div className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-white via-white to-white/95 p-3 pb-4 sm:pb-3 flex justify-center shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
//                 <button
//                     type="button"
//                     onClick={openRegisterModal}
//                     className="flex w-full max-w-[90vw] sm:max-w-sm flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white shadow-lg transition hover:bg-green-900"
//                 >
//                     <span className="text-[15px] font-bold">👉 ₹9 में अभी खुद के डॉक्टर खुद बनें</span>
//                     <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 दवाइयों पर खर्च बंद करने की दिशा शुरू करें</span>
//                 </button>
//             </div> */}
//             {/* Compact Sticky Bottom CTA */}
//             <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-green-200 shadow-[0_-6px_20px_rgba(0,0,0,0.12)] py-1">

//                 <div className="flex flex-col items-center gap-1.5 px-3">

//                     {/* Top Line */}
//                     <div className="text-[10px] font-medium text-black bg-green-50 px-0 py-1 rounded-full w-full text-center leading-tight">
//                         ✅Payment के बाद आपका registration confirm • पूरी जानकारी WhatsApp पर मिलेगी
//                     </div>

//                     {/* Main Button */}
//                     <button
//                         type="button"
//                         onClick={openRegisterModal}
//                         className="w-full max-w-[92vw] sm:max-w-sm flex flex-col items-center justify-center rounded-full bg-green-800 py-1.5 px-5 text-white shadow-lg active:scale-95 transition-all"
//                     >
//                         <span className="text-[15px] font-bold leading-tight">👉 ₹9 में अभी Register करें</span>
//                         <span className="text-[10px] opacity-90 mt-0.5">दवाइयों का खर्च बचाएं - खुद के डॉक्टर खुद बनें</span>
//                     </button>

//                     {/* Bottom Line */}
//                     <div className="text-[10px] font-medium text-black bg-amber-50 px-4 py-1 rounded-full w-full text-center leading-tight">
//                         📞 किसी भी जानकारी के लिए Call/WhatsApp करें: 98248 78118
//                     </div>

//                 </div>
//             </div>

//             {showRegisterModal && (
//                 <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
//                     <button
//                         type="button"
//                         aria-label="Close register form"
//                         onClick={closeRegisterModal}
//                         className="absolute inset-0 bg-black/60"
//                     />

//                     <div className="relative z-[1] w-full max-w-md overflow-hidden rounded-[28px] border border-amber-100 bg-white shadow-2xl">
//                         <div className="flex items-center justify-between bg-green-950 px-5 py-4 text-white">
//                             <div>
//                                 <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-100">
//                                     Register First
//                                 </p>
//                                 <h3 className="mt-1 text-xl font-bold">
//                                     Payment se pehle details bhariye
//                                 </h3>
//                             </div>
//                             <button
//                                 type="button"
//                                 onClick={closeRegisterModal}
//                                 className="rounded-full p-2 transition hover:bg-white/10"
//                             >
//                                 <X size={18} />
//                             </button>
//                         </div>

//                         <form
//                             onSubmit={handleRegisterSubmit}
//                             className="space-y-4 px-5 py-5 sm:px-6 sm:py-6"
//                         >
//                             <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-stone-700">
//                                 Details save hote hi payment gateway load hogi aur aap payment complete kar sakenge.
//                             </div>

//                             <div>
//                                 <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
//                                     Full Name
//                                 </label>
//                                 <input
//                                     type="text"
//                                     name="firstName"
//                                     value={registerForm.firstName}
//                                     onChange={handleRegisterInputChange}
//                                     placeholder="Apna naam likhiye"
//                                     disabled={isProcessing}
//                                     required
//                                     className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
//                                 />
//                             </div>

//                             <div>
//                                 <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
//                                     Mobile Number
//                                 </label>
//                                 <input
//                                     type="tel"
//                                     name="phone"
//                                     value={registerForm.phone}
//                                     onChange={handleRegisterInputChange}
//                                     placeholder="10 digit mobile number"
//                                     disabled={isProcessing}
//                                     required
//                                     className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
//                                 />
//                             </div>

//                             <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-900">
//                                 {effectiveTitle}
//                                 <div className="mt-1 font-bold">
//                                     Fee: {effectivePrice > 0 ? `Rs. ${effectivePrice}` : "Free"}
//                                 </div>
//                             </div>

//                             <button
//                                 type="submit"
//                                 disabled={isProcessing}
//                                 className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-800 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-70"
//                             >
//                                 {isProcessing ? (
//                                     <>
//                                         <Loader2 size={18} className="animate-spin" />
//                                         Processing...
//                                     </>
//                                 ) : (
//                                     effectivePrice > 0 ? "Register & Pay Now" : "Register Now"
//                                 )}
//                             </button>
//                         </form>
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// };

// export default SessionCourse;

// // // import React, { useEffect, useMemo, useState } from "react";
// // // import {
// // //     BadgeCheck,
// // //     ChevronLeft,
// // //     ChevronRight,
// // //     CirclePlay,
// // //     Gift,
// // //     HeartPulse,
// // //     IndianRupee,
// // //     Phone,
// // //     ShieldCheck,
// // //     X,
// // //     Loader2,
// // //     CheckCircle,
// // //     Plus,
// // //     Minus,
// // //     AlertCircle,
// // //     ChevronDown,
// // //     ChevronUp
// // // } from "lucide-react";
// // // // Images are now loaded from CDN
// // // import { Link, useLocation } from "react-router-dom";
// // // import { toast } from "react-hot-toast";
// // // import api from "../services/api";
// // // const DEFAULT_VIDEO_URL =
// // //     "https://cdn.shopify.com/videos/c/o/v/dac6b7f2cdea40a3953973e3954745be.mp4";
// // // const DEFAULT_VIDEO_POSTER_URL = "";
// // // const DEFAULT_ABOUT_URL = "/about";
// // // const YOUTUBE_REGEX =
// // //     /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtu\.be\/)([\w-]{6,})/i;

// // // const benefitPoints = [
// // //     "Detox Body & Natural Panchakarma की सही विधि",
// // //     "आंतों और खून की शुद्धि — हर बीमारी जड़ से खत्म",
// // //     "अस्पताल का भारी खर्च और जिंदगी भर की दवाइयों से छुटकारा",
// // //     "बिना फालतू समय और पैसा गँवाए, नेचुरल रिकवरी",
// // //     "श्री महेंद्र कोराट से LIVE सवाल पूछने का मौका",
// // // ];

// // // const bonusItems = [
// // //     "₹1230 के 8 श्री बी. वी. चौहान E-Books - बिल्कुल FREE",
// // //     "₹2000 का Natural Health Report - बिल्कुल FREE",
// // // ];

// // // const trustPoints = [
// // //     "लोगों ने अपनी Health में Natural तरीके से बेहतरीन सुधार महसूस किया है",
// // //     "यह Workshop Awareness, Understanding और सही दिशा देने के लिए है",
// // //     "LIVE session में Practical Guidance मिलेगी, Overpromise नहीं",
// // // ];

// // // const keyBenefits = [
// // //     "100% Proven System & Recommended By Top Health Experts! 👨‍⚕️",
// // //     "Flush Out Toxins & Rejuvenate Digestion & Kidneys! 🌿",
// // //     "Reverse Diabetes & Balance Blood Sugar Naturally! 🍃",
// // //     "Fix Digestion & Beat Bloating Instantly! 💪",
// // //     "Melt Extra Fat, Boost Metabolism & Stay Fit! 🔥",
// // //     "Supercharge Immunity & Boost Energy Levels! 🛡️",
// // // ];

// // // const rootCauses = [
// // //     {
// // //         root: "Poor diet, processed food, and eating without hunger overload the digestion and cause toxin accumulation in the intestines.",
// // //         solution: "Fasting (Langanam) and natural cleansing methods flush out old toxins, allowing the body's vital force to heal the organs.",
// // //     },
// // //     {
// // //         root: "Modern lifestyle causes insulin resistance, poor glucose absorption, and unmanageable blood sugar levels.",
// // //         solution: "A raw food diet and Green Juice provide active enzymes and raw nutrients, balancing the endocrine system to regulate blood sugar naturally.",
// // //     },
// // //     {
// // //         root: "Slow metabolism, hormonal imbalance, and toxin buildup cause fat storage and stubborn weight gain.",
// // //         solution: "The NDS routine speeds up metabolism, removes obstructions in the gut, and helps melt away stubborn fat without intense workouts.",
// // //     },
// // //     {
// // //         root: "Toxins in blood, poor digestion, and oxidative stress cause joint pain, dull skin, and early ageing.",
// // //         solution: "Deep cellular detoxification purifies the blood, restores natural skin glow, and drastically reduces inflammation in the joints.",
// // //     }
// // // ];

// // // const detoxInfographicRows = [
// // //     {
// // //         issue: "लिवर, किडनी और शरीर में टॉक्सिन्स का जमाव",
// // //         badge: "🫀",
// // //         rootCause: "गलत खान-पान, तनाव, दवाइयों का अधिक उपयोग और खराब दिनचर्या",
// // //         help: "प्राकृतिक (रॉ) भोजन से शरीर का डिटॉक्स, सही खान-पान और उपवास से अंगों को आराम, शरीर की खुद साफ होने की शक्ति सक्रिय होती है",
// // //     },
// // //     {
// // //         issue: "डायबिटीज (शुगर), BP और कोलेस्ट्रॉल असंतुलन",
// // //         badge: "🩸",
// // //         rootCause: "प्रोसेस्ड फूड, तनाव, निष्क्रिय जीवनशैली और खराब रक्त संचार",
// // //         help: "प्राकृतिक आहार से शुगर संतुलित होती है, शरीर की इंसुलिन संवेदनशीलता बेहतर होती है, कोलेस्ट्रॉल और BP में सुधार आता है, जीवनशैली सुधार से धीरे-धीरे बेहतर कंट्रोल मिलता है",
// // //     },
// // //     {
// // //         issue: "Weight Loss (वजन घटाना) और Metabolism",
// // //         badge: "⚖️",
// // //         rootCause: "धीमा मेटाबॉलिज्म, हार्मोन असंतुलन और गलत खाने की आदतें",
// // //         help: "मेटाबॉलिज्म को प्राकृतिक रूप से सुधारता है, शरीर तेजी से अतिरिक्त फैट को बर्न करने लगता है, बिना क्रैश डाइट या जिम के वजन कम होता है",
// // //     },
// // //     {
// // //         issue: "त्वचा की समस्याएँ और समय से पहले बुढ़ापा",
// // //         badge: "🧴",
// // //         rootCause: "खून में गंदगी, खराब पाचन और तनाव",
// // //         help: "शरीर अंदर से साफ होता है, प्राकृतिक पोषण से त्वचा में निखार आता है, बिना केमिकल के अंदर से सुधार होता है",
// // //     },
// // //     {
// // //         issue: "पाचन समस्याएँ (गैस, एसिडिटी, कब्ज)",
// // //         badge: "🫃",
// // //         rootCause: "गलत खान-पान, अनियमित दिनचर्या और कमजोर पाचन",
// // //         help: "पाचन तंत्र को प्राकृतिक रूप से रीसेट करता है, खाने का सही तरीका और समय सिखाता है, एसिडिटी और कब्ज में राहत मिलती है",
// // //     },
// // //     {
// // //         issue: "कमजोर इम्यूनिटी और बार-बार बीमार होना",
// // //         badge: "🛡️",
// // //         rootCause: "तनाव, खराब पोषण और शरीर में टॉक्सिन्स",
// // //         help: "शरीर को प्राकृतिक पोषण मिलता है, ऊर्जा स्तर बढ़ता है, इम्यूनिटी मजबूत होती है",
// // //     },
// // //     {
// // //         issue: "तनाव, चिंता, मानसिक असंतुलन और नशा मुक्ति",
// // //         badge: "🧠",
// // //         rootCause: "ओवरथिंकिंग, गलत संगत, भावनात्मक दबाव और असंतुलित जीवनशैली",
// // //         help: "मन को शांत करने के तरीके सिखाए जाते हैं, नशे की आदतों से बाहर आने के लिए अनुशासित दिनचर्या अपनाई जाती है, सकारात्मक सोच और आत्मनियंत्रण मजबूत होता है",
// // //     },
// // //     {
// // //         issue: "प्राकृतिक गर्भधारण और सामान्य प्रसव की तैयारी",
// // //         badge: "🤰",
// // //         rootCause: "पोषण की कमी, हार्मोन असंतुलन, तनाव और कमजोर दिनचर्या",
// // //         help: "प्राकृतिक पोषण और सही रूटीन से शरीर की तैयारी बेहतर होती है, हार्मोनल बैलेंस को सपोर्ट मिलता है, सामान्य प्रसव के लिए शरीर और मन को संतुलित करने की दिशा मिलती है",
// // //     },
// // //     {
// // //         issue: "गठिया, घुटने का दर्द और सर्वाइकल देखभाल",
// // //         badge: "🦴",
// // //         rootCause: "सूजन, खराब पाचन, गलत पोस्चर और शरीर में टॉक्सिन्स का जमाव",
// // //         help: "प्राकृतिक डिटॉक्स और एंटी-इन्फ्लेमेटरी फूड से जॉइंट हेल्थ बेहतर होती है, घुटनों और गर्दन पर दबाव कम करने वाली दिनचर्या सिखाई जाती है, दर्द और जकड़न में धीरे-धीरे सुधार आता है",
// // //     },
// // // ];

// // // const detoxInfographicTags = [
// // //     "लिवर, किडनी और खून की सफाई",
// // //     "पाचन और गट बैलेंस",
// // //     "त्वचा और एंटी-एजिंग सुधार",
// // //     "वजन और मेटाबॉलिज्म संतुलन",
// // //     "शुगर, BP और हृदय सुधार",
// // //     "तनाव मुक्त और शांत मन",
// // // ];

// // // // Updated expert reviews with scrolling layout
// // // const expertReviews = [
// // //     {
// // //         name: "डॉ. श्री शंकर होतचंदानी",
// // //         degree: "[MBBS.MD.Medicine, Dean, Baroda University]",
// // //         clinic: "",
// // //         summary:
// // //             '"NDS(New Diet System) और नेचुरल पंचकर्मा किसी भी पैथी या दवा से बेहतर तरीका है। अस्पतालों में पैसा बर्बाद करने के बजाय इसे एक बार आजमाएं। एक मुलाकात, जीवनभर का साथ — यही NDS का सच है।"',
// // //     },
// // //     {

// // //         name: "डॉ. वाधवाणी, जेतपुर",
// // //         degree: "[M.D.Physician]",
// // //         clinic: "",
// // //         summary:
// // //             '"डिटॉक्सिफिकेशन और मेटाबॉलिज्म बढ़ाने के लिए उत्कृष्ट। मेरे मरीजों को लगातार वजन घटाने और अंगों के स्वास्थ्य में सुधार देखने को मिला। अत्यधिक अनुशंसित।"',
// // //     },
// // //     {
// // //         name: "डॉ. सुरेजा वी. जे., जूनागढ़",
// // //         degree: "[स्त्री रोग विशेषज्ञ (गायनेकोलॉजिस्ट)]",
// // //         clinic: "",
// // //         summary:
// // //             '"महिलाओं से जुड़ी समस्याओं जैसे PCOS, अनियमित पीरियड्स, हार्मोन असंतुलन और वजन बढ़ना में इस सिस्टम से अच्छे परिणाम देखने को मिले हैं।"',
// // //     },
// // // ];

// // // const ndsCelebrityFollowers = [
// // //     {
// // //         name: "Savjibhai Dholakia",
// // //         note: "सूरत के डायमंड किंग और प्रसिद्ध व्यवसायी। अपनी अत्यधिक व्यस्त दिनचर्या के बावजूद ये NDS की प्राकृतिक जीवनशैली अपनाकर समाज को स्वस्थ और निरोगी रहने के लिए प्रेरित कर रहे हैं।",
// // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/BD5A3746.jpg?v=1776857555",
// // //     },
// // //     {
// // //         name: "Radhanath Swami",
// // //         note: "लाखों लोगों के प्रेरणास्रोत राधानाथ स्वामी जी भी सात्विक आहार और NDS के नियमों का समर्थन करते हैं। उनकी जीवनशैली हमें सिखाती है कि शरीर और मन का असली स्वास्थ्य प्रकृति से ही जुड़ा है।",
// // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/thumbnail_16.9_size_1_2.png?v=1776857554",
// // //     },
// // //     {
// // //         name: "Mukesh Khanna",
// // //         note: "'शक्तिमान' और 'भीष्म पितामह' के रूप में मशहूर दिग्गज अभिनेता। ये अपनी फिटनेस का राज प्राकृतिक जीवनशैली को मानते हैं और बिना दवाइयों के स्वस्थ रहने की इस NDS विचारधारा की खुलेआम सराहना करते हैं।",
// // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/muk.png?v=1776857606",
// // //     },
// // // ];

// // // const internationalNdsClients = [
// // //     {
// // //         country: "USA",
// // //         title: "Patient from Chicago, USA",
// // //         line: "शिकागो (Chicago) की एक पेशेंट की अद्भुत रिकवरी। NDS को फॉलो करके इन्होने दिखाया कि कैसे दुनिया के किसी भी कोने में रहकर आप खुद को बिना दवाइयों के पूरी तरह ठीक कर सकते हैं।",
// // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/usa1.jpg?v=1776856724",
// // //     },
// // //     {
// // //         country: "UK",
// // //         title: "NDS Community - United Kingdom",
// // //         line: "Different lifestyle backgrounds ke log bhi NDS ke natural system se connected hain.",
// // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/fromuk.png?v=1776859110",
// // //     },
// // //     {
// // //         country: "UK",
// // //         title: "NDS Community - United Kingdom",
// // //         line: "International clients ke results aur consistency NDS ki global acceptability ko show karte hain.",
// // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/uk2.png?v=1776859110",
// // //     },
// // // ];

// // // const whatsappChatScreens = [
// // //     {

// // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/f3.jpg?v=1776856724",
// // //         title: "Burns Extra Fat Increase Metabolism",
// // //     },
// // //     {
// // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/1f.jpg?v=1776856724",
// // //         title: "Cleanse Liver, Lungs & Kidneys",
// // //     },
// // //     {
// // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/f4.jpg?v=1776856724",
// // //         title: "Manage Blood Sugar Level",
// // //     },
// // //     {
// // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/f2.jpg?v=1776856724",
// // //         title: "Improves Heart Health",
// // //     },
// // //     // {
// // //     //     image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/NDS_Video_Thumbnail_15_1.png?v=1776676824",
// // //     //     title: "Supports Better Digestion",
// // //     // },
// // // ];

// // // const keyBenefitData = [
// // //     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/transfrorm-your-health-naturally.png", title: "अपनी सेहत को प्राकृतिक तरीके से बदलें" },
// // //     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/manage-blood-sugar-level.png", title: "ब्लड शुगर स्तर को नियंत्रित करें" },
// // //     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/improves-heart-health.png", title: "हृदय स्वास्थ्य में सुधार करें" },
// // //     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/cleanse-liver-lunges-kidneys.png", title: "लिवर, फेफड़े और किडनी को साफ करें" },
// // //     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/boost-your-immunity.png", title: "इम्यूनिटी (प्रतिरोधक क्षमता) बढ़ाएं" },
// // //     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/glowing-skin-anti-ageing.png", title: "निखरी त्वचा और एंटी-एजिंग लाभ" },
// // // ];

// // // const faqs = [
// // //     {
// // //         question: "1. जीवन दर्शन NDS क्या है?",
// // //         answer: "जीवन दर्शन NDS (New Diet System) एक प्राकृतिक जीवनशैली पर आधारित सिस्टम है, जो बीमारी के लक्षण नहीं बल्कि उसके मूल कारण (रूट कॉज़) पर काम करता है।"
// // //     },
// // //     {
// // //         question: "2. यह सिस्टम अन्य उपचारों से अलग कैसे है?",
// // //         answer: "अधिकतर उपचार सिर्फ लक्षणों को कंट्रोल करते हैं, जबकि NDS समस्या की जड़ को समझकर उसे प्राकृतिक तरीके से ठीक करता है, जिससे परिणाम लंबे समय तक टिकाऊ रहते हैं।"
// // //     },
// // //     {
// // //         question: "3. ₹9 के सेशन में क्या मिलेगा?",
// // //         answer: "आपकी समस्या का असली कारण समझाया जाएगा। प्राकृतिक तरीके से ठीक होने का तरीका बताया जाएगा। घर बैठे अपनाने के आसान स्टेप्स मिलेंगे। खान-पान और लाइफस्टाइल की सही दिशा मिलेगी।"
// // //     },
// // //     {
// // //         question: "4. यह सेशन सिर्फ ₹9 का ही क्यों है?",
// // //         answer: "यह एक जागरूकता (Awareness) सेशन है, ताकि ज्यादा से ज्यादा लोग प्राकृतिक हेल्थ के बारे में जान सकें। इसलिए इसकी कीमत बहुत कम रखी गई है।"
// // //     },
// // //     {
// // //         question: "5. क्या इसमें कोई प्रोडक्ट, पाउडर या दवा इस्तेमाल होती है?",
// // //         answer: "नहीं। NDS में किसी भी प्रकार का पाउडर, सप्लीमेंट या दवा इस्तेमाल नहीं होती। यह पूरी तरह प्राकृतिक और रॉ फूड आधारित सिस्टम है।"
// // //     },
// // //     {
// // //         question: "6. क्या मैं घर बैठे सेशन अटेंड कर सकता/सकती हूँ?",
// // //         answer: "हाँ, यह एक ऑनलाइन लाइव सेशन है, जिसे आप मोबाइल या लैपटॉप से घर बैठे आसानी से जॉइन कर सकते हैं।"
// // //     },
// // //     {
// // //         question: "7. NDS से कौन-कौन सी बीमारियों में लाभ देखा गया है?",
// // //         answer: "NDS के माध्यम से कई लोगों ने निम्न समस्याओं में सुधार अनुभव किया है: डायबिटीज (Sugar), ब्लड प्रेशर (BP), कोलेस्ट्रॉल, स्किन समस्याएँ (जैसे सोरायसिस), वजन कम/ज्यादा होना (Weight Loss/Gain), रूमेटॉइड आर्थराइटिस, हार्ट से जुड़ी समस्याएँ (जैसे हार्ट अटैक के बाद रिकवरी, बायपास के बाद देखभाल)। 👉 ध्यान दें: हर व्यक्ति की स्थिति अलग होती है, इसलिए परिणाम व्यक्ति के शरीर और फॉलो करने पर निर्भर करते हैं।"
// // //     },
// // //     {
// // //         question: "8. क्या सेशन के बाद कोर्स लेना जरूरी है?",
// // //         answer: "नहीं, कोर्स लेना पूरी तरह वैकल्पिक (Optional) है। आप पहले सेशन देखकर खुद निर्णय ले सकते हैं।"
// // //     },
// // //     {
// // //         question: "9. अगर मुझे आगे कोर्स करना हो तो प्रक्रिया क्या है?",
// // //         answer: "यदि आपको सेशन अच्छा लगता है: आप सेंटर विजिट कर सकते हैं। वहाँ आपकी सही जांच/रिपोर्ट बनाई जाएगी। फिर बताया जाएगा कि आपकी समस्या NDS से ठीक हो सकती है या नहीं और कितने समय में परिणाम मिलेगा।"
// // //     },
// // //     {
// // //         question: "10. परिणाम कितने समय में मिलते हैं?",
// // //         answer: "सेशन के बाद आपको सही दिशा मिल जाएगी। वास्तविक परिणाम इस बात पर निर्भर करते हैं कि आप कितनी ईमानदारी से इसे फॉलो करते हैं।"
// // //     },
// // //     {
// // //         question: "11. अगर परिणाम नहीं मिला तो क्या होगा?",
// // //         answer: "यदि आपको अपेक्षित परिणाम नहीं मिलता, तो रिफंड की सुविधा भी उपलब्ध होती है (नियम और शर्तों के अनुसार)।"
// // //     },
// // //     {
// // //         question: "12. जीवन दर्शन NDS का सेंटर कहाँ है? क्या विजिट कर सकते हैं?",
// // //         answer: "हमारे सूरत में 2 सेंटर हैं — अडाजन और वराछा, आप वहाँ विजिट कर सकते हैं| इसके अलावा, हम पूरे भारत में धीरे-धीरे विस्तार कर रहे हैं। 👉आप ऑनलाइन सेशन से जुड़कर भी guidance ले सकते हैं 👉अगर आपको सही लगे, तो आगे Appointment लेकर Center Visit OR ONLINE कर सकते हैं।"
// // //     }
// // // ];

// // // const testimonialSlides = [
// // //     {
// // //         id: 1,
// // //         title: "जयश्री बेन, Bangalore से",
// // //         subtitle: "12 साल से Rheumatoid Arthritis से परेशान, चलना भी मुश्किल था",
// // //         youtubeUrl: "https://youtube.com/shorts/xIY0PzaIuRQ?si=4T2zjAllW0bv7mIC",
// // //     },
// // //     {
// // //         id: 2,
// // //         title: "भरत परमार – 14 बीमारियों से 1 साथ संघर्ष",
// // //         subtitle: "BP 180 तक, शरीर में 14 बीमारियाँ और हर दिन डर व घबराहट",
// // //         youtubeUrl: "https://youtube.com/shorts/EJKj1CByQ-Y?si=Eja2on9I-pyOY4r6",
// // //     },
// // //     {
// // //         id: 3,
// // //         title: "पुरानी स्किन समस्या से राहत",
// // //         subtitle: "कई सालों से स्किन की समस्या (Psoriasis) से परेशान थे, दवाइयों से भी खास फर्क नहीं पड़ा",
// // //         youtubeUrl: "https://youtube.com/shorts/FWYIP5WcoSk?si=t1B4EAtFCmY9S3PR",
// // //     },
// // //     {
// // //         id: 4,
// // //         title: "उमेश जी – BP, वजन",
// // //         subtitle: "डॉक्टरों ने कहा था BP की दवा कभी बंद नहीं होगी, लेकिन Jivan Darshan NDS से जुड़ने के बाद दवा से भी राहत मिली और वजन भी नियंत्रित हुआ।",
// // //         youtubeUrl: "https://youtube.com/shorts/J-2KJ44V8bg?si=Dz4_PM_MudMsL25W",
// // //     },
// // // ];

// // // // Miracle Story Data
// // // const miracleStory = {
// // //     title: "डॉक्टर ने कह दिया था — 6 महीने से ज़्यादा नहीं",
// // //     // quote: "डॉक्टर एडे कहिदु 6 माह नहीं काडो ए वात ने 6 वर्ष थई गया",
// // //     story: "जब डॉक्टरों ने मरीज़ को सिर्फ 6 महीने का वक्त दिया था, तब उन्होंने NDS को अपनाया। आज 6 साल बीत चुके हैं और वो पूरी तरह स्वस्थ हैं। बिना किसी ऑपरेशन या कीमो के, सिर्फ प्राकृतिक जीवनशैली से। ये कोई चमत्कार नहीं, बल्कि NDS सिस्टम की ताकत है।",
// // //     image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/WhatsApp_Image_2026-04-22_at_14.20.14_1.jpg?v=1776855977", // Added a placeholder, you need to replace with actual image URL
// // //     alt: "Miracle Story - NDS Success"
// // // };

// // // const getVideoEmbed = (url, autoplay = true) => {
// // //     if (!url) return null;

// // //     const trimmed = url.trim();
// // //     const youtubeMatch = trimmed.match(YOUTUBE_REGEX);

// // //     if (youtubeMatch) {
// // //         const autoplayParam = autoplay ? "&autoplay=1" : "";
// // //         return {
// // //             type: "iframe",
// // //             src: `https://www.youtube.com/embed/${youtubeMatch[1]}?fs=0&playsinline=1&modestbranding=1&rel=0&showinfo=0&controls=1${autoplayParam}`,
// // //         };
// // //     }

// // //     if (trimmed.includes("youtube.com/embed/")) {
// // //         return { type: "iframe", src: trimmed };
// // //     }

// // //     if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
// // //         return { type: "video", src: trimmed };
// // //     }

// // //     return { type: "iframe", src: trimmed };
// // // };

// // // const SessionCourse = () => {
// // //     const location = useLocation();
// // //     const [activeSlide, setActiveSlide] = useState(0);
// // //     const [activeWhatsappSlide, setActiveWhatsappSlide] = useState(0);
// // //     const [activeBenefitSlide, setActiveBenefitSlide] = useState(0);
// // //     const [activeCelebritySlide, setActiveCelebritySlide] = useState(0);
// // //     const [activeGlobalSlide, setActiveGlobalSlide] = useState(0);
// // //     const [activeExpertSlide, setActiveExpertSlide] = useState(0);
// // //     const [showRegisterModal, setShowRegisterModal] = useState(false);
// // //     const [isProcessing, setIsProcessing] = useState(false);
// // //     const [showIntroVideo, setShowIntroVideo] = useState(false);
// // //     const [activeVideo, setActiveVideo] = useState(null);
// // //     const [openFaqIndex, setOpenFaqIndex] = useState(null);
// // //     const [openMobileRows, setOpenMobileRows] = useState({});
// // //     const [registerForm, setRegisterForm] = useState({
// // //         firstName: "",
// // //         phone: "",
// // //     });

// // //     const toggleFaq = (index) => {
// // //         setOpenFaqIndex(openFaqIndex === index ? null : index);
// // //     };

// // //     const toggleMobileRow = (index) => {
// // //         setOpenMobileRows(prev => ({
// // //             ...prev,
// // //             [index]: !prev[index]
// // //         }));
// // //     };

// // //     const searchParams = useMemo(
// // //         () => new URLSearchParams(location.search),
// // //         [location.search]
// // //     );

// // //     const videoUrl = searchParams.get("video") || DEFAULT_VIDEO_URL;
// // //     const videoPosterUrl =
// // //         searchParams.get("poster") || DEFAULT_VIDEO_POSTER_URL;
// // //     const aboutUrl = searchParams.get("about") || DEFAULT_ABOUT_URL;
// // //     const sessionTitle =
// // //         searchParams.get("title") || "Jivan Darshan NDS LIVE Workshop";
// // //     const sessionPrice = Number(searchParams.get("price") || 9);
// // //     const embeddedVideo = useMemo(() => getVideoEmbed(videoUrl), [videoUrl]);

// // //     useEffect(() => {
// // //         document.title = "Jivan Darshan NDS LIVE Workshop | ₹9";
// // //     }, []);

// // //     useEffect(() => {
// // //         setShowIntroVideo(embeddedVideo?.type !== "iframe" || !videoPosterUrl);
// // //     }, [embeddedVideo?.type, videoPosterUrl, videoUrl]);

// // //     const effectiveTitle = sessionTitle;
// // //     const effectivePrice = Number.isNaN(sessionPrice) ? 0 : sessionPrice;

// // //     const nextSlide = () => {
// // //         setActiveSlide((prev) => (prev + 1) % testimonialSlides.length);
// // //     };

// // //     const prevSlide = () => {
// // //         setActiveSlide((prev) =>
// // //             prev === 0 ? testimonialSlides.length - 1 : prev - 1
// // //         );
// // //     };

// // //     const nextWhatsappSlide = () => {
// // //         const nextIndex = (activeWhatsappSlide + 1) % whatsappChatScreens.length;
// // //         setActiveWhatsappSlide(nextIndex);
// // //         const container = document.getElementById('whatsapp-scroll-container');
// // //         if (container) {
// // //             const cardWidth = container.scrollWidth / whatsappChatScreens.length;
// // //             container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
// // //         }
// // //     };

// // //     const prevWhatsappSlide = () => {
// // //         const prevIndex = activeWhatsappSlide === 0 ? whatsappChatScreens.length - 1 : activeWhatsappSlide - 1;
// // //         setActiveWhatsappSlide(prevIndex);
// // //         const container = document.getElementById('whatsapp-scroll-container');
// // //         if (container) {
// // //             const cardWidth = container.scrollWidth / whatsappChatScreens.length;
// // //             container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
// // //         }
// // //     };

// // //     const nextBenefitSlide = () => {
// // //         const nextIndex = (activeBenefitSlide + 1) % keyBenefitData.length;
// // //         setActiveBenefitSlide(nextIndex);
// // //         const container = document.getElementById('benefit-scroll-container');
// // //         if (container) {
// // //             const cardWidth = container.scrollWidth / keyBenefitData.length;
// // //             container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
// // //         }
// // //     };

// // //     const prevBenefitSlide = () => {
// // //         const prevIndex = activeBenefitSlide === 0 ? keyBenefitData.length - 1 : activeBenefitSlide - 1;
// // //         setActiveBenefitSlide(prevIndex);
// // //         const container = document.getElementById('benefit-scroll-container');
// // //         if (container) {
// // //             const cardWidth = container.scrollWidth / keyBenefitData.length;
// // //             container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
// // //         }
// // //     };

// // //     const nextCelebritySlide = () => {
// // //         const nextIndex = (activeCelebritySlide + 1) % ndsCelebrityFollowers.length;
// // //         setActiveCelebritySlide(nextIndex);
// // //         const container = document.getElementById('celebrity-scroll-container');
// // //         if (container) {
// // //             const cardWidth = container.scrollWidth / ndsCelebrityFollowers.length;
// // //             container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
// // //         }
// // //     };

// // //     const prevCelebritySlide = () => {
// // //         const prevIndex = activeCelebritySlide === 0 ? ndsCelebrityFollowers.length - 1 : activeCelebritySlide - 1;
// // //         setActiveCelebritySlide(prevIndex);
// // //         const container = document.getElementById('celebrity-scroll-container');
// // //         if (container) {
// // //             const cardWidth = container.scrollWidth / ndsCelebrityFollowers.length;
// // //             container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
// // //         }
// // //     };

// // //     const nextGlobalSlide = () => {
// // //         const nextIndex = (activeGlobalSlide + 1) % internationalNdsClients.length;
// // //         setActiveGlobalSlide(nextIndex);
// // //         const container = document.getElementById('global-scroll-container');
// // //         if (container) {
// // //             const cardWidth = container.scrollWidth / internationalNdsClients.length;
// // //             container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
// // //         }
// // //     };

// // //     const prevGlobalSlide = () => {
// // //         const prevIndex = activeGlobalSlide === 0 ? internationalNdsClients.length - 1 : activeGlobalSlide - 1;
// // //         setActiveGlobalSlide(prevIndex);
// // //         const container = document.getElementById('global-scroll-container');
// // //         if (container) {
// // //             const cardWidth = container.scrollWidth / internationalNdsClients.length;
// // //             container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
// // //         }
// // //     };

// // //     const nextExpertSlide = () => {
// // //         const nextIndex = (activeExpertSlide + 1) % expertReviews.length;
// // //         setActiveExpertSlide(nextIndex);
// // //         const container = document.getElementById('expert-scroll-container');
// // //         if (container) {
// // //             const cardWidth = container.scrollWidth / expertReviews.length;
// // //             container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
// // //         }
// // //     };

// // //     const prevExpertSlide = () => {
// // //         const prevIndex = activeExpertSlide === 0 ? expertReviews.length - 1 : activeExpertSlide - 1;
// // //         setActiveExpertSlide(prevIndex);
// // //         const container = document.getElementById('expert-scroll-container');
// // //         if (container) {
// // //             const cardWidth = container.scrollWidth / expertReviews.length;
// // //             container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
// // //         }
// // //     };

// // //     const visibleSlides = [
// // //         testimonialSlides[
// // //         activeSlide === 0 ? testimonialSlides.length - 1 : activeSlide - 1
// // //         ],
// // //         testimonialSlides[activeSlide],
// // //         testimonialSlides[(activeSlide + 1) % testimonialSlides.length],
// // //     ];

// // //     const visibleWhatsappCards = [
// // //         whatsappChatScreens[
// // //         activeWhatsappSlide === 0 ? whatsappChatScreens.length - 1 : activeWhatsappSlide - 1
// // //         ],
// // //         whatsappChatScreens[activeWhatsappSlide],
// // //         whatsappChatScreens[(activeWhatsappSlide + 1) % whatsappChatScreens.length],
// // //     ];

// // //     const openRegisterModal = () => {
// // //         setShowRegisterModal(true);
// // //     };

// // //     const closeRegisterModal = () => {
// // //         if (isProcessing) return;
// // //         setShowRegisterModal(false);
// // //     };

// // //     const handleRegisterInputChange = (e) => {
// // //         const { name, value } = e.target;
// // //         setRegisterForm((prev) => ({
// // //             ...prev,
// // //             [name]:

// // //                 name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value,
// // //         }));
// // //     };

// // //     const loadCashfree = async () => {
// // //         if (window.Cashfree) return window.Cashfree;
// // //         return new Promise((resolve) => {
// // //             const script = document.createElement("script");
// // //             script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
// // //             script.onload = () => resolve(window.Cashfree);
// // //             script.onerror = () => resolve(null);
// // //             document.body.appendChild(script);
// // //         });
// // //     };

// // //     const handleOnlinePayment = async ({
// // //         paymentSessionId,
// // //         cashfreeOrderId,
// // //         registrationId,
// // //         cashfreeMode,
// // //     }) => {
// // //         try {
// // //             if (!paymentSessionId) {
// // //                 toast.error("Payment session id is missing.");
// // //                 setIsProcessing(false);
// // //                 return false;
// // //             }

// // //             const CashfreeInit = await loadCashfree();
// // //             if (!CashfreeInit) {
// // //                 toast.error("Failed to load Cashfree");
// // //                 setIsProcessing(false);
// // //                 return false;
// // //             }

// // //             const cashfree = CashfreeInit({
// // //                 mode: cashfreeMode || "production",
// // //             });

// // //             const checkoutOptions = {
// // //                 paymentSessionId,
// // //                 redirectTarget: "_modal",
// // //             };

// // //             return cashfree.checkout(checkoutOptions).then(async (result) => {
// // //                 if (result.error) {
// // //                     toast.error(result.error.message || "Payment Failed");
// // //                     setIsProcessing(false);
// // //                     return false;
// // //                 }

// // //                 if (result.redirect) {
// // //                     setIsProcessing(false);
// // //                     return false;
// // //                 }

// // //                 if (result.paymentDetails) {
// // //                     try {
// // //                         const verifyRes = await api.post(
// // //                             "/site/session-course-registrations/verify-payment",
// // //                             {
// // //                                 registrationId,
// // //                                 order_id: cashfreeOrderId,
// // //                             }
// // //                         );

// // //                         if (verifyRes.data?.success) {
// // //                             toast.success("Payment successful!");
// // //                             return true;
// // //                         }

// // //                         toast.error("Verification failed");
// // //                         setIsProcessing(false);
// // //                         return false;
// // //                     } catch (err) {
// // //                         toast.error("Payment verification failed");
// // //                         setIsProcessing(false);
// // //                         return false;
// // //                     }
// // //                 }

// // //                 setIsProcessing(false);
// // //                 return false;
// // //             });
// // //         } catch (error) {
// // //             toast.error("Failed to start online payment");
// // //             setIsProcessing(false);
// // //             return false;
// // //         }
// // //     };

// // //     const handleRegisterSubmit = async (e) => {
// // //         e.preventDefault();

// // //         const trimmedName = registerForm.firstName.trim();
// // //         const trimmedPhone = registerForm.phone.trim();

// // //         if (!trimmedName) {
// // //             toast.error("Please enter your name");
// // //             return;
// // //         }

// // //         if (trimmedPhone.length < 10) {
// // //             toast.error("Please enter a valid mobile number");
// // //             return;
// // //         }

// // //         setIsProcessing(true);

// // //         try {
// // //             const response = await api.post("/site/session-course-registrations", {
// // //                 fullName: trimmedName,
// // //                 phone: trimmedPhone,
// // //                 sessionTitle: effectiveTitle,
// // //                 paymentAmount: effectivePrice,
// // //                 notes: `Session Course Registration: ${effectiveTitle}`,
// // //             });

// // //             if (!response.data?.success) {
// // //                 toast.error(response.data?.message || "Registration save nahi ho saka");
// // //                 return;
// // //             }

// // //             if (effectivePrice > 0) {
// // //                 if (
// // //                     !response.data?.paymentSessionId ||
// // //                     !response.data?.cashfreeOrderId ||
// // //                     !response.data?.data?._id
// // //                 ) {
// // //                     toast.error("Payment session start nahi ho saka");
// // //                     return;
// // //                 }

// // //                 const paymentStarted = await handleOnlinePayment({
// // //                     paymentSessionId: response.data?.paymentSessionId,
// // //                     cashfreeOrderId: response.data?.cashfreeOrderId,
// // //                     registrationId: response.data?.data?._id,
// // //                     cashfreeMode: response.data?.cashfreeMode,
// // //                 });

// // //                 if (!paymentStarted) {
// // //                     return;
// // //                 }
// // //             }

// // //             toast.success("Registration successful");
// // //             setRegisterForm({
// // //                 firstName: "",
// // //                 phone: "",
// // //             });
// // //             setShowRegisterModal(false);
// // //         } catch (error) {
// // //             const message =
// // //                 error.response?.data?.message ||
// // //                 error.message ||
// // //                 "Registration save karne me problem aayi";
// // //             toast.error(message);
// // //         } finally {
// // //             setIsProcessing(false);
// // //         }
// // //     };

// // //     return (
// // //         <div className="min-h-screen bg-[linear-gradient(180deg,#fffaf4_0%,#fffef9_36%,#f2f7f2_100%)] text-stone-900">
// // //             <section className="relative overflow-hidden py-2">
// // //                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(21,128,61,0.10),transparent_30%),radial-gradient(circle_at_top_right,rgba(245,158,11,0.12),transparent_34%)]" />
// // //                 <div className="relative mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
// // //                     <div className="mb-2 rounded-[22px] border border-amber-200 bg-[linear-gradient(135deg,#fff5cf_0%,#fff9eb_100%)] px-5 py-2 shadow-[0_12px_30px_rgba(180,132,20,0.18)]">
// // //                         <div
// // //                             className="text-center text-sm font-extrabold tracking-[0.14em] text-amber-900 uppercase sm:text-base"
// // //                         >
// // //                             Workshop Timing: 25 April, 7 PM to 9 PM
// // //                         </div>
// // //                     </div>
// // //                     <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
// // //                         <div>
// // //                             <h1 className="mt-2 text-[1.55rem] leading-tight font-bold text-green-950 sm:text-4xl lg:text-5xl">
// // //                                 2 घंटे का LIVE Detox Workshop
// // //                             </h1>

// // //                             <p className="mt-3 text-sm leading-6 text-stone-700 sm:text-base sm:leading-7">
// // //                                 <strong className="text-red-700">अस्पताल का भारी खर्चा बचेगा!</strong> किसी भी पैथी में जाने पर समय के साथ दवाइयाँ और खर्चा बढ़ता ही है (Life-time दवाइयाँ BP, Sugar, Cholesterol के लिए)।
// // //                                 <strong> NDS</strong> में <strong className="bg-yellow-100 px-1 rounded">बिना दवा, बिना समय और पैसा गँवाए</strong>, आंतों और खून की शुद्धि करके हर बीमारी <strong>जड़ से खत्म</strong> होती है।

// // //                             </p>

// // //                             <div className="mt-5 rounded-[24px] border border-green-200 bg-green-50 p-4 shadow-sm">
// // //                                 <p className="text-base font-bold text-green-900">🌿 NDS क्यों अलग है?</p>
// // //                                 <ul className="mt-3 space-y-2 text-sm text-stone-800">
// // //                                     <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>यहाँ बीमारी नहीं — शरीर को ठीक किया जाता है</span></li>
// // //                                     <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>Detox + Natural Panchkarma से Body साफ होती है</span></li>
// // //                                     <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>खून (Blood), आंत (Gut) और Cells की शुद्धि पर काम होता है</span></li>
// // //                                     <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>शरीर खुद Healing शुरू करता है</span></li>
// // //                                 </ul>
// // //                                 <div className="mt-3 border-t border-green-200 pt-3 flex flex-wrap gap-4 text-sm font-bold text-red-700">
// // //                                     <span>❌ कोई दवा नहीं</span>
// // //                                     <span>❌ कोई Supplement नहीं</span>
// // //                                     <span>❌ कोई Gym / कसरत नहीं</span>
// // //                                     <span>❌ कोई Extra खर्च नहीं</span>
// // //                                 </div>
// // //                                 <p className="mt-3 font-bold text-green-900 text-center">👉 सिर्फ सही आहार + सही Lifestyle + सही दिशा</p>
// // //                             </div>

// // //                             <div className="mt-4 rounded-[24px] border border-red-100 bg-white/95 p-4 shadow-sm">
// // //                                 <div className="space-y-3">
// // //                                     <p className="text-sm font-bold text-red-700 leading-6">❌ सालों से दवाइयाँ चल रही हैं… फिर भी बीमारी खत्म नहीं?</p>
// // //                                     <p className="text-sm font-bold text-red-700 leading-6">❌ हर महीने अस्पताल और टेस्ट का खर्च बढ़ता जा रहा है?</p>
// // //                                     <p className="text-sm font-bold text-stone-800 border-l-4 border-amber-400 pl-3 py-1 bg-amber-50">👉 सच ये है: दवाइयाँ बीमारी को दबाती हैं, खत्म नहीं करती</p>

// // //                                     <div className="pt-2">
// // //                                         <p className="font-bold text-green-800">🌿 इस LIVE Detox Workshop में जानिए —</p>
// // //                                         <p className="text-sm text-stone-700 mt-1 leading-6 font-medium">
// // //                                             कैसे शरीर को अंदर से Detox करके<br />
// // //                                             बिना दवा, बिना पाउडर, Natural तरीके से<br />
// // //                                             बीमारी की जड़ पर काम किया जाता है
// // //                                         </p>
// // //                                     </div>
// // //                                     <p className="text-[13px] font-bold text-green-800 bg-green-50 p-2 rounded">💰 दवाइयों और अस्पताल के खर्च से छुटकारा पाने की सही दिशा</p>
// // //                                 </div>
// // //                             </div>

// // //                             <div className="mt-5 flex flex-col gap-3">
// // //                                 <button
// // //                                     type="button"
// // //                                     onClick={openRegisterModal}
// // //                                     className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-3 text-white shadow-[0_14px_28px_rgba(22,101,52,0.24)] transition hover:bg-green-900"
// // //                                 >
// // //                                     <span className="text-[15px] font-bold">👉 ₹9 में अभी खुद के डॉक्टर खुद बनें</span>
// // //                                     <span className="text-xs font-medium mt-0.5 opacity-90">👉 दवाइयों पर खर्च बंद करने की दिशा शुरू करें</span>
// // //                                 </button>
// // //                                 <a
// // //                                     href="#testimonials"
// // //                                     className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-6 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-50"
// // //                                 >
// // //                                     लोगों के असली परिणाम और अनुभव देखें
// // //                                 </a>
// // //                             </div>
// // //                         </div>

// // //                         <div className="rounded-[28px] border border-amber-100 bg-[linear-gradient(180deg,#fffdf8_0%,#fff6e2_100%)] p-3 shadow-[0_20px_60px_rgba(62,47,18,0.10)] sm:p-4">
// // //                             <div className="grid gap-3">
// // //                                 <div className="rounded-[22px] border border-white/70 bg-white p-3 shadow-sm">
// // //                                     <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900">
// // //                                         <Gift size={14} />
// // //                                         फ्री बोनस
// // //                                     </p>

// // //                                     <div className="mt-3 space-y-2.5">
// // //                                         <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-3.5 py-3">
// // //                                             <div className="flex items-start gap-3">
// // //                                                 <BadgeCheck
// // //                                                     size={16}
// // //                                                     className="mt-0.5 shrink-0 text-green-700"
// // //                                                 />
// // //                                                 <div>
// // //                                                     <p className="text-[13px] font-extrabold tracking-[0.16em] text-green-800 uppercase">
// // //                                                         FREE E-Books
// // //                                                     </p>
// // //                                                     <p className="mt-1 text-sm leading-5.5 font-medium text-stone-700">
// // //                                                         {bonusItems[0]}
// // //                                                     </p>
// // //                                                 </div>
// // //                                             </div>
// // //                                         </div>

// // //                                         <div className="rounded-2xl border border-amber-100 bg-amber-50 px-3.5 py-3">
// // //                                             <div className="flex items-start gap-3">
// // //                                                 <BadgeCheck
// // //                                                     size={16}
// // //                                                     className="mt-0.5 shrink-0 text-green-700"
// // //                                                 />
// // //                                                 <div>
// // //                                                     <p className="text-[13px] font-extrabold tracking-[0.16em] text-amber-800 uppercase">
// // //                                                         FREE Natural Report
// // //                                                     </p>
// // //                                                     <p className="mt-1 text-sm leading-5.5 font-medium text-stone-700">
// // //                                                         {bonusItems[1]}
// // //                                                     </p>
// // //                                                 </div>
// // //                                             </div>
// // //                                         </div>
// // //                                     </div>

// // //                                     <div className="mt-4 rounded-[20px] border border-rose-100 bg-white p-3 shadow-sm">
// // //                                         <p className="text-[13px] font-bold text-red-700">💸 आपने अब तक कितना खर्च किया?</p>
// // //                                         <ul className="mt-2 space-y-1 text-xs font-medium text-stone-600">
// // //                                             <li>• दवाइयाँ (हर महीने)</li>
// // //                                             <li>• Doctor Consultation</li>
// // //                                             <li>• Tests & रिपोर्ट</li>
// // //                                             <li>• Emergency Hospital Visits</li>
// // //                                         </ul>
// // //                                         <p className="mt-2 text-[13px] font-bold text-stone-800">👉 Total = हजारों से लाखों रुपये</p>
// // //                                         <p className="text-xs text-red-600 font-medium">और फिर भी Permanent Relief नहीं...</p>
// // //                                     </div>

// // //                                     <div className="mt-3 text-center text-[13px] leading-5 font-bold text-green-800 bg-green-50 p-2 rounded-[16px]">
// // //                                         🔥 आज सिर्फ ₹9 में —<br />आपको सही दिशा मिलेगी जो Lifetime खर्च बचा सकती है
// // //                                     </div>

// // //                                     <div className="mt-3 rounded-2xl border border-dashed border-rose-200 bg-rose-50 px-3.5 py-2.5">
// // //                                         <div className="flex items-start gap-3">
// // //                                             <BadgeCheck size={16} className="mt-0.5 shrink-0 text-green-700" />
// // //                                             <div className="flex-1">
// // //                                                 <p className="text-xs text-stone-500 line-through">
// // //                                                     Total Value: ₹3230
// // //                                                 </p>
// // //                                                 <p className="mt-1 flex items-center text-xl font-extrabold text-green-800">
// // //                                                     <IndianRupee size={18} className="mr-1" />
// // //                                                     9
// // //                                                 </p>
// // //                                                 <p className="text-sm font-semibold text-stone-700">
// // //                                                     आज सिर्फ: ₹9
// // //                                                 </p>
// // //                                             </div>
// // //                                         </div>
// // //                                     </div>
// // //                                 </div>

// // //                                 <button
// // //                                     type="button"
// // //                                     onClick={openRegisterModal}
// // //                                     className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white transition hover:bg-green-900"
// // //                                 >
// // //                                     <span className="text-sm font-bold">👉 ₹9 में NDS से जुड़ें</span>
// // //                                     <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 LIVE Detox Workshop Join करें</span>
// // //                                 </button>
// // //                             </div>
// // //                         </div>
// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// // //                 <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
// // //                     <div className="rounded-[28px] border border-green-100 bg-white p-3 shadow-[0_18px_50px_rgba(36,61,40,0.08)] sm:p-4">
// // //                         <p className="mb-2 px-1 text-sm leading-6 font-semibold text-stone-800">
// // //                             देखिए श्री बी. वी. चौहान और श्री महेंद्र कोराट के Seminar की एक झलक
// // //                         </p>
// // //                         <div className="mx-auto max-w-[360px] overflow-hidden rounded-[24px] bg-stone-950 shadow-lg lg:max-w-[380px]">
// // //                             <div className="aspect-[9/16]">
// // //                                 {embeddedVideo?.type === "video" ? (
// // //                                     <video
// // //                                         className="h-full w-full object-cover"
// // //                                         controls
// // //                                         autoPlay
// // //                                         muted
// // //                                         loop
// // //                                         playsInline
// // //                                         preload="auto"
// // //                                         src={embeddedVideo.src}
// // //                                         poster={videoPosterUrl || undefined}
// // //                                     />
// // //                                 ) : embeddedVideo?.type === "iframe" &&
// // //                                     !showIntroVideo &&
// // //                                     videoPosterUrl ? (
// // //                                     <button
// // //                                         type="button"
// // //                                         onClick={() => setShowIntroVideo(true)}
// // //                                         className="group relative h-full w-full"
// // //                                         aria-label="Play seminar intro video"
// // //                                     >
// // //                                         <img
// // //                                             src={videoPosterUrl}
// // //                                             alt="Seminar intro thumbnail"
// // //                                             className="h-full w-full object-cover"
// // //                                         />
// // //                                         <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent transition group-hover:from-black/70" />
// // //                                         <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
// // //                                             <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/18 ring-1 ring-white/40 backdrop-blur">
// // //                                                 <CirclePlay size={34} className="text-white" />
// // //                                             </span>
// // //                                             <p className="mt-4 text-sm font-bold tracking-[0.12em] uppercase">
// // //                                                 Play Seminar Intro
// // //                                             </p>
// // //                                         </div>
// // //                                     </button>
// // //                                 ) : embeddedVideo?.type === "iframe" ? (
// // //                                     <iframe
// // //                                         className="h-full w-full"
// // //                                         src={embeddedVideo.src}
// // //                                         title="Jivan Darshan Workshop Video"
// // //                                         allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
// // //                                         allowFullScreen
// // //                                     />
// // //                                 ) : (
// // //                                     <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
// // //                                         <CirclePlay size={48} className="text-amber-300" />
// // //                                         <p className="mt-4 text-base font-semibold">
// // //                                             Awareness video यहाँ दिखेगा
// // //                                         </p>
// // //                                     </div>
// // //                                 )}
// // //                             </div>
// // //                         </div>
// // //                     </div>

// // //                     <div className="rounded-[28px] border border-green-100 bg-[linear-gradient(180deg,#f5fbf5_0%,#fffdf8_100%)] p-5 shadow-sm sm:p-6">

// // //                         <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-green-900 shadow-sm">
// // //                             <HeartPulse size={14} className="text-green-700" />
// // //                             Proper Workshop Awareness
// // //                         </p>

// // //                         <h2 className="mt-3 text-2xl leading-tight font-bold text-green-950 sm:text-3xl">
// // //                             सही समझ, सही दिशा, और Natural Health Awareness
// // //                         </h2>

// // //                         <p className="mt-3 text-sm leading-7 text-stone-700 sm:text-base">
// // //                             इस workshop में आपको नई diet system के बारे में बताया जाएगा, बिना
// // //                             दवाई कैसे बेहतर रहा जा सकता है यह समझाया जाएगा, और health को मूल
// // //                             कारण से समझने की सही दिशा दी जाएगी.
// // //                         </p>

// // //                         <p className="mt-2 text-sm leading-7 text-stone-700 sm:text-base">
// // //                             आपके सारे सवालों के जवाब श्री महेंद्र कोराट LIVE देंगे, ताकि आपको
// // //                             Practical Clarity मिले और Workshop सिर्फ सुनने की चीज़ न रह जाए.
// // //                         </p>

// // //                         <p className="mt-2 text-sm leading-7 text-stone-700 sm:text-base">
// // //                             इसमें किसी भी Product या Powder का Use बिल्कुल नहीं होता, केवल
// // //                             Natural Food, Panchkarma और सही जीवनशैली की समझ पर Focus किया
// // //                             जाता है.
// // //                         </p>

// // //                         <div className="mt-4 rounded-2xl bg-amber-50 p-4 border border-amber-200">
// // //                             <p className="font-bold text-amber-900">सिर्फ ₹9 ही क्यों?</p>
// // //                             <p className="mt-2 text-sm font-medium leading-6 text-stone-800">
// // //                                 जैसे हजारों लोग बिना दवाई के ठीक हुए हैं और अपना अस्पताल का खर्च बंद किया है, वैसे ही NDS का महत्व बताने के लिए यह एक Awareness Campaign है... जिससे यह सच सब लोगों के पास पहुँचे और जो हार चुके हैं उन्हें नया जीवन मिले।
// // //                             </p>
// // //                         </div>

// // //                         <div className="mt-3 flex flex-wrap gap-2">
// // //                             <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900">
// // //                                 श्री बी. वी. चौहान - 34 वर्षों का अनुभव
// // //                             </span>
// // //                             <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-900">
// // //                                 श्री महेंद्र कोराट - 18 वर्षों का अनुभव
// // //                             </span>
// // //                         </div>
// // //                         <div className="mt-4 flex flex-col gap-2 sm:flex-row">
// // //                             <button
// // //                                 type="button"
// // //                                 onClick={openRegisterModal}
// // //                                 className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white transition hover:bg-green-900"
// // //                             >
// // //                                 <span className="text-sm font-bold">👉 ₹9 में NDS से जुड़ें</span>
// // //                                 <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 LIVE Detox Workshop Join करें</span>
// // //                             </button>
// // //                             <a
// // //                                 href="#testimonials"
// // //                                 className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-6 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-50"
// // //                             >
// // //                                 लोगों के असली परिणाम और अनुभव देखें
// // //                             </a>
// // //                         </div>
// // //                     </div>
// // //                 </div>

// // //                 {/* <div className="mt-6 mb-2 rounded-[24px] border border-red-100 bg-red-50 p-4 shadow-sm max-w-3xl mx-auto">
// // //                     <p className="text-base font-bold text-red-800 text-center">⚠️ अगर अभी ध्यान नहीं दिया तो क्या होगा?</p>
// // //                     <ul className="mt-3 space-y-2 text-sm font-medium text-stone-800 flex flex-col items-center">
// // //                         <li className="flex gap-2"><span>•</span><span>BP / Sugar की दवा हर साल बढ़ती जाएगी</span></li>
// // //                         <li className="flex gap-2"><span>•</span><span>Lifetime दवा पर depend रहना पड़ेगा</span></li>
// // //                         <li className="flex gap-2"><span>•</span><span>Body अंदर से और weak होती जाएगी</span></li>
// // //                         <li className="flex gap-2"><span>•</span><span>Hospital visits और खर्च कभी खत्म नहीं होगा</span></li>
// // //                     </ul>
// // //                     <p className="mt-4 font-bold text-red-900 bg-red-100 p-2 rounded text-center">👉 क्या आप सच में पूरी जिंदगी दवाइयों पर रहना चाहते हैं?</p>
// // //                 </div> */}
// // //             </section>

// // //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// // //                 <div className="overflow-hidden rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#f8fff6_0%,#fffdf7_100%)] shadow-[0_20px_60px_rgba(36,61,40,0.10)]">
// // //                     <div className="bg-[linear-gradient(180deg,rgba(34,197,94,0.08)_0%,rgba(255,248,232,0.55)_100%)] px-5 py-4 text-center sm:px-8">
// // //                         <h2 className="mx-auto max-w-5xl text-xl font-extrabold leading-tight text-green-900 sm:text-3xl">
// // //                             🌿 जानिए आपके शरीर में रोग कैसे हुआ और उसकी असली वजह क्या है — Jivan Darshan NDS किसी भी बीमारी को जड़ से कैसे ठीक करता है?
// // //                         </h2>
// // //                         <div className="mx-auto mt-2 max-w-4xl space-y-1">
// // //                             <p className="text-sm font-medium leading-6 text-stone-600 sm:text-base">
// // //                                 अधिकतर दवाई केवल लक्षणों को दबाते हैं… लेकिन सही उपचार तब होता है जब शरीर, मन और जीवनशैली को संतुलित किया जाता है।
// // //                             </p>
// // //                             <p className="text-[15px] font-bold text-green-800 sm:text-lg">
// // //                                 Jivan Darshan NDS आपके शरीर को प्राकृतिक तरीके से डिटॉक्स, संतुलित और मजबूत करता है — बिना किसी दवा या पाउडर के।
// // //                             </p>
// // //                         </div>
// // //                     </div>

// // //                     {/* Desktop View */}
// // //                     <div className="hidden grid-cols-[1.05fr_1.3fr_1.65fr] bg-[linear-gradient(90deg,#166534_0%,#15803d_50%,#0f766e_100%)] text-white md:grid">
// // //                         <div className="px-6 py-3 text-sm font-extrabold uppercase tracking-wide">
// // //                             स्वास्थ्य समस्या
// // //                         </div>
// // //                         <div className="border-l border-white/15 px-6 py-3 text-sm font-extrabold uppercase tracking-wide">
// // //                             कारण
// // //                         </div>
// // //                         <div className="border-l border-white/15 px-6 py-3 text-sm font-extrabold uppercase tracking-wide">
// // //                             NDS कैसे मदद करता है
// // //                         </div>
// // //                     </div>

// // //                     {/* Mobile View with Accordion */}
// // //                     <div className="md:hidden">
// // //                         {detoxInfographicRows.map((row, idx) => (
// // //                             <div key={row.issue} className="border-b border-green-100">
// // //                                 <button
// // //                                     onClick={() => toggleMobileRow(idx)}
// // //                                     className="flex w-full items-center justify-between bg-white px-5 py-4 text-left"
// // //                                 >
// // //                                     <div className="flex items-start gap-3">
// // //                                         <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#fef3c7_0%,#dcfce7_100%)] text-xl shadow-inner">
// // //                                             {row.badge}
// // //                                         </div>
// // //                                         <p className="text-sm font-bold leading-5 text-stone-800">
// // //                                             {row.issue}
// // //                                         </p>
// // //                                     </div>
// // //                                     {openMobileRows[idx] ? (
// // //                                         <ChevronUp size={20} className="text-green-700 shrink-0 ml-2" />
// // //                                     ) : (
// // //                                         <ChevronDown size={20} className="text-stone-500 shrink-0 ml-2" />
// // //                                     )}
// // //                                 </button>

// // //                                 {openMobileRows[idx] && (
// // //                                     <div className="bg-amber-50/30 px-5 py-4 border-t border-green-100">
// // //                                         <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-stone-500">
// // //                                             कारण
// // //                                         </div>
// // //                                         <p className="mt-1 text-sm font-medium leading-6 text-stone-700">
// // //                                             {row.rootCause}
// // //                                         </p>

// // //                                         <div className="mt-3 pt-2">
// // //                                             <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-green-700">
// // //                                                 NDS कैसे मदद करता है
// // //                                             </div>
// // //                                             <div className="mt-1 text-sm font-medium leading-6 text-stone-800">
// // //                                                 <ul className="list-inside list-disc space-y-1">
// // //                                                     {row.help.split(',').map((point, pointIdx) => (
// // //                                                         <li key={pointIdx}>{point.trim()}</li>
// // //                                                     ))}
// // //                                                 </ul>
// // //                                             </div>
// // //                                         </div>
// // //                                     </div>
// // //                                 )}
// // //                             </div>
// // //                         ))}
// // //                     </div>

// // //                     {/* Desktop Rows */}
// // //                     <div className="hidden md:block">
// // //                         {detoxInfographicRows.map((row) => (
// // //                             <div
// // //                                 key={row.issue}
// // //                                 className="grid grid-cols-1 md:grid-cols-[1.05fr_1.3fr_1.65fr]"
// // //                             >
// // //                                 <div className="bg-white px-5 py-4 md:px-6">
// // //                                     <div className="flex items-start gap-4">
// // //                                         <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#fef3c7_0%,#dcfce7_100%)] text-xl shadow-inner">
// // //                                             {row.badge}
// // //                                         </div>
// // //                                         <div>
// // //                                             <p className="text-[15px] font-bold leading-6 text-stone-800">
// // //                                                 {row.issue}
// // //                                             </p>
// // //                                         </div>
// // //                                     </div>
// // //                                 </div>

// // //                                 <div className="bg-amber-50/30 px-5 py-4 md:border-l md:border-green-100 md:px-6">
// // //                                     <p className="text-sm font-medium leading-6 text-stone-700">
// // //                                         {row.rootCause}
// // //                                     </p>
// // //                                 </div>

// // //                                 <div className="bg-green-50/40 px-5 py-4 md:border-l md:border-green-100 md:px-6">
// // //                                     <div className="text-sm font-medium leading-6 text-stone-800">
// // //                                         <ul className="list-inside list-disc space-y-1">
// // //                                             {row.help.split(',').map((point, idx) => (
// // //                                                 <li key={idx}>{point.trim()}</li>
// // //                                             ))}
// // //                                         </ul>
// // //                                     </div>
// // //                                 </div>
// // //                             </div>
// // //                         ))}
// // //                     </div>

// // //                     <div className="bg-[linear-gradient(90deg,#166534_0%,#15803d_55%,#14532d_100%)] px-5 py-6 text-center text-white sm:px-8">
// // //                         <p className="text-xl font-extrabold leading-tight sm:text-2xl">
// // //                             💥 संक्षेप में:
// // //                         </p>
// // //                         <p className="mt-2 text-lg font-bold sm:text-xl">
// // //                             👉 हम सिर्फ “अच्छा महसूस” नहीं करवाते… हम आपके शरीर को अंदर से रीसेट करते हैं
// // //                         </p>
// // //                         <p className="mt-2 text-base font-extrabold text-amber-200 sm:text-lg">
// // //                             BP Sugar Cholesterol जड़ से समाप्त
// // //                         </p>

// // //                         <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
// // //                             {detoxInfographicTags.map((tag) => (
// // //                                 <span
// // //                                     key={tag}
// // //                                     className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white shadow-sm ring-1 ring-white/20 backdrop-blur-sm sm:text-sm"
// // //                                 >
// // //                                     ✓ {tag}
// // //                                 </span>
// // //                             ))}
// // //                         </div>

// // //                         <div className="mt-6 space-y-2">
// // //                             <h4 className="text-lg font-extrabold text-amber-300">
// // //                                 🌿 एक ही प्राकृतिक सिस्टम – 360° हीलिंग
// // //                             </h4>
// // //                             <p className="text-sm font-bold sm:text-base opacity-90">
// // //                                 कोई दवा नहीं ❌ कोई पाउडर नहीं ❌ कोई सप्लीमेंट नहीं ❌ कोई जिम/कसरत नहीं ❌ <br className="sm:hidden" />
// // //                                 सिर्फ प्राकृतिक भोजन ✔ सही जीवनशैली ✔ सही सोच ✔
// // //                             </p>
// // //                         </div>

// // //                         <div className="mt-6 border-t border-white/10 pt-5">
// // //                             <p className="italic text-green-50/80 text-sm sm:text-base">
// // //                                 "जब शरीर और मन को सही दिशा मिलती है, तो शरीर खुद ही ठीक होने लगता है।"
// // //                             </p>
// // //                         </div>
// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             {/* Updated Doctor's Opinion Section with Scrolling */}
// // //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// // //                 <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#fffef8_0%,#f8fff6_100%)] px-5 py-4 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
// // //                     <div className="text-center">
// // //                         <h2 className="text-xl font-extrabold text-green-900 sm:text-2xl">
// // //                             डॉक्टर्स की राय: Jivan Darshan NDS के बारे में क्या कहते हैं एक्सपर्ट्स?
// // //                         </h2>
// // //                     </div>

// // //                     <div className="group relative mt-5">
// // //                         <button
// // //                             type="button"
// // //                             onClick={prevExpertSlide}
// // //                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
// // //                             aria-label="Previous expert cards"
// // //                         >
// // //                             <ChevronLeft size={20} />
// // //                         </button>

// // //                         <button
// // //                             type="button"
// // //                             onClick={nextExpertSlide}
// // //                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
// // //                             aria-label="Next expert cards"
// // //                         >
// // //                             <ChevronRight size={20} />
// // //                         </button>

// // //                         <div
// // //                             id="expert-scroll-container"
// // //                             className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto px-2 pb-2 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
// // //                         >
// // //                             {expertReviews.map((expert, index) => (
// // //                                 <article
// // //                                     key={expert.name}
// // //                                     className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-[28px] border border-green-100 bg-white px-5 pb-6 pt-6 text-center shadow-[0_16px_40px_rgba(36,61,40,0.08)] transition-all duration-300 hover:shadow-[0_20px_50px_rgba(36,61,40,0.12)] sm:w-[calc(50%-8px)] lg:w-[calc(33.33%-11px)]"
// // //                                 >
// // //                                     <div className="text-lg tracking-[0.22em] text-teal-500">
// // //                                         ★★★★★
// // //                                     </div>

// // //                                     <h3 className="mt-2 text-xl font-bold text-stone-900">
// // //                                         {expert.name}
// // //                                     </h3>
// // //                                     {expert.degree && (
// // //                                         <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-400">
// // //                                             {expert.degree}
// // //                                         </p>
// // //                                     )}
// // //                                     {expert.clinic && (
// // //                                         <p className="mt-1 text-sm font-bold text-green-800">
// // //                                             {expert.clinic}
// // //                                         </p>
// // //                                     )}

// // //                                     <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-[linear-gradient(90deg,#f59e0b_0%,#22c55e_100%)]" />

// // //                                     <p className="mt-4 text-sm font-semibold leading-7 text-stone-700">
// // //                                         {expert.summary}
// // //                                     </p>
// // //                                 </article>
// // //                             ))}
// // //                         </div>

// // //                         <div className="mt-5 flex items-center justify-center gap-2.5 sm:hidden">
// // //                             {expertReviews.map((_, index) => (
// // //                                 <button
// // //                                     key={index}
// // //                                     type="button"
// // //                                     onClick={() => {
// // //                                         setActiveExpertSlide(index);
// // //                                         const container = document.getElementById('expert-scroll-container');
// // //                                         if (container) {
// // //                                             const cardWidth = container.scrollWidth / expertReviews.length;
// // //                                             container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
// // //                                         }
// // //                                     }}
// // //                                     className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeExpertSlide
// // //                                         ? "w-6 bg-green-700"
// // //                                         : "bg-stone-300 hover:bg-stone-400"
// // //                                         }`}
// // //                                     aria-label={`Go to expert slide ${index + 1}`}
// // //                                 />
// // //                             ))}
// // //                         </div>
// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             {/* Celebrity Followers Section */}
// // //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// // //                 <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#f8fff6_0%,#fffef8_100%)] px-5 py-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
// // //                     <div className="text-center">
// // //                         <p className="text-[11px] font-bold tracking-[0.22em] text-green-800 uppercase">
// // //                             NDS In Public Life
// // //                         </p>
// // //                         <h2 className="mt-2 text-2xl font-extrabold leading-tight text-green-950 sm:text-3xl">
// // //                             देखिए कौन-कौन NDS lifestyle को follow कर रहा है
// // //                         </h2>
// // //                         <p className="mx-auto mt-2 max-w-3xl text-sm font-medium leading-7 text-stone-700 sm:text-base">
// // //                             बड़े नाम और wellness-focused लोग NDS की natural approach को अपनी routine का हिस्सा बना रहे हैं।
// // //                         </p>
// // //                     </div>

// // //                     <div className="group relative mt-5">
// // //                         <button
// // //                             type="button"
// // //                             onClick={prevCelebritySlide}
// // //                             className="animate-blink absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
// // //                             aria-label="Previous celebrity cards"
// // //                         >
// // //                             <ChevronLeft size={20} />
// // //                         </button>

// // //                         <button
// // //                             type="button"
// // //                             onClick={nextCelebritySlide}
// // //                             className="animate-blink absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
// // //                             aria-label="Next celebrity cards"
// // //                         >
// // //                             <ChevronRight size={20} />
// // //                         </button>

// // //                         <div
// // //                             id="celebrity-scroll-container"
// // //                             className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto px-2 pb-2 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
// // //                         >
// // //                             {ndsCelebrityFollowers.map((person) => (
// // //                                 <article
// // //                                     key={person.name}
// // //                                     className="relative w-[280px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_12px_32px_rgba(36,61,40,0.08)] transition-all duration-300 hover:shadow-[0_14px_45px_rgba(36,61,40,0.1)] sm:w-[calc(50%-8px)] lg:w-[calc(33.33%-11px)]"
// // //                                 >
// // //                                     <div className="aspect-[16/10] overflow-hidden bg-stone-100">
// // //                                         <img
// // //                                             src={person.image}
// // //                                             alt={person.name}
// // //                                             className="h-full w-full object-cover"
// // //                                             loading="lazy"
// // //                                         />
// // //                                     </div>
// // //                                     <div className="p-4">
// // //                                         <h3 className="text-base font-bold text-green-950">
// // //                                             {person.name}
// // //                                         </h3>
// // //                                         <p className="mt-1 text-sm leading-6 text-stone-700">
// // //                                             {person.note}
// // //                                         </p>
// // //                                     </div>
// // //                                 </article>
// // //                             ))}
// // //                         </div>

// // //                         <div className="mt-5 flex items-center justify-center gap-2.5 sm:hidden">
// // //                             {ndsCelebrityFollowers.map((_, index) => (
// // //                                 <button
// // //                                     key={index}
// // //                                     type="button"
// // //                                     onClick={() => {
// // //                                         setActiveCelebritySlide(index);
// // //                                         const container = document.getElementById('celebrity-scroll-container');
// // //                                         if (container) {
// // //                                             const cardWidth = container.scrollWidth / ndsCelebrityFollowers.length;
// // //                                             container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
// // //                                         }
// // //                                     }}
// // //                                     className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeCelebritySlide
// // //                                         ? "w-6 bg-green-700"
// // //                                         : "bg-stone-300 hover:bg-stone-400"
// // //                                         }`}
// // //                                     aria-label={`Go to celebrity slide ${index + 1}`}
// // //                                 />
// // //                             ))}
// // //                         </div>
// // //                     </div>
// // //                 </div>
// // //             </section>
// // //             {/* Miracle Story Section */}
// // //             <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
// // //                 <div className="rounded-[34px] border border-amber-200 bg-[linear-gradient(135deg,#fff8e7_0%,#ffffff_100%)] p-5 shadow-[0_20px_60px_rgba(120,80,20,0.12)] sm:p-8">
// // //                     <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-8">

// // //                         <div className="md:w-2/3">
// // //                             <p className="inline-flex rounded-full bg-red-100 px-4 py-1.5 text-sm font-extrabold text-red-800 uppercase tracking-wider">
// // //                                 🔥 Miracle Story 🔥
// // //                             </p>
// // //                             <h3 className="mt-3 text-2xl font-extrabold text-stone-900 sm:text-3xl">
// // //                                 {miracleStory.title}
// // //                             </h3>
// // //                             <p className="mt-4 text-base leading-7 font-medium text-stone-700">
// // //                                 {miracleStory.story}
// // //                             </p>
// // //                             <div className="md:w-1/3">
// // //                                 <div className="overflow-hidden rounded-2xl shadow-xl">
// // //                                     <img
// // //                                         src={miracleStory.image}
// // //                                         alt={miracleStory.alt}
// // //                                         className="h-auto w-full object-cover"
// // //                                         loading="lazy"
// // //                                     />
// // //                                 </div>
// // //                             </div>
// // //                             <p className="mt-4 text-sm font-bold text-green-800">
// // //                                 👉 कोई भी ऑपरेशन या सर्जरी कराने से पहले एक बार NDS का प्राकृतिक तरीका जरूर आजमाएं। आप खुद ही चमत्कार देखेंगे।
// // //                             </p>
// // //                         </div>

// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             {/* YouTube Videos Section */}
// // //             <section
// // //                 id="testimonials"
// // //                 className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8"
// // //             >
// // //                 <div className="rounded-[32px] border border-green-100 bg-white p-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:p-6">
// // //                     <div className="flex items-end justify-between gap-4">
// // //                         <div>
// // //                             <p className="text-[11px] font-bold tracking-[0.22em] text-green-800 uppercase">
// // //                                 Our Top Results
// // //                             </p>
// // //                             <h2 className="mt-2 text-2xl font-bold text-green-950 sm:text-3xl">
// // //                                 सच्ची घटना, नया जीवन
// // //                             </h2>
// // //                             <p className="mt-2 max-w-3xl text-sm leading-7 font-medium text-stone-800 sm:text-base">
// // //                                 ये सिर्फ बातें नहीं हैं. 18 साल से श्री महेंद्र कोराट हजारों लोगों को
// // //                                 बिना दवाई बेहतर जीवन की दिशा दिखा चुके हैं. जिनमें से कुछ झलक
// // //                                 नीचे है.
// // //                             </p>
// // //                         </div>
// // //                     </div>

// // //                     <div className="relative mt-5">
// // //                         <button
// // //                             type="button"
// // //                             onClick={prevSlide}
// // //                             className="absolute left-[-8px] top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-md transition hover:bg-green-50 sm:left-[-18px]"
// // //                             aria-label="Previous testimonials"
// // //                         >
// // //                             <ChevronLeft size={18} />
// // //                         </button>

// // //                         <button
// // //                             type="button"
// // //                             onClick={nextSlide}
// // //                             className="absolute right-[-8px] top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-md transition hover:bg-green-50 sm:right-[-18px]"
// // //                             aria-label="Next testimonials"
// // //                         >
// // //                             <ChevronRight size={18} />
// // //                         </button>

// // //                         <div className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto px-2 pb-4 snap-x snap-mandatory sm:px-0 lg:justify-center">
// // //                             {visibleSlides.map((slide, index) => {
// // //                                 const videoEmbed = getVideoEmbed(slide.youtubeUrl, false);
// // //                                 return (
// // //                                     <article
// // //                                         key={`${slide.id}-${index}`}
// // //                                         className="relative w-[85vw] shrink-0 snap-center overflow-hidden rounded-[26px] border border-stone-200 bg-stone-50 shadow-sm sm:w-[340px] lg:w-[31%]"
// // //                                     >
// // //                                         <div className="relative aspect-[4/5] overflow-hidden bg-stone-950">
// // //                                             {videoEmbed?.type === "iframe" ? (
// // //                                                 <iframe
// // //                                                     className="h-full w-full"
// // //                                                     src={videoEmbed.src}
// // //                                                     title={slide.title}
// // //                                                     allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
// // //                                                     allowFullScreen
// // //                                                 />
// // //                                             ) : videoEmbed?.type === "video" ? (
// // //                                                 <video
// // //                                                     className="h-full w-full object-cover"
// // //                                                     controls
// // //                                                     playsInline
// // //                                                     preload="metadata"
// // //                                                     src={videoEmbed.src}
// // //                                                 />
// // //                                             ) : (
// // //                                                 <div className="flex h-full items-center justify-center text-white">
// // //                                                     <CirclePlay size={42} className="text-amber-300" />
// // //                                                 </div>
// // //                                             )}
// // //                                             <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2 justify-start">
// // //                                                 <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-green-900 shadow-sm">
// // //                                                     <CirclePlay size={14} />
// // //                                                     {/* <span>
// // //                                                         Video Testimonial
// // //                                                     </span> */}
// // //                                                 </span>
// // //                                             </div>
// // //                                         </div>

// // //                                         <div className="p-4">
// // //                                             <h3 className="text-lg font-bold text-stone-900">
// // //                                                 {slide.title}
// // //                                             </h3>
// // //                                             <p className="mt-2 text-sm leading-6 text-stone-600">
// // //                                                 {slide.subtitle}
// // //                                             </p>
// // //                                         </div>
// // //                                     </article>
// // //                                 );
// // //                             })}
// // //                         </div>
// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// // //                 <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#fffef8_0%,#f8fff6_100%)] px-4 py-4 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
// // //                     <div className="mb-4 text-center">
// // //                         <h2 className="text-xl font-extrabold text-green-900 sm:text-3xl">
// // //                             Jivan Darshan NDS के बेहतरीन परिणाम
// // //                         </h2>
// // //                         <p className="mt-1 text-sm font-semibold text-stone-500">
// // //                             देखिए कैसे लोग हमारे प्राकृतिक सिस्टम से अपना जीवन बदल रहे हैं
// // //                         </p>
// // //                     </div>

// // //                     <div className="group relative">
// // //                         <button
// // //                             type="button"
// // //                             onClick={prevWhatsappSlide}
// // //                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
// // //                             aria-label="Previous screenshots"
// // //                         >
// // //                             <ChevronLeft size={20} />
// // //                         </button>

// // //                         <button
// // //                             type="button"
// // //                             onClick={nextWhatsappSlide}
// // //                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
// // //                             aria-label="Next screenshots"
// // //                         >
// // //                             <ChevronRight size={20} />
// // //                         </button>

// // //                         <div
// // //                             id="whatsapp-scroll-container"
// // //                             className="scrollbar-hide flex items-stretch gap-3 overflow-x-auto px-2 pb-4 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
// // //                         >
// // //                             {whatsappChatScreens.map((card, index) => (
// // //                                 <article
// // //                                     key={`${card.image}-${index}`}
// // //                                     className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_10px_30px_rgba(36,61,40,0.06)] transition-all duration-300 hover:shadow-[0_14px_45px_rgba(36,61,40,0.1)] sm:w-[calc(33.33%-11px)] lg:w-[calc(20%-13px)]"
// // //                                 >
// // //                                     <div className="bg-[linear-gradient(180deg,#f4fbf4_0%,#ffffff_100%)] p-2.5">
// // //                                         <div className="overflow-hidden rounded-[18px] border border-green-100 bg-white">
// // //                                             <img
// // //                                                 src={card.image}
// // //                                                 alt={card.title}
// // //                                                 className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
// // //                                                 loading="lazy"
// // //                                             />
// // //                                         </div>
// // //                                     </div>
// // //                                 </article>
// // //                             ))}
// // //                         </div>

// // //                         <div className="mt-4 flex items-center justify-center gap-2.5 sm:hidden">
// // //                             {whatsappChatScreens.map((_, index) => (
// // //                                 <button
// // //                                     key={index}
// // //                                     type="button"
// // //                                     onClick={() => {
// // //                                         setActiveWhatsappSlide(index);
// // //                                         const container = document.getElementById('whatsapp-scroll-container');
// // //                                         if (container) {
// // //                                             const cardWidth = container.scrollWidth / whatsappChatScreens.length;
// // //                                             container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
// // //                                         }
// // //                                     }}
// // //                                     className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeWhatsappSlide
// // //                                         ? "w-6 bg-green-700"
// // //                                         : "bg-stone-300 hover:bg-stone-400"
// // //                                         }`}
// // //                                     aria-label={`Go to screenshot ${index + 1}`}
// // //                                 />
// // //                             ))}
// // //                         </div>
// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// // //                 <div className="rounded-[26px] border border-blue-100 bg-[linear-gradient(180deg,#f8fbff_0%,#ffffff_100%)] p-4 shadow-[0_18px_60px_rgba(27,63,110,0.08)] sm:p-5">
// // //                     <div className="flex flex-wrap items-center justify-between gap-3">
// // //                         <div>
// // //                             {/* <p className="text-[11px] font-bold tracking-[0.2em] text-blue-700 uppercase">
// // //                                 Global Reach
// // //                             </p> */}
// // //                             <h3 className="mt-1 text-xl font-extrabold text-stone-900 sm:text-2xl">
// // //                                 सिर्फ India में नहीं, दूसरे देशों में भी लोग NDS follow कर रहे हैं
// // //                             </h3>
// // //                         </div>
// // //                     </div>

// // //                     <div className="group relative mt-4">
// // //                         <button
// // //                             type="button"
// // //                             onClick={prevGlobalSlide}
// // //                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-blue-200 bg-white/95 text-blue-900 shadow-lg transition hover:bg-blue-50 hover:scale-105 active:scale-95"
// // //                             aria-label="Previous global cards"
// // //                         >
// // //                             <ChevronLeft size={20} />
// // //                         </button>

// // //                         <button
// // //                             type="button"
// // //                             onClick={nextGlobalSlide}
// // //                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-blue-200 bg-white/95 text-blue-900 shadow-lg transition hover:bg-blue-50 hover:scale-105 active:scale-95"
// // //                             aria-label="Next global cards"
// // //                         >
// // //                             <ChevronRight size={20} />
// // //                         </button>

// // //                         <div
// // //                             id="global-scroll-container"
// // //                             className="scrollbar-hide flex items-stretch gap-3 overflow-x-auto px-2 pb-2 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
// // //                         >
// // //                             {internationalNdsClients.map((client) => (
// // //                                 <article
// // //                                     key={client.country}
// // //                                     className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm transition-all duration-300 hover:shadow-md sm:w-[calc(50%-8px)] lg:w-[calc(33.33%-11px)]"
// // //                                 >
// // //                                     <div className="aspect-[16/10] overflow-hidden bg-white flex items-center justify-center p-2 border-b border-blue-50">
// // //                                         <img
// // //                                             src={client.image}
// // //                                             alt={client.title}
// // //                                             className="h-full w-full object-contain"
// // //                                             loading="lazy"
// // //                                         />
// // //                                     </div>
// // //                                     <div className="p-4">
// // //                                         <p className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold tracking-[0.12em] text-blue-800 uppercase">
// // //                                             {client.country}
// // //                                         </p>
// // //                                         <h4 className="mt-2 text-base font-bold text-stone-900">
// // //                                             {client.title}
// // //                                         </h4>
// // //                                         <p className="mt-1 text-sm leading-6 text-stone-600">
// // //                                             {client.line}
// // //                                         </p>
// // //                                     </div>
// // //                                 </article>
// // //                             ))}
// // //                         </div>

// // //                         <div className="mt-4 flex items-center justify-center gap-2.5 sm:hidden">
// // //                             {internationalNdsClients.map((_, index) => (
// // //                                 <button
// // //                                     key={index}
// // //                                     type="button"
// // //                                     onClick={() => {
// // //                                         setActiveGlobalSlide(index);
// // //                                         const container = document.getElementById('global-scroll-container');
// // //                                         if (container) {
// // //                                             const cardWidth = container.scrollWidth / internationalNdsClients.length;
// // //                                             container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
// // //                                         }
// // //                                     }}
// // //                                     className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeGlobalSlide
// // //                                         ? "w-6 bg-blue-700"
// // //                                         : "bg-stone-300 hover:bg-stone-400"
// // //                                         }`}
// // //                                     aria-label={`Go to global slide ${index + 1}`}
// // //                                 />
// // //                             ))}
// // //                         </div>
// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// // //                 <div className="mt-6 rounded-[24px] bg-green-50 border border-green-200 p-6 max-w-2xl mx-auto">
// // //                     <p className="text-center text-lg font-bold text-green-800">🌿 NDS समझ तो लीजिए, पूरे जीवन का साथ मिल जाएगा</p>
// // //                     <p className="mt-2 text-center text-sm font-bold text-stone-700">
// // //                         ₹9 waste नहीं होंगे — कम से कम ₹200 का Free Natural Report और ₹1239 की NDS (बी. वी. चौहान) बुक तो Free मिलेगी ही...
// // //                     </p>
// // //                     <p className="mt-4 text-center text-base font-bold text-green-900">👉 अपनी Health के लिए आज ही पहला कदम बढ़ाएं!</p>
// // //                 </div>

// // //                 <div className="mt-6 flex justify-center">
// // //                     <button
// // //                         type="button"
// // //                         onClick={openRegisterModal}
// // //                         className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-8 py-3 text-white shadow-[0_14px_28px_rgba(22,101,52,0.24)] transition hover:bg-green-900"
// // //                     >
// // //                         <span className="text-[15px] font-bold">👉 ₹9 में NDS से जुड़ें</span>
// // //                         <span className="text-xs font-medium mt-0.5 opacity-90">👉 LIVE Detox Workshop Join करें</span>
// // //                     </button>
// // //                 </div>
// // //             </section>

// // //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// // //                 <div className="text-center mb-4">
// // //                     <h2 className="text-2xl font-extrabold text-stone-900 sm:text-4xl">
// // //                         Key Health Benefits
// // //                     </h2>
// // //                     <p className="mt-1 text-sm font-medium text-stone-500">
// // //                         Jivan Darshan NDS आपके शरीर के लिए क्यों जरूरी है?
// // //                     </p>
// // //                 </div>

// // //                 <div className="group relative px-2 sm:px-4">
// // //                     <button
// // //                         type="button"
// // //                         onClick={prevBenefitSlide}
// // //                         className="absolute left-[-10px] top-1/2 z-20 flex h-10 w-10 -translate-y-25 items-center justify-center rounded-full border border-stone-100 bg-white text-stone-600 shadow-xl transition hover:bg-stone-50 hover:text-stone-900 sm:left-[-15px]"
// // //                         aria-label="Previous benefits"
// // //                     >
// // //                         <ChevronLeft size={20} />
// // //                     </button>

// // //                     <button
// // //                         type="button"
// // //                         onClick={nextBenefitSlide}
// // //                         className="absolute right-[-10px] top-1/2 z-20 flex h-10 w-10 -translate-y-25 items-center justify-center rounded-full border border-stone-100 bg-white text-stone-600 shadow-xl transition hover:bg-stone-50 hover:text-stone-900 sm:right-[-15px]"
// // //                         aria-label="Next benefits"
// // //                     >
// // //                         <ChevronRight size={20} />
// // //                     </button>

// // //                     <div
// // //                         id="benefit-scroll-container"
// // //                         className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto pb-4 snap-x snap-mandatory lg:gap-4 lg:overflow-x-hidden"
// // //                     >
// // //                         {keyBenefitData.map((card, index) => (
// // //                             <article
// // //                                 key={`benefit-${index}`}
// // //                                 className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-3xl border border-stone-100 bg-white shadow-lg transition-all duration-500 hover:shadow-xl sm:w-[320px] lg:w-[calc(25%-12px)]"
// // //                             >
// // //                                 <div className="aspect-square overflow-hidden bg-stone-50 sm:aspect-[4/5] lg:aspect-square">
// // //                                     <img
// // //                                         src={card.image}
// // //                                         alt={card.title}
// // //                                         className="h-full w-full object-contain transition-transform duration-700 hover:scale-105"
// // //                                         loading="lazy"
// // //                                     />
// // //                                 </div>
// // //                                 <div className="p-3 bg-white">
// // //                                     <p className="text-center text-xs font-bold leading-5 text-teal-800 uppercase tracking-wide sm:text-sm lg:text-xs">
// // //                                         {card.title}
// // //                                     </p>
// // //                                 </div>
// // //                             </article>
// // //                         ))}
// // //                     </div>

// // //                     <div className="mt-6 flex items-center justify-center gap-2">
// // //                         {keyBenefitData.map((_, index) => (
// // //                             <button
// // //                                 key={index}
// // //                                 type="button"
// // //                                 onClick={() => {
// // //                                     setActiveBenefitSlide(index);
// // //                                     const container = document.getElementById('benefit-scroll-container');
// // //                                     if (container) {
// // //                                         const cardWidth = container.scrollWidth / keyBenefitData.length;
// // //                                         container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
// // //                                     }
// // //                                 }}
// // //                                 className={`h-2.5 rounded-full transition-all duration-300 ${index === activeBenefitSlide
// // //                                     ? "w-6 bg-teal-600"
// // //                                     : "w-2.5 bg-stone-200 hover:bg-stone-300"
// // //                                     }`}
// // //                                 aria-label={`Go to slide ${index + 1}`}
// // //                             />
// // //                         ))}
// // //                     </div>

// // //                     <div className="mt-8 flex justify-center">
// // //                         <button
// // //                             type="button"
// // //                             onClick={openRegisterModal}
// // //                             className="inline-flex items-center justify-center rounded-full bg-green-800 px-8 py-3 text-sm font-extrabold text-white shadow-xl transition hover:bg-green-900 hover:scale-105 active:scale-95"
// // //                         >
// // //                             Start Your Healing Journey
// // //                         </button>
// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// // //                 <div className="mx-auto max-w-4xl rounded-[32px] border border-green-100 bg-white p-5 shadow-[0_18px_60px_rgba(36,61,40,0.06)] sm:p-6">
// // //                     <div className="text-center">
// // //                         <h2 className="text-2xl font-bold text-green-950 sm:text-3xl italic">
// // //                             ❓ FAQ - आपके सवाल, हमारे जवाब
// // //                         </h2>
// // //                     </div>
// // //                     <div className="mt-5 space-y-3">
// // //                         {faqs.map((faq, index) => (
// // //                             <div
// // //                                 key={index}
// // //                                 className={`overflow-hidden rounded-2xl border transition-all duration-300 ${openFaqIndex === index ? "border-green-200 bg-green-50/50 shadow-sm" : "border-stone-100 bg-white hover:border-green-100"}`}
// // //                             >
// // //                                 <button
// // //                                     type="button"
// // //                                     onClick={() => toggleFaq(index)}
// // //                                     className="flex w-full items-center justify-between p-4 text-left"
// // //                                 >
// // //                                     <span className="text-sm font-semibold text-stone-900 pr-3">
// // //                                         {faq.question}
// // //                                     </span>
// // //                                     {openFaqIndex === index ? (
// // //                                         <Minus className="shrink-0 text-green-600" size={18} />
// // //                                     ) : (
// // //                                         <Plus className="shrink-0 text-stone-400" size={18} />
// // //                                     )}
// // //                                 </button>
// // //                                 <div
// // //                                     className={`px-4 pb-4 transition-all duration-300 ease-in-out ${openFaqIndex === index ? "block opacity-100" : "hidden opacity-0"}`}
// // //                                 >
// // //                                     <p className="text-sm leading-6 text-stone-600">
// // //                                         {faq.answer}
// // //                                     </p>
// // //                                 </div>
// // //                             </div>
// // //                         ))}
// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             <section
// // //                 id="register"
// // //                 className="mx-auto max-w-7xl px-4 py-2 pb-8 sm:px-6 lg:px-8"
// // //             >
// // //                 {/* <div className="rounded-[34px] border border-amber-200 bg-[linear-gradient(180deg,#fff8e8_0%,#ffffff_100%)] px-4 py-4 shadow-[0_18px_60px_rgba(140,100,20,0.10)] sm:px-6 sm:py-5">
// // //                     <div className="mt-3 grid gap-3 md:grid-cols-3">
// // //                         {trustPoints.map((point) => (
// // //                             <div
// // //                                 key={point}
// // //                                 className="rounded-3xl border border-white bg-white px-4 py-3 shadow-sm"
// // //                             >
// // //                                 <ShieldCheck className="text-green-700" size={18} />
// // //                                 <p className="mt-2 text-sm leading-6 text-stone-700">{point}</p>
// // //                             </div>
// // //                         ))}
// // //                     </div> */}

// // //                 <div className="mt-4 rounded-[28px] bg-green-950 px-5 py-5 text-white sm:px-6 sm:py-6">
// // //                     <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
// // //                         <div>
// // //                             <h3 className="text-xl font-bold sm:text-2xl">
// // //                                 आज सिर्फ ₹9 में अपनी सीट Secure करें
// // //                             </h3>
// // //                             <p className="mt-2 max-w-2xl text-sm leading-6 text-green-50/85 sm:text-base">
// // //                                 जो पैसे आप दवाओं और बार-बार के खर्च में लगाते हैं, उन्हें
// // //                                 बचाइए. सिर्फ ₹9 की workshop में जुड़िए और अपने शरीर, अपनी
// // //                                 health और अपनी सही दिशा के बारे में बहुत कुछ जानिए.
// // //                             </p>
// // //                         </div>

// // //                         <div className="flex flex-col gap-2 sm:min-w-[250px]">
// // //                             <button
// // //                                 type="button"
// // //                                 onClick={openRegisterModal}
// // //                                 className="inline-flex items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-bold text-green-950 transition hover:bg-green-50"
// // //                             >
// // //                                 ₹9 में अभी सीट बुक करें
// // //                             </button>
// // //                         </div>
// // //                     </div>
// // //                 </div>
// // //                 {/* </div> */}
// // //             </section>

// // //             <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
// // //                 <div className="rounded-[34px] border border-green-100 bg-white px-4 py-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-6 sm:py-5">
// // //                     <h2 className="text-xl font-bold text-green-950 sm:text-2xl">
// // //                         Contact Us
// // //                     </h2>
// // //                     <p className="mt-1 text-sm leading-6 text-stone-700 sm:text-base">
// // //                         अगर आपको workshop, registration या health guidance के बारे में कुछ
// // //                         पूछना हो, तो हमसे सीधे जुड़ें.
// // //                     </p>

// // //                     <div className="mt-3 grid gap-3 md:grid-cols-2 mb-10">
// // //                         <div className="rounded-3xl border border-amber-100 bg-amber-50 px-4 py-3">
// // //                             <p className="text-xs font-extrabold tracking-[0.18em] text-amber-800 uppercase">
// // //                                 Mobile Number
// // //                             </p>
// // //                             <p className="mt-1 flex items-center gap-2 text-base font-bold text-stone-900 sm:text-lg">
// // //                                 <Phone size={16} className="text-amber-800" />
// // //                                 +91 98248 78118
// // //                             </p>
// // //                         </div>

// // //                         <div className="rounded-3xl border border-green-100 bg-green-50 px-4 py-3">
// // //                             <p className="text-xs font-extrabold tracking-[0.18em] text-green-800 uppercase">
// // //                                 Address
// // //                             </p>
// // //                             <p className="mt-1 text-sm leading-6 font-bold text-stone-900 sm:text-base">
// // //                                 Surat, Gujarat
// // //                                 <br />
// // //                                 पहली मंज़िल, ईश्वरकृपा सोसाइटी, बॉम्बे मार्केट–पुणागाम रोड,
// // //                                 त्रिकमनगर-2, लक्ष्मी कृपा सोसाइटी, वराछा, सूरत, गुजरात 395010
// // //                             </p>
// // //                         </div>
// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             {/* Sticky Bottom CTA - clean without white line */}
// // //             <div className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-white via-white to-white/95 p-3 pb-4 sm:pb-3 flex justify-center shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
// // //                 <button
// // //                     type="button"
// // //                     onClick={openRegisterModal}
// // //                     className="flex w-full max-w-[90vw] sm:max-w-sm flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white shadow-lg transition hover:bg-green-900"
// // //                 >
// // //                     <span className="text-[15px] font-bold">👉 ₹9 में अभी खुद के डॉक्टर खुद बनें</span>
// // //                     <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 दवाइयों पर खर्च बंद करने की दिशा शुरू करें</span>
// // //                 </button>
// // //             </div>

// // //             {showRegisterModal && (
// // //                 <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
// // //                     <button
// // //                         type="button"
// // //                         aria-label="Close register form"
// // //                         onClick={closeRegisterModal}
// // //                         className="absolute inset-0 bg-black/60"
// // //                     />

// // //                     <div className="relative z-[1] w-full max-w-md overflow-hidden rounded-[28px] border border-amber-100 bg-white shadow-2xl">
// // //                         <div className="flex items-center justify-between bg-green-950 px-5 py-4 text-white">
// // //                             <div>
// // //                                 <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-100">
// // //                                     Register First
// // //                                 </p>
// // //                                 <h3 className="mt-1 text-xl font-bold">
// // //                                     Payment se pehle details bhariye
// // //                                 </h3>
// // //                             </div>
// // //                             <button
// // //                                 type="button"
// // //                                 onClick={closeRegisterModal}
// // //                                 className="rounded-full p-2 transition hover:bg-white/10"
// // //                             >
// // //                                 <X size={18} />
// // //                             </button>
// // //                         </div>

// // //                         <form
// // //                             onSubmit={handleRegisterSubmit}
// // //                             className="space-y-4 px-5 py-5 sm:px-6 sm:py-6"
// // //                         >
// // //                             <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-stone-700">
// // //                                 Details save hote hi payment gateway load hogi aur aap payment complete kar sakenge.
// // //                             </div>

// // //                             <div>
// // //                                 <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
// // //                                     Full Name
// // //                                 </label>
// // //                                 <input
// // //                                     type="text"
// // //                                     name="firstName"
// // //                                     value={registerForm.firstName}
// // //                                     onChange={handleRegisterInputChange}
// // //                                     placeholder="Apna naam likhiye"
// // //                                     disabled={isProcessing}
// // //                                     required
// // //                                     className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
// // //                                 />
// // //                             </div>

// // //                             <div>
// // //                                 <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
// // //                                     Mobile Number
// // //                                 </label>
// // //                                 <input
// // //                                     type="tel"
// // //                                     name="phone"
// // //                                     value={registerForm.phone}
// // //                                     onChange={handleRegisterInputChange}
// // //                                     placeholder="10 digit mobile number"
// // //                                     disabled={isProcessing}
// // //                                     required
// // //                                     className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
// // //                                 />
// // //                             </div>

// // //                             <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-900">
// // //                                 {effectiveTitle}
// // //                                 <div className="mt-1 font-bold">
// // //                                     Fee: {effectivePrice > 0 ? `Rs. ${effectivePrice}` : "Free"}
// // //                                 </div>
// // //                             </div>

// // //                             <button
// // //                                 type="submit"
// // //                                 disabled={isProcessing}
// // //                                 className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-800 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-70"
// // //                             >
// // //                                 {isProcessing ? (
// // //                                     <>
// // //                                         <Loader2 size={18} className="animate-spin" />
// // //                                         Processing...
// // //                                     </>
// // //                                 ) : (
// // //                                     effectivePrice > 0 ? "Register & Pay Now" : "Register Now"
// // //                                 )}
// // //                             </button>
// // //                         </form>
// // //                     </div>
// // //                 </div>
// // //             )}
// // //         </div>
// // //     );
// // // };

// // // export default SessionCourse;

// // // // import React, { useEffect, useMemo, useState } from "react";
// // // // import {
// // // //   BadgeCheck,
// // // //   ChevronLeft,
// // // //   ChevronRight,
// // // //   CirclePlay,
// // // //   Gift,
// // // //   HeartPulse,
// // // //   IndianRupee,
// // // //   Phone,
// // // //   ShieldCheck,
// // // //   X,
// // // //   Loader2,
// // // // } from "lucide-react";
// // // // import { Link, useLocation } from "react-router-dom";
// // // // import { toast } from "react-hot-toast";
// // // // import api from "../services/api";
// // // // const DEFAULT_VIDEO_URL =
// // // //   "https://cdn.shopify.com/videos/c/o/v/dac6b7f2cdea40a3953973e3954745be.mp4";
// // // // const DEFAULT_VIDEO_POSTER_URL = "";
// // // // const DEFAULT_ABOUT_URL = "/about";
// // // // const YOUTUBE_REGEX =
// // // //   /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtu\.be\/)([\w-]{6,})/i;

// // // // const benefitPoints = [
// // // //   "बीमारी क्यों और कैसे होती है",
// // // //   "बिना दवा health को naturally कैसे बेहतर करें",
// // // //   "खान-पान और lifestyle की सही समझ",
// // // //   "महेंद्र कोराट जी से LIVE सवाल पूछने का मौका",
// // // //   "FREE eBooks और Natural Health Report का लाभ",
// // // // ];

// // // // const bonusItems = [
// // // //   "₹1230 के 8 श्री बी. वी. चौहान eBooks - बिल्कुल FREE",
// // // //   "₹2000 का Natural Health Report - बिल्कुल FREE",
// // // // ];

// // // // const trustPoints = [
// // // //   "लोगों ने अपनी health में Natural तरीके से बेहतरीन सुधार महसूस किया है",
// // // //   "यह workshop awareness, understanding और सही दिशा देने के लिए है",
// // // //   "LIVE session में practical guidance मिलेगी, overpromise नहीं",
// // // // ];

// // // // const testimonialSlides = [
// // // //   {
// // // //     id: 1,
// // // //     title: "जयश्री बेन, Bangalore से",
// // // //     subtitle: "12 साल से Rheumatoid Arthritis से परेशान, चलना भी मुश्किल था",
// // // //     youtubeUrl: "https://youtu.be/5HBGoqcJjUc?si=Tpeb9iV3pH4k5P_-",
// // // //   },
// // // //   {
// // // //     id: 2,
// // // //     title: "भरत परमार – 14 बीमारियों से 1 साथ संघर्ष",
// // // //     subtitle: "BP 180 तक, शरीर में 14 बीमारियाँ और हर दिन डर व घबराहट",
// // // //     youtubeUrl: "https://youtu.be/qmre5_7A2j0?si=LcztZNs795ytGaeP",
// // // //   },
// // // //   {
// // // //     id: 3,
// // // //     title: "पुरानी स्किन समस्या से राहत",
// // // //     subtitle: "Real video testimonial",
// // // //     youtubeUrl: "https://youtu.be/Ffa0rzBT4BY?si=xMvTMGwXYLEAgO17",
// // // //   },
// // // //   {
// // // //     id: 4,
// // // //     title: "उमेश जी – BP, वजन",
// // // //     subtitle: "कई सालों से स्किन की समस्या (Psoriasis) से परेशान थे, दवाइयों से भी खास फर्क नहीं पड़ा",
// // // //     youtubeUrl: "https://youtu.be/aw6QD05E4JY?si=1Yt-mD_LyR-RQH2d",
// // // //   },
// // // // ];

// // // // const getVideoEmbed = (url) => {
// // // //   if (!url) return null;

// // // //   const trimmed = url.trim();
// // // //   const youtubeMatch = trimmed.match(YOUTUBE_REGEX);

// // // //   if (youtubeMatch) {
// // // //     return {
// // // //       type: "iframe",
// // // //       src: `https://www.youtube.com/embed/${youtubeMatch[1]}?fs=0&playsinline=1&modestbranding=1&rel=0`,
// // // //     };
// // // //   }

// // // //   if (trimmed.includes("youtube.com/embed/")) {
// // // //     return { type: "iframe", src: trimmed };
// // // //   }

// // // //   if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
// // // //     return { type: "video", src: trimmed };
// // // //   }

// // // //   return { type: "iframe", src: trimmed };
// // // // };

// // // // const SessionCourse = () => {
// // // //   const location = useLocation();
// // // //   const [activeSlide, setActiveSlide] = useState(0);
// // // //   const [showRegisterModal, setShowRegisterModal] = useState(false);
// // // //   const [isProcessing, setIsProcessing] = useState(false);
// // // //   const [showIntroVideo, setShowIntroVideo] = useState(false);
// // // //   const [activeVideo, setActiveVideo] = useState(null);
// // // //   const [registerForm, setRegisterForm] = useState({
// // // //     firstName: "",
// // // //     phone: "",
// // // //   });

// // // //   const searchParams = useMemo(
// // // //     () => new URLSearchParams(location.search),
// // // //     [location.search]
// // // //   );

// // // //   const videoUrl = searchParams.get("video") || DEFAULT_VIDEO_URL;
// // // //   const videoPosterUrl =
// // // //     searchParams.get("poster") || DEFAULT_VIDEO_POSTER_URL;
// // // //   const aboutUrl = searchParams.get("about") || DEFAULT_ABOUT_URL;
// // // //   const sessionTitle =
// // // //     searchParams.get("title") || "Jivan Darshan NDS LIVE Workshop";
// // // //   const sessionPrice = Number(searchParams.get("price") || 9);
// // // //   const embeddedVideo = useMemo(() => getVideoEmbed(videoUrl), [videoUrl]);

// // // //   useEffect(() => {
// // // //     document.title = "Jivan Darshan NDS LIVE Workshop | ₹9";
// // // //   }, []);

// // // //   useEffect(() => {
// // // //     setShowIntroVideo(embeddedVideo?.type !== "iframe" || !videoPosterUrl);
// // // //   }, [embeddedVideo?.type, videoPosterUrl, videoUrl]);

// // // //   const effectiveTitle = sessionTitle;
// // // //   const effectivePrice = Number.isNaN(sessionPrice) ? 0 : sessionPrice;

// // // //   const nextSlide = () => {
// // // //     setActiveSlide((prev) => (prev + 1) % testimonialSlides.length);
// // // //   };

// // // //   const prevSlide = () => {
// // // //     setActiveSlide((prev) =>
// // // //       prev === 0 ? testimonialSlides.length - 1 : prev - 1
// // // //     );
// // // //   };

// // // //   const visibleSlides = [
// // // //     testimonialSlides[
// // // //     activeSlide === 0 ? testimonialSlides.length - 1 : activeSlide - 1
// // // //     ],
// // // //     testimonialSlides[activeSlide],
// // // //     testimonialSlides[(activeSlide + 1) % testimonialSlides.length],
// // // //   ];

// // // //   const openRegisterModal = () => {
// // // //     setShowRegisterModal(true);
// // // //   };

// // // //   const closeRegisterModal = () => {
// // // //     if (isProcessing) return;
// // // //     setShowRegisterModal(false);
// // // //   };

// // // //   const handleRegisterInputChange = (e) => {
// // // //     const { name, value } = e.target;
// // // //     setRegisterForm((prev) => ({
// // // //       ...prev,
// // // //       [name]:
// // // //         name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value,
// // // //     }));
// // // //   };

// // // //   const loadCashfree = async () => {
// // // //     if (window.Cashfree) return window.Cashfree;
// // // //     return new Promise((resolve) => {
// // // //       const script = document.createElement("script");
// // // //       script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
// // // //       script.onload = () => resolve(window.Cashfree);
// // // //       script.onerror = () => resolve(null);
// // // //       document.body.appendChild(script);
// // // //     });
// // // //   };

// // // //   const handleOnlinePayment = async ({
// // // //     paymentSessionId,
// // // //     cashfreeOrderId,
// // // //     registrationId,
// // // //     cashfreeMode,
// // // //   }) => {
// // // //     try {
// // // //       if (!paymentSessionId) {
// // // //         toast.error("Payment session id is missing.");
// // // //         setIsProcessing(false);
// // // //         return false;
// // // //       }

// // // //       const CashfreeInit = await loadCashfree();
// // // //       if (!CashfreeInit) {
// // // //         toast.error("Failed to load Cashfree");
// // // //         setIsProcessing(false);
// // // //         return false;
// // // //       }

// // // //       const cashfree = CashfreeInit({
// // // //         mode: cashfreeMode || "sandbox",
// // // //       });

// // // //       const checkoutOptions = {
// // // //         paymentSessionId,
// // // //         redirectTarget: "_modal",
// // // //       };

// // // //       return cashfree.checkout(checkoutOptions).then(async (result) => {
// // // //         if (result.error) {
// // // //           toast.error(result.error.message || "Payment Failed");
// // // //           setIsProcessing(false);
// // // //           return false;
// // // //         }

// // // //         if (result.redirect) {
// // // //           setIsProcessing(false);
// // // //           return false;
// // // //         }

// // // //         if (result.paymentDetails) {
// // // //           try {
// // // //             const verifyRes = await api.post(
// // // //               "/site/session-course-registrations/verify-payment",
// // // //               {
// // // //                 registrationId,
// // // //                 order_id: cashfreeOrderId,
// // // //               }
// // // //             );

// // // //             if (verifyRes.data?.success) {
// // // //               toast.success("Payment successful!");
// // // //               return true;
// // // //             }

// // // //             toast.error("Verification failed");
// // // //             setIsProcessing(false);
// // // //             return false;
// // // //           } catch (err) {
// // // //             toast.error("Payment verification failed");
// // // //             setIsProcessing(false);
// // // //             return false;
// // // //           }
// // // //         }

// // // //         setIsProcessing(false);
// // // //         return false;
// // // //       });
// // // //     } catch (error) {
// // // //       toast.error("Failed to start online payment");
// // // //       setIsProcessing(false);
// // // //       return false;
// // // //     }
// // // //   };

// // // //   const handleRegisterSubmit = async (e) => {
// // // //     e.preventDefault();

// // // //     const trimmedName = registerForm.firstName.trim();
// // // //     const trimmedPhone = registerForm.phone.trim();

// // // //     if (!trimmedName) {
// // // //       toast.error("Please enter your name");
// // // //       return;
// // // //     }

// // // //     if (trimmedPhone.length < 10) {
// // // //       toast.error("Please enter a valid mobile number");
// // // //       return;
// // // //     }

// // // //     setIsProcessing(true);

// // // //     try {
// // // //       const response = await api.post("/site/session-course-registrations", {
// // // //         fullName: trimmedName,
// // // //         phone: trimmedPhone,
// // // //         sessionTitle: effectiveTitle,
// // // //         paymentAmount: effectivePrice,
// // // //         notes: `Session Course Registration: ${effectiveTitle}`,
// // // //       });

// // // //       if (!response.data?.success) {
// // // //         toast.error(response.data?.message || "Registration save nahi ho saka");
// // // //         return;
// // // //       }

// // // //       if (effectivePrice > 0) {
// // // //         if (
// // // //           !response.data?.paymentSessionId ||
// // // //           !response.data?.cashfreeOrderId ||
// // // //           !response.data?.data?._id
// // // //         ) {
// // // //           toast.error("Payment session start nahi ho saka");
// // // //           return;
// // // //         }

// // // //         const paymentStarted = await handleOnlinePayment({
// // // //           paymentSessionId: response.data?.paymentSessionId,
// // // //           cashfreeOrderId: response.data?.cashfreeOrderId,
// // // //           registrationId: response.data?.data?._id,
// // // //           cashfreeMode: response.data?.cashfreeMode,
// // // //         });

// // // //         if (!paymentStarted) {
// // // //           return;
// // // //         }
// // // //       }

// // // //       toast.success("Registration successful");
// // // //       setRegisterForm({
// // // //         firstName: "",
// // // //         phone: "",
// // // //       });
// // // //       setShowRegisterModal(false);
// // // //     } catch (error) {
// // // //       const message =
// // // //         error.response?.data?.message ||
// // // //         error.message ||
// // // //         "Registration save karne me problem aayi";
// // // //       toast.error(message);
// // // //     } finally {
// // // //       setIsProcessing(false);
// // // //     }
// // // //   };

// // // //   return (
// // // //     <div className="min-h-screen bg-[linear-gradient(180deg,#fffaf4_0%,#fffef9_36%,#f2f7f2_100%)] text-stone-900">
// // // //       <section className="relative overflow-hidden">
// // // //         <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(21,128,61,0.10),transparent_30%),radial-gradient(circle_at_top_right,rgba(245,158,11,0.12),transparent_34%)]" />
// // // //         <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
// // // //           <div className="mb-3 rounded-[22px] border border-amber-200 bg-[linear-gradient(135deg,#fff5cf_0%,#fff9eb_100%)] px-5 py-3 shadow-[0_12px_30px_rgba(180,132,20,0.18)]">
// // // //             <div
// // // //               className="text-center text-sm font-extrabold tracking-[0.14em] text-amber-900 uppercase sm:text-base"
// // // //             >
// // // //               Workshop Timing: 25 April, 7 PM to 9 PM
// // // //             </div>
// // // //           </div>
// // // //           <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
// // // //             <div>
// // // //               <h1 className="mt-4 text-[1.75rem] leading-tight font-bold text-green-950 sm:text-4xl lg:text-5xl">
// // // //                 2 घंटे का LIVE Workshop
// // // //               </h1>

// // // //               <p className="mt-3 text-sm leading-6 text-stone-700 sm:text-base sm:leading-7">
// // // //                 क्या आप BP, Sugar, Thyroid की दवाइयाँ लेकर थक गए हैं? और फिर भी
// // // //                 आराम नहीं मिल रहा? अब समय है बीमारी की जड़ समझने का - Natural
// // // //                 तरीके से.
// // // //               </p>

// // // //               <div className="mt-4 rounded-3xl border border-green-100 bg-white/95 p-4 shadow-sm">
// // // //                 <p className="text-[11px] font-bold tracking-[0.22em] text-green-800 uppercase">
// // // //                   Workshop में आप क्या जानेंगे
// // // //                 </p>
// // // //                 <div className="mt-3 space-y-3">
// // // //                   {benefitPoints.map((point) => (
// // // //                     <div key={point} className="flex items-start gap-3">
// // // //                       <BadgeCheck
// // // //                         size={18}
// // // //                         className="mt-0.5 shrink-0 text-green-700"
// // // //                       />
// // // //                       <p className="text-sm leading-6 font-medium text-stone-800">
// // // //                         {point}
// // // //                       </p>
// // // //                     </div>
// // // //                   ))}
// // // //                 </div>
// // // //               </div>

// // // //               <div className="mt-4 flex flex-col gap-3 sm:flex-row">
// // // //                 <button
// // // //                   type="button"
// // // //                   onClick={openRegisterModal}
// // // //                   className="inline-flex items-center justify-center rounded-full bg-green-800 px-6 py-3.5 text-sm font-bold text-white shadow-[0_14px_28px_rgba(22,101,52,0.24)] transition hover:bg-green-900"
// // // //                 >
// // // //                   ₹9 में अभी सीट बुक करें
// // // //                 </button>
// // // //                 <a
// // // //                   href="#testimonials"
// // // //                   className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-6 py-3.5 text-sm font-semibold text-green-900 transition hover:bg-green-50"
// // // //                 >
// // // //                   लोगों के असली परिणाम और अनुभव देखें
// // // //                 </a>
// // // //               </div>
// // // //             </div>

// // // //             <div className="rounded-[28px] border border-amber-100 bg-[linear-gradient(180deg,#fffdf8_0%,#fff6e2_100%)] p-3 shadow-[0_20px_60px_rgba(62,47,18,0.10)] sm:p-4">
// // // //               <div className="grid gap-3">
// // // //                 <div className="rounded-[22px] border border-white/70 bg-white p-3 shadow-sm">
// // // //                   <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900">
// // // //                     <Gift size={14} />
// // // //                     फ्री बोनस
// // // //                   </p>

// // // //                   <div className="mt-3 space-y-2.5">
// // // //                     <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-3.5 py-3">
// // // //                       <div className="flex items-start gap-3">
// // // //                         <BadgeCheck
// // // //                           size={16}
// // // //                           className="mt-0.5 shrink-0 text-green-700"
// // // //                         />
// // // //                         <div>
// // // //                           <p className="text-[11px] font-extrabold tracking-[0.16em] text-green-800 uppercase">
// // // //                             FREE eBooks
// // // //                           </p>
// // // //                           <p className="mt-1 text-sm leading-5.5 font-medium text-stone-700">
// // // //                             {bonusItems[0]}
// // // //                           </p>
// // // //                         </div>
// // // //                       </div>
// // // //                     </div>

// // // //                     <div className="rounded-2xl border border-amber-100 bg-amber-50 px-3.5 py-3">
// // // //                       <div className="flex items-start gap-3">
// // // //                         <BadgeCheck
// // // //                           size={16}
// // // //                           className="mt-0.5 shrink-0 text-green-700"
// // // //                         />
// // // //                         <div>
// // // //                           <p className="text-[11px] font-extrabold tracking-[0.16em] text-amber-800 uppercase">
// // // //                             FREE Natural Report
// // // //                           </p>
// // // //                           <p className="mt-1 text-sm leading-5.5 font-medium text-stone-700">
// // // //                             {bonusItems[1]}
// // // //                           </p>
// // // //                         </div>
// // // //                       </div>
// // // //                     </div>
// // // //                   </div>

// // // //                   <div className="mt-3 rounded-2xl border border-dashed border-rose-200 bg-rose-50 px-3.5 py-2.5">
// // // //                     <p className="text-xs text-stone-500 line-through">
// // // //                       Total Value: ₹3230
// // // //                     </p>
// // // //                     <p className="mt-1 flex items-center text-xl font-extrabold text-green-800">
// // // //                       <IndianRupee size={18} className="mr-1" />
// // // //                       9
// // // //                     </p>
// // // //                     <p className="text-sm font-semibold text-stone-700">
// // // //                       आज सिर्फ: ₹9
// // // //                     </p>
// // // //                   </div>
// // // //                 </div>

// // // //                 <button
// // // //                   type="button"
// // // //                   onClick={openRegisterModal}
// // // //                   className="inline-flex items-center justify-center rounded-full bg-stone-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-stone-800"
// // // //                 >
// // // //                   ₹9 में अभी Register करें
// // // //                 </button>
// // // //               </div>
// // // //             </div>
// // // //           </div>
// // // //         </div>
// // // //       </section>

// // // //       <section className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8 lg:py-6">
// // // //         <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
// // // //           <div className="rounded-[28px] border border-green-100 bg-white p-3 shadow-[0_18px_50px_rgba(36,61,40,0.08)] sm:p-4">
// // // //             {/* <div className="mb-3 flex flex-wrap items-center gap-2 px-1">
// // // //               <span className="rounded-full bg-green-50 px-3 py-1.5 text-[11px] font-bold text-green-900 sm:text-xs">
// // // //                 श्री बी. वी. चौहान
// // // //               </span>
// // // //               <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-900 sm:text-xs">
// // // //                 महेंद्र कोराट जी LIVE Seminar
// // // //               </span>
// // // //             </div> */}
// // // //             <p className="mb-3 px-1 text-sm leading-6 font-semibold text-stone-800">
// // // //               देखिए श्री बी. वी. चौहान और महेंद्र कोराट जी के seminar की एक झलक
// // // //             </p>
// // // //             <div className="mx-auto max-w-[360px] overflow-hidden rounded-[24px] bg-stone-950 shadow-lg lg:max-w-[380px]">
// // // //               <div className="aspect-[9/16]">
// // // //                 {embeddedVideo?.type === "video" ? (
// // // //                   // <video
// // // //                   //   className="h-full w-full object-cover"
// // // //                   //   controls
// // // //                   //   playsInline
// // // //                   //   preload="metadata"
// // // //                   //   src={embeddedVideo.src}
// // // //                   //   poster={videoPosterUrl || undefined}
// // // //                   // />
// // // //                   <video
// // // //                     className="h-full w-full object-cover"
// // // //                     controls
// // // //                     autoPlay
// // // //                     muted
// // // //                     loop
// // // //                     playsInline
// // // //                     preload="auto"
// // // //                     src={embeddedVideo.src}
// // // //                     poster={videoPosterUrl || undefined}
// // // //                   />
// // // //                 ) : embeddedVideo?.type === "iframe" &&
// // // //                   !showIntroVideo &&
// // // //                   videoPosterUrl ? (
// // // //                   <button
// // // //                     type="button"
// // // //                     onClick={() => setShowIntroVideo(true)}
// // // //                     className="group relative h-full w-full"
// // // //                     aria-label="Play seminar intro video"
// // // //                   >
// // // //                     <img
// // // //                       src={videoPosterUrl}
// // // //                       alt="Seminar intro thumbnail"
// // // //                       className="h-full w-full object-cover"
// // // //                     />
// // // //                     <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent transition group-hover:from-black/70" />
// // // //                     <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
// // // //                       <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/18 ring-1 ring-white/40 backdrop-blur">
// // // //                         <CirclePlay size={34} className="text-white" />
// // // //                       </span>
// // // //                       <p className="mt-4 text-sm font-bold tracking-[0.12em] uppercase">
// // // //                         Play Seminar Intro
// // // //                       </p>
// // // //                     </div>
// // // //                   </button>
// // // //                 ) : embeddedVideo?.type === "iframe" ? (
// // // //                   <iframe
// // // //                     className="h-full w-full"
// // // //                     src={embeddedVideo.src}
// // // //                     title="Jivan Darshan Workshop Video"
// // // //                     allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
// // // //                   />
// // // //                 ) : (
// // // //                   <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
// // // //                     <CirclePlay size={48} className="text-amber-300" />
// // // //                     <p className="mt-4 text-base font-semibold">
// // // //                       Awareness video यहाँ दिखेगा
// // // //                     </p>
// // // //                   </div>
// // // //                 )}
// // // //               </div>
// // // //             </div>
// // // //           </div>

// // // //           <div className="rounded-[28px] border border-green-100 bg-[linear-gradient(180deg,#f5fbf5_0%,#fffdf8_100%)] p-5 shadow-sm sm:p-6">
// // // //             <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-green-900 shadow-sm">
// // // //               <HeartPulse size={14} className="text-green-700" />
// // // //               Proper Workshop Awareness
// // // //             </p>

// // // //             <h2 className="mt-4 text-2xl leading-tight font-bold text-green-950 sm:text-3xl">
// // // //               सही समझ, सही दिशा, और Natural health awareness
// // // //             </h2>

// // // //             <p className="mt-4 text-sm leading-7 text-stone-700 sm:text-base">
// // // //               इस workshop में आपको नई diet system के बारे में बताया जाएगा, बिना
// // // //               दवाई कैसे बेहतर रहा जा सकता है यह समझाया जाएगा, और health को मूल
// // // //               कारण से समझने की सही दिशा दी जाएगी.
// // // //             </p>

// // // //             <p className="mt-3 text-sm leading-7 text-stone-700 sm:text-base">
// // // //               आपके सारे सवालों के जवाब खुद महेंद्र कोराट जी LIVE देंगे, ताकि आपको
// // // //               practical clarity मिले और workshop सिर्फ सुनने की चीज़ न रह जाए.
// // // //             </p>

// // // //             <p className="mt-3 text-sm leading-7 text-stone-700 sm:text-base">
// // // //               इसमें किसी भी product या powder का use बिल्कुल नहीं होता, केवल
// // // //               natural food, panchkarma और सही जीवनशैली की समझ पर focus किया
// // // //               जाता है.
// // // //             </p>

// // // //             <div className="mt-4 flex flex-wrap gap-2">
// // // //               <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900">
// // // //                 श्री बी. वी. चौहान - 34 वर्षों का अनुभव
// // // //               </span>
// // // //               <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-900">
// // // //                 महेंद्र कोराट जी - 18 वर्षों का अनुभव
// // // //               </span>
// // // //             </div>
// // // //             <div className="mt-5 flex flex-col gap-3 sm:flex-row">
// // // //               <button
// // // //                 type="button"
// // // //                 onClick={openRegisterModal}
// // // //                 className="inline-flex items-center justify-center rounded-full bg-green-800 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-green-900"
// // // //               >
// // // //                 Yes, मैं ₹9 में जुड़ना चाहता/चाहती हूँ
// // // //               </button>
// // // //               <a
// // // //                 href="#testimonials"
// // // //                 className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-6 py-3.5 text-sm font-semibold text-green-900 transition hover:bg-green-50"
// // // //               >
// // // //                 लोगों के असली परिणाम और अनुभव देखें
// // // //               </a>
// // // //             </div>
// // // //           </div>
// // // //         </div>
// // // //       </section>

// // // //       {/* <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
// // // //         <div className="rounded-[32px] border border-amber-200 bg-[linear-gradient(180deg,#fff4cf_0%,#fff9eb_100%)] px-5 py-6 text-stone-900 shadow-[0_20px_50px_rgba(140,100,20,0.10)] sm:px-7 sm:py-7">
// // // //           <h2 className="text-2xl font-bold text-green-950 sm:text-3xl">
// // // //             Jivan Darshan NDS का उद्देश्य
// // // //           </h2>
// // // //           <p className="mt-4 max-w-3xl text-sm leading-7 text-stone-700 sm:text-base">
// // // //             लोगों को अपनी health को समझने, lifestyle को सही दिशा देने और
// // // //             Natural तरीके से बेहतर awareness बनाने में मदद करना.
// // // //           </p>
// // // //           <a
// // // //             href={aboutUrl}
// // // //             className="mt-5 inline-flex items-center justify-center rounded-full bg-green-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-green-800"
// // // //           >
// // // //             हमारे बारे में और जानें
// // // //           </a>
// // // //         </div>
// // // //       </section> */}

// // // //       <section
// // // //         id="testimonials"
// // // //         className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8"
// // // //       >
// // // //         <div className="rounded-[32px] border border-green-100 bg-white p-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:p-6">
// // // //           <div className="flex items-end justify-between gap-4">
// // // //             <div>
// // // //               <p className="text-[11px] font-bold tracking-[0.22em] text-green-800 uppercase">
// // // //                 Our Top Results
// // // //               </p>
// // // //               <h2 className="mt-2 text-2xl font-bold text-green-950 sm:text-3xl">
// // // //                 सच्ची कहानी, नया जीवन
// // // //               </h2>
// // // //               <p className="mt-3 max-w-3xl text-sm leading-7 font-medium text-stone-800 sm:text-base">
// // // //                 ये सिर्फ बातें नहीं हैं. 18 साल से महेंद्र कोराट जी हजारों लोगों को
// // // //                 बिना दवाई बेहतर जीवन की दिशा दिखा चुके हैं. जिनमें से कुछ झलक
// // // //                 नीचे है.
// // // //               </p>
// // // //               {/* <p className="mt-3 max-w-2xl text-sm leading-7 text-stone-700 sm:text-base">
// // // //                 thumbnails के साथ real testimonial videos दिखाइए ताकि ad से आए
// // // //                 users जल्दी trust करें.
// // // //               </p> */}
// // // //             </div>
// // // //           </div>

// // // //           <div className="relative mt-6">
// // // //             <button
// // // //               type="button"
// // // //               onClick={prevSlide}
// // // //               className="absolute left-[-8px] top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-md transition hover:bg-green-50 sm:left-[-18px]"
// // // //               aria-label="Previous testimonials"
// // // //             >
// // // //               <ChevronLeft size={18} />
// // // //             </button>

// // // //             <button
// // // //               type="button"
// // // //               onClick={nextSlide}
// // // //               className="absolute right-[-8px] top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-md transition hover:bg-green-50 sm:right-[-18px]"
// // // //               aria-label="Next testimonials"
// // // //             >
// // // //               <ChevronRight size={18} />
// // // //             </button>

// // // //             <div className="flex items-center justify-center gap-0 overflow-hidden px-0 lg:gap-4">
// // // //               {visibleSlides.map((slide, index) => (
// // // //                 <article
// // // //                   key={`${slide.id}-${index}`}
// // // //                   className={`${index === 1
// // // //                     ? "relative z-[2] -mx-[2.5%] w-[95%] opacity-100"
// // // //                     : "relative z-[1] w-[5%] opacity-100"
// // // //                     } shrink-0 overflow-hidden rounded-[26px] border border-stone-200 bg-stone-50 shadow-sm transition-all duration-300 lg:w-[31%] lg:mx-0`}
// // // //                 >
// // // //                   <div className="relative aspect-[4/5] overflow-hidden bg-stone-950">
// // // //                     {getVideoEmbed(slide.youtubeUrl)?.type === "iframe" ? (
// // // //                       <iframe
// // // //                         className="h-full w-full"
// // // //                         src={getVideoEmbed(slide.youtubeUrl).src}
// // // //                         title={slide.title}
// // // //                         allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
// // // //                       />
// // // //                     ) : getVideoEmbed(slide.youtubeUrl)?.type === "video" ? (
// // // //                       <video
// // // //                         className="h-full w-full object-cover"
// // // //                         controls
// // // //                         playsInline
// // // //                         preload="metadata"
// // // //                         src={getVideoEmbed(slide.youtubeUrl).src}
// // // //                       />
// // // //                     ) : (
// // // //                       <div className="flex h-full items-center justify-center text-white">
// // // //                         <CirclePlay size={42} className="text-amber-300" />
// // // //                       </div>
// // // //                     )}
// // // //                     <div
// // // //                       className={`absolute bottom-4 left-4 right-4 flex items-center gap-2 ${index !== 1 ? "justify-center lg:justify-start" : ""
// // // //                         }`}
// // // //                     >
// // // //                       <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-green-900 shadow-sm">
// // // //                         <CirclePlay size={14} />
// // // //                         <span className={index !== 1 ? "hidden lg:inline" : ""}>
// // // //                           Video Testimonial
// // // //                         </span>
// // // //                       </span>
// // // //                     </div>
// // // //                   </div>

// // // //                   <div className={`p-4 ${index !== 1 ? "hidden lg:block" : ""}`}>
// // // //                     <h3 className="text-lg font-bold text-stone-900">
// // // //                       {slide.title}
// // // //                     </h3>
// // // //                     <p className="mt-2 text-sm leading-6 text-stone-600">
// // // //                       {slide.subtitle}
// // // //                     </p>
// // // //                   </div>
// // // //                 </article>
// // // //               ))}
// // // //             </div>
// // // //           </div>

// // // //           <div className="mt-6 flex justify-center">
// // // //             <button
// // // //               type="button"
// // // //               onClick={openRegisterModal}
// // // //               className="inline-flex items-center justify-center rounded-full bg-green-800 px-7 py-3.5 text-sm font-bold text-white shadow-[0_14px_28px_rgba(22,101,52,0.24)] transition hover:bg-green-900"
// // // //             >
// // // //               ₹9 में अभी Register करें
// // // //             </button>
// // // //           </div>
// // // //         </div>
// // // //       </section>

// // // //       <section
// // // //         id="register"
// // // //         className="mx-auto max-w-7xl px-4 py-5 pb-16 sm:px-6 lg:px-8"
// // // //       >
// // // //         <div className="rounded-[32px] border border-amber-200 bg-[linear-gradient(180deg,#fff8e8_0%,#ffffff_100%)] px-5 py-6 shadow-[0_18px_60px_rgba(140,100,20,0.10)] sm:px-8 sm:py-8">
// // // //           <div className="mt-5 grid gap-4 md:grid-cols-3">
// // // //             {trustPoints.map((point) => (
// // // //               <div
// // // //                 key={point}
// // // //                 className="rounded-3xl border border-white bg-white px-4 py-4 shadow-sm"
// // // //               >
// // // //                 <ShieldCheck className="text-green-700" size={20} />
// // // //                 <p className="mt-3 text-sm leading-7 text-stone-700">{point}</p>
// // // //               </div>
// // // //             ))}
// // // //           </div>

// // // //           <div className="mt-6 rounded-[28px] bg-green-950 px-5 py-6 text-white sm:px-6 sm:py-7">
// // // //             <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
// // // //               <div>
// // // //                 <h3 className="mt-3 text-xl font-bold sm:text-3xl">
// // // //                   आज सिर्फ ₹9 में अपनी सीट secure करें
// // // //                 </h3>
// // // //                 <p className="mt-3 max-w-2xl text-sm leading-7 text-green-50/85 sm:text-base">
// // // //                   जो पैसे आप दवाओं और बार-बार के खर्च में लगाते हैं, उन्हें
// // // //                   बचाइए. सिर्फ ₹9 की workshop में जुड़िए और अपने शरीर, अपनी
// // // //                   health और अपनी सही दिशा के बारे में बहुत कुछ जानिए.
// // // //                 </p>
// // // //               </div>

// // // //               <div className="flex flex-col gap-3 sm:min-w-[270px]">
// // // //                 <button
// // // //                   type="button"
// // // //                   onClick={openRegisterModal}
// // // //                   className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3.5 text-sm font-bold text-green-950 transition hover:bg-green-50"
// // // //                 >
// // // //                   ₹9 में अभी सीट बुक करें
// // // //                 </button>
// // // //                 {/* <Link
// // // //                   to="/"
// // // //                   className="inline-flex items-center justify-center rounded-full border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/5"
// // // //                 >
// // // //                   मुख्य वेबसाइट पर जाएँ
// // // //                 </Link> */}
// // // //               </div>
// // // //             </div>
// // // //           </div>
// // // //         </div>
// // // //       </section>

// // // //       <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
// // // //         <div className="rounded-[32px] border border-green-100 bg-white px-4 py-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-6 sm:py-6">
// // // //           <h2 className="text-2xl font-bold text-green-950 sm:text-3xl">
// // // //             Contact Us
// // // //           </h2>
// // // //           <p className="mt-2 text-sm leading-6 text-stone-700 sm:text-base">
// // // //             अगर आपको workshop, registration या health guidance के बारे में कुछ
// // // //             पूछना हो, तो हमसे सीधे जुड़ें.
// // // //           </p>

// // // //           <div className="mt-4 grid gap-3 md:grid-cols-2">
// // // //             <div className="rounded-3xl border border-amber-100 bg-amber-50 px-4 py-4">
// // // //               <p className="text-xs font-extrabold tracking-[0.18em] text-amber-800 uppercase">
// // // //                 Mobile Number
// // // //               </p>
// // // //               <p className="mt-2 flex items-center gap-2 text-base font-bold text-stone-900 sm:text-lg">
// // // //                 <Phone size={16} className="text-amber-800" />
// // // //                 +91 98248 78118
// // // //               </p>
// // // //             </div>

// // // //             <div className="rounded-3xl border border-green-100 bg-green-50 px-4 py-4">
// // // //               <p className="text-xs font-extrabold tracking-[0.18em] text-green-800 uppercase">
// // // //                 Address
// // // //               </p>
// // // //               <p className="mt-2 text-base leading-7 font-bold text-stone-900 sm:text-lg">
// // // //                 Surat, Gujarat
// // // //                 <br />
// // // //                 पहली मंज़िल, ईश्वरकृपा सोसाइटी, बॉम्बे मार्केट–पुणागाम रोड,
// // // //                 त्रिकमनगर-2, लक्ष्मी कृपा सोसाइटी, वराछा, सूरत, गुजरात 395010
// // // //               </p>
// // // //             </div>
// // // //           </div>
// // // //         </div>
// // // //       </section>

// // // //       {showRegisterModal && (
// // // //         <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
// // // //           <button
// // // //             type="button"
// // // //             aria-label="Close register form"
// // // //             onClick={closeRegisterModal}
// // // //             className="absolute inset-0 bg-black/60"
// // // //           />

// // // //           <div className="relative z-[1] w-full max-w-md overflow-hidden rounded-[28px] border border-amber-100 bg-white shadow-2xl">
// // // //             <div className="flex items-center justify-between bg-green-950 px-5 py-4 text-white">
// // // //               <div>
// // // //                 <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-100">
// // // //                   Register First
// // // //                 </p>
// // // //                 <h3 className="mt-1 text-xl font-bold">
// // // //                   Payment se pehle details bhariye
// // // //                 </h3>
// // // //               </div>
// // // //               <button
// // // //                 type="button"
// // // //                 onClick={closeRegisterModal}
// // // //                 className="rounded-full p-2 transition hover:bg-white/10"
// // // //               >
// // // //                 <X size={18} />
// // // //               </button>
// // // //             </div>

// // // //             <form
// // // //               onSubmit={handleRegisterSubmit}
// // // //               className="space-y-4 px-5 py-5 sm:px-6 sm:py-6"
// // // //             >
// // // //               <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-stone-700">
// // // //                 Details save hote hi payment gateway load hogi aur aap payment complete kar sakenge.
// // // //               </div>

// // // //               <div>
// // // //                 <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
// // // //                   Full Name
// // // //                 </label>
// // // //                 <input
// // // //                   type="text"
// // // //                   name="firstName"
// // // //                   value={registerForm.firstName}
// // // //                   onChange={handleRegisterInputChange}
// // // //                   placeholder="Apna naam likhiye"
// // // //                   disabled={isProcessing}
// // // //                   required
// // // //                   className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
// // // //                 />
// // // //               </div>

// // // //               <div>
// // // //                 <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
// // // //                   Mobile Number
// // // //                 </label>
// // // //                 <input
// // // //                   type="tel"
// // // //                   name="phone"
// // // //                   value={registerForm.phone}
// // // //                   onChange={handleRegisterInputChange}
// // // //                   placeholder="10 digit mobile number"
// // // //                   disabled={isProcessing}
// // // //                   required
// // // //                   className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
// // // //                 />
// // // //               </div>

// // // //               <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-900">
// // // //                 {effectiveTitle}
// // // //                 <div className="mt-1 font-bold">
// // // //                   Fee: {effectivePrice > 0 ? `Rs. ${effectivePrice}` : "Free"}
// // // //                 </div>
// // // //               </div>

// // // //               <button
// // // //                 type="submit"
// // // //                 disabled={isProcessing}
// // // //                 className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-800 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-70"
// // // //               >
// // // //                 {isProcessing ? (
// // // //                   <>
// // // //                     <Loader2 size={18} className="animate-spin" />
// // // //                     Processing...
// // // //                   </>
// // // //                 ) : (
// // // //                   effectivePrice > 0 ? "Register & Pay Now" : "Register Now"
// // // //                 )}
// // // //               </button>
// // // //             </form>
// // // //           </div>
// // // //         </div>
// // // //       )}
// // // //     </div>
// // // //   );
// // // // };

// // // // export default SessionCourse;



// // import React, { useEffect, useMemo, useState } from "react";
// // import {
// //     BadgeCheck,
// //     ChevronLeft,
// //     ChevronRight,
// //     CirclePlay,
// //     Gift,
// //     HeartPulse,
// //     IndianRupee,
// //     Phone,
// //     ShieldCheck,
// //     X,
// //     Loader2,
// //     CheckCircle,
// //     Plus,
// //     Minus,
// //     AlertCircle,
// //     ChevronDown,
// //     ChevronUp
// // } from "lucide-react";
// // // Images are now loaded from CDN
// // import { Link, useLocation } from "react-router-dom";
// // import { toast } from "react-hot-toast";
// // import api from "../services/api";
// // const DEFAULT_VIDEO_URL =
// //     "https://cdn.shopify.com/videos/c/o/v/dac6b7f2cdea40a3953973e3954745be.mp4";
// // const DEFAULT_VIDEO_POSTER_URL = "";
// // const DEFAULT_ABOUT_URL = "/about";
// // const YOUTUBE_REGEX =
// //     /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtu\.be\/)([\w-]{6,})/i;

// // const benefitPoints = [
// //     "Detox Body & Natural Panchakarma की सही विधि",
// //     "आंतों और खून की शुद्धि — हर बीमारी जड़ से खत्म",
// //     "अस्पताल का भारी खर्च और जिंदगी भर की दवाइयों से छुटकारा",
// //     "बिना फालतू समय और पैसा गँवाए, नेचुरल रिकवरी",
// //     "श्री महेंद्र कोराट से LIVE सवाल पूछने का मौका",
// // ];

// // const bonusItems = [
// //     "₹1230 के 8 श्री बी. वी. चौहान E-Books - बिल्कुल FREE",
// //     "₹2000 का Natural Health Report - बिल्कुल FREE",
// // ];

// // const trustPoints = [
// //     "लोगों ने अपनी Health में Natural तरीके से बेहतरीन सुधार महसूस किया है",
// //     "यह Workshop Awareness, Understanding और सही दिशा देने के लिए है",
// //     "LIVE session में Practical Guidance मिलेगी, Overpromise नहीं",
// // ];

// // const keyBenefits = [
// //     "100% Proven System & Recommended By Top Health Experts! 👨‍⚕️",
// //     "Flush Out Toxins & Rejuvenate Digestion & Kidneys! 🌿",
// //     "Reverse Diabetes & Balance Blood Sugar Naturally! 🍃",
// //     "Fix Digestion & Beat Bloating Instantly! 💪",
// //     "Melt Extra Fat, Boost Metabolism & Stay Fit! 🔥",
// //     "Supercharge Immunity & Boost Energy Levels! 🛡️",
// // ];

// // const rootCauses = [
// //     {
// //         root: "Poor diet, processed food, and eating without hunger overload the digestion and cause toxin accumulation in the intestines.",
// //         solution: "Fasting (Langanam) and natural cleansing methods flush out old toxins, allowing the body's vital force to heal the organs.",
// //     },
// //     {
// //         root: "Modern lifestyle causes insulin resistance, poor glucose absorption, and unmanageable blood sugar levels.",
// //         solution: "A raw food diet and Green Juice provide active enzymes and raw nutrients, balancing the endocrine system to regulate blood sugar naturally.",
// //     },
// //     {
// //         root: "Slow metabolism, hormonal imbalance, and toxin buildup cause fat storage and stubborn weight gain.",
// //         solution: "The NDS routine speeds up metabolism, removes obstructions in the gut, and helps melt away stubborn fat without intense workouts.",
// //     },
// //     {
// //         root: "Toxins in blood, poor digestion, and oxidative stress cause joint pain, dull skin, and early ageing.",
// //         solution: "Deep cellular detoxification purifies the blood, restores natural skin glow, and drastically reduces inflammation in the joints.",
// //     }
// // ];

// // const detoxInfographicRows = [
// //     {
// //         issue: "लिवर, किडनी और शरीर में टॉक्सिन्स का जमाव",
// //         badge: "🫀",
// //         rootCause: "गलत खान-पान, तनाव, दवाइयों का अधिक उपयोग और खराब दिनचर्या",
// //         help: "प्राकृतिक (रॉ) भोजन से शरीर का डिटॉक्स, सही खान-पान और उपवास से अंगों को आराम, शरीर की खुद साफ होने की शक्ति सक्रिय होती है",
// //     },
// //     {
// //         issue: "डायबिटीज (शुगर), BP और कोलेस्ट्रॉल असंतुलन",
// //         badge: "🩸",
// //         rootCause: "प्रोसेस्ड फूड, तनाव, निष्क्रिय जीवनशैली और खराब रक्त संचार",
// //         help: "प्राकृतिक आहार से शुगर संतुलित होती है, शरीर की इंसुलिन संवेदनशीलता बेहतर होती है, कोलेस्ट्रॉल और BP में सुधार आता है, जीवनशैली सुधार से धीरे-धीरे बेहतर कंट्रोल मिलता है",
// //     },
// //     {
// //         issue: "Weight Loss (वजन घटाना) और Metabolism",
// //         badge: "⚖️",
// //         rootCause: "धीमा मेटाबॉलिज्म, हार्मोन असंतुलन और गलत खाने की आदतें",
// //         help: "मेटाबॉलिज्म को प्राकृतिक रूप से सुधारता है, शरीर तेजी से अतिरिक्त फैट को बर्न करने लगता है, बिना क्रैश डाइट या जिम के वजन कम होता है",
// //     },
// //     {
// //         issue: "त्वचा की समस्याएँ और समय से पहले बुढ़ापा",
// //         badge: "🧴",
// //         rootCause: "खून में गंदगी, खराब पाचन और तनाव",
// //         help: "शरीर अंदर से साफ होता है, प्राकृतिक पोषण से त्वचा में निखार आता है, बिना केमिकल के अंदर से सुधार होता है",
// //     },
// //     {
// //         issue: "पाचन समस्याएँ (गैस, एसिडिटी, कब्ज)",
// //         badge: "🫃",
// //         rootCause: "गलत खान-पान, अनियमित दिनचर्या और कमजोर पाचन",
// //         help: "पाचन तंत्र को प्राकृतिक रूप से रीसेट करता है, खाने का सही तरीका और समय सिखाता है, एसिडिटी और कब्ज में राहत मिलती है",
// //     },
// //     {
// //         issue: "कमजोर इम्यूनिटी और बार-बार बीमार होना",
// //         badge: "🛡️",
// //         rootCause: "तनाव, खराब पोषण और शरीर में टॉक्सिन्स",
// //         help: "शरीर को प्राकृतिक पोषण मिलता है, ऊर्जा स्तर बढ़ता है, इम्यूनिटी मजबूत होती है",
// //     },
// //     {
// //         issue: "तनाव, चिंता, मानसिक असंतुलन और नशा मुक्ति",
// //         badge: "🧠",
// //         rootCause: "ओवरथिंकिंग, गलत संगत, भावनात्मक दबाव और असंतुलित जीवनशैली",
// //         help: "मन को शांत करने के तरीके सिखाए जाते हैं, नशे की आदतों से बाहर आने के लिए अनुशासित दिनचर्या अपनाई जाती है, सकारात्मक सोच और आत्मनियंत्रण मजबूत होता है",
// //     },
// //     {
// //         issue: "प्राकृतिक गर्भधारण और सामान्य प्रसव की तैयारी",
// //         badge: "🤰",
// //         rootCause: "पोषण की कमी, हार्मोन असंतुलन, तनाव और कमजोर दिनचर्या",
// //         help: "प्राकृतिक पोषण और सही रूटीन से शरीर की तैयारी बेहतर होती है, हार्मोनल बैलेंस को सपोर्ट मिलता है, सामान्य प्रसव के लिए शरीर और मन को संतुलित करने की दिशा मिलती है",
// //     },
// //     {
// //         issue: "गठिया, घुटने का दर्द और सर्वाइकल देखभाल",
// //         badge: "🦴",
// //         rootCause: "सूजन, खराब पाचन, गलत पोस्चर और शरीर में टॉक्सिन्स का जमाव",
// //         help: "प्राकृतिक डिटॉक्स और एंटी-इन्फ्लेमेटरी फूड से जॉइंट हेल्थ बेहतर होती है, घुटनों और गर्दन पर दबाव कम करने वाली दिनचर्या सिखाई जाती है, दर्द और जकड़न में धीरे-धीरे सुधार आता है",
// //     },
// // ];

// // const detoxInfographicTags = [
// //     "लिवर, किडनी और खून की सफाई",
// //     "पाचन और गट बैलेंस",
// //     "त्वचा और एंटी-एजिंग सुधार",
// //     "वजन और मेटाबॉलिज्म संतुलन",
// //     "शुगर, BP और हृदय सुधार",
// //     "तनाव मुक्त और शांत मन",
// // ];

// // // Updated expert reviews with scrolling layout
// // const expertReviews = [
// //     {
// //         name: "डॉ. श्री शंकर होतचंदानी",
// //         degree: "[MBBS.MD.Medicine, Dean, Baroda University]",
// //         clinic: "",
// //         summary:
// //             '"NDS(New Diet System) और नेचुरल पंचकर्मा किसी भी पैथी या दवा से बेहतर तरीका है। अस्पतालों में पैसा बर्बाद करने के बजाय इसे एक बार आजमाएं। एक मुलाकात, जीवनभर का साथ — यही NDS का सच है।"',
// //     },
// //     {

// //         name: "डॉ. वाधवाणी, जेतपुर",
// //         degree: "[M.D.Physician]",
// //         clinic: "",
// //         summary:
// //             '"डिटॉक्सिफिकेशन और मेटाबॉलिज्म बढ़ाने के लिए उत्कृष्ट। मेरे मरीजों को लगातार वजन घटाने और अंगों के स्वास्थ्य में सुधार देखने को मिला। अत्यधिक अनुशंसित।"',
// //     },
// //     {
// //         name: "डॉ. सुरेजा वी. जे., जूनागढ़",
// //         degree: "[स्त्री रोग विशेषज्ञ (गायनेकोलॉजिस्ट)]",
// //         clinic: "",
// //         summary:
// //             '"महिलाओं से जुड़ी समस्याओं जैसे PCOS, अनियमित पीरियड्स, हार्मोन असंतुलन और वजन बढ़ना में इस सिस्टम से अच्छे परिणाम देखने को मिले हैं।"',
// //     },
// // ];

// // const ndsCelebrityFollowers = [
// //     {
// //         name: "Savjibhai Dholakia",
// //         note: "सूरत के डायमंड किंग और प्रसिद्ध व्यवसायी। अपनी अत्यधिक व्यस्त दिनचर्या के बावजूद ये NDS की प्राकृतिक जीवनशैली अपनाकर समाज को स्वस्थ और निरोगी रहने के लिए प्रेरित कर रहे हैं।",
// //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/BD5A3746.jpg?v=1776857555",
// //     },
// //     {
// //         name: "Radhanath Swami",
// //         note: "लाखों लोगों के प्रेरणास्रोत राधानाथ स्वामी जी भी सात्विक आहार और NDS के नियमों का समर्थन करते हैं। उनकी जीवनशैली हमें सिखाती है कि शरीर और मन का असली स्वास्थ्य प्रकृति से ही जुड़ा है।",
// //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/thumbnail_16.9_size_1_2.png?v=1776857554",
// //     },
// //     {
// //         name: "Mukesh Khanna",
// //         note: "'शक्तिमान' और 'भीष्म पितामह' के रूप में मशहूर दिग्गज अभिनेता। ये अपनी फिटनेस का राज प्राकृतिक जीवनशैली को मानते हैं और बिना दवाइयों के स्वस्थ रहने की इस NDS विचारधारा की खुलेआम सराहना करते हैं।",
// //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/muk.png?v=1776857606",
// //     },
// // ];

// // const internationalNdsClients = [
// //     {
// //         country: "USA",
// //         title: "Patient from Chicago, USA",
// //         line: "शिकागो (Chicago) की एक पेशेंट की अद्भुत रिकवरी। NDS को फॉलो करके इन्होने दिखाया कि कैसे दुनिया के किसी भी कोने में रहकर आप खुद को बिना दवाइयों के पूरी तरह ठीक कर सकते हैं।",
// //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/usa1.jpg?v=1776856724",
// //     },
// //     {
// //         country: "UK",
// //         title: "NDS Community - United Kingdom",
// //         line: "Different lifestyle backgrounds ke log bhi NDS ke natural system se connected hain.",
// //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/fromuk.png?v=1776859110",
// //     },
// //     {
// //         country: "UK",
// //         title: "NDS Community - United Kingdom",
// //         line: "International clients ke results aur consistency NDS ki global acceptability ko show karte hain.",
// //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/uk2.png?v=1776859110",
// //     },
// // ];

// // const whatsappChatScreens = [
// //     {

// //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/f3.jpg?v=1776856724",
// //         title: "Burns Extra Fat Increase Metabolism",
// //     },
// //     {
// //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/1f.jpg?v=1776856724",
// //         title: "Cleanse Liver, Lungs & Kidneys",
// //     },
// //     {
// //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/f4.jpg?v=1776856724",
// //         title: "Manage Blood Sugar Level",
// //     },
// //     {
// //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/f2.jpg?v=1776856724",
// //         title: "Improves Heart Health",
// //     },
// //     // {
// //     //     image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/NDS_Video_Thumbnail_15_1.png?v=1776676824",
// //     //     title: "Supports Better Digestion",
// //     // },
// // ];

// // const keyBenefitData = [
// //     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/transfrorm-your-health-naturally.png", title: "अपनी सेहत को प्राकृतिक तरीके से बदलें" },
// //     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/manage-blood-sugar-level.png", title: "ब्लड शुगर स्तर को नियंत्रित करें" },
// //     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/improves-heart-health.png", title: "हृदय स्वास्थ्य में सुधार करें" },
// //     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/cleanse-liver-lunges-kidneys.png", title: "लिवर, फेफड़े और किडनी को साफ करें" },
// //     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/boost-your-immunity.png", title: "इम्यूनिटी (प्रतिरोधक क्षमता) बढ़ाएं" },
// //     { image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/glowing-skin-anti-ageing.png", title: "निखरी त्वचा और एंटी-एजिंग लाभ" },
// // ];

// // const faqs = [
// //     {
// //         question: "1. जीवन दर्शन NDS क्या है?",
// //         answer: "जीवन दर्शन NDS (New Diet System) एक प्राकृतिक जीवनशैली पर आधारित सिस्टम है, जो बीमारी के लक्षण नहीं बल्कि उसके मूल कारण (रूट कॉज़) पर काम करता है।"
// //     },
// //     {
// //         question: "2. यह सिस्टम अन्य उपचारों से अलग कैसे है?",
// //         answer: "अधिकतर उपचार सिर्फ लक्षणों को कंट्रोल करते हैं, जबकि NDS समस्या की जड़ को समझकर उसे प्राकृतिक तरीके से ठीक करता है, जिससे परिणाम लंबे समय तक टिकाऊ रहते हैं।"
// //     },
// //     {
// //         question: "3. ₹9 के सेशन में क्या मिलेगा?",
// //         answer: "आपकी समस्या का असली कारण समझाया जाएगा। प्राकृतिक तरीके से ठीक होने का तरीका बताया जाएगा। घर बैठे अपनाने के आसान स्टेप्स मिलेंगे। खान-पान और लाइफस्टाइल की सही दिशा मिलेगी।"
// //     },
// //     {
// //         question: "4. यह सेशन सिर्फ ₹9 का ही क्यों है?",
// //         answer: "यह एक जागरूकता (Awareness) सेशन है, ताकि ज्यादा से ज्यादा लोग प्राकृतिक हेल्थ के बारे में जान सकें। इसलिए इसकी कीमत बहुत कम रखी गई है।"
// //     },
// //     {
// //         question: "5. क्या इसमें कोई प्रोडक्ट, पाउडर या दवा इस्तेमाल होती है?",
// //         answer: "नहीं। NDS में किसी भी प्रकार का पाउडर, सप्लीमेंट या दवा इस्तेमाल नहीं होती। यह पूरी तरह प्राकृतिक और रॉ फूड आधारित सिस्टम है।"
// //     },
// //     {
// //         question: "6. क्या मैं घर बैठे सेशन अटेंड कर सकता/सकती हूँ?",
// //         answer: "हाँ, यह एक ऑनलाइन लाइव सेशन है, जिसे आप मोबाइल या लैपटॉप से घर बैठे आसानी से जॉइन कर सकते हैं।"
// //     },
// //     {
// //         question: "7. NDS से कौन-कौन सी बीमारियों में लाभ देखा गया है?",
// //         answer: "NDS के माध्यम से कई लोगों ने निम्न समस्याओं में सुधार अनुभव किया है: डायबिटीज (Sugar), ब्लड प्रेशर (BP), कोलेस्ट्रॉल, स्किन समस्याएँ (जैसे सोरायसिस), वजन कम/ज्यादा होना (Weight Loss/Gain), रूमेटॉइड आर्थराइटिस, हार्ट से जुड़ी समस्याएँ (जैसे हार्ट अटैक के बाद रिकवरी, बायपास के बाद देखभाल)। 👉 ध्यान दें: हर व्यक्ति की स्थिति अलग होती है, इसलिए परिणाम व्यक्ति के शरीर और फॉलो करने पर निर्भर करते हैं।"
// //     },
// //     {
// //         question: "8. क्या सेशन के बाद कोर्स लेना जरूरी है?",
// //         answer: "नहीं, कोर्स लेना पूरी तरह वैकल्पिक (Optional) है। आप पहले सेशन देखकर खुद निर्णय ले सकते हैं।"
// //     },
// //     {
// //         question: "9. अगर मुझे आगे कोर्स करना हो तो प्रक्रिया क्या है?",
// //         answer: "यदि आपको सेशन अच्छा लगता है: आप सेंटर विजिट कर सकते हैं। वहाँ आपकी सही जांच/रिपोर्ट बनाई जाएगी। फिर बताया जाएगा कि आपकी समस्या NDS से ठीक हो सकती है या नहीं और कितने समय में परिणाम मिलेगा।"
// //     },
// //     {
// //         question: "10. परिणाम कितने समय में मिलते हैं?",
// //         answer: "सेशन के बाद आपको सही दिशा मिल जाएगी। वास्तविक परिणाम इस बात पर निर्भर करते हैं कि आप कितनी ईमानदारी से इसे फॉलो करते हैं।"
// //     },
// //     {
// //         question: "11. अगर परिणाम नहीं मिला तो क्या होगा?",
// //         answer: "यदि आपको अपेक्षित परिणाम नहीं मिलता, तो रिफंड की सुविधा भी उपलब्ध होती है (नियम और शर्तों के अनुसार)।"
// //     },
// //     {
// //         question: "12. जीवन दर्शन NDS का सेंटर कहाँ है? क्या विजिट कर सकते हैं?",
// //         answer: "हमारे सूरत में 2 सेंटर हैं — अडाजन और वराछा, आप वहाँ विजिट कर सकते हैं| इसके अलावा, हम पूरे भारत में धीरे-धीरे विस्तार कर रहे हैं। 👉आप ऑनलाइन सेशन से जुड़कर भी guidance ले सकते हैं 👉अगर आपको सही लगे, तो आगे Appointment लेकर Center Visit OR ONLINE कर सकते हैं।"
// //     }
// // ];

// // const testimonialSlides = [
// //     {
// //         id: 1,
// //         title: "जयश्री बेन, Bangalore से",
// //         subtitle: "12 साल से Rheumatoid Arthritis से परेशान, चलना भी मुश्किल था",
// //         youtubeUrl: "https://youtube.com/shorts/xIY0PzaIuRQ?si=4T2zjAllW0bv7mIC",
// //     },
// //     {
// //         id: 2,
// //         title: "भरत परमार – 14 बीमारियों से 1 साथ संघर्ष",
// //         subtitle: "BP 180 तक, शरीर में 14 बीमारियाँ और हर दिन डर व घबराहट",
// //         youtubeUrl: "https://youtube.com/shorts/EJKj1CByQ-Y?si=Eja2on9I-pyOY4r6",
// //     },
// //     {
// //         id: 3,
// //         title: "पुरानी स्किन समस्या से राहत",
// //         subtitle: "कई सालों से स्किन की समस्या (Psoriasis) से परेशान थे, दवाइयों से भी खास फर्क नहीं पड़ा",
// //         youtubeUrl: "https://youtube.com/shorts/FWYIP5WcoSk?si=t1B4EAtFCmY9S3PR",
// //     },
// //     {
// //         id: 4,
// //         title: "उमेश जी – BP, वजन",
// //         subtitle: "डॉक्टरों ने कहा था BP की दवा कभी बंद नहीं होगी, लेकिन Jivan Darshan NDS से जुड़ने के बाद दवा से भी राहत मिली और वजन भी नियंत्रित हुआ।",
// //         youtubeUrl: "https://youtube.com/shorts/J-2KJ44V8bg?si=Dz4_PM_MudMsL25W",
// //     },
// // ];

// // // Miracle Story Data
// // const miracleStory = {
// //     title: "डॉक्टर ने कह दिया था — 6 महीने से ज़्यादा नहीं",
// //     // quote: "डॉक्टर एडे कहिदु 6 माह नहीं काडो ए वात ने 6 वर्ष थई गया",
// //     story: "जब डॉक्टरों ने मरीज़ को सिर्फ 6 महीने का वक्त दिया था, तब उन्होंने NDS को अपनाया। आज 6 साल बीत चुके हैं और वो पूरी तरह स्वस्थ हैं। बिना किसी ऑपरेशन या कीमो के, सिर्फ प्राकृतिक जीवनशैली से। ये कोई चमत्कार नहीं, बल्कि NDS सिस्टम की ताकत है।",
// //     image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/WhatsApp_Image_2026-04-22_at_14.20.14_1.jpg?v=1776855977", // Added a placeholder, you need to replace with actual image URL
// //     alt: "Miracle Story - NDS Success"
// // };

// // const getVideoEmbed = (url, autoplay = true) => {
// //     if (!url) return null;

// //     const trimmed = url.trim();
// //     const youtubeMatch = trimmed.match(YOUTUBE_REGEX);

// //     if (youtubeMatch) {
// //         const autoplayParam = autoplay ? "&autoplay=1" : "";
// //         return {
// //             type: "iframe",
// //             src: `https://www.youtube.com/embed/${youtubeMatch[1]}?fs=0&playsinline=1&modestbranding=1&rel=0&showinfo=0&controls=1${autoplayParam}`,
// //         };
// //     }

// //     if (trimmed.includes("youtube.com/embed/")) {
// //         return { type: "iframe", src: trimmed };
// //     }

// //     if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
// //         return { type: "video", src: trimmed };
// //     }

// //     return { type: "iframe", src: trimmed };
// // };

// // const SessionCourse = () => {
// //     const location = useLocation();
// //     const [activeSlide, setActiveSlide] = useState(0);
// //     const [activeWhatsappSlide, setActiveWhatsappSlide] = useState(0);
// //     const [activeBenefitSlide, setActiveBenefitSlide] = useState(0);
// //     const [activeCelebritySlide, setActiveCelebritySlide] = useState(0);
// //     const [activeGlobalSlide, setActiveGlobalSlide] = useState(0);
// //     const [activeExpertSlide, setActiveExpertSlide] = useState(0);
// //     const [showRegisterModal, setShowRegisterModal] = useState(false);
// //     const [isProcessing, setIsProcessing] = useState(false);
// //     const [showIntroVideo, setShowIntroVideo] = useState(false);
// //     const [activeVideo, setActiveVideo] = useState(null);
// //     const [openFaqIndex, setOpenFaqIndex] = useState(null);
// //     const [openMobileRows, setOpenMobileRows] = useState({});
// //     const [registerForm, setRegisterForm] = useState({
// //         firstName: "",
// //         phone: "",
// //     });

// //     const toggleFaq = (index) => {
// //         setOpenFaqIndex(openFaqIndex === index ? null : index);
// //     };

// //     const toggleMobileRow = (index) => {
// //         setOpenMobileRows(prev => ({
// //             ...prev,
// //             [index]: !prev[index]
// //         }));
// //     };

// //     const searchParams = useMemo(
// //         () => new URLSearchParams(location.search),
// //         [location.search]
// //     );

// //     const videoUrl = searchParams.get("video") || DEFAULT_VIDEO_URL;
// //     const videoPosterUrl =
// //         searchParams.get("poster") || DEFAULT_VIDEO_POSTER_URL;
// //     const aboutUrl = searchParams.get("about") || DEFAULT_ABOUT_URL;
// //     const sessionTitle =
// //         searchParams.get("title") || "Jivan Darshan NDS LIVE Workshop";
// //     const sessionPrice = Number(searchParams.get("price") || 9);
// //     const embeddedVideo = useMemo(() => getVideoEmbed(videoUrl), [videoUrl]);

// //     useEffect(() => {
// //         document.title = "Jivan Darshan NDS LIVE Workshop | ₹9";
// //     }, []);

// //     useEffect(() => {
// //         setShowIntroVideo(embeddedVideo?.type !== "iframe" || !videoPosterUrl);
// //     }, [embeddedVideo?.type, videoPosterUrl, videoUrl]);

// //     const effectiveTitle = sessionTitle;
// //     const effectivePrice = Number.isNaN(sessionPrice) ? 0 : sessionPrice;

// //     const nextSlide = () => {
// //         setActiveSlide((prev) => (prev + 1) % testimonialSlides.length);
// //     };

// //     const prevSlide = () => {
// //         setActiveSlide((prev) =>
// //             prev === 0 ? testimonialSlides.length - 1 : prev - 1
// //         );
// //     };

// //     const nextWhatsappSlide = () => {
// //         const nextIndex = (activeWhatsappSlide + 1) % whatsappChatScreens.length;
// //         setActiveWhatsappSlide(nextIndex);
// //         const container = document.getElementById('whatsapp-scroll-container');
// //         if (container) {
// //             const cardWidth = container.scrollWidth / whatsappChatScreens.length;
// //             container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
// //         }
// //     };

// //     const prevWhatsappSlide = () => {
// //         const prevIndex = activeWhatsappSlide === 0 ? whatsappChatScreens.length - 1 : activeWhatsappSlide - 1;
// //         setActiveWhatsappSlide(prevIndex);
// //         const container = document.getElementById('whatsapp-scroll-container');
// //         if (container) {
// //             const cardWidth = container.scrollWidth / whatsappChatScreens.length;
// //             container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
// //         }
// //     };

// //     const nextBenefitSlide = () => {
// //         const nextIndex = (activeBenefitSlide + 1) % keyBenefitData.length;
// //         setActiveBenefitSlide(nextIndex);
// //         const container = document.getElementById('benefit-scroll-container');
// //         if (container) {
// //             const cardWidth = container.scrollWidth / keyBenefitData.length;
// //             container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
// //         }
// //     };

// //     const prevBenefitSlide = () => {
// //         const prevIndex = activeBenefitSlide === 0 ? keyBenefitData.length - 1 : activeBenefitSlide - 1;
// //         setActiveBenefitSlide(prevIndex);
// //         const container = document.getElementById('benefit-scroll-container');
// //         if (container) {
// //             const cardWidth = container.scrollWidth / keyBenefitData.length;
// //             container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
// //         }
// //     };

// //     const nextCelebritySlide = () => {
// //         const nextIndex = (activeCelebritySlide + 1) % ndsCelebrityFollowers.length;
// //         setActiveCelebritySlide(nextIndex);
// //         const container = document.getElementById('celebrity-scroll-container');
// //         if (container) {
// //             const cardWidth = container.scrollWidth / ndsCelebrityFollowers.length;
// //             container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
// //         }
// //     };

// //     const prevCelebritySlide = () => {
// //         const prevIndex = activeCelebritySlide === 0 ? ndsCelebrityFollowers.length - 1 : activeCelebritySlide - 1;
// //         setActiveCelebritySlide(prevIndex);
// //         const container = document.getElementById('celebrity-scroll-container');
// //         if (container) {
// //             const cardWidth = container.scrollWidth / ndsCelebrityFollowers.length;
// //             container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
// //         }
// //     };

// //     const nextGlobalSlide = () => {
// //         const nextIndex = (activeGlobalSlide + 1) % internationalNdsClients.length;
// //         setActiveGlobalSlide(nextIndex);
// //         const container = document.getElementById('global-scroll-container');
// //         if (container) {
// //             const cardWidth = container.scrollWidth / internationalNdsClients.length;
// //             container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
// //         }
// //     };

// //     const prevGlobalSlide = () => {
// //         const prevIndex = activeGlobalSlide === 0 ? internationalNdsClients.length - 1 : activeGlobalSlide - 1;
// //         setActiveGlobalSlide(prevIndex);
// //         const container = document.getElementById('global-scroll-container');
// //         if (container) {
// //             const cardWidth = container.scrollWidth / internationalNdsClients.length;
// //             container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
// //         }
// //     };

// //     const nextExpertSlide = () => {
// //         const nextIndex = (activeExpertSlide + 1) % expertReviews.length;
// //         setActiveExpertSlide(nextIndex);
// //         const container = document.getElementById('expert-scroll-container');
// //         if (container) {
// //             const cardWidth = container.scrollWidth / expertReviews.length;
// //             container.scrollTo({ left: nextIndex * cardWidth, behavior: 'smooth' });
// //         }
// //     };

// //     const prevExpertSlide = () => {
// //         const prevIndex = activeExpertSlide === 0 ? expertReviews.length - 1 : activeExpertSlide - 1;
// //         setActiveExpertSlide(prevIndex);
// //         const container = document.getElementById('expert-scroll-container');
// //         if (container) {
// //             const cardWidth = container.scrollWidth / expertReviews.length;
// //             container.scrollTo({ left: prevIndex * cardWidth, behavior: 'smooth' });
// //         }
// //     };

// //     const visibleSlides = [
// //         testimonialSlides[
// //         activeSlide === 0 ? testimonialSlides.length - 1 : activeSlide - 1
// //         ],
// //         testimonialSlides[activeSlide],
// //         testimonialSlides[(activeSlide + 1) % testimonialSlides.length],
// //     ];

// //     const visibleWhatsappCards = [
// //         whatsappChatScreens[
// //         activeWhatsappSlide === 0 ? whatsappChatScreens.length - 1 : activeWhatsappSlide - 1
// //         ],
// //         whatsappChatScreens[activeWhatsappSlide],
// //         whatsappChatScreens[(activeWhatsappSlide + 1) % whatsappChatScreens.length],
// //     ];

// //     const openRegisterModal = () => {
// //         setShowRegisterModal(true);
// //     };

// //     const closeRegisterModal = () => {
// //         if (isProcessing) return;
// //         setShowRegisterModal(false);
// //     };

// //     const handleRegisterInputChange = (e) => {
// //         const { name, value } = e.target;
// //         setRegisterForm((prev) => ({
// //             ...prev,
// //             [name]:

// //                 name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value,
// //         }));
// //     };

// //     const loadCashfree = async () => {
// //         if (window.Cashfree) return window.Cashfree;
// //         return new Promise((resolve) => {
// //             const script = document.createElement("script");
// //             script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
// //             script.onload = () => resolve(window.Cashfree);
// //             script.onerror = () => resolve(null);
// //             document.body.appendChild(script);
// //         });
// //     };

// //     const handleOnlinePayment = async ({
// //         paymentSessionId,
// //         cashfreeOrderId,
// //         registrationId,
// //         cashfreeMode,
// //     }) => {
// //         try {
// //             if (!paymentSessionId) {
// //                 toast.error("Payment session id is missing.");
// //                 setIsProcessing(false);
// //                 return false;
// //             }

// //             const CashfreeInit = await loadCashfree();
// //             if (!CashfreeInit) {
// //                 toast.error("Failed to load Cashfree");
// //                 setIsProcessing(false);
// //                 return false;
// //             }

// //             const cashfree = CashfreeInit({
// //                 mode: cashfreeMode || "sandbox",
// //             });

// //             const checkoutOptions = {
// //                 paymentSessionId,
// //                 redirectTarget: "_modal",
// //             };

// //             return cashfree.checkout(checkoutOptions).then(async (result) => {
// //                 if (result.error) {
// //                     toast.error(result.error.message || "Payment Failed");
// //                     setIsProcessing(false);
// //                     return false;
// //                 }

// //                 if (result.redirect) {
// //                     setIsProcessing(false);
// //                     return false;
// //                 }

// //                 if (result.paymentDetails) {
// //                     try {
// //                         const verifyRes = await api.post(
// //                             "/site/session-course-registrations/verify-payment",
// //                             {
// //                                 registrationId,
// //                                 order_id: cashfreeOrderId,
// //                             }
// //                         );

// //                         if (verifyRes.data?.success) {
// //                             toast.success("Payment successful!");
// //                             return true;
// //                         }

// //                         toast.error("Verification failed");
// //                         setIsProcessing(false);
// //                         return false;
// //                     } catch (err) {
// //                         toast.error("Payment verification failed");
// //                         setIsProcessing(false);
// //                         return false;
// //                     }
// //                 }

// //                 setIsProcessing(false);
// //                 return false;
// //             });
// //         } catch (error) {
// //             toast.error("Failed to start online payment");
// //             setIsProcessing(false);
// //             return false;
// //         }
// //     };

// //     const handleRegisterSubmit = async (e) => {
// //         e.preventDefault();

// //         const trimmedName = registerForm.firstName.trim();
// //         const trimmedPhone = registerForm.phone.trim();

// //         if (!trimmedName) {
// //             toast.error("Please enter your name");
// //             return;
// //         }

// //         if (trimmedPhone.length < 10) {
// //             toast.error("Please enter a valid mobile number");
// //             return;
// //         }

// //         setIsProcessing(true);

// //         try {
// //             const response = await api.post("/site/session-course-registrations", {
// //                 fullName: trimmedName,
// //                 phone: trimmedPhone,
// //                 sessionTitle: effectiveTitle,
// //                 paymentAmount: effectivePrice,
// //                 notes: `Session Course Registration: ${effectiveTitle}`,
// //                 sourcePage: "session-course",
// //             });

// //             if (!response.data?.success) {
// //                 toast.error(response.data?.message || "Registration save nahi ho saka");
// //                 return;
// //             }

// //             if (effectivePrice > 0) {
// //                 if (
// //                     !response.data?.paymentSessionId ||
// //                     !response.data?.cashfreeOrderId ||
// //                     !response.data?.data?._id
// //                 ) {
// //                     toast.error("Payment session start nahi ho saka");
// //                     return;
// //                 }

// //                 const paymentStarted = await handleOnlinePayment({
// //                     paymentSessionId: response.data?.paymentSessionId,
// //                     cashfreeOrderId: response.data?.cashfreeOrderId,
// //                     registrationId: response.data?.data?._id,
// //                     cashfreeMode: response.data?.cashfreeMode,
// //                 });

// //                 if (!paymentStarted) {
// //                     return;
// //                 }
// //             }

// //             toast.success("Registration successful");
// //             setRegisterForm({
// //                 firstName: "",
// //                 phone: "",
// //             });
// //             setShowRegisterModal(false);
// //         } catch (error) {
// //             const message =
// //                 error.response?.data?.message ||
// //                 error.message ||
// //                 "Registration save karne me problem aayi";
// //             toast.error(message);
// //         } finally {
// //             setIsProcessing(false);
// //         }
// //     };

// //     return (
// //         <div className="min-h-screen bg-[linear-gradient(180deg,#fffaf4_0%,#fffef9_36%,#f2f7f2_100%)] text-stone-900">
// //             <section className="relative overflow-hidden py-2">
// //                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(21,128,61,0.10),transparent_30%),radial-gradient(circle_at_top_right,rgba(245,158,11,0.12),transparent_34%)]" />
// //                 <div className="relative mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
// //                     <div className="mb-2 rounded-[22px] border border-amber-200 bg-[linear-gradient(135deg,#fff5cf_0%,#fff9eb_100%)] px-5 py-2 shadow-[0_12px_30px_rgba(180,132,20,0.18)]">
// //                         <div
// //                             className="text-center text-sm font-extrabold tracking-[0.14em] text-amber-900 uppercase sm:text-base"
// //                         >
// //                             Workshop Timing: 25 April, 7 PM to 9 PM
// //                         </div>
// //                     </div>
// //                     <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
// //                         <div>
// //                             <h1 className="mt-2 text-[1.55rem] leading-tight font-bold text-green-950 sm:text-4xl lg:text-5xl">
// //                                 2 घंटे का LIVE Detox Workshop
// //                             </h1>

// //                             <p className="mt-3 text-sm leading-6 text-stone-700 sm:text-base sm:leading-7">
// //                                 <strong className="text-red-700">अस्पताल का भारी खर्चा बचेगा!</strong> किसी भी पैथी में जाने पर समय के साथ दवाइयाँ और खर्चा बढ़ता ही है (Life-time दवाइयाँ BP, Sugar, Cholesterol के लिए)।
// //                                 <strong> NDS</strong> में <strong className="bg-yellow-100 px-1 rounded">बिना दवा, बिना समय और पैसा गँवाए</strong>, आंतों और खून की शुद्धि करके हर बीमारी <strong>जड़ से खत्म</strong> होती है।

// //                             </p>

// //                             <div className="mt-5 rounded-[24px] border border-green-200 bg-green-50 p-4 shadow-sm">
// //                                 <p className="text-base font-bold text-green-900">🌿 NDS क्यों अलग है?</p>
// //                                 <ul className="mt-3 space-y-2 text-sm text-stone-800">
// //                                     <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>यहाँ बीमारी नहीं — शरीर को ठीक किया जाता है</span></li>
// //                                     <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>Detox + Natural Panchkarma से Body साफ होती है</span></li>
// //                                     <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>खून (Blood), आंत (Gut) और Cells की शुद्धि पर काम होता है</span></li>
// //                                     <li className="flex items-start gap-2 text-green-700 font-medium"><span className="shrink-0">✔</span><span>शरीर खुद Healing शुरू करता है</span></li>
// //                                 </ul>
// //                                 <div className="mt-3 border-t border-green-200 pt-3 flex flex-wrap gap-4 text-sm font-bold text-red-700">
// //                                     <span>❌ कोई दवा नहीं</span>
// //                                     <span>❌ कोई Supplement नहीं</span>
// //                                     <span>❌ कोई Gym / कसरत नहीं</span>
// //                                     <span>❌ कोई Extra खर्च नहीं</span>
// //                                 </div>
// //                                 <p className="mt-3 font-bold text-green-900 text-center">👉 सिर्फ सही आहार + सही Lifestyle + सही दिशा</p>
// //                             </div>

// //                             <div className="mt-4 rounded-[24px] border border-red-100 bg-white/95 p-4 shadow-sm">
// //                                 <div className="space-y-3">
// //                                     <p className="text-sm font-bold text-red-700 leading-6">❌ सालों से दवाइयाँ चल रही हैं… फिर भी बीमारी खत्म नहीं?</p>
// //                                     <p className="text-sm font-bold text-red-700 leading-6">❌ हर महीने अस्पताल और टेस्ट का खर्च बढ़ता जा रहा है?</p>
// //                                     <p className="text-sm font-bold text-stone-800 border-l-4 border-amber-400 pl-3 py-1 bg-amber-50">👉 सच ये है: दवाइयाँ बीमारी को दबाती हैं, खत्म नहीं करती</p>

// //                                     <div className="pt-2">
// //                                         <p className="font-bold text-green-800">🌿 इस LIVE Detox Workshop में जानिए —</p>
// //                                         <p className="text-sm text-stone-700 mt-1 leading-6 font-medium">
// //                                             कैसे शरीर को अंदर से Detox करके<br />
// //                                             बिना दवा, बिना पाउडर, Natural तरीके से<br />
// //                                             बीमारी की जड़ पर काम किया जाता है
// //                                         </p>
// //                                     </div>
// //                                     <p className="text-[13px] font-bold text-green-800 bg-green-50 p-2 rounded">💰 दवाइयों और अस्पताल के खर्च से छुटकारा पाने की सही दिशा</p>
// //                                 </div>
// //                             </div>

// //                             <div className="mt-5 flex flex-col gap-3">
// //                                 <button
// //                                     type="button"
// //                                     onClick={openRegisterModal}
// //                                     className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-3 text-white shadow-[0_14px_28px_rgba(22,101,52,0.24)] transition hover:bg-green-900"
// //                                 >
// //                                     <span className="text-[15px] font-bold">👉 ₹9 में अभी खुद के डॉक्टर खुद बनें</span>
// //                                     <span className="text-xs font-medium mt-0.5 opacity-90">👉 दवाइयों पर खर्च बंद करने की दिशा शुरू करें</span>
// //                                 </button>
// //                                 <a
// //                                     href="#testimonials"
// //                                     className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-6 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-50"
// //                                 >
// //                                     लोगों के असली परिणाम और अनुभव देखें
// //                                 </a>
// //                             </div>
// //                         </div>

// //                         <div className="rounded-[28px] border border-amber-100 bg-[linear-gradient(180deg,#fffdf8_0%,#fff6e2_100%)] p-3 shadow-[0_20px_60px_rgba(62,47,18,0.10)] sm:p-4">
// //                             <div className="grid gap-3">
// //                                 <div className="rounded-[22px] border border-white/70 bg-white p-3 shadow-sm">
// //                                     <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900">
// //                                         <Gift size={14} />
// //                                         फ्री बोनस
// //                                     </p>

// //                                     <div className="mt-3 space-y-2.5">
// //                                         <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-3.5 py-3">
// //                                             <div className="flex items-start gap-3">
// //                                                 <BadgeCheck
// //                                                     size={16}
// //                                                     className="mt-0.5 shrink-0 text-green-700"
// //                                                 />
// //                                                 <div>
// //                                                     <p className="text-[13px] font-extrabold tracking-[0.16em] text-green-800 uppercase">
// //                                                         FREE E-Books
// //                                                     </p>
// //                                                     <p className="mt-1 text-sm leading-5.5 font-medium text-stone-700">
// //                                                         {bonusItems[0]}
// //                                                     </p>
// //                                                 </div>
// //                                             </div>
// //                                         </div>

// //                                         <div className="rounded-2xl border border-amber-100 bg-amber-50 px-3.5 py-3">
// //                                             <div className="flex items-start gap-3">
// //                                                 <BadgeCheck
// //                                                     size={16}
// //                                                     className="mt-0.5 shrink-0 text-green-700"
// //                                                 />
// //                                                 <div>
// //                                                     <p className="text-[13px] font-extrabold tracking-[0.16em] text-amber-800 uppercase">
// //                                                         FREE Natural Report
// //                                                     </p>
// //                                                     <p className="mt-1 text-sm leading-5.5 font-medium text-stone-700">
// //                                                         {bonusItems[1]}
// //                                                     </p>
// //                                                 </div>
// //                                             </div>
// //                                         </div>
// //                                     </div>

// //                                     <div className="mt-4 rounded-[20px] border border-rose-100 bg-white p-3 shadow-sm">
// //                                         <p className="text-[13px] font-bold text-red-700">💸 आपने अब तक कितना खर्च किया?</p>
// //                                         <ul className="mt-2 space-y-1 text-xs font-medium text-stone-600">
// //                                             <li>• दवाइयाँ (हर महीने)</li>
// //                                             <li>• Doctor Consultation</li>
// //                                             <li>• Tests & रिपोर्ट</li>
// //                                             <li>• Emergency Hospital Visits</li>
// //                                         </ul>
// //                                         <p className="mt-2 text-[13px] font-bold text-stone-800">👉 Total = हजारों से लाखों रुपये</p>
// //                                         <p className="text-xs text-red-600 font-medium">और फिर भी Permanent Relief नहीं...</p>
// //                                     </div>

// //                                     <div className="mt-3 text-center text-[13px] leading-5 font-bold text-green-800 bg-green-50 p-2 rounded-[16px]">
// //                                         🔥 आज सिर्फ ₹9 में —<br />आपको सही दिशा मिलेगी जो Lifetime खर्च बचा सकती है
// //                                     </div>

// //                                     <div className="mt-3 rounded-2xl border border-dashed border-rose-200 bg-rose-50 px-3.5 py-2.5">
// //                                         <div className="flex items-start gap-3">
// //                                             <BadgeCheck size={16} className="mt-0.5 shrink-0 text-green-700" />
// //                                             <div className="flex-1">
// //                                                 <p className="text-xs text-stone-500 line-through">
// //                                                     Total Value: ₹3230
// //                                                 </p>
// //                                                 <p className="mt-1 flex items-center text-xl font-extrabold text-green-800">
// //                                                     <IndianRupee size={18} className="mr-1" />
// //                                                     9
// //                                                 </p>
// //                                                 <p className="text-sm font-semibold text-stone-700">
// //                                                     आज सिर्फ: ₹9
// //                                                 </p>
// //                                             </div>
// //                                         </div>
// //                                     </div>
// //                                 </div>

// //                                 <button
// //                                     type="button"
// //                                     onClick={openRegisterModal}
// //                                     className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white transition hover:bg-green-900"
// //                                 >
// //                                     <span className="text-sm font-bold">👉 ₹9 में NDS से जुड़ें</span>
// //                                     <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 LIVE Detox Workshop Join करें</span>
// //                                 </button>
// //                             </div>
// //                         </div>
// //                     </div>
// //                 </div>
// //             </section>

// //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// //                 <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
// //                     <div className="rounded-[28px] border border-green-100 bg-white p-3 shadow-[0_18px_50px_rgba(36,61,40,0.08)] sm:p-4">
// //                         <p className="mb-2 px-1 text-sm leading-6 font-semibold text-stone-800">
// //                             देखिए श्री बी. वी. चौहान और श्री महेंद्र कोराट के Seminar की एक झलक
// //                         </p>
// //                         <div className="mx-auto max-w-[360px] overflow-hidden rounded-[24px] bg-stone-950 shadow-lg lg:max-w-[380px]">
// //                             <div className="aspect-[9/16]">
// //                                 {embeddedVideo?.type === "video" ? (
// //                                     <video
// //                                         className="h-full w-full object-cover"
// //                                         controls
// //                                         autoPlay
// //                                         muted
// //                                         loop
// //                                         playsInline
// //                                         preload="auto"
// //                                         src={embeddedVideo.src}
// //                                         poster={videoPosterUrl || undefined}
// //                                     />
// //                                 ) : embeddedVideo?.type === "iframe" &&
// //                                     !showIntroVideo &&
// //                                     videoPosterUrl ? (
// //                                     <button
// //                                         type="button"
// //                                         onClick={() => setShowIntroVideo(true)}
// //                                         className="group relative h-full w-full"
// //                                         aria-label="Play seminar intro video"
// //                                     >
// //                                         <img
// //                                             src={videoPosterUrl}
// //                                             alt="Seminar intro thumbnail"
// //                                             className="h-full w-full object-cover"
// //                                         />
// //                                         <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent transition group-hover:from-black/70" />
// //                                         <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
// //                                             <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/18 ring-1 ring-white/40 backdrop-blur">
// //                                                 <CirclePlay size={34} className="text-white" />
// //                                             </span>
// //                                             <p className="mt-4 text-sm font-bold tracking-[0.12em] uppercase">
// //                                                 Play Seminar Intro
// //                                             </p>
// //                                         </div>
// //                                     </button>
// //                                 ) : embeddedVideo?.type === "iframe" ? (
// //                                     <iframe
// //                                         className="h-full w-full"
// //                                         src={embeddedVideo.src}
// //                                         title="Jivan Darshan Workshop Video"
// //                                         allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
// //                                         allowFullScreen
// //                                     />
// //                                 ) : (
// //                                     <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
// //                                         <CirclePlay size={48} className="text-amber-300" />
// //                                         <p className="mt-4 text-base font-semibold">
// //                                             Awareness video यहाँ दिखेगा
// //                                         </p>
// //                                     </div>
// //                                 )}
// //                             </div>
// //                         </div>
// //                     </div>

// //                     <div className="rounded-[28px] border border-green-100 bg-[linear-gradient(180deg,#f5fbf5_0%,#fffdf8_100%)] p-5 shadow-sm sm:p-6">

// //                         <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-green-900 shadow-sm">
// //                             <HeartPulse size={14} className="text-green-700" />
// //                             Proper Workshop Awareness
// //                         </p>

// //                         <h2 className="mt-3 text-2xl leading-tight font-bold text-green-950 sm:text-3xl">
// //                             सही समझ, सही दिशा, और Natural Health Awareness
// //                         </h2>

// //                         <p className="mt-3 text-sm leading-7 text-stone-700 sm:text-base">
// //                             इस workshop में आपको नई diet system के बारे में बताया जाएगा, बिना
// //                             दवाई कैसे बेहतर रहा जा सकता है यह समझाया जाएगा, और health को मूल
// //                             कारण से समझने की सही दिशा दी जाएगी.
// //                         </p>

// //                         <p className="mt-2 text-sm leading-7 text-stone-700 sm:text-base">
// //                             आपके सारे सवालों के जवाब श्री महेंद्र कोराट LIVE देंगे, ताकि आपको
// //                             Practical Clarity मिले और Workshop सिर्फ सुनने की चीज़ न रह जाए.
// //                         </p>

// //                         <p className="mt-2 text-sm leading-7 text-stone-700 sm:text-base">
// //                             इसमें किसी भी Product या Powder का Use बिल्कुल नहीं होता, केवल
// //                             Natural Food, Panchkarma और सही जीवनशैली की समझ पर Focus किया
// //                             जाता है.
// //                         </p>

// //                         <div className="mt-4 rounded-2xl bg-amber-50 p-4 border border-amber-200">
// //                             <p className="font-bold text-amber-900">सिर्फ ₹9 ही क्यों?</p>
// //                             <p className="mt-2 text-sm font-medium leading-6 text-stone-800">
// //                                 जैसे हजारों लोग बिना दवाई के ठीक हुए हैं और अपना अस्पताल का खर्च बंद किया है, वैसे ही NDS का महत्व बताने के लिए यह एक Awareness Campaign है... जिससे यह सच सब लोगों के पास पहुँचे और जो हार चुके हैं उन्हें नया जीवन मिले।
// //                             </p>
// //                         </div>

// //                         <div className="mt-3 flex flex-wrap gap-2">
// //                             <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900">
// //                                 श्री बी. वी. चौहान - 34 वर्षों का अनुभव
// //                             </span>
// //                             <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-900">
// //                                 श्री महेंद्र कोराट - 18 वर्षों का अनुभव
// //                             </span>
// //                         </div>
// //                         <div className="mt-4 flex flex-col gap-2 sm:flex-row">
// //                             <button
// //                                 type="button"
// //                                 onClick={openRegisterModal}
// //                                 className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white transition hover:bg-green-900"
// //                             >
// //                                 <span className="text-sm font-bold">👉 ₹9 में NDS से जुड़ें</span>
// //                                 <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 LIVE Detox Workshop Join करें</span>
// //                             </button>
// //                             <a
// //                                 href="#testimonials"
// //                                 className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-6 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-50"
// //                             >
// //                                 लोगों के असली परिणाम और अनुभव देखें
// //                             </a>
// //                         </div>
// //                     </div>
// //                 </div>

// //                 {/* <div className="mt-6 mb-2 rounded-[24px] border border-red-100 bg-red-50 p-4 shadow-sm max-w-3xl mx-auto">
// //                     <p className="text-base font-bold text-red-800 text-center">⚠️ अगर अभी ध्यान नहीं दिया तो क्या होगा?</p>
// //                     <ul className="mt-3 space-y-2 text-sm font-medium text-stone-800 flex flex-col items-center">
// //                         <li className="flex gap-2"><span>•</span><span>BP / Sugar की दवा हर साल बढ़ती जाएगी</span></li>
// //                         <li className="flex gap-2"><span>•</span><span>Lifetime दवा पर depend रहना पड़ेगा</span></li>
// //                         <li className="flex gap-2"><span>•</span><span>Body अंदर से और weak होती जाएगी</span></li>
// //                         <li className="flex gap-2"><span>•</span><span>Hospital visits और खर्च कभी खत्म नहीं होगा</span></li>
// //                     </ul>
// //                     <p className="mt-4 font-bold text-red-900 bg-red-100 p-2 rounded text-center">👉 क्या आप सच में पूरी जिंदगी दवाइयों पर रहना चाहते हैं?</p>
// //                 </div> */}
// //             </section>

// //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// //                 <div className="overflow-hidden rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#f8fff6_0%,#fffdf7_100%)] shadow-[0_20px_60px_rgba(36,61,40,0.10)]">
// //                     <div className="bg-[linear-gradient(180deg,rgba(34,197,94,0.08)_0%,rgba(255,248,232,0.55)_100%)] px-5 py-4 text-center sm:px-8">
// //                         <h2 className="mx-auto max-w-5xl text-xl font-extrabold leading-tight text-green-900 sm:text-3xl">
// //                             🌿 जानिए आपके शरीर में रोग कैसे हुआ और उसकी असली वजह क्या है — Jivan Darshan NDS किसी भी बीमारी को जड़ से कैसे ठीक करता है?
// //                         </h2>
// //                         <div className="mx-auto mt-2 max-w-4xl space-y-1">
// //                             <p className="text-sm font-medium leading-6 text-stone-600 sm:text-base">
// //                                 अधिकतर दवाई केवल लक्षणों को दबाते हैं… लेकिन सही उपचार तब होता है जब शरीर, मन और जीवनशैली को संतुलित किया जाता है।
// //                             </p>
// //                             <p className="text-[15px] font-bold text-green-800 sm:text-lg">
// //                                 Jivan Darshan NDS आपके शरीर को प्राकृतिक तरीके से डिटॉक्स, संतुलित और मजबूत करता है — बिना किसी दवा या पाउडर के।
// //                             </p>
// //                         </div>
// //                     </div>

// //                     {/* Desktop View */}
// //                     <div className="hidden grid-cols-[1.05fr_1.3fr_1.65fr] bg-[linear-gradient(90deg,#166534_0%,#15803d_50%,#0f766e_100%)] text-white md:grid">
// //                         <div className="px-6 py-3 text-sm font-extrabold uppercase tracking-wide">
// //                             स्वास्थ्य समस्या
// //                         </div>
// //                         <div className="border-l border-white/15 px-6 py-3 text-sm font-extrabold uppercase tracking-wide">
// //                             कारण
// //                         </div>
// //                         <div className="border-l border-white/15 px-6 py-3 text-sm font-extrabold uppercase tracking-wide">
// //                             NDS कैसे मदद करता है
// //                         </div>
// //                     </div>

// //                     {/* Mobile View with Accordion */}
// //                     <div className="md:hidden">
// //                         {detoxInfographicRows.map((row, idx) => (
// //                             <div key={row.issue} className="border-b border-green-100">
// //                                 <button
// //                                     onClick={() => toggleMobileRow(idx)}
// //                                     className="flex w-full items-center justify-between bg-white px-5 py-4 text-left"
// //                                 >
// //                                     <div className="flex items-start gap-3">
// //                                         <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#fef3c7_0%,#dcfce7_100%)] text-xl shadow-inner">
// //                                             {row.badge}
// //                                         </div>
// //                                         <p className="text-sm font-bold leading-5 text-stone-800">
// //                                             {row.issue}
// //                                         </p>
// //                                     </div>
// //                                     {openMobileRows[idx] ? (
// //                                         <ChevronUp size={20} className="text-green-700 shrink-0 ml-2" />
// //                                     ) : (
// //                                         <ChevronDown size={20} className="text-stone-500 shrink-0 ml-2" />
// //                                     )}
// //                                 </button>

// //                                 {openMobileRows[idx] && (
// //                                     <div className="bg-amber-50/30 px-5 py-4 border-t border-green-100">
// //                                         <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-stone-500">
// //                                             कारण
// //                                         </div>
// //                                         <p className="mt-1 text-sm font-medium leading-6 text-stone-700">
// //                                             {row.rootCause}
// //                                         </p>

// //                                         <div className="mt-3 pt-2">
// //                                             <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-green-700">
// //                                                 NDS कैसे मदद करता है
// //                                             </div>
// //                                             <div className="mt-1 text-sm font-medium leading-6 text-stone-800">
// //                                                 <ul className="list-inside list-disc space-y-1">
// //                                                     {row.help.split(',').map((point, pointIdx) => (
// //                                                         <li key={pointIdx}>{point.trim()}</li>
// //                                                     ))}
// //                                                 </ul>
// //                                             </div>
// //                                         </div>
// //                                     </div>
// //                                 )}
// //                             </div>
// //                         ))}
// //                     </div>

// //                     {/* Desktop Rows */}
// //                     <div className="hidden md:block">
// //                         {detoxInfographicRows.map((row) => (
// //                             <div
// //                                 key={row.issue}
// //                                 className="grid grid-cols-1 md:grid-cols-[1.05fr_1.3fr_1.65fr]"
// //                             >
// //                                 <div className="bg-white px-5 py-4 md:px-6">
// //                                     <div className="flex items-start gap-4">
// //                                         <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#fef3c7_0%,#dcfce7_100%)] text-xl shadow-inner">
// //                                             {row.badge}
// //                                         </div>
// //                                         <div>
// //                                             <p className="text-[15px] font-bold leading-6 text-stone-800">
// //                                                 {row.issue}
// //                                             </p>
// //                                         </div>
// //                                     </div>
// //                                 </div>

// //                                 <div className="bg-amber-50/30 px-5 py-4 md:border-l md:border-green-100 md:px-6">
// //                                     <p className="text-sm font-medium leading-6 text-stone-700">
// //                                         {row.rootCause}
// //                                     </p>
// //                                 </div>

// //                                 <div className="bg-green-50/40 px-5 py-4 md:border-l md:border-green-100 md:px-6">
// //                                     <div className="text-sm font-medium leading-6 text-stone-800">
// //                                         <ul className="list-inside list-disc space-y-1">
// //                                             {row.help.split(',').map((point, idx) => (
// //                                                 <li key={idx}>{point.trim()}</li>
// //                                             ))}
// //                                         </ul>
// //                                     </div>
// //                                 </div>
// //                             </div>
// //                         ))}
// //                     </div>

// //                     <div className="bg-[linear-gradient(90deg,#166534_0%,#15803d_55%,#14532d_100%)] px-5 py-6 text-center text-white sm:px-8">
// //                         <p className="text-xl font-extrabold leading-tight sm:text-2xl">
// //                             💥 संक्षेप में:
// //                         </p>
// //                         <p className="mt-2 text-lg font-bold sm:text-xl">
// //                             👉 हम सिर्फ “अच्छा महसूस” नहीं करवाते… हम आपके शरीर को अंदर से रीसेट करते हैं
// //                         </p>
// //                         <p className="mt-2 text-base font-extrabold text-amber-200 sm:text-lg">
// //                             BP Sugar Cholesterol जड़ से समाप्त
// //                         </p>

// //                         <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
// //                             {detoxInfographicTags.map((tag) => (
// //                                 <span
// //                                     key={tag}
// //                                     className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white shadow-sm ring-1 ring-white/20 backdrop-blur-sm sm:text-sm"
// //                                 >
// //                                     ✓ {tag}
// //                                 </span>
// //                             ))}
// //                         </div>

// //                         <div className="mt-6 space-y-2">
// //                             <h4 className="text-lg font-extrabold text-amber-300">
// //                                 🌿 एक ही प्राकृतिक सिस्टम – 360° हीलिंग
// //                             </h4>
// //                             <p className="text-sm font-bold sm:text-base opacity-90">
// //                                 कोई दवा नहीं ❌ कोई पाउडर नहीं ❌ कोई सप्लीमेंट नहीं ❌ कोई जिम/कसरत नहीं ❌ <br className="sm:hidden" />
// //                                 सिर्फ प्राकृतिक भोजन ✔ सही जीवनशैली ✔ सही सोच ✔
// //                             </p>
// //                         </div>

// //                         <div className="mt-6 border-t border-white/10 pt-5">
// //                             <p className="italic text-green-50/80 text-sm sm:text-base">
// //                                 "जब शरीर और मन को सही दिशा मिलती है, तो शरीर खुद ही ठीक होने लगता है।"
// //                             </p>
// //                         </div>
// //                     </div>
// //                 </div>
// //             </section>

// //             {/* Updated Doctor's Opinion Section with Scrolling */}
// //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// //                 <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#fffef8_0%,#f8fff6_100%)] px-5 py-4 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
// //                     <div className="text-center">
// //                         <h2 className="text-xl font-extrabold text-green-900 sm:text-2xl">
// //                             डॉक्टर्स की राय: Jivan Darshan NDS के बारे में क्या कहते हैं एक्सपर्ट्स?
// //                         </h2>
// //                     </div>

// //                     <div className="group relative mt-5">
// //                         <button
// //                             type="button"
// //                             onClick={prevExpertSlide}
// //                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
// //                             aria-label="Previous expert cards"
// //                         >
// //                             <ChevronLeft size={20} />
// //                         </button>

// //                         <button
// //                             type="button"
// //                             onClick={nextExpertSlide}
// //                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
// //                             aria-label="Next expert cards"
// //                         >
// //                             <ChevronRight size={20} />
// //                         </button>

// //                         <div
// //                             id="expert-scroll-container"
// //                             className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto px-2 pb-2 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
// //                         >
// //                             {expertReviews.map((expert, index) => (
// //                                 <article
// //                                     key={expert.name}
// //                                     className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-[28px] border border-green-100 bg-white px-5 pb-6 pt-6 text-center shadow-[0_16px_40px_rgba(36,61,40,0.08)] transition-all duration-300 hover:shadow-[0_20px_50px_rgba(36,61,40,0.12)] sm:w-[calc(50%-8px)] lg:w-[calc(33.33%-11px)]"
// //                                 >
// //                                     <div className="text-lg tracking-[0.22em] text-teal-500">
// //                                         ★★★★★
// //                                     </div>

// //                                     <h3 className="mt-2 text-xl font-bold text-stone-900">
// //                                         {expert.name}
// //                                     </h3>
// //                                     {expert.degree && (
// //                                         <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-400">
// //                                             {expert.degree}
// //                                         </p>
// //                                     )}
// //                                     {expert.clinic && (
// //                                         <p className="mt-1 text-sm font-bold text-green-800">
// //                                             {expert.clinic}
// //                                         </p>
// //                                     )}

// //                                     <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-[linear-gradient(90deg,#f59e0b_0%,#22c55e_100%)]" />

// //                                     <p className="mt-4 text-sm font-semibold leading-7 text-stone-700">
// //                                         {expert.summary}
// //                                     </p>
// //                                 </article>
// //                             ))}
// //                         </div>

// //                         <div className="mt-5 flex items-center justify-center gap-2.5 sm:hidden">
// //                             {expertReviews.map((_, index) => (
// //                                 <button
// //                                     key={index}
// //                                     type="button"
// //                                     onClick={() => {
// //                                         setActiveExpertSlide(index);
// //                                         const container = document.getElementById('expert-scroll-container');
// //                                         if (container) {
// //                                             const cardWidth = container.scrollWidth / expertReviews.length;
// //                                             container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
// //                                         }
// //                                     }}
// //                                     className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeExpertSlide
// //                                         ? "w-6 bg-green-700"
// //                                         : "bg-stone-300 hover:bg-stone-400"
// //                                         }`}
// //                                     aria-label={`Go to expert slide ${index + 1}`}
// //                                 />
// //                             ))}
// //                         </div>
// //                     </div>
// //                 </div>
// //             </section>

// //             {/* Celebrity Followers Section */}
// //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// //                 <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#f8fff6_0%,#fffef8_100%)] px-5 py-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
// //                     <div className="text-center">
// //                         <p className="text-[11px] font-bold tracking-[0.22em] text-green-800 uppercase">
// //                             NDS In Public Life
// //                         </p>
// //                         <h2 className="mt-2 text-2xl font-extrabold leading-tight text-green-950 sm:text-3xl">
// //                             देखिए कौन-कौन NDS lifestyle को follow कर रहा है
// //                         </h2>
// //                         <p className="mx-auto mt-2 max-w-3xl text-sm font-medium leading-7 text-stone-700 sm:text-base">
// //                             बड़े नाम और wellness-focused लोग NDS की natural approach को अपनी routine का हिस्सा बना रहे हैं।
// //                         </p>
// //                     </div>

// //                     <div className="group relative mt-5">
// //                         <button
// //                             type="button"
// //                             onClick={prevCelebritySlide}
// //                             className="animate-blink absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
// //                             aria-label="Previous celebrity cards"
// //                         >
// //                             <ChevronLeft size={20} />
// //                         </button>

// //                         <button
// //                             type="button"
// //                             onClick={nextCelebritySlide}
// //                             className="animate-blink absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
// //                             aria-label="Next celebrity cards"
// //                         >
// //                             <ChevronRight size={20} />
// //                         </button>

// //                         <div
// //                             id="celebrity-scroll-container"
// //                             className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto px-2 pb-2 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
// //                         >
// //                             {ndsCelebrityFollowers.map((person) => (
// //                                 <article
// //                                     key={person.name}
// //                                     className="relative w-[280px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_12px_32px_rgba(36,61,40,0.08)] transition-all duration-300 hover:shadow-[0_14px_45px_rgba(36,61,40,0.1)] sm:w-[calc(50%-8px)] lg:w-[calc(33.33%-11px)]"
// //                                 >
// //                                     <div className="aspect-[16/10] overflow-hidden bg-stone-100">
// //                                         <img
// //                                             src={person.image}
// //                                             alt={person.name}
// //                                             className="h-full w-full object-cover"
// //                                             loading="lazy"
// //                                         />
// //                                     </div>
// //                                     <div className="p-4">
// //                                         <h3 className="text-base font-bold text-green-950">
// //                                             {person.name}
// //                                         </h3>
// //                                         <p className="mt-1 text-sm leading-6 text-stone-700">
// //                                             {person.note}
// //                                         </p>
// //                                     </div>
// //                                 </article>
// //                             ))}
// //                         </div>

// //                         <div className="mt-5 flex items-center justify-center gap-2.5 sm:hidden">
// //                             {ndsCelebrityFollowers.map((_, index) => (
// //                                 <button
// //                                     key={index}
// //                                     type="button"
// //                                     onClick={() => {
// //                                         setActiveCelebritySlide(index);
// //                                         const container = document.getElementById('celebrity-scroll-container');
// //                                         if (container) {
// //                                             const cardWidth = container.scrollWidth / ndsCelebrityFollowers.length;
// //                                             container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
// //                                         }
// //                                     }}
// //                                     className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeCelebritySlide
// //                                         ? "w-6 bg-green-700"
// //                                         : "bg-stone-300 hover:bg-stone-400"
// //                                         }`}
// //                                     aria-label={`Go to celebrity slide ${index + 1}`}
// //                                 />
// //                             ))}
// //                         </div>
// //                     </div>
// //                 </div>
// //             </section>
// //             {/* Miracle Story Section */}
// //             <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
// //                 <div className="rounded-[34px] border border-amber-200 bg-[linear-gradient(135deg,#fff8e7_0%,#ffffff_100%)] p-5 shadow-[0_20px_60px_rgba(120,80,20,0.12)] sm:p-8">
// //                     <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-8">

// //                         <div className="md:w-2/3">
// //                             <p className="inline-flex rounded-full bg-red-100 px-4 py-1.5 text-sm font-extrabold text-red-800 uppercase tracking-wider">
// //                                 🔥 Miracle Story 🔥
// //                             </p>
// //                             <h3 className="mt-3 text-2xl font-extrabold text-stone-900 sm:text-3xl">
// //                                 {miracleStory.title}
// //                             </h3>
// //                             <p className="mt-4 text-base leading-7 font-medium text-stone-700">
// //                                 {miracleStory.story}
// //                             </p>
// //                             <div className="md:w-1/3">
// //                                 <div className="overflow-hidden rounded-2xl shadow-xl">
// //                                     <img
// //                                         src={miracleStory.image}
// //                                         alt={miracleStory.alt}
// //                                         className="h-auto w-full object-cover"
// //                                         loading="lazy"
// //                                     />
// //                                 </div>
// //                             </div>
// //                             <p className="mt-4 text-sm font-bold text-green-800">
// //                                 👉 कोई भी ऑपरेशन या सर्जरी कराने से पहले एक बार NDS का प्राकृतिक तरीका जरूर आजमाएं। आप खुद ही चमत्कार देखेंगे।
// //                             </p>
// //                         </div>

// //                     </div>
// //                 </div>
// //             </section>

// //             {/* YouTube Videos Section */}
// //             <section
// //                 id="testimonials"
// //                 className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8"
// //             >
// //                 <div className="rounded-[32px] border border-green-100 bg-white p-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:p-6">
// //                     <div className="flex items-end justify-between gap-4">
// //                         <div>
// //                             <p className="text-[11px] font-bold tracking-[0.22em] text-green-800 uppercase">
// //                                 Our Top Results
// //                             </p>
// //                             <h2 className="mt-2 text-2xl font-bold text-green-950 sm:text-3xl">
// //                                 सच्ची घटना, नया जीवन
// //                             </h2>
// //                             <p className="mt-2 max-w-3xl text-sm leading-7 font-medium text-stone-800 sm:text-base">
// //                                 ये सिर्फ बातें नहीं हैं. 18 साल से श्री महेंद्र कोराट हजारों लोगों को
// //                                 बिना दवाई बेहतर जीवन की दिशा दिखा चुके हैं. जिनमें से कुछ झलक
// //                                 नीचे है.
// //                             </p>
// //                         </div>
// //                     </div>

// //                     <div className="relative mt-5">
// //                         <button
// //                             type="button"
// //                             onClick={prevSlide}
// //                             className="absolute left-[-8px] top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-md transition hover:bg-green-50 sm:left-[-18px]"
// //                             aria-label="Previous testimonials"
// //                         >
// //                             <ChevronLeft size={18} />
// //                         </button>

// //                         <button
// //                             type="button"
// //                             onClick={nextSlide}
// //                             className="absolute right-[-8px] top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-md transition hover:bg-green-50 sm:right-[-18px]"
// //                             aria-label="Next testimonials"
// //                         >
// //                             <ChevronRight size={18} />
// //                         </button>

// //                         <div className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto px-2 pb-4 snap-x snap-mandatory sm:px-0 lg:justify-center">
// //                             {visibleSlides.map((slide, index) => {
// //                                 const videoEmbed = getVideoEmbed(slide.youtubeUrl, false);
// //                                 return (
// //                                     <article
// //                                         key={`${slide.id}-${index}`}
// //                                         className="relative w-[85vw] shrink-0 snap-center overflow-hidden rounded-[26px] border border-stone-200 bg-stone-50 shadow-sm sm:w-[340px] lg:w-[31%]"
// //                                     >
// //                                         <div className="relative aspect-[4/5] overflow-hidden bg-stone-950">
// //                                             {videoEmbed?.type === "iframe" ? (
// //                                                 <iframe
// //                                                     className="h-full w-full"
// //                                                     src={videoEmbed.src}
// //                                                     title={slide.title}
// //                                                     allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
// //                                                     allowFullScreen
// //                                                 />
// //                                             ) : videoEmbed?.type === "video" ? (
// //                                                 <video
// //                                                     className="h-full w-full object-cover"
// //                                                     controls
// //                                                     playsInline
// //                                                     preload="metadata"
// //                                                     src={videoEmbed.src}
// //                                                 />
// //                                             ) : (
// //                                                 <div className="flex h-full items-center justify-center text-white">
// //                                                     <CirclePlay size={42} className="text-amber-300" />
// //                                                 </div>
// //                                             )}
// //                                             <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2 justify-start">
// //                                                 <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-green-900 shadow-sm">
// //                                                     <CirclePlay size={14} />
// //                                                     {/* <span>
// //                                                         Video Testimonial
// //                                                     </span> */}
// //                                                 </span>
// //                                             </div>
// //                                         </div>

// //                                         <div className="p-4">
// //                                             <h3 className="text-lg font-bold text-stone-900">
// //                                                 {slide.title}
// //                                             </h3>
// //                                             <p className="mt-2 text-sm leading-6 text-stone-600">
// //                                                 {slide.subtitle}
// //                                             </p>
// //                                         </div>
// //                                     </article>
// //                                 );
// //                             })}
// //                         </div>
// //                     </div>
// //                 </div>
// //             </section>

// //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// //                 <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#fffef8_0%,#f8fff6_100%)] px-4 py-4 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
// //                     <div className="mb-4 text-center">
// //                         <h2 className="text-xl font-extrabold text-green-900 sm:text-3xl">
// //                             Jivan Darshan NDS के बेहतरीन परिणाम
// //                         </h2>
// //                         <p className="mt-1 text-sm font-semibold text-stone-500">
// //                             देखिए कैसे लोग हमारे प्राकृतिक सिस्टम से अपना जीवन बदल रहे हैं
// //                         </p>
// //                     </div>

// //                     <div className="group relative">
// //                         <button
// //                             type="button"
// //                             onClick={prevWhatsappSlide}
// //                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
// //                             aria-label="Previous screenshots"
// //                         >
// //                             <ChevronLeft size={20} />
// //                         </button>

// //                         <button
// //                             type="button"
// //                             onClick={nextWhatsappSlide}
// //                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50 hover:scale-105 active:scale-95"
// //                             aria-label="Next screenshots"
// //                         >
// //                             <ChevronRight size={20} />
// //                         </button>

// //                         <div
// //                             id="whatsapp-scroll-container"
// //                             className="scrollbar-hide flex items-stretch gap-3 overflow-x-auto px-2 pb-4 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
// //                         >
// //                             {whatsappChatScreens.map((card, index) => (
// //                                 <article
// //                                     key={`${card.image}-${index}`}
// //                                     className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_10px_30px_rgba(36,61,40,0.06)] transition-all duration-300 hover:shadow-[0_14px_45px_rgba(36,61,40,0.1)] sm:w-[calc(33.33%-11px)] lg:w-[calc(20%-13px)]"
// //                                 >
// //                                     <div className="bg-[linear-gradient(180deg,#f4fbf4_0%,#ffffff_100%)] p-2.5">
// //                                         <div className="overflow-hidden rounded-[18px] border border-green-100 bg-white">
// //                                             <img
// //                                                 src={card.image}
// //                                                 alt={card.title}
// //                                                 className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
// //                                                 loading="lazy"
// //                                             />
// //                                         </div>
// //                                     </div>
// //                                 </article>
// //                             ))}
// //                         </div>

// //                         <div className="mt-4 flex items-center justify-center gap-2.5 sm:hidden">
// //                             {whatsappChatScreens.map((_, index) => (
// //                                 <button
// //                                     key={index}
// //                                     type="button"
// //                                     onClick={() => {
// //                                         setActiveWhatsappSlide(index);
// //                                         const container = document.getElementById('whatsapp-scroll-container');
// //                                         if (container) {
// //                                             const cardWidth = container.scrollWidth / whatsappChatScreens.length;
// //                                             container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
// //                                         }
// //                                     }}
// //                                     className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeWhatsappSlide
// //                                         ? "w-6 bg-green-700"
// //                                         : "bg-stone-300 hover:bg-stone-400"
// //                                         }`}
// //                                     aria-label={`Go to screenshot ${index + 1}`}
// //                                 />
// //                             ))}
// //                         </div>
// //                     </div>
// //                 </div>
// //             </section>

// //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// //                 <div className="rounded-[26px] border border-blue-100 bg-[linear-gradient(180deg,#f8fbff_0%,#ffffff_100%)] p-4 shadow-[0_18px_60px_rgba(27,63,110,0.08)] sm:p-5">
// //                     <div className="flex flex-wrap items-center justify-between gap-3">
// //                         <div>
// //                             {/* <p className="text-[11px] font-bold tracking-[0.2em] text-blue-700 uppercase">
// //                                 Global Reach
// //                             </p> */}
// //                             <h3 className="mt-1 text-xl font-extrabold text-stone-900 sm:text-2xl">
// //                                 सिर्फ India में नहीं, दूसरे देशों में भी लोग NDS follow कर रहे हैं
// //                             </h3>
// //                         </div>
// //                     </div>

// //                     <div className="group relative mt-4">
// //                         <button
// //                             type="button"
// //                             onClick={prevGlobalSlide}
// //                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-blue-200 bg-white/95 text-blue-900 shadow-lg transition hover:bg-blue-50 hover:scale-105 active:scale-95"
// //                             aria-label="Previous global cards"
// //                         >
// //                             <ChevronLeft size={20} />
// //                         </button>

// //                         <button
// //                             type="button"
// //                             onClick={nextGlobalSlide}
// //                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-blue-200 bg-white/95 text-blue-900 shadow-lg transition hover:bg-blue-50 hover:scale-105 active:scale-95"
// //                             aria-label="Next global cards"
// //                         >
// //                             <ChevronRight size={20} />
// //                         </button>

// //                         <div
// //                             id="global-scroll-container"
// //                             className="scrollbar-hide flex items-stretch gap-3 overflow-x-auto px-2 pb-2 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
// //                         >
// //                             {internationalNdsClients.map((client) => (
// //                                 <article
// //                                     key={client.country}
// //                                     className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm transition-all duration-300 hover:shadow-md sm:w-[calc(50%-8px)] lg:w-[calc(33.33%-11px)]"
// //                                 >
// //                                     <div className="aspect-[16/10] overflow-hidden bg-white flex items-center justify-center p-2 border-b border-blue-50">
// //                                         <img
// //                                             src={client.image}
// //                                             alt={client.title}
// //                                             className="h-full w-full object-contain"
// //                                             loading="lazy"
// //                                         />
// //                                     </div>
// //                                     <div className="p-4">
// //                                         <p className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold tracking-[0.12em] text-blue-800 uppercase">
// //                                             {client.country}
// //                                         </p>
// //                                         <h4 className="mt-2 text-base font-bold text-stone-900">
// //                                             {client.title}
// //                                         </h4>
// //                                         <p className="mt-1 text-sm leading-6 text-stone-600">
// //                                             {client.line}
// //                                         </p>
// //                                     </div>
// //                                 </article>
// //                             ))}
// //                         </div>

// //                         <div className="mt-4 flex items-center justify-center gap-2.5 sm:hidden">
// //                             {internationalNdsClients.map((_, index) => (
// //                                 <button
// //                                     key={index}
// //                                     type="button"
// //                                     onClick={() => {
// //                                         setActiveGlobalSlide(index);
// //                                         const container = document.getElementById('global-scroll-container');
// //                                         if (container) {
// //                                             const cardWidth = container.scrollWidth / internationalNdsClients.length;
// //                                             container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
// //                                         }
// //                                     }}
// //                                     className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${index === activeGlobalSlide
// //                                         ? "w-6 bg-blue-700"
// //                                         : "bg-stone-300 hover:bg-stone-400"
// //                                         }`}
// //                                     aria-label={`Go to global slide ${index + 1}`}
// //                                 />
// //                             ))}
// //                         </div>
// //                     </div>
// //                 </div>
// //             </section>

// //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// //                 <div className="mt-6 rounded-[24px] bg-green-50 border border-green-200 p-6 max-w-2xl mx-auto">
// //                     <p className="text-center text-lg font-bold text-green-800">🌿 NDS समझ तो लीजिए, पूरे जीवन का साथ मिल जाएगा</p>
// //                     <p className="mt-2 text-center text-sm font-bold text-stone-700">
// //                         ₹9 waste नहीं होंगे — कम से कम ₹200 का Free Natural Report और ₹1239 की NDS (बी. वी. चौहान) बुक तो Free मिलेगी ही...
// //                     </p>
// //                     <p className="mt-4 text-center text-base font-bold text-green-900">👉 अपनी Health के लिए आज ही पहला कदम बढ़ाएं!</p>
// //                 </div>

// //                 <div className="mt-6 flex justify-center">
// //                     <button
// //                         type="button"
// //                         onClick={openRegisterModal}
// //                         className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-8 py-3 text-white shadow-[0_14px_28px_rgba(22,101,52,0.24)] transition hover:bg-green-900"
// //                     >
// //                         <span className="text-[15px] font-bold">👉 ₹9 में NDS से जुड़ें</span>
// //                         <span className="text-xs font-medium mt-0.5 opacity-90">👉 LIVE Detox Workshop Join करें</span>
// //                     </button>
// //                 </div>
// //             </section>

// //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// //                 <div className="text-center mb-4">
// //                     <h2 className="text-2xl font-extrabold text-stone-900 sm:text-4xl">
// //                         Key Health Benefits
// //                     </h2>
// //                     <p className="mt-1 text-sm font-medium text-stone-500">
// //                         Jivan Darshan NDS आपके शरीर के लिए क्यों जरूरी है?
// //                     </p>
// //                 </div>

// //                 <div className="group relative px-2 sm:px-4">
// //                     <button
// //                         type="button"
// //                         onClick={prevBenefitSlide}
// //                         className="absolute left-[-10px] top-1/2 z-20 flex h-10 w-10 -translate-y-25 items-center justify-center rounded-full border border-stone-100 bg-white text-stone-600 shadow-xl transition hover:bg-stone-50 hover:text-stone-900 sm:left-[-15px]"
// //                         aria-label="Previous benefits"
// //                     >
// //                         <ChevronLeft size={20} />
// //                     </button>

// //                     <button
// //                         type="button"
// //                         onClick={nextBenefitSlide}
// //                         className="absolute right-[-10px] top-1/2 z-20 flex h-10 w-10 -translate-y-25 items-center justify-center rounded-full border border-stone-100 bg-white text-stone-600 shadow-xl transition hover:bg-stone-50 hover:text-stone-900 sm:right-[-15px]"
// //                         aria-label="Next benefits"
// //                     >
// //                         <ChevronRight size={20} />
// //                     </button>

// //                     <div
// //                         id="benefit-scroll-container"
// //                         className="scrollbar-hide flex items-stretch gap-4 overflow-x-auto pb-4 snap-x snap-mandatory lg:gap-4 lg:overflow-x-hidden"
// //                     >
// //                         {keyBenefitData.map((card, index) => (
// //                             <article
// //                                 key={`benefit-${index}`}
// //                                 className="relative w-[85vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-3xl border border-stone-100 bg-white shadow-lg transition-all duration-500 hover:shadow-xl sm:w-[320px] lg:w-[calc(25%-12px)]"
// //                             >
// //                                 <div className="aspect-square overflow-hidden bg-stone-50 sm:aspect-[4/5] lg:aspect-square">
// //                                     <img
// //                                         src={card.image}
// //                                         alt={card.title}
// //                                         className="h-full w-full object-contain transition-transform duration-700 hover:scale-105"
// //                                         loading="lazy"
// //                                     />
// //                                 </div>
// //                                 <div className="p-3 bg-white">
// //                                     <p className="text-center text-xs font-bold leading-5 text-teal-800 uppercase tracking-wide sm:text-sm lg:text-xs">
// //                                         {card.title}
// //                                     </p>
// //                                 </div>
// //                             </article>
// //                         ))}
// //                     </div>

// //                     <div className="mt-6 flex items-center justify-center gap-2">
// //                         {keyBenefitData.map((_, index) => (
// //                             <button
// //                                 key={index}
// //                                 type="button"
// //                                 onClick={() => {
// //                                     setActiveBenefitSlide(index);
// //                                     const container = document.getElementById('benefit-scroll-container');
// //                                     if (container) {
// //                                         const cardWidth = container.scrollWidth / keyBenefitData.length;
// //                                         container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
// //                                     }
// //                                 }}
// //                                 className={`h-2.5 rounded-full transition-all duration-300 ${index === activeBenefitSlide
// //                                     ? "w-6 bg-teal-600"
// //                                     : "w-2.5 bg-stone-200 hover:bg-stone-300"
// //                                     }`}
// //                                 aria-label={`Go to slide ${index + 1}`}
// //                             />
// //                         ))}
// //                     </div>

// //                     <div className="mt-8 flex justify-center">
// //                         <button
// //                             type="button"
// //                             onClick={openRegisterModal}
// //                             className="inline-flex items-center justify-center rounded-full bg-green-800 px-8 py-3 text-sm font-extrabold text-white shadow-xl transition hover:bg-green-900 hover:scale-105 active:scale-95"
// //                         >
// //                             Start Your Healing Journey
// //                         </button>
// //                     </div>
// //                 </div>
// //             </section>

// //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// //                 <div className="mx-auto max-w-4xl rounded-[32px] border border-green-100 bg-white p-5 shadow-[0_18px_60px_rgba(36,61,40,0.06)] sm:p-6">
// //                     <div className="text-center">
// //                         <h2 className="text-2xl font-bold text-green-950 sm:text-3xl italic">
// //                             ❓ FAQ - आपके सवाल, हमारे जवाब
// //                         </h2>
// //                     </div>
// //                     <div className="mt-5 space-y-3">
// //                         {faqs.map((faq, index) => (
// //                             <div
// //                                 key={index}
// //                                 className={`overflow-hidden rounded-2xl border transition-all duration-300 ${openFaqIndex === index ? "border-green-200 bg-green-50/50 shadow-sm" : "border-stone-100 bg-white hover:border-green-100"}`}
// //                             >
// //                                 <button
// //                                     type="button"
// //                                     onClick={() => toggleFaq(index)}
// //                                     className="flex w-full items-center justify-between p-4 text-left"
// //                                 >
// //                                     <span className="text-sm font-semibold text-stone-900 pr-3">
// //                                         {faq.question}
// //                                     </span>
// //                                     {openFaqIndex === index ? (
// //                                         <Minus className="shrink-0 text-green-600" size={18} />
// //                                     ) : (
// //                                         <Plus className="shrink-0 text-stone-400" size={18} />
// //                                     )}
// //                                 </button>
// //                                 <div
// //                                     className={`px-4 pb-4 transition-all duration-300 ease-in-out ${openFaqIndex === index ? "block opacity-100" : "hidden opacity-0"}`}
// //                                 >
// //                                     <p className="text-sm leading-6 text-stone-600">
// //                                         {faq.answer}
// //                                     </p>
// //                                 </div>
// //                             </div>
// //                         ))}
// //                     </div>
// //                 </div>
// //             </section>

// //             <section
// //                 id="register"
// //                 className="mx-auto max-w-7xl px-4 py-2 pb-8 sm:px-6 lg:px-8"
// //             >
// //                 {/* <div className="rounded-[34px] border border-amber-200 bg-[linear-gradient(180deg,#fff8e8_0%,#ffffff_100%)] px-4 py-4 shadow-[0_18px_60px_rgba(140,100,20,0.10)] sm:px-6 sm:py-5">
// //                     <div className="mt-3 grid gap-3 md:grid-cols-3">
// //                         {trustPoints.map((point) => (
// //                             <div
// //                                 key={point}
// //                                 className="rounded-3xl border border-white bg-white px-4 py-3 shadow-sm"
// //                             >
// //                                 <ShieldCheck className="text-green-700" size={18} />
// //                                 <p className="mt-2 text-sm leading-6 text-stone-700">{point}</p>
// //                             </div>
// //                         ))}
// //                     </div> */}

// //                 <div className="mt-4 rounded-[28px] bg-green-950 px-5 py-5 text-white sm:px-6 sm:py-6">
// //                     <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
// //                         <div>
// //                             <h3 className="text-xl font-bold sm:text-2xl">
// //                                 आज सिर्फ ₹9 में अपनी सीट Secure करें
// //                             </h3>
// //                             <p className="mt-2 max-w-2xl text-sm leading-6 text-green-50/85 sm:text-base">
// //                                 जो पैसे आप दवाओं और बार-बार के खर्च में लगाते हैं, उन्हें
// //                                 बचाइए. सिर्फ ₹9 की workshop में जुड़िए और अपने शरीर, अपनी
// //                                 health और अपनी सही दिशा के बारे में बहुत कुछ जानिए.
// //                             </p>
// //                         </div>

// //                         <div className="flex flex-col gap-2 sm:min-w-[250px]">
// //                             <button
// //                                 type="button"
// //                                 onClick={openRegisterModal}
// //                                 className="inline-flex items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-bold text-green-950 transition hover:bg-green-50"
// //                             >
// //                                 ₹9 में अभी सीट बुक करें
// //                             </button>
// //                         </div>
// //                     </div>
// //                 </div>
// //                 {/* </div> */}
// //             </section>

// //             <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
// //                 <div className="rounded-[34px] border border-green-100 bg-white px-4 py-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-6 sm:py-5">
// //                     <h2 className="text-xl font-bold text-green-950 sm:text-2xl">
// //                         Contact Us
// //                     </h2>
// //                     <p className="mt-1 text-sm leading-6 text-stone-700 sm:text-base">
// //                         अगर आपको workshop, registration या health guidance के बारे में कुछ
// //                         पूछना हो, तो हमसे सीधे जुड़ें.
// //                     </p>

// //                     <div className="mt-3 grid gap-3 md:grid-cols-2 mb-10">
// //                         <div className="rounded-3xl border border-amber-100 bg-amber-50 px-4 py-3">
// //                             <p className="text-xs font-extrabold tracking-[0.18em] text-amber-800 uppercase">
// //                                 Mobile Number
// //                             </p>
// //                             <p className="mt-1 flex items-center gap-2 text-base font-bold text-stone-900 sm:text-lg">
// //                                 <Phone size={16} className="text-amber-800" />
// //                                 +91 98248 78118
// //                             </p>
// //                         </div>

// //                         <div className="rounded-3xl border border-green-100 bg-green-50 px-4 py-3">
// //                             <p className="text-xs font-extrabold tracking-[0.18em] text-green-800 uppercase">
// //                                 Address
// //                             </p>
// //                             <p className="mt-1 text-sm leading-6 font-bold text-stone-900 sm:text-base">
// //                                 Surat, Gujarat
// //                                 <br />
// //                                 पहली मंज़िल, ईश्वरकृपा सोसाइटी, बॉम्बे मार्केट–पुणागाम रोड,
// //                                 त्रिकमनगर-2, लक्ष्मी कृपा सोसाइटी, वराछा, सूरत, गुजरात 395010
// //                             </p>
// //                         </div>
// //                     </div>
// //                 </div>
// //             </section>

// //             {/* Sticky Bottom CTA - clean without white line */}
// //             <div className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-white via-white to-white/95 p-3 pb-4 sm:pb-3 flex justify-center shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
// //                 <button
// //                     type="button"
// //                     onClick={openRegisterModal}
// //                     className="flex w-full max-w-[90vw] sm:max-w-sm flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white shadow-lg transition hover:bg-green-900"
// //                 >
// //                     <span className="text-[15px] font-bold">👉 ₹9 में अभी खुद के डॉक्टर खुद बनें</span>
// //                     <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 दवाइयों पर खर्च बंद करने की दिशा शुरू करें</span>
// //                 </button>
// //             </div>

// //             {showRegisterModal && (
// //                 <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
// //                     <button
// //                         type="button"
// //                         aria-label="Close register form"
// //                         onClick={closeRegisterModal}
// //                         className="absolute inset-0 bg-black/60"
// //                     />

// //                     <div className="relative z-[1] w-full max-w-md overflow-hidden rounded-[28px] border border-amber-100 bg-white shadow-2xl">
// //                         <div className="flex items-center justify-between bg-green-950 px-5 py-4 text-white">
// //                             <div>
// //                                 <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-100">
// //                                     Register First
// //                                 </p>
// //                                 <h3 className="mt-1 text-xl font-bold">
// //                                     Payment se pehle details bhariye
// //                                 </h3>
// //                             </div>
// //                             <button
// //                                 type="button"
// //                                 onClick={closeRegisterModal}
// //                                 className="rounded-full p-2 transition hover:bg-white/10"
// //                             >
// //                                 <X size={18} />
// //                             </button>
// //                         </div>

// //                         <form
// //                             onSubmit={handleRegisterSubmit}
// //                             className="space-y-4 px-5 py-5 sm:px-6 sm:py-6"
// //                         >
// //                             <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-stone-700">
// //                                 Details save hote hi payment gateway load hogi aur aap payment complete kar sakenge.
// //                             </div>

// //                             <div>
// //                                 <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
// //                                     Full Name
// //                                 </label>
// //                                 <input
// //                                     type="text"
// //                                     name="firstName"
// //                                     value={registerForm.firstName}
// //                                     onChange={handleRegisterInputChange}
// //                                     placeholder="Apna naam likhiye"
// //                                     disabled={isProcessing}
// //                                     required
// //                                     className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
// //                                 />
// //                             </div>

// //                             <div>
// //                                 <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
// //                                     Mobile Number
// //                                 </label>
// //                                 <input
// //                                     type="tel"
// //                                     name="phone"
// //                                     value={registerForm.phone}
// //                                     onChange={handleRegisterInputChange}
// //                                     placeholder="10 digit mobile number"
// //                                     disabled={isProcessing}
// //                                     required
// //                                     className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
// //                                 />
// //                             </div>

// //                             <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-900">
// //                                 {effectiveTitle}
// //                                 <div className="mt-1 font-bold">
// //                                     Fee: {effectivePrice > 0 ? `Rs. ${effectivePrice}` : "Free"}
// //                                 </div>
// //                             </div>

// //                             <button
// //                                 type="submit"
// //                                 disabled={isProcessing}
// //                                 className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-800 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-70"
// //                             >
// //                                 {isProcessing ? (
// //                                     <>
// //                                         <Loader2 size={18} className="animate-spin" />
// //                                         Processing...
// //                                     </>
// //                                 ) : (
// //                                     effectivePrice > 0 ? "Register & Pay Now" : "Register Now"
// //                                 )}
// //                             </button>
// //                         </form>
// //                     </div>
// //                 </div>
// //             )}
// //         </div>
// //     );
// // };

// // export default SessionCourse;