import React, { useEffect, useMemo, useState } from "react";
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
    CheckCircle,
    Plus,
    Minus,
    AlertCircle,
    ChevronDown,
    ChevronUp,
    FileText,
    Users,
    Smartphone,
    Video,
    Award
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import { Helmet } from "react-helmet-async";

const DEFAULT_VIDEO_URL =
    "https://cdn.shopify.com/videos/c/o/v/dac6b7f2cdea40a3953973e3954745be.mp4";
const DEFAULT_VIDEO_POSTER_URL = "";
const DEFAULT_ABOUT_URL = "/about";
const YOUTUBE_REGEX =
    /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtu\.be\/)([\w-]{6,})/i;

// Course Benefits in Hindi
const benefitPoints = [
    "घर बैठे NDS Natural Health Report निकालना सीखें",
    "अपनी सेहत की सही स्थिति समझने की क्षमता",
    "परिवार के सदस्यों के लिए भी उपयोगी",
    "लाइव सेशन में महेंद्र सर से सीधे सवाल पूछने का मौका",
    "बिना डॉक्टर के चक्कर लगाए सेहत को समझें",
];

// Bonus Items
const bonusItems = [
    "₹500 का FREE Health Consultation - महेंद्र सर से सीधे बात करें!",
    "₹2000 का NDS Natural Health Report - बिल्कुल FREE",
    "₹8000 के 4 परिवार सदस्यों के रिपोर्ट - बिल्कुल FREE",
    "₹100 की FREE Jivan Darshan NDS सेंटर विजिट + सेंटर पर FREE BMI रिपोर्ट!",
    "FREE मोबाइल एप एक्सेस",
    "FREE NDS ई-बुक्स का कलेक्शन",
];

const trustPoints = [
    "यह कोर्स सिर्फ जानकारी नहीं देता, बल्कि खुद रिपोर्ट निकालने की स्किल सिखाता है",
    "घर बैठे सीखने की सुविधा - समय और पैसे की बचत",
    "लाइव सेशन में प्रैक्टिकल गाइडेंस के साथ आत्मविश्वास बढ़ता है",
];

const keyBenefits = [
    "🎁 FREE Health Consultation (₹500) - महेंद्र सर से सीधे बात करें!",
    "🏠 घर बैठे खुद अपनी Free NDS Natural Health Report बनाएं!",
    "👨‍👩‍👧‍👦 4 परिवार सदस्यों के रिपोर्ट बिल्कुल FREE!",
    "📱 मोबाइल एप्लिकेशन एक्सेस - कभी भी रिपोर्ट बनाएं!",
    "🎥 45 मिनट लाइव वर्कशॉप - सीधे सवाल करें!",
    "🏥 ₹100 की FREE Jivan Darshan NDS सेंटर विजिट + सेंटर पर FREE BMI रिपोर्ट",
    "📚 FREE NDS ई-बुक्स - ज्ञानवर्धक सामग्री!",
];

const whatYouWillLearn = [
    "NDS Natural Health Report घर बैठे कैसे निकालें?",
    "रिपोर्ट को पढ़ने और समझने का आसान तरीका",
    "Natural Panchkarma से शरीर को डिटॉक्स करने के तरीके",
    "आपकी सेहत से जुड़े संकेतों को पहचानना",
    "आपके रिपोर्ट के अनुसार सरल जीवनशैली मार्गदर्शन",
    "FREE Health Consultation में महेंद्र सर से सीधे बात करना",
    "लाइव सेशन में सीधे अपने प्रश्न पूछना",
];

const courseFeatures = [
    {
        icon: <HeartPulse size={24} />,
        title: "FREE Health Consultation",
        description: "₹500 का FREE कंसल्टेशन - महेंद्र कोराट सर से सीधे अपनी सेहत पर बात करें"
    },
    {
        icon: <FileText size={24} />,
        title: "खुद रिपोर्ट बनाना सीखें",
        description: "घर बैठे NDS Natural Health Report निकालने और Natural Panchkarma के सिद्धांत सीखें"
    },
    {
        icon: <Users size={24} />,
        title: "परिवार के लिए उपयोगी",
        description: "4 परिवार सदस्यों के रिपोर्ट FREE में बना सकेंगे"
    },
    {
        icon: <Smartphone size={24} />,
        title: "एप एक्सेस FREE",
        description: "मोबाइल एप्लिकेशन से कभी भी रिपोर्ट बनाएं"
    },
    {
        icon: <Video size={24} />,
        title: "लाइव लर्निंग",
        description: "45 मिनट का LIVE सेशन, सीधे सवाल पूछने का मौका"
    }
];

// Testimonial Slides (same as before)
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

// WhatsApp Chat Screens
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
];

// Expert Reviews
const expertReviews = [
    {
        name: "डॉ. श्री शंकर होतचंदानी",
        degree: "[MBBS.MD.Medicine, Dean, Baroda University]",
        summary: '"NDS(New Diet System) और नेचुरल पंचकर्मा किसी भी पैथी या दवा से बेहतर तरीका है। अस्पतालों में पैसा बर्बाद करने के बजाय इसे एक बार आजमाएं। एक मुलाकात, जीवनभर का साथ — यही NDS का सच है।"',
    },
    {
        name: "डॉ. वाधवाणी, जेतपुर",
        degree: "[M.D.Physician]",
        summary: '"डिटॉक्सिफिकेशन और मेटाबॉलिज्म बढ़ाने के लिए उत्कृष्ट। मेरे मरीजों को लगातार वजन घटाने और अंगों के स्वास्थ्य में सुधार देखने को मिला। अत्यधिक अनुशंसित।"',
    },
    {
        name: "डॉ. सुरेजा वी. जे., जूनागढ़",
        degree: "[स्त्री रोग विशेषज्ञ (गायनेकोलॉजिस्ट)]",
        summary: '"महिलाओं से जुड़ी समस्याओं जैसे PCOS, अनियमित पीरियड्स, हार्मोन असंतुलन और वजन बढ़ना में इस सिस्टम से अच्छे परिणाम देखने को मिले हैं।"',
    },
];

// Celebrity Followers
const ndsCelebrityFollowers = [
    {
        name: "Savjibhai Dholakia",
        note: "सूरत के डायमंड किंग और प्रसिद्ध व्यवसायी। अपनी अत्यधिक व्यस्त दिनचर्या के बावजूद ये NDS की प्राकृतिक जीवनशैली अपनाकर समाज को स्वस्थ और निरोगी रहने के लिए प्रेरित कर रहे हैं।",
        image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/BD5A3746.jpg?v=1776857555",
    },
    {
        name: "Radhanath Swami",
        note: "लाखों लोगों के प्रेरणास्रोत राधानाथ स्वामी जी भी सात्विक आहार और NDS के नियमों का समर्थन करते हैं।",
        image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/thumbnail_16.9_size_1_2.png?v=1776857554",
    },
    {
        name: "Mukesh Khanna",
        note: "'शक्तिमान' और 'भीष्म पितामह' के रूप में मशहूर दिग्गज अभिनेता। ये अपनी फिटनेस का राज प्राकृतिक जीवनशैली को मानते हैं।",
        image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/muk.png?v=1776857606",
    },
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
        issue: "Natural तरीके से Metabolism Boost करें और Weight Loss (वजन घटाना)",
        badge: "⚖️",
        rootCause: "धीमा मेटाबॉलिज्म, हार्मोन असंतुलन और गलत खाने की आदतें",
        help: "मेटाबॉलिज्म को प्राकृतिक रूप से सुधारता है, शरीर तेजी से अतिरिक्त फैट को बर्न करने लगता है, बिना क्रैश डाइट या जिम के वजन कम होता है",
    },
    {
        issue: "त्वचा की समस्याएँ, समय से पहले बुढ़ापा और बालों का झड़ना",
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
        issue: "माइग्रेन, तनाव, चिंता, मानसिक असंतुलन और नशा मुक्ति",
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
        issue: "जोड़ों का दर्द, घुटने का दर्द, सायटिका, गर्दन व कमर दर्द, सूजन, स्लिप डिस्क और सर्वाइकल देखभाल",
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

const miracleStory = {
    title: "डॉक्टर ने कह दिया था — 6 महीने से ज़्यादा नहीं",
    story: "",
    image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/WhatsApp_Image_2026-04-22_at_14.20.14_1.jpg?v=1776855977",
    alt: "Miracle Story - NDS Success"
};

// International Clients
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

const faqs = [
    {
        question: "1. यह कोर्स क्या है?",
        answer: "यह एक प्रैक्टिकल लर्निंग कोर्स है जिसमें आप घर बैठे NDS Natural Health Report निकालना और समझना सीखेंगे।"
    },
    {
        question: "2. FREE Health Consultation में क्या मिलेगा?",
        answer: "₹500 का FREE कंसल्टेशन मिलेगा जिसमें आप महेंद्र कोराट सर से सीधे अपनी सेहत से जुड़े सवाल पूछ सकते हैं और सही मार्गदर्शन प्राप्त कर सकते हैं।"
    },
    {
        question: "3. कोर्स में क्या-क्या मिलेगा?",
        answer: "₹500 का FREE Health Consultation, ₹2000 का FREE NDS Natural Health Report, 4 परिवार सदस्यों के FREE रिपोर्ट (₹8000 वैल्यू), फ्री एप एक्सेस, 45 मिनट लाइव वर्कशॉप, फ्री Jivan Darshan NDS सेंटर विजिट + BMI रिपोर्ट, और FREE NDS ई-बुक्स।"
    },
    {
        question: "4. यह कोर्स कितने समय का है?",
        answer: "कोर्स में 45 मिनट का लाइव वर्कशॉप सेशन होता है, जिसके बाद आप एप के माध्यम से कभी भी रिपोर्ट बना सकते हैं।"
    },
    {
        question: "5. क्या मैं घर बैठे जॉइन कर सकता/सकती हूँ?",
        answer: "जी हाँ, यह पूरी तरह ऑनलाइन कोर्स है। आप मोबाइल या लैपटॉप से घर बैठे जॉइन कर सकते हैं।"
    },
    {
        question: "6. परिवार के सदस्यों के रिपोर्ट कैसे बनाएंगे?",
        answer: "कोर्स के बाद आपको एप एक्सेस मिलेगा, जिससे आप परिवार के 4 सदस्यों के FREE रिपोर्ट बना सकते हैं।"
    },
    {
        question: "7. क्या लाइव सेशन में सवाल पूछ सकते हैं?",
        answer: "हाँ, 45 मिनट के लाइव सेशन में आप महेंद्र सर से सीधे अपने प्रश्न पूछ सकते हैं।"
    },
    {
        question: "8. FREE Health Consultation कैसे मिलेगा?",
        answer: "कोर्स जॉइन करने के बाद आपको कंसल्टेशन के लिए स्लॉट बुक करने की जानकारी मिल जाएगी।"
    },
    {
        question: "9. क्या यह कोर्स शुरुआती लोगों के लिए है?",
        answer: "हाँ, यह कोर्स बिल्कुल सरल और आसान भाषा में है। किसी भी पूर्व जानकारी की आवश्यकता नहीं है।"
    },
    {
        question: "10. सेंटर विजिट कहाँ कर सकते हैं?",
        answer: "हमारे सूरत में 2 सेंटर हैं - अडाजन और वराछा। आप FREE में विजिट कर FREE BMI रिपोर्ट प्राप्त कर सकते हैं।"
    }
];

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

const ReportCourse = () => {
    const location = useLocation();
    const [activeSlide, setActiveSlide] = useState(0);
    const [activeWhatsappSlide, setActiveWhatsappSlide] = useState(0);
    const [activeCelebritySlide, setActiveCelebritySlide] = useState(0);
    const [activeGlobalSlide, setActiveGlobalSlide] = useState(0);
    const [activeExpertSlide, setActiveExpertSlide] = useState(0);
    const [activeFeatureSlide, setActiveFeatureSlide] = useState(0);
    const [showRegisterModal, setShowRegisterModal] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showIntroVideo, setShowIntroVideo] = useState(false);
    const [openFaqIndex, setOpenFaqIndex] = useState(null);
    const [openMobileRows, setOpenMobileRows] = useState({});
    const [sessionInfo, setSessionInfo] = useState(null);
    const partialLeadTimerRef = React.useRef(null);
    const [registerForm, setRegisterForm] = useState({
        firstName: "",
        phone: "",
    });

    // Fetch dynamic session date/time from admin
    useEffect(() => {
        const fetchSessionInfo = async () => {
            try {
                const { data } = await api.get('/site/session-course-title?page=report-course');
                if (data?.success && data?.data) {
                    setSessionInfo(data.data);
                }
            } catch (_) {
                // fallback to hardcoded if API fails
            }
        };
        fetchSessionInfo();
    }, []);

    // Format session date nicely: "6 May, 7 PM to 7:45 PM"
    const sessionDateLabel = useMemo(() => {
        if (!sessionInfo) return '20 May, 7 PM to 7:45 PM';
        const d = new Date(sessionInfo.date);
        const day = d.getDate();
        const month = d.toLocaleString('en-IN', { month: 'long' });
        const start = sessionInfo.startTime || '7 PM';
        const end = sessionInfo.endTime || '7:45 PM';
        return `${day} ${month}, ${start} to ${end}`;
    }, [sessionInfo]);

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
    const videoPosterUrl = searchParams.get("poster") || DEFAULT_VIDEO_POSTER_URL;
    const courseTitle = searchParams.get("title") || "NDS Natural Health Report Course | Jivan Darshan NDS";
    const coursePrice = Number(searchParams.get("price") || 49);
    const embeddedVideo = useMemo(() => getVideoEmbed(videoUrl), [videoUrl]);

    useEffect(() => {
        document.title = "NDS Natural Health Report Course | खुद के डॉक्टर खुद बनें | ₹49";
    }, []);

    useEffect(() => {
        setShowIntroVideo(embeddedVideo?.type !== "iframe" || !videoPosterUrl);
    }, [embeddedVideo?.type, videoPosterUrl, videoUrl]);

    const effectiveTitle = courseTitle;
    // Price: from admin API (sessionInfo.price) → URL param → hardcoded 49
    const effectivePrice = (sessionInfo?.price && sessionInfo.price > 0)
        ? sessionInfo.price
        : (Number.isNaN(coursePrice) ? 49 : coursePrice);

    // Carousel navigation functions
    const nextSlide = () => {
        setActiveSlide((prev) => (prev + 1) % testimonialSlides.length);
    };

    const prevSlide = () => {
        setActiveSlide((prev) =>
            prev === 0 ? testimonialSlides.length - 1 : prev - 1
        );
    };

    const nextWhatsappSlide = () => {
        setActiveWhatsappSlide((prev) => (prev + 1) % whatsappChatScreens.length);
    };

    const prevWhatsappSlide = () => {
        setActiveWhatsappSlide((prev) =>
            prev === 0 ? whatsappChatScreens.length - 1 : prev - 1
        );
    };

    const nextCelebritySlide = () => {
        setActiveCelebritySlide((prev) => (prev + 1) % ndsCelebrityFollowers.length);
    };

    const prevCelebritySlide = () => {
        setActiveCelebritySlide((prev) =>
            prev === 0 ? ndsCelebrityFollowers.length - 1 : prev - 1
        );
    };

    const nextGlobalSlide = () => {
        setActiveGlobalSlide((prev) => (prev + 1) % internationalNdsClients.length);
    };

    const prevGlobalSlide = () => {
        setActiveGlobalSlide((prev) =>
            prev === 0 ? internationalNdsClients.length - 1 : prev - 1
        );
    };

    const nextExpertSlide = () => {
        setActiveExpertSlide((prev) => (prev + 1) % expertReviews.length);
    };

    const prevExpertSlide = () => {
        setActiveExpertSlide((prev) =>
            prev === 0 ? expertReviews.length - 1 : prev - 1
        );
    };

    const nextFeatureSlide = () => {
        setActiveFeatureSlide((prev) => (prev + 1) % courseFeatures.length);
    };

    const prevFeatureSlide = () => {
        setActiveFeatureSlide((prev) =>
            prev === 0 ? courseFeatures.length - 1 : prev - 1
        );
    };

    const openRegisterModal = () => {
        setShowRegisterModal(true);
    };

    const closeRegisterModal = () => {
        if (isProcessing) return;
        setShowRegisterModal(false);
    };

    const handleRegisterInputChange = (e) => {
        const { name, value } = e.target;
        const newForm = {
            ...registerForm,
            [name]: name === "phone" ? value.replace(/\D/g, "") : value,
        };
        setRegisterForm(newForm);

        // Debounced partial lead save — fires 2.5s after user stops typing
        if (partialLeadTimerRef.current) clearTimeout(partialLeadTimerRef.current);
        partialLeadTimerRef.current = setTimeout(() => {
            const nameVal = newForm.firstName?.trim();
            const phoneVal = newForm.phone?.trim();
            if (phoneVal?.length === 10) {
                api.post('/site/session-course-registrations/partial-lead', {
                    fullName: nameVal || '',
                    phone: phoneVal || '',
                    sessionTitle: effectiveTitle,
                    paymentAmount: effectivePrice,
                    sourcePage: 'report-course',
                }).catch(() => {}); // silent fail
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
            toast.error("कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें");
            return;
        }


        setIsProcessing(true);

        try {
            const response = await api.post("/site/session-course-registrations", {
                fullName: trimmedName,
                phone: trimmedPhone,
                sessionTitle: effectiveTitle,
                paymentAmount: effectivePrice,
                sourcePage: 'report-course',
                notes: `NDS Natural Health Report Course Registration: ${effectiveTitle}`,
            });

            if (!response.data?.success) {
                toast.error(response.data?.message || "Registration failed");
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

            toast.success("सफलतापूर्वक रजिस्टर हो गए!");
            setRegisterForm({
                firstName: "",
                phone: "",
            });
            setShowRegisterModal(false);
        } catch (error) {
            const message =
                error.response?.data?.message ||
                error.message ||
                "Registration me problem aayi";
            toast.error(message);
        } finally {
            setIsProcessing(false);
        }
    };

    const visibleSlides = [
        testimonialSlides[activeSlide === 0 ? testimonialSlides.length - 1 : activeSlide - 1],
        testimonialSlides[activeSlide],
        testimonialSlides[(activeSlide + 1) % testimonialSlides.length],
    ];

    const visibleWhatsappSlides = [
        whatsappChatScreens[activeWhatsappSlide === 0 ? whatsappChatScreens.length - 1 : activeWhatsappSlide - 1],
        whatsappChatScreens[activeWhatsappSlide],
        whatsappChatScreens[(activeWhatsappSlide + 1) % whatsappChatScreens.length],
    ];

    const visibleExpertSlides = [
        expertReviews[activeExpertSlide === 0 ? expertReviews.length - 1 : activeExpertSlide - 1],
        expertReviews[activeExpertSlide],
        expertReviews[(activeExpertSlide + 1) % expertReviews.length],
    ];

    const visibleCelebritySlides = [
        ndsCelebrityFollowers[activeCelebritySlide === 0 ? ndsCelebrityFollowers.length - 1 : activeCelebritySlide - 1],
        ndsCelebrityFollowers[activeCelebritySlide],
        ndsCelebrityFollowers[(activeCelebritySlide + 1) % ndsCelebrityFollowers.length],
    ];

    return (
        <div className="min-h-screen bg-[linear-gradient(180deg,#fffaf4_0%,#fffef9_36%,#f2f7f2_100%)] text-stone-900">

             <Helmet>
                <title>NDS Natural Health Report Course | खुद के डॉक्टर खुद बनें | ₹49</title>
                <meta name="description" content="घर बैठे FREE NDS Health Report करें और जानें अपनी Health की पूरी सच्चाई. ₹10,000 का कोर्स मात्र ₹49 में!. Get your FREE NDS Health Report at home and understand your body better. Learn natural healing with our ₹49 course. Visit our wellness center in Surat or get reports from home. " />
                <link rel="canonical" href={`https://jivandarshan.com${location.pathname}`} />
            </Helmet>

            {/* Hero Section */}
            <section className="relative overflow-hidden py-2">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(21,128,61,0.10),transparent_30%),radial-gradient(circle_at_top_right,rgba(245,158,11,0.12),transparent_34%)]" />
                <div className="relative mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
                    <div className="mb-2 rounded-[22px] border border-amber-200 bg-[linear-gradient(135deg,#fff5cf_0%,#fff9eb_100%)] px-5 py-2 shadow-[0_12px_30px_rgba(180,132,20,0.18)]">
                        <div className="text-center text-sm font-extrabold tracking-[0.14em] text-amber-900 uppercase sm:text-base">
                            🎓 Free NDS Natural Health Report Course | LIVE Session: {sessionDateLabel}
                        </div>
                    </div>
                    <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
                        <div>
                            <h1 className="mt-2 text-[1.55rem] leading-tight font-bold text-green-950 sm:text-4xl lg:text-5xl">
                                🏠 घर बैठे FREE NDS Health Report करें और जानें अपनी Health की पूरी सच्चाई - <span className="text-amber-700">खुद के डॉक्टर खुद बनें</span>
                            </h1>
                            <p className="mt-3 text-sm leading-6 text-stone-700 sm:text-base sm:leading-7">
                                <strong className="text-red-700">₹10,000 का कोर्स मात्र ₹49 में! </strong>
                                यह एक प्रैक्टिकल लर्निंग कोर्स है। खुद रिपोर्ट करना सीखें, Report के Base पर आपकी Health की current status मोबाइल में ही जानें, समय बचाएं और पैसे बचाएं।
                            </p>

                            <div className="mt-4 rounded-[24px] border border-green-100 bg-white/95 p-4 shadow-sm">
                                <p className="text-sm font-bold text-green-800 leading-6">🎁 इस 45 मिनट के LIVE Session (7 PM - 7:45 PM) में आपको मिलेगा:</p>
                                <ul className="mt-2 space-y-2 text-sm text-stone-700">
                                    <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">₹2000 का खुद का NDS Natural Health Report FREE</strong></span></li>
                                    <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">₹8,000 के 4 परिवार के सदस्यों के रिपोर्ट FREE</strong></span></li>
                                    <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">₹500 का Health Consultation FREE (महेंद्र सर से सीधे सवाल पूछें)</strong></span></li>
                                    <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">₹100 की FREE Jivan Darshan NDS सेंटर विजिट + सेंटर पर FREE BMI रिपोर्ट</strong></span></li>
                                    <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">B.V. Chauhan की NDS E-Books FREE</strong></span></li>
                                </ul>
                            </div>

                            <div className="mt-4 rounded-[24px] border border-amber-100 bg-amber-50 p-4 shadow-sm">
                                <p className="text-sm font-bold text-amber-900">🏠 घर बैठे, अपने मोबाइल पर सीखें</p>
                                <p className="mt-2 text-sm font-medium leading-6 text-stone-800">
                                    कोई भी मेडिकल नॉलेज की जरूरत नहीं। सारी जानकारी आपके मोबाइल पर आसान भाषा में।
                                </p>
                            </div>

                            <div className="mt-5 flex flex-col gap-3">
                                <button
                                    type="button"
                                    onClick={openRegisterModal}
                                    className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-3 text-white shadow-[0_14px_28px_rgba(22,101,52,0.24)] transition hover:bg-green-900"
                                >
                                    <span className="text-[15px] font-bold">👉 ₹49 में अभी जॉइन करें - खुद के डॉक्टर खुद बनें</span>
                                    <span className="text-xs font-medium mt-0.5 opacity-90">👉 FREE Health Consultation + 4 परिवार रिपोर्ट FREE</span>
                                </button>
                                <a
                                    href="#whatsapp-results"
                                    className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-6 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-50"
                                >
                                    लोगों के असली परिणाम और अनुभव देखें
                                </a>
                            </div>
                        </div>

                        {/* Right Side - Offer Card */}
                        <div className="rounded-[28px] border border-amber-100 bg-[linear-gradient(180deg,#fffdf8_0%,#fff6e2_100%)] p-3 shadow-[0_20px_60px_rgba(62,47,18,0.10)] sm:p-4">
                            <div className="grid gap-3">
                                <div className="rounded-[22px] border border-white/70 bg-white p-3 shadow-sm">
                                    <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900">
                                        <Gift size={14} />
                                        फ्री बोनस (कुल वैल्यू: ₹10,600+)
                                    </p>

                                    <div className="mt-3 space-y-2.5">
                                        {bonusItems.map((item, idx) => (
                                            <div key={idx} className="rounded-2xl border border-emerald-100 bg-emerald-50 px-3.5 py-2">
                                                <div className="flex items-start gap-3">
                                                    <BadgeCheck size={16} className="mt-0.5 shrink-0 text-green-700" />
                                                    <p className="text-sm font-medium text-stone-700">{item}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-3 rounded-[20px] border border-rose-100 bg-white p-3 shadow-sm">
                                        <p className="text-[13px] font-bold text-amber-800">✨ एक्स्ट्रा फ़ायदे:</p>
                                        <ul className="mt-2 space-y-1 text-xs font-medium text-stone-600">
                                            <li>• FREE मोबाइल ऐप एक्सेस</li>
                                            <li>• FREE 45 मिनट लाइव वर्कशॉप</li>
                                            <li>• महेंद्र सर से सीधे सवाल पूछने का मौका</li>
                                            <li>• ₹100 की FREE Jivan Darshan NDS सेंटर विजिट + सेंटर पर FREE BMI रिपोर्ट</li>
                                        </ul>
                                    </div>

                                    <div className="mt-3 text-center text-[13px] leading-5 font-bold text-green-800 bg-green-50 p-2 rounded-[16px]">
                                        🔥 सिर्फ ₹49 में —<br />FREE Health Consultation + घर बैठे खुद के डॉक्टर बनने की स्किल
                                    </div>

                                    <div className="mt-3 rounded-2xl border border-dashed border-rose-200 bg-rose-50 px-3.5 py-2.5">
                                        <div className="flex items-start gap-3">
                                            <BadgeCheck size={16} className="mt-0.5 shrink-0 text-green-700" />
                                            <div className="flex-1">
                                                <p className="text-xs text-stone-500 line-through">
                                                    Total Value: ₹10,600+
                                                </p>
                                                <p className="mt-1 flex items-center text-xl font-extrabold text-green-800">
                                                    <IndianRupee size={18} className="mr-1" />
                                                    49
                                                </p>
                                                <p className="text-sm font-semibold text-stone-700">
                                                    आज सिर्फ: ₹49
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
                                    <span className="text-sm font-bold">👉 ₹49 में कोर्स जॉइन करें</span>
                                    <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 NDS Natural Health Report Expert बनें</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Video + Info Section */}
            <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
                <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
                    <div className="rounded-[28px] border border-green-100 bg-white p-3 shadow-[0_18px_50px_rgba(36,61,40,0.08)] sm:p-4">
                        <p className="mb-2 px-1 text-sm leading-6 font-semibold text-stone-800">
                            📹 जानिए इस कोर्स के बारे में - एक झलक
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
                                ) : embeddedVideo?.type === "iframe" && !showIntroVideo && videoPosterUrl ? (
                                    <button
                                        type="button"
                                        onClick={() => setShowIntroVideo(true)}
                                        className="group relative h-full w-full"
                                        aria-label="Play course intro video"
                                    >
                                        <img
                                            src={videoPosterUrl}
                                            alt="Course intro thumbnail"
                                            className="h-full w-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent transition group-hover:from-black/70" />
                                        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
                                            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/18 ring-1 ring-white/40 backdrop-blur">
                                                <CirclePlay size={34} className="text-white" />
                                            </span>
                                            <p className="mt-4 text-sm font-bold tracking-[0.12em] uppercase">
                                                कोर्स के बारे में जानें
                                            </p>
                                        </div>
                                    </button>
                                ) : embeddedVideo?.type === "iframe" ? (
                                    <iframe
                                        className="h-full w-full"
                                        src={embeddedVideo.src}
                                        title="Natural Health Report Course Video"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                ) : (
                                    <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
                                        <CirclePlay size={48} className="text-amber-300" />
                                        <p className="mt-4 text-base font-semibold">
                                            Course Introduction
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="rounded-[28px] border border-green-100 bg-[linear-gradient(180deg,#f5fbf5_0%,#fffdf8_100%)] p-5 shadow-sm sm:p-6">
                        <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-green-900 shadow-sm">
                            <HeartPulse size={14} className="text-green-700" />
                            आप क्या सीखेंगे?
                        </p>

                        <h2 className="mt-3 text-xl leading-tight font-bold text-green-950 sm:text-2xl">
                            📚 NDS Natural Health Report कोर्स करके आप बन जाएंगे "खुद के डॉक्टर"
                        </h2>

                        <div className="mt-4 space-y-3">
                            {whatYouWillLearn.map((item, idx) => (
                                <div key={idx} className="flex items-start gap-3">
                                    <CheckCircle size={18} className="mt-0.5 shrink-0 text-green-600" />
                                    <p className="text-sm font-medium text-stone-700">{item}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 rounded-2xl bg-amber-50 p-4 border border-amber-200">
                            <p className="font-bold text-amber-900">🎁 याद रखें: ₹500 का Health Consultation भी बिल्कुल FREE मिलेगा!</p>
                            <p className="mt-2 text-sm font-medium leading-6 text-stone-800">
                                महेंद्र कोराट सर से सीधे बात करने का मौका – अपनी सेहत से जुड़े सवाल पूछें, जानें रोग कहाँ से आया और कैसे ठीक होता है, और अपनी सेहत के लिए सही मार्गदर्शन पाएं!
                            </p>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                            <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-900">
                                🏠 100% ऑनलाइन कोर्स
                            </span>
                            <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-900">
                                📱 मोबाइल ऐप एक्सेस
                            </span>
                            <span className="rounded-full bg-purple-50 px-3 py-1.5 text-xs font-bold text-purple-900">
                                🎓 LIVE प्रैक्टिकल सेशन
                            </span>
                            <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-900">
                                💬 FREE Consultation
                            </span>
                            <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-red-900">
                                📚 FREE B.V Chauhan NDS E-Boooks
                            </span>
                        </div>
                    </div>
                </div>
            </section>


            {/* Button before Key Benefits */}
            <div className="flex justify-center mt-6 mb-2">
                <a
                    href="#whatsapp-results"
                    className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-8 py-3 text-sm font-bold text-green-900 shadow-sm transition hover:bg-green-50"
                >
                    लोगों के असली परिणाम और अनुभव देखें
                </a>
            </div>

            {/* Key Benefits Section */}
            <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-extrabold text-green-950 sm:text-3xl">
                        ✨ इस कोर्स के अनोखे फ़ायदे
                    </h2>
                    <p className="mt-2 text-sm text-stone-600 max-w-2xl mx-auto">
                        सिर्फ ₹49 में पाएं ₹10,600+ वैल्यू के फ्री बोनस
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {keyBenefits.map((benefit, idx) => (
                        <div key={idx} className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm hover:shadow-md transition">
                            <p className="text-sm font-bold text-stone-800">{benefit}</p>
                        </div>
                    ))}
                </div>
            </section>
            {/* Why 49 Section */}
            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="rounded-[34px] border border-amber-200 bg-[linear-gradient(135deg,#fff8e7_0%,#ffffff_100%)] p-6 shadow-md sm:p-10 text-center">
                    <h2 className="text-2xl font-extrabold text-stone-900 sm:text-3xl">
                        🤔 ₹10,000 का NDS Natural Health Report Course मात्र ₹49 में क्यों?
                    </h2>
                    <p className="mt-4 text-base leading-7 font-medium text-stone-700 max-w-3xl mx-auto">
                        यह जीवन दर्शन का एक <strong className="text-green-800">Awareness Campaign (जागरूकता अभियान)</strong> है। हम उन जरूरतमंद लोगों तक पहुंचना चाहते हैं जो अस्पतालों के चक्कर लगाकर और दवाइयां खाकर थक चुके हैं।
                    </p>

                    <div className="mt-6 inline-block rounded-2xl border border-green-100 bg-green-50 p-5 shadow-sm text-left">
                        <ul className="space-y-3 text-sm sm:text-base font-bold text-stone-800">
                            <li className="flex items-start gap-3">
                                <BadgeCheck size={20} className="mt-0.5 shrink-0 text-green-700" />
                                <span>मात्र ₹49 में आपका अपना <span className="text-green-800">₹2000 का NDS Natural Health Report FREE</span></span>
                            </li>
                            <li className="flex items-center justify-center py-1">
                                <Plus size={20} className="text-amber-600 font-extrabold" />
                            </li>
                            <li className="flex items-start gap-3">
                                <BadgeCheck size={20} className="mt-0.5 shrink-0 text-green-700" />
                                <span>आपके परिवार के अन्य 4 सदस्यों के <span className="text-green-800">₹8,000 के रिपोर्ट भी FREE</span></span>
                            </li>
                            <li className="flex items-center justify-center py-1">
                                <Plus size={20} className="text-amber-600 font-extrabold" />
                            </li>
                            <li className="flex items-start gap-3">
                                <BadgeCheck size={20} className="mt-0.5 shrink-0 text-green-700" />
                                <span>घर बैठे रिपोर्ट पर <span className="text-green-800">FREE Consulting</span> (जिसकी रेगुलर फीस ₹500 है)</span>
                            </li>
                        </ul>
                    </div>

                    <div className="mt-8">
                        <p className="text-lg font-bold text-stone-900 mb-4">तो फिर इंतजार किस बात का? आज ही रजिस्टर करें!</p>
                        <button
                            type="button"
                            onClick={openRegisterModal}
                            className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-8 py-3.5 text-white shadow-lg transition hover:bg-green-900"
                        >
                            <span className="text-[16px] font-extrabold">👉 अभी ₹49 में रजिस्टर करें</span>
                            <span className="text-xs font-medium mt-1 opacity-90">👉 घर बैठे खुद के डॉक्टर खुद बनें</span>
                        </button>
                    </div>
                </div>
            </section>

            {/* Button before Infographic Section */}
            <div className="flex justify-center mt-6 mb-6">
                <a
                    href="#whatsapp-results"
                    className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-8 py-3 text-sm font-bold text-green-900 shadow-sm transition hover:bg-green-50"
                >
                    लोगों के असली परिणाम और अनुभव देखें
                </a>
            </div>

            <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
                <div className="overflow-hidden rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#f8fff6_0%,#fffdf7_100%)] shadow-[0_20px_60px_rgba(36,61,40,0.10)]">
                    <div className="bg-[linear-gradient(180deg,rgba(34,197,94,0.08)_0%,rgba(255,248,232,0.55)_100%)] px-5 py-4 text-center sm:px-8">
                        <h2 className="mx-auto max-w-5xl text-xl font-extrabold leading-tight text-green-900 sm:text-3xl">
                            🌿 जानिए आपके शरीर में रोग कैसे हुआ और उसकी असली वजह क्या है — Jivan Darshan NDS किसी भी बीमारी को जड़ से कैसे ठीक करता है?
                        </h2>
                        <div className="mx-auto mt-2 max-w-4xl space-y-3">
                            <p className="text-[16px] font-bold leading-6 text-stone-800 sm:text-lg">
                                <span className="bg-amber-100 px-2 py-1 rounded">घर बैठे कराएं NDS NATURAL HEALTH REPORT और खुद के डॉक्टर खुद बनें — बिना दवा, बिना पाउडर के!</span>
                            </p>
                            <p className="text-sm font-medium leading-6 text-stone-600 sm:text-base">
                                अधिकतर दवाई केवल लक्षणों को दबाते हैं… लेकिन सही उपचार तब होता है जब शरीर, मन और जीवनशैली को संतुलित किया जाता है।
                            </p>
                            <p className="text-[15px] font-bold text-green-800 sm:text-lg">
                                Jivan Darshan NDS आपके शरीर को प्राकृतिक तरीके से डिटॉक्स, संतुलित और मजबूत करता है — बिना किसी दवा या पाउडर के।
                            </p>
                            <div className="mt-4 flex justify-center">
                                <p className="text-[15px] font-extrabold text-amber-900 bg-amber-100/80 inline-block px-4 py-2 rounded-xl border border-amber-300 shadow-sm sm:text-lg">
                                    ✨ NDS Natural Health Report निकालना सीखें और Natural Panchkarma के जरिए अपने शरीर को डिटॉक्स करें!
                                </p>
                            </div>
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

            {/* Doctor's Opinion Section */}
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
                            className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
                            aria-label="Previous expert cards"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <button
                            type="button"
                            onClick={nextExpertSlide}
                            className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
                            aria-label="Next expert cards"
                        >
                            <ChevronRight size={20} />
                        </button>

                        <div className="flex items-center justify-center gap-4 overflow-hidden px-2 pb-2">
                            {visibleExpertSlides.map((expert, index) => (
                                <article
                                    key={`${expert.name}-${index}`}
                                    className="relative w-[320px] shrink-0 snap-center overflow-hidden rounded-[28px] border border-green-100 bg-white px-5 pb-6 pt-6 text-center shadow-[0_16px_40px_rgba(36,61,40,0.08)] transition-all duration-300"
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
                                    <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-[linear-gradient(90deg,#f59e0b_0%,#22c55e_100%)]" />
                                    <p className="mt-4 text-sm font-semibold leading-7 text-stone-700">
                                        {expert.summary}
                                    </p>
                                </article>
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
                    </div>

                    <div className="group relative mt-5">
                        <button
                            type="button"
                            onClick={prevCelebritySlide}
                            className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
                            aria-label="Previous celebrity cards"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <button
                            type="button"
                            onClick={nextCelebritySlide}
                            className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
                            aria-label="Next celebrity cards"
                        >
                            <ChevronRight size={20} />
                        </button>

                        <div className="flex items-center justify-center gap-4 overflow-hidden px-2 pb-2">
                            {visibleCelebritySlides.map((person, index) => (
                                <article
                                    key={`${person.name}-${index}`}
                                    className="relative w-[280px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_12px_32px_rgba(36,61,40,0.08)] transition-all duration-300"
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
                            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                                <p className="text-sm font-bold text-green-800">
                                    👉 ₹2000 का NDS Natural Health Report सिर्फ ₹49 में + FREE Consultation
                                </p>
                            </div>
                            <p className="mt-4 text-sm font-bold text-green-800">
                                👉 कोई भी ऑपरेशन या सर्जरी कराने से पहले एक बार NDS का प्राकृतिक तरीका जरूर आजमाएं। आप खुद ही चमत्कार देखेंगे।
                            </p>
                        </div>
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
                    </div>
                </div>
            </section>

            {/* YouTube Testimonials Section */}
            <section id="testimonials" className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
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


            {/* WhatsApp Results Section */}
            <section id="whatsapp-results" className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
                <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#fffef8_0%,#f8fff6_100%)] px-4 py-4 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
                    <div className="mb-4 text-center">
                        <h2 className="text-xl font-extrabold text-green-900 sm:text-3xl">
                            Jivan Darshan NDS के बेहतरीन परिणाम
                        </h2>
                        <p className="mt-1 text-sm font-semibold text-stone-500">
                            देखिए कैसे लोग हमारे प्राकृतिक सिस्टम से अपना जीवन बदल रहे हैं
                        </p>
                    </div>

                    <div className="group relative mt-5">
                        <button
                            type="button"
                            onClick={prevWhatsappSlide}
                            className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
                            aria-label="Previous screenshots"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <button
                            type="button"
                            onClick={nextWhatsappSlide}
                            className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
                            aria-label="Next screenshots"
                        >
                            <ChevronRight size={20} />
                        </button>

                        <div className="flex items-center justify-center gap-4 overflow-hidden px-2 pb-4">
                            {visibleWhatsappSlides.map((card, index) => (
                                <article
                                    key={`${card.image}-${index}`}
                                    className="relative w-[280px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_10px_30px_rgba(36,61,40,0.06)] transition-all duration-300"
                                >
                                    <div className="bg-[linear-gradient(180deg,#f4fbf4_0%,#ffffff_100%)] p-2.5">
                                        <div className="overflow-hidden rounded-[18px] border border-green-100 bg-white">
                                            <img
                                                src={card.image}
                                                alt={card.title}
                                                className="h-full w-full object-cover"
                                                loading="lazy"
                                            />
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Trust Points Section */}
            <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
                <div className="rounded-[32px] border border-green-100 bg-white p-5 shadow-sm">
                    <div className="grid gap-4 sm:grid-cols-3">
                        {trustPoints.map((point, idx) => (
                            <div key={idx} className="rounded-2xl border border-green-50 bg-green-50/30 px-4 py-3">
                                <ShieldCheck className="text-green-700" size={18} />
                                <p className="mt-2 text-sm leading-6 text-stone-700">{point}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-4xl rounded-[32px] border border-green-100 bg-white p-5 shadow-[0_18px_60px_rgba(36,61,40,0.06)] sm:p-6">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-green-950 sm:text-3xl">
                            ❓ अक्सर पूछे जाने वाले सवाल
                        </h2>
                    </div>
                    <div className="mt-5 space-y-3">
                        {faqs.map((faq, index) => (
                            <div
                                key={index}
                                className={`overflow-hidden rounded-2xl border transition-all duration-300 ${openFaqIndex === index ? "border-green-200 bg-green-50/50 shadow-sm" : "border-stone-100 bg-white hover:border-green-100"
                                    }`}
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
                                    className={`px-4 pb-4 transition-all duration-300 ease-in-out ${openFaqIndex === index ? "block opacity-100" : "hidden opacity-0"
                                        }`}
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

            {/* Final CTA Section */}
            <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <div className="rounded-[28px] bg-green-950 px-5 py-6 text-white text-center">
                    <h3 className="text-xl font-bold sm:text-2xl">
                        🎓 ₹49 में बनें "खुद के डॉक्टर"
                    </h3>
                    <p className="mt-2 text-sm text-green-100 max-w-2xl mx-auto">
                        FREE Health Consultation + घर बैठे NDS Natural Health Report बनाना सीखें + परिवार की सेहत खुद समझें + ₹10,600+ के फ्री बोनस पाएं
                    </p>
                    <div className="mt-5">
                        <button
                            type="button"
                            onClick={openRegisterModal}
                            className="inline-flex items-center justify-center rounded-full bg-white px-8 py-3 text-sm font-extrabold text-green-950 shadow-xl transition hover:bg-green-50"
                        >
                            ₹49 में अभी कोर्स जॉइन करें
                        </button>
                    </div>
                    <p className="mt-4 text-xs text-green-200">
                        ⚠️ सीमित सीटें • जल्दी करें • FREE Health Consultation के साथ
                    </p>
                </div>
            </section>

            {/* Contact Section */}
            <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8 mb-20">
                <div className="rounded-[34px] border border-green-100 bg-white px-4 py-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-6">
                    <h2 className="text-xl font-bold text-green-950 sm:text-2xl">
                        संपर्क करें
                    </h2>
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                        <div className="rounded-3xl border border-amber-100 bg-amber-50 px-4 py-3">
                            <p className="text-xs font-extrabold tracking-[0.18em] text-amber-800 uppercase">
                                मोबाइल नंबर
                            </p>
                            <p className="mt-1 flex items-center gap-2 text-base font-bold text-stone-900">
                                <Phone size={16} className="text-amber-800" />
                                +91 98248 78118
                            </p>
                        </div>
                        <div className="rounded-3xl border border-green-100 bg-green-50 px-4 py-3">
                            <p className="text-xs font-extrabold tracking-[0.18em] text-green-800 uppercase">
                                पता (सेंटर विजिट के लिए)
                            </p>
                            <div className="mt-1 text-sm leading-6 font-bold text-stone-900">
                                <p className="mb-2">
                                    <span className="text-green-800 font-extrabold">अडाजन सेंटर:</span><br />
                                    410, 4th फ्लोर, प्रोटॉन प्लस, क्रोमा शोरूम के ऊपर, स्टार बाज़ार के पीछे, पाल, अडाजन, सूरत
                                </p>
                                <p>
                                    <span className="text-green-800 font-extrabold">वराछा सेंटर:</span><br />
                                    1st फ्लोर, ईश्वरकृपा सोसाइटी, बॉम्बे मार्केट-पुणागाम रोड, त्रिकमनगर-2, लक्ष्मी कृपा सोसाइटी, वराछा, सूरत, गुजरात 395010
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Sticky Bottom CTA */}
            <div className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-white via-white to-white/95 p-3 pb-4 flex justify-center shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
                <button
                    type="button"
                    onClick={openRegisterModal}
                    className="flex w-full max-w-[90vw] sm:max-w-sm flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white shadow-lg transition hover:bg-green-900"
                >
                    <span className="text-[15px] font-bold">👉 ₹49 में अभी जॉइन करें</span>
                    <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 FREE Health Consultation + खुद के डॉक्टर खुद बनें</span>
                </button>
            </div>

            {/* Registration Modal */}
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
                                    Details भरें और जॉइन करें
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

                        <form onSubmit={handleRegisterSubmit} className="space-y-4 px-5 py-5 sm:px-6 sm:py-6">
                            <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-800 text-center font-bold">
                                🎁 FREE Health Consultation (₹500) + 4 परिवार रिपोर्ट FREE (₹8000)
                            </div>

                            <div>
                                <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
                                    पूरा नाम
                                </label>
                                <input
                                    type="text"
                                    name="firstName"
                                    value={registerForm.firstName}
                                    onChange={handleRegisterInputChange}
                                    placeholder="अपना नाम लिखें"
                                    disabled={isProcessing}
                                    className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
                                    मोबाइल नंबर
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={registerForm.phone}
                                    onChange={handleRegisterInputChange}
                                    placeholder="10 अंकों का मोबाइल नंबर"
                                    disabled={isProcessing}
                                    required
                                    className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
                                />
                            </div>

                            <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-900">
                                {effectiveTitle}
                                <div className="mt-1 font-bold">
                                    कोर्स फीस: ₹{effectivePrice}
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
                                    "Register & Pay Now"
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReportCourse;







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
//     ChevronUp,
//     FileText,
//     Users,
//     Smartphone,
//     Video,
//     Award
// } from "lucide-react";
// import { Link, useLocation } from "react-router-dom";
// import { toast } from "react-hot-toast";
// import api from "../services/api";
// import { useLanguage } from "../context/LanguageContext";
// import { Helmet } from "react-helmet-async";

// const DEFAULT_VIDEO_URL =
//     "https://cdn.shopify.com/videos/c/o/v/dac6b7f2cdea40a3953973e3954745be.mp4";
// const DEFAULT_VIDEO_POSTER_URL = "";
// const DEFAULT_ABOUT_URL = "/about";
// const YOUTUBE_REGEX =
//     /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtu\.be\/)([\w-]{6,})/i;

// // Course Benefits in Hindi
// const benefitPoints = [
//     "घर बैठे NDS Natural Health Report निकालना सीखें",
//     "अपनी सेहत की सही स्थिति समझने की क्षमता",
//     "परिवार के सदस्यों के लिए भी उपयोगी",
//     "लाइव सेशन में महेंद्र सर से सीधे सवाल पूछने का मौका",
//     "बिना डॉक्टर के चक्कर लगाए सेहत को समझें",
// ];

// // Bonus Items
// const bonusItems = [
//     "₹500 का FREE Health Consultation - महेंद्र सर से सीधे बात करें!",
//     "₹2000 का NDS Natural Health Report - बिल्कुल FREE",
//     "₹8000 के 4 परिवार सदस्यों के रिपोर्ट - बिल्कुल FREE",
//     "₹100 की FREE Jivan Darshan NDS सेंटर विजिट + सेंटर पर FREE BMI रिपोर्ट!",
//     "FREE मोबाइल एप एक्सेस",
//     "FREE NDS ई-बुक्स का कलेक्शन",
// ];

// const trustPoints = [
//     "यह कोर्स सिर्फ जानकारी नहीं देता, बल्कि खुद रिपोर्ट निकालने की स्किल सिखाता है",
//     "घर बैठे सीखने की सुविधा - समय और पैसे की बचत",
//     "लाइव सेशन में प्रैक्टिकल गाइडेंस के साथ आत्मविश्वास बढ़ता है",
// ];

// const keyBenefits = [
//     "🎁 FREE Health Consultation (₹500) - महेंद्र सर से सीधे बात करें!",
//     "🏠 घर बैठे खुद अपनी Free NDS Natural Health Report बनाएं!",
//     "👨‍👩‍👧‍👦 4 परिवार सदस्यों के रिपोर्ट बिल्कुल FREE!",
//     "📱 मोबाइल एप्लिकेशन एक्सेस - कभी भी रिपोर्ट बनाएं!",
//     "🎥 45 मिनट लाइव वर्कशॉप - सीधे सवाल करें!",
//     "🏥 ₹100 की FREE Jivan Darshan NDS सेंटर विजिट + सेंटर पर FREE BMI रिपोर्ट",
//     "📚 FREE NDS ई-बुक्स - ज्ञानवर्धक सामग्री!",
// ];

// const whatYouWillLearn = [
//     "NDS Natural Health Report घर बैठे कैसे निकालें?",
//     "रिपोर्ट को पढ़ने और समझने का आसान तरीका",
//     "Natural Panchkarma से शरीर को डिटॉक्स करने के तरीके",
//     "आपकी सेहत से जुड़े संकेतों को पहचानना",
//     "आपके रिपोर्ट के अनुसार सरल जीवनशैली मार्गदर्शन",
//     "FREE Health Consultation में महेंद्र सर से सीधे बात करना",
//     "लाइव सेशन में सीधे अपने प्रश्न पूछना",
// ];

// const courseFeatures = [
//     {
//         icon: <HeartPulse size={24} />,
//         title: "FREE Health Consultation",
//         description: "₹500 का FREE कंसल्टेशन - महेंद्र कोराट सर से सीधे अपनी सेहत पर बात करें"
//     },
//     {
//         icon: <FileText size={24} />,
//         title: "खुद रिपोर्ट बनाना सीखें",
//         description: "घर बैठे NDS Natural Health Report निकालने और Natural Panchkarma के सिद्धांत सीखें"
//     },
//     {
//         icon: <Users size={24} />,
//         title: "परिवार के लिए उपयोगी",
//         description: "4 परिवार सदस्यों के रिपोर्ट FREE में बना सकेंगे"
//     },
//     {
//         icon: <Smartphone size={24} />,
//         title: "एप एक्सेस FREE",
//         description: "मोबाइल एप्लिकेशन से कभी भी रिपोर्ट बनाएं"
//     },
//     {
//         icon: <Video size={24} />,
//         title: "लाइव लर्निंग",
//         description: "45 मिनट का LIVE सेशन, सीधे सवाल पूछने का मौका"
//     }
// ];

// // Testimonial Slides (same as before)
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

// // WhatsApp Chat Screens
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
// ];

// // Expert Reviews
// const expertReviews = [
//     {
//         name: "डॉ. श्री शंकर होतचंदानी",
//         degree: "[MBBS.MD.Medicine, Dean, Baroda University]",
//         summary: '"NDS(New Diet System) और नेचुरल पंचकर्मा किसी भी पैथी या दवा से बेहतर तरीका है। अस्पतालों में पैसा बर्बाद करने के बजाय इसे एक बार आजमाएं। एक मुलाकात, जीवनभर का साथ — यही NDS का सच है।"',
//     },
//     {
//         name: "डॉ. वाधवाणी, जेतपुर",
//         degree: "[M.D.Physician]",
//         summary: '"डिटॉक्सिफिकेशन और मेटाबॉलिज्म बढ़ाने के लिए उत्कृष्ट। मेरे मरीजों को लगातार वजन घटाने और अंगों के स्वास्थ्य में सुधार देखने को मिला। अत्यधिक अनुशंसित।"',
//     },
//     {
//         name: "डॉ. सुरेजा वी. जे., जूनागढ़",
//         degree: "[स्त्री रोग विशेषज्ञ (गायनेकोलॉजिस्ट)]",
//         summary: '"महिलाओं से जुड़ी समस्याओं जैसे PCOS, अनियमित पीरियड्स, हार्मोन असंतुलन और वजन बढ़ना में इस सिस्टम से अच्छे परिणाम देखने को मिले हैं।"',
//     },
// ];

// // Celebrity Followers
// const ndsCelebrityFollowers = [
//     {
//         name: "Savjibhai Dholakia",
//         note: "सूरत के डायमंड किंग और प्रसिद्ध व्यवसायी। अपनी अत्यधिक व्यस्त दिनचर्या के बावजूद ये NDS की प्राकृतिक जीवनशैली अपनाकर समाज को स्वस्थ और निरोगी रहने के लिए प्रेरित कर रहे हैं।",
//         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/BD5A3746.jpg?v=1776857555",
//     },
//     {
//         name: "Radhanath Swami",
//         note: "लाखों लोगों के प्रेरणास्रोत राधानाथ स्वामी जी भी सात्विक आहार और NDS के नियमों का समर्थन करते हैं।",
//         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/thumbnail_16.9_size_1_2.png?v=1776857554",
//     },
//     {
//         name: "Mukesh Khanna",
//         note: "'शक्तिमान' और 'भीष्म पितामह' के रूप में मशहूर दिग्गज अभिनेता। ये अपनी फिटनेस का राज प्राकृतिक जीवनशैली को मानते हैं।",
//         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/muk.png?v=1776857606",
//     },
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
//         issue: "Natural तरीके से Metabolism Boost करें और Weight Loss (वजन घटाना)",
//         badge: "⚖️",
//         rootCause: "धीमा मेटाबॉलिज्म, हार्मोन असंतुलन और गलत खाने की आदतें",
//         help: "मेटाबॉलिज्म को प्राकृतिक रूप से सुधारता है, शरीर तेजी से अतिरिक्त फैट को बर्न करने लगता है, बिना क्रैश डाइट या जिम के वजन कम होता है",
//     },
//     {
//         issue: "त्वचा की समस्याएँ, समय से पहले बुढ़ापा और बालों का झड़ना",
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
//         issue: "माइग्रेन, तनाव, चिंता, मानसिक असंतुलन और नशा मुक्ति",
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
//         issue: "जोड़ों का दर्द, घुटने का दर्द, सायटिका, गर्दन व कमर दर्द, सूजन, स्लिप डिस्क और सर्वाइकल देखभाल",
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

// const miracleStory = {
//     title: "डॉक्टर ने कह दिया था — 6 महीने से ज़्यादा नहीं",
//     story: "",
//     image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/WhatsApp_Image_2026-04-22_at_14.20.14_1.jpg?v=1776855977",
//     alt: "Miracle Story - NDS Success"
// };

// // International Clients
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

// const faqs = [
//     {
//         question: "1. यह कोर्स क्या है?",
//         answer: "यह एक प्रैक्टिकल लर्निंग कोर्स है जिसमें आप घर बैठे NDS Natural Health Report निकालना और समझना सीखेंगे।"
//     },
//     {
//         question: "2. FREE Health Consultation में क्या मिलेगा?",
//         answer: "₹500 का FREE कंसल्टेशन मिलेगा जिसमें आप महेंद्र कोराट सर से सीधे अपनी सेहत से जुड़े सवाल पूछ सकते हैं और सही मार्गदर्शन प्राप्त कर सकते हैं।"
//     },
//     {
//         question: "3. कोर्स में क्या-क्या मिलेगा?",
//         answer: "₹500 का FREE Health Consultation, ₹2000 का FREE NDS Natural Health Report, 4 परिवार सदस्यों के FREE रिपोर्ट (₹8000 वैल्यू), फ्री एप एक्सेस, 45 मिनट लाइव वर्कशॉप, फ्री Jivan Darshan NDS सेंटर विजिट + BMI रिपोर्ट, और FREE NDS ई-बुक्स।"
//     },
//     {
//         question: "4. यह कोर्स कितने समय का है?",
//         answer: "कोर्स में 45 मिनट का लाइव वर्कशॉप सेशन होता है, जिसके बाद आप एप के माध्यम से कभी भी रिपोर्ट बना सकते हैं।"
//     },
//     {
//         question: "5. क्या मैं घर बैठे जॉइन कर सकता/सकती हूँ?",
//         answer: "जी हाँ, यह पूरी तरह ऑनलाइन कोर्स है। आप मोबाइल या लैपटॉप से घर बैठे जॉइन कर सकते हैं।"
//     },
//     {
//         question: "6. परिवार के सदस्यों के रिपोर्ट कैसे बनाएंगे?",
//         answer: "कोर्स के बाद आपको एप एक्सेस मिलेगा, जिससे आप परिवार के 4 सदस्यों के FREE रिपोर्ट बना सकते हैं।"
//     },
//     {
//         question: "7. क्या लाइव सेशन में सवाल पूछ सकते हैं?",
//         answer: "हाँ, 45 मिनट के लाइव सेशन में आप महेंद्र सर से सीधे अपने प्रश्न पूछ सकते हैं।"
//     },
//     {
//         question: "8. FREE Health Consultation कैसे मिलेगा?",
//         answer: "कोर्स जॉइन करने के बाद आपको कंसल्टेशन के लिए स्लॉट बुक करने की जानकारी मिल जाएगी।"
//     },
//     {
//         question: "9. क्या यह कोर्स शुरुआती लोगों के लिए है?",
//         answer: "हाँ, यह कोर्स बिल्कुल सरल और आसान भाषा में है। किसी भी पूर्व जानकारी की आवश्यकता नहीं है।"
//     },
//     {
//         question: "10. सेंटर विजिट कहाँ कर सकते हैं?",
//         answer: "हमारे सूरत में 2 सेंटर हैं - अडाजन और वराछा। आप FREE में विजिट कर FREE BMI रिपोर्ट प्राप्त कर सकते हैं।"
//     }
// ];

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

// const ReportCourse = () => {
//     const location = useLocation();
//     const [activeSlide, setActiveSlide] = useState(0);
//     const [activeWhatsappSlide, setActiveWhatsappSlide] = useState(0);
//     const [activeCelebritySlide, setActiveCelebritySlide] = useState(0);
//     const [activeGlobalSlide, setActiveGlobalSlide] = useState(0);
//     const [activeExpertSlide, setActiveExpertSlide] = useState(0);
//     const [activeFeatureSlide, setActiveFeatureSlide] = useState(0);
//     const [showRegisterModal, setShowRegisterModal] = useState(false);
//     const [isProcessing, setIsProcessing] = useState(false);
//     const [showIntroVideo, setShowIntroVideo] = useState(false);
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
//     const videoPosterUrl = searchParams.get("poster") || DEFAULT_VIDEO_POSTER_URL;
//     const courseTitle = searchParams.get("title") || "NDS Natural Health Report Course | Jivan Darshan NDS";
//     const coursePrice = Number(searchParams.get("price") || 49);
//     const embeddedVideo = useMemo(() => getVideoEmbed(videoUrl), [videoUrl]);

//     useEffect(() => {
//         document.title = "NDS Natural Health Report Course | खुद के डॉक्टर खुद बनें | ₹49";
//     }, []);

//     useEffect(() => {
//         setShowIntroVideo(embeddedVideo?.type !== "iframe" || !videoPosterUrl);
//     }, [embeddedVideo?.type, videoPosterUrl, videoUrl]);

//     const effectiveTitle = courseTitle;
//     const effectivePrice = Number.isNaN(coursePrice) ? 49 : coursePrice;

//     // Carousel navigation functions
//     const nextSlide = () => {
//         setActiveSlide((prev) => (prev + 1) % testimonialSlides.length);
//     };

//     const prevSlide = () => {
//         setActiveSlide((prev) =>
//             prev === 0 ? testimonialSlides.length - 1 : prev - 1
//         );
//     };

//     const nextWhatsappSlide = () => {
//         setActiveWhatsappSlide((prev) => (prev + 1) % whatsappChatScreens.length);
//     };

//     const prevWhatsappSlide = () => {
//         setActiveWhatsappSlide((prev) =>
//             prev === 0 ? whatsappChatScreens.length - 1 : prev - 1
//         );
//     };

//     const nextCelebritySlide = () => {
//         setActiveCelebritySlide((prev) => (prev + 1) % ndsCelebrityFollowers.length);
//     };

//     const prevCelebritySlide = () => {
//         setActiveCelebritySlide((prev) =>
//             prev === 0 ? ndsCelebrityFollowers.length - 1 : prev - 1
//         );
//     };

//     const nextGlobalSlide = () => {
//         setActiveGlobalSlide((prev) => (prev + 1) % internationalNdsClients.length);
//     };

//     const prevGlobalSlide = () => {
//         setActiveGlobalSlide((prev) =>
//             prev === 0 ? internationalNdsClients.length - 1 : prev - 1
//         );
//     };

//     const nextExpertSlide = () => {
//         setActiveExpertSlide((prev) => (prev + 1) % expertReviews.length);
//     };

//     const prevExpertSlide = () => {
//         setActiveExpertSlide((prev) =>
//             prev === 0 ? expertReviews.length - 1 : prev - 1
//         );
//     };

//     const nextFeatureSlide = () => {
//         setActiveFeatureSlide((prev) => (prev + 1) % courseFeatures.length);
//     };

//     const prevFeatureSlide = () => {
//         setActiveFeatureSlide((prev) =>
//             prev === 0 ? courseFeatures.length - 1 : prev - 1
//         );
//     };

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
//             [name]: name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value,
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
//             toast.error("कृपया अपना नाम दर्ज करें");
//             return;
//         }

//         if (trimmedPhone.length < 10) {
//             toast.error("कृपया सही मोबाइल नंबर दर्ज करें");
//             return;
//         }

//         setIsProcessing(true);

//         try {
//             const response = await api.post("/site/session-course-registrations", {
//                 fullName: trimmedName,
//                 phone: trimmedPhone,
//                 sessionTitle: effectiveTitle,
//                 paymentAmount: effectivePrice,
//                 notes: `NDS Natural Health Report Course Registration: ${effectiveTitle}`,
//             });

//             if (!response.data?.success) {
//                 toast.error(response.data?.message || "Registration failed");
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

//             toast.success("सफलतापूर्वक रजिस्टर हो गए!");
//             setRegisterForm({
//                 firstName: "",
//                 phone: "",
//             });
//             setShowRegisterModal(false);
//         } catch (error) {
//             const message =
//                 error.response?.data?.message ||
//                 error.message ||
//                 "Registration me problem aayi";
//             toast.error(message);
//         } finally {
//             setIsProcessing(false);
//         }
//     };

//     const visibleSlides = [
//         testimonialSlides[activeSlide === 0 ? testimonialSlides.length - 1 : activeSlide - 1],
//         testimonialSlides[activeSlide],
//         testimonialSlides[(activeSlide + 1) % testimonialSlides.length],
//     ];

//     const visibleWhatsappSlides = [
//         whatsappChatScreens[activeWhatsappSlide === 0 ? whatsappChatScreens.length - 1 : activeWhatsappSlide - 1],
//         whatsappChatScreens[activeWhatsappSlide],
//         whatsappChatScreens[(activeWhatsappSlide + 1) % whatsappChatScreens.length],
//     ];

//     const visibleExpertSlides = [
//         expertReviews[activeExpertSlide === 0 ? expertReviews.length - 1 : activeExpertSlide - 1],
//         expertReviews[activeExpertSlide],
//         expertReviews[(activeExpertSlide + 1) % expertReviews.length],
//     ];

//     const visibleCelebritySlides = [
//         ndsCelebrityFollowers[activeCelebritySlide === 0 ? ndsCelebrityFollowers.length - 1 : activeCelebritySlide - 1],
//         ndsCelebrityFollowers[activeCelebritySlide],
//         ndsCelebrityFollowers[(activeCelebritySlide + 1) % ndsCelebrityFollowers.length],
//     ];

//     return (
//         <div className="min-h-screen bg-[linear-gradient(180deg,#fffaf4_0%,#fffef9_36%,#f2f7f2_100%)] text-stone-900">

//              <Helmet>
//                 <title>NDS Natural Health Report Course | खुद के डॉक्टर खुद बनें | ₹49</title>
//                 <meta name="description" content="घर बैठे FREE NDS Health Report करें और जानें अपनी Health की पूरी सच्चाई. ₹10,000 का कोर्स मात्र ₹49 में!. Get your FREE NDS Health Report at home and understand your body better. Learn natural healing with our ₹49 course. Visit our wellness center in Surat or get reports from home. " />
//                 <link rel="canonical" href={`https://jivandarshan.com${location.pathname}`} />
//             </Helmet>

//             {/* Hero Section */}
//             <section className="relative overflow-hidden py-2">
//                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(21,128,61,0.10),transparent_30%),radial-gradient(circle_at_top_right,rgba(245,158,11,0.12),transparent_34%)]" />
//                 <div className="relative mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
//                     <div className="mb-2 rounded-[22px] border border-amber-200 bg-[linear-gradient(135deg,#fff5cf_0%,#fff9eb_100%)] px-5 py-2 shadow-[0_12px_30px_rgba(180,132,20,0.18)]">
//                         <div className="text-center text-sm font-extrabold tracking-[0.14em] text-amber-900 uppercase sm:text-base">
//                             🎓 Free NDS Natural Health Report Course |  LIVE Session: 13 May, 7 PM to 7:45 PM
//                         </div>
//                     </div>
//                     <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
//                         <div>
//                             <h1 className="mt-2 text-[1.55rem] leading-tight font-bold text-green-950 sm:text-4xl lg:text-5xl">
//                                 🏠 घर बैठे FREE NDS Health Report करें और जानें अपनी Health की पूरी सच्चाई - <span className="text-amber-700">खुद के डॉक्टर खुद बनें</span>
//                             </h1>
//                             <p className="mt-3 text-sm leading-6 text-stone-700 sm:text-base sm:leading-7">
//                                 <strong className="text-red-700">₹10,000 का कोर्स मात्र ₹49 में! </strong>
//                                 यह एक प्रैक्टिकल लर्निंग कोर्स है। खुद रिपोर्ट करना सीखें, Report के Base पर आपकी Health की current status मोबाइल में ही जानें, समय बचाएं और पैसे बचाएं।
//                             </p>

//                             <div className="mt-4 rounded-[24px] border border-green-100 bg-white/95 p-4 shadow-sm">
//                                 <p className="text-sm font-bold text-green-800 leading-6">🎁 इस 45 मिनट के LIVE Session (7 PM - 7:45 PM) में आपको मिलेगा:</p>
//                                 <ul className="mt-2 space-y-2 text-sm text-stone-700">
//                                     <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">₹2000 का खुद का NDS Natural Health Report FREE</strong></span></li>
//                                     <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">₹8,000 के 4 परिवार के सदस्यों के रिपोर्ट FREE</strong></span></li>
//                                     <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">₹500 का Health Consultation FREE (महेंद्र सर से सीधे सवाल पूछें)</strong></span></li>
//                                     <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">₹100 की FREE Jivan Darshan NDS सेंटर विजिट + सेंटर पर FREE BMI रिपोर्ट</strong></span></li>
//                                     <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">B.V. Chauhan की NDS E-Books FREE</strong></span></li>
//                                 </ul>
//                             </div>

//                             <div className="mt-4 rounded-[24px] border border-amber-100 bg-amber-50 p-4 shadow-sm">
//                                 <p className="text-sm font-bold text-amber-900">🏠 घर बैठे, अपने मोबाइल पर सीखें</p>
//                                 <p className="mt-2 text-sm font-medium leading-6 text-stone-800">
//                                     कोई भी मेडिकल नॉलेज की जरूरत नहीं। सारी जानकारी आपके मोबाइल पर आसान भाषा में।
//                                 </p>
//                             </div>

//                             <div className="mt-5 flex flex-col gap-3">
//                                 <button
//                                     type="button"
//                                     onClick={openRegisterModal}
//                                     className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-3 text-white shadow-[0_14px_28px_rgba(22,101,52,0.24)] transition hover:bg-green-900"
//                                 >
//                                     <span className="text-[15px] font-bold">👉 ₹49 में अभी जॉइन करें - खुद के डॉक्टर खुद बनें</span>
//                                     <span className="text-xs font-medium mt-0.5 opacity-90">👉 FREE Health Consultation + 4 परिवार रिपोर्ट FREE</span>
//                                 </button>
//                                 <a
//                                     href="#whatsapp-results"
//                                     className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-6 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-50"
//                                 >
//                                     लोगों के असली परिणाम और अनुभव देखें
//                                 </a>
//                             </div>
//                         </div>

//                         {/* Right Side - Offer Card */}
//                         <div className="rounded-[28px] border border-amber-100 bg-[linear-gradient(180deg,#fffdf8_0%,#fff6e2_100%)] p-3 shadow-[0_20px_60px_rgba(62,47,18,0.10)] sm:p-4">
//                             <div className="grid gap-3">
//                                 <div className="rounded-[22px] border border-white/70 bg-white p-3 shadow-sm">
//                                     <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900">
//                                         <Gift size={14} />
//                                         फ्री बोनस (कुल वैल्यू: ₹10,600+)
//                                     </p>

//                                     <div className="mt-3 space-y-2.5">
//                                         {bonusItems.map((item, idx) => (
//                                             <div key={idx} className="rounded-2xl border border-emerald-100 bg-emerald-50 px-3.5 py-2">
//                                                 <div className="flex items-start gap-3">
//                                                     <BadgeCheck size={16} className="mt-0.5 shrink-0 text-green-700" />
//                                                     <p className="text-sm font-medium text-stone-700">{item}</p>
//                                                 </div>
//                                             </div>
//                                         ))}
//                                     </div>

//                                     <div className="mt-3 rounded-[20px] border border-rose-100 bg-white p-3 shadow-sm">
//                                         <p className="text-[13px] font-bold text-amber-800">✨ एक्स्ट्रा फ़ायदे:</p>
//                                         <ul className="mt-2 space-y-1 text-xs font-medium text-stone-600">
//                                             <li>• FREE मोबाइल ऐप एक्सेस</li>
//                                             <li>• FREE 45 मिनट लाइव वर्कशॉप</li>
//                                             <li>• महेंद्र सर से सीधे सवाल पूछने का मौका</li>
//                                             <li>• ₹100 की FREE Jivan Darshan NDS सेंटर विजिट + सेंटर पर FREE BMI रिपोर्ट</li>
//                                         </ul>
//                                     </div>

//                                     <div className="mt-3 text-center text-[13px] leading-5 font-bold text-green-800 bg-green-50 p-2 rounded-[16px]">
//                                         🔥 सिर्फ ₹49 में —<br />FREE Health Consultation + घर बैठे खुद के डॉक्टर बनने की स्किल
//                                     </div>

//                                     <div className="mt-3 rounded-2xl border border-dashed border-rose-200 bg-rose-50 px-3.5 py-2.5">
//                                         <div className="flex items-start gap-3">
//                                             <BadgeCheck size={16} className="mt-0.5 shrink-0 text-green-700" />
//                                             <div className="flex-1">
//                                                 <p className="text-xs text-stone-500 line-through">
//                                                     Total Value: ₹10,600+
//                                                 </p>
//                                                 <p className="mt-1 flex items-center text-xl font-extrabold text-green-800">
//                                                     <IndianRupee size={18} className="mr-1" />
//                                                     49
//                                                 </p>
//                                                 <p className="text-sm font-semibold text-stone-700">
//                                                     आज सिर्फ: ₹49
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
//                                     <span className="text-sm font-bold">👉 ₹49 में कोर्स जॉइन करें</span>
//                                     <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 NDS Natural Health Report Expert बनें</span>
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             {/* Video + Info Section */}
//             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
//                 <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
//                     <div className="rounded-[28px] border border-green-100 bg-white p-3 shadow-[0_18px_50px_rgba(36,61,40,0.08)] sm:p-4">
//                         <p className="mb-2 px-1 text-sm leading-6 font-semibold text-stone-800">
//                             📹 जानिए इस कोर्स के बारे में - एक झलक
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
//                                 ) : embeddedVideo?.type === "iframe" && !showIntroVideo && videoPosterUrl ? (
//                                     <button
//                                         type="button"
//                                         onClick={() => setShowIntroVideo(true)}
//                                         className="group relative h-full w-full"
//                                         aria-label="Play course intro video"
//                                     >
//                                         <img
//                                             src={videoPosterUrl}
//                                             alt="Course intro thumbnail"
//                                             className="h-full w-full object-cover"
//                                         />
//                                         <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent transition group-hover:from-black/70" />
//                                         <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
//                                             <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/18 ring-1 ring-white/40 backdrop-blur">
//                                                 <CirclePlay size={34} className="text-white" />
//                                             </span>
//                                             <p className="mt-4 text-sm font-bold tracking-[0.12em] uppercase">
//                                                 कोर्स के बारे में जानें
//                                             </p>
//                                         </div>
//                                     </button>
//                                 ) : embeddedVideo?.type === "iframe" ? (
//                                     <iframe
//                                         className="h-full w-full"
//                                         src={embeddedVideo.src}
//                                         title="Natural Health Report Course Video"
//                                         allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
//                                         allowFullScreen
//                                     />
//                                 ) : (
//                                     <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
//                                         <CirclePlay size={48} className="text-amber-300" />
//                                         <p className="mt-4 text-base font-semibold">
//                                             Course Introduction
//                                         </p>
//                                     </div>
//                                 )}
//                             </div>
//                         </div>
//                     </div>

//                     <div className="rounded-[28px] border border-green-100 bg-[linear-gradient(180deg,#f5fbf5_0%,#fffdf8_100%)] p-5 shadow-sm sm:p-6">
//                         <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-green-900 shadow-sm">
//                             <HeartPulse size={14} className="text-green-700" />
//                             आप क्या सीखेंगे?
//                         </p>

//                         <h2 className="mt-3 text-xl leading-tight font-bold text-green-950 sm:text-2xl">
//                             📚 NDS Natural Health Report कोर्स करके आप बन जाएंगे "खुद के डॉक्टर"
//                         </h2>

//                         <div className="mt-4 space-y-3">
//                             {whatYouWillLearn.map((item, idx) => (
//                                 <div key={idx} className="flex items-start gap-3">
//                                     <CheckCircle size={18} className="mt-0.5 shrink-0 text-green-600" />
//                                     <p className="text-sm font-medium text-stone-700">{item}</p>
//                                 </div>
//                             ))}
//                         </div>

//                         <div className="mt-4 rounded-2xl bg-amber-50 p-4 border border-amber-200">
//                             <p className="font-bold text-amber-900">🎁 याद रखें: ₹500 का Health Consultation भी बिल्कुल FREE मिलेगा!</p>
//                             <p className="mt-2 text-sm font-medium leading-6 text-stone-800">
//                                 महेंद्र कोराट सर से सीधे बात करने का मौका – अपनी सेहत से जुड़े सवाल पूछें, जानें रोग कहाँ से आया और कैसे ठीक होता है, और अपनी सेहत के लिए सही मार्गदर्शन पाएं!
//                             </p>
//                         </div>

//                         <div className="mt-4 flex flex-wrap gap-2">
//                             <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-900">
//                                 🏠 100% ऑनलाइन कोर्स
//                             </span>
//                             <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-900">
//                                 📱 मोबाइल ऐप एक्सेस
//                             </span>
//                             <span className="rounded-full bg-purple-50 px-3 py-1.5 text-xs font-bold text-purple-900">
//                                 🎓 LIVE प्रैक्टिकल सेशन
//                             </span>
//                             <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-900">
//                                 💬 FREE Consultation
//                             </span>
//                             <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-red-900">
//                                 📚 FREE B.V Chauhan NDS E-Boooks
//                             </span>
//                         </div>
//                     </div>
//                 </div>
//             </section>


//             {/* Button before Key Benefits */}
//             <div className="flex justify-center mt-6 mb-2">
//                 <a
//                     href="#whatsapp-results"
//                     className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-8 py-3 text-sm font-bold text-green-900 shadow-sm transition hover:bg-green-50"
//                 >
//                     लोगों के असली परिणाम और अनुभव देखें
//                 </a>
//             </div>

//             {/* Key Benefits Section */}
//             <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
//                 <div className="text-center mb-6">
//                     <h2 className="text-2xl font-extrabold text-green-950 sm:text-3xl">
//                         ✨ इस कोर्स के अनोखे फ़ायदे
//                     </h2>
//                     <p className="mt-2 text-sm text-stone-600 max-w-2xl mx-auto">
//                         सिर्फ ₹49 में पाएं ₹10,600+ वैल्यू के फ्री बोनस
//                     </p>
//                 </div>

//                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//                     {keyBenefits.map((benefit, idx) => (
//                         <div key={idx} className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm hover:shadow-md transition">
//                             <p className="text-sm font-bold text-stone-800">{benefit}</p>
//                         </div>
//                     ))}
//                 </div>
//             </section>
//             {/* Why 49 Section */}
//             <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
//                 <div className="rounded-[34px] border border-amber-200 bg-[linear-gradient(135deg,#fff8e7_0%,#ffffff_100%)] p-6 shadow-md sm:p-10 text-center">
//                     <h2 className="text-2xl font-extrabold text-stone-900 sm:text-3xl">
//                         🤔 ₹10,000 का NDS Natural Health Report Course मात्र ₹49 में क्यों?
//                     </h2>
//                     <p className="mt-4 text-base leading-7 font-medium text-stone-700 max-w-3xl mx-auto">
//                         यह जीवन दर्शन का एक <strong className="text-green-800">Awareness Campaign (जागरूकता अभियान)</strong> है। हम उन जरूरतमंद लोगों तक पहुंचना चाहते हैं जो अस्पतालों के चक्कर लगाकर और दवाइयां खाकर थक चुके हैं।
//                     </p>

//                     <div className="mt-6 inline-block rounded-2xl border border-green-100 bg-green-50 p-5 shadow-sm text-left">
//                         <ul className="space-y-3 text-sm sm:text-base font-bold text-stone-800">
//                             <li className="flex items-start gap-3">
//                                 <BadgeCheck size={20} className="mt-0.5 shrink-0 text-green-700" />
//                                 <span>मात्र ₹49 में आपका अपना <span className="text-green-800">₹2000 का NDS Natural Health Report FREE</span></span>
//                             </li>
//                             <li className="flex items-center justify-center py-1">
//                                 <Plus size={20} className="text-amber-600 font-extrabold" />
//                             </li>
//                             <li className="flex items-start gap-3">
//                                 <BadgeCheck size={20} className="mt-0.5 shrink-0 text-green-700" />
//                                 <span>आपके परिवार के अन्य 4 सदस्यों के <span className="text-green-800">₹8,000 के रिपोर्ट भी FREE</span></span>
//                             </li>
//                             <li className="flex items-center justify-center py-1">
//                                 <Plus size={20} className="text-amber-600 font-extrabold" />
//                             </li>
//                             <li className="flex items-start gap-3">
//                                 <BadgeCheck size={20} className="mt-0.5 shrink-0 text-green-700" />
//                                 <span>घर बैठे रिपोर्ट पर <span className="text-green-800">FREE Consulting</span> (जिसकी रेगुलर फीस ₹500 है)</span>
//                             </li>
//                         </ul>
//                     </div>

//                     <div className="mt-8">
//                         <p className="text-lg font-bold text-stone-900 mb-4">तो फिर इंतजार किस बात का? आज ही रजिस्टर करें!</p>
//                         <button
//                             type="button"
//                             onClick={openRegisterModal}
//                             className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-8 py-3.5 text-white shadow-lg transition hover:bg-green-900"
//                         >
//                             <span className="text-[16px] font-extrabold">👉 अभी ₹49 में रजिस्टर करें</span>
//                             <span className="text-xs font-medium mt-1 opacity-90">👉 घर बैठे खुद के डॉक्टर खुद बनें</span>
//                         </button>
//                     </div>
//                 </div>
//             </section>

//             {/* Button before Infographic Section */}
//             <div className="flex justify-center mt-6 mb-6">
//                 <a
//                     href="#whatsapp-results"
//                     className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-8 py-3 text-sm font-bold text-green-900 shadow-sm transition hover:bg-green-50"
//                 >
//                     लोगों के असली परिणाम और अनुभव देखें
//                 </a>
//             </div>

//             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
//                 <div className="overflow-hidden rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#f8fff6_0%,#fffdf7_100%)] shadow-[0_20px_60px_rgba(36,61,40,0.10)]">
//                     <div className="bg-[linear-gradient(180deg,rgba(34,197,94,0.08)_0%,rgba(255,248,232,0.55)_100%)] px-5 py-4 text-center sm:px-8">
//                         <h2 className="mx-auto max-w-5xl text-xl font-extrabold leading-tight text-green-900 sm:text-3xl">
//                             🌿 जानिए आपके शरीर में रोग कैसे हुआ और उसकी असली वजह क्या है — Jivan Darshan NDS किसी भी बीमारी को जड़ से कैसे ठीक करता है?
//                         </h2>
//                         <div className="mx-auto mt-2 max-w-4xl space-y-3">
//                             <p className="text-[16px] font-bold leading-6 text-stone-800 sm:text-lg">
//                                 <span className="bg-amber-100 px-2 py-1 rounded">घर बैठे कराएं NDS NATURAL HEALTH REPORT और खुद के डॉक्टर खुद बनें — बिना दवा, बिना पाउडर के!</span>
//                             </p>
//                             <p className="text-sm font-medium leading-6 text-stone-600 sm:text-base">
//                                 अधिकतर दवाई केवल लक्षणों को दबाते हैं… लेकिन सही उपचार तब होता है जब शरीर, मन और जीवनशैली को संतुलित किया जाता है।
//                             </p>
//                             <p className="text-[15px] font-bold text-green-800 sm:text-lg">
//                                 Jivan Darshan NDS आपके शरीर को प्राकृतिक तरीके से डिटॉक्स, संतुलित और मजबूत करता है — बिना किसी दवा या पाउडर के।
//                             </p>
//                             <div className="mt-4 flex justify-center">
//                                 <p className="text-[15px] font-extrabold text-amber-900 bg-amber-100/80 inline-block px-4 py-2 rounded-xl border border-amber-300 shadow-sm sm:text-lg">
//                                     ✨ NDS Natural Health Report निकालना सीखें और Natural Panchkarma के जरिए अपने शरीर को डिटॉक्स करें!
//                                 </p>
//                             </div>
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

//             {/* Doctor's Opinion Section */}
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
//                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
//                             aria-label="Previous expert cards"
//                         >
//                             <ChevronLeft size={20} />
//                         </button>

//                         <button
//                             type="button"
//                             onClick={nextExpertSlide}
//                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
//                             aria-label="Next expert cards"
//                         >
//                             <ChevronRight size={20} />
//                         </button>

//                         <div className="flex items-center justify-center gap-4 overflow-hidden px-2 pb-2">
//                             {visibleExpertSlides.map((expert, index) => (
//                                 <article
//                                     key={`${expert.name}-${index}`}
//                                     className="relative w-[320px] shrink-0 snap-center overflow-hidden rounded-[28px] border border-green-100 bg-white px-5 pb-6 pt-6 text-center shadow-[0_16px_40px_rgba(36,61,40,0.08)] transition-all duration-300"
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
//                                     <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-[linear-gradient(90deg,#f59e0b_0%,#22c55e_100%)]" />
//                                     <p className="mt-4 text-sm font-semibold leading-7 text-stone-700">
//                                         {expert.summary}
//                                     </p>
//                                 </article>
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
//                     </div>

//                     <div className="group relative mt-5">
//                         <button
//                             type="button"
//                             onClick={prevCelebritySlide}
//                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
//                             aria-label="Previous celebrity cards"
//                         >
//                             <ChevronLeft size={20} />
//                         </button>

//                         <button
//                             type="button"
//                             onClick={nextCelebritySlide}
//                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
//                             aria-label="Next celebrity cards"
//                         >
//                             <ChevronRight size={20} />
//                         </button>

//                         <div className="flex items-center justify-center gap-4 overflow-hidden px-2 pb-2">
//                             {visibleCelebritySlides.map((person, index) => (
//                                 <article
//                                     key={`${person.name}-${index}`}
//                                     className="relative w-[280px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_12px_32px_rgba(36,61,40,0.08)] transition-all duration-300"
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
//                             <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
//                                 <p className="text-sm font-bold text-green-800">
//                                     👉 ₹2000 का NDS Natural Health Report सिर्फ ₹49 में + FREE Consultation
//                                 </p>
//                             </div>
//                             <p className="mt-4 text-sm font-bold text-green-800">
//                                 👉 कोई भी ऑपरेशन या सर्जरी कराने से पहले एक बार NDS का प्राकृतिक तरीका जरूर आजमाएं। आप खुद ही चमत्कार देखेंगे।
//                             </p>
//                         </div>
//                         <div className="md:w-1/3">
//                             <div className="overflow-hidden rounded-2xl shadow-xl">
//                                 <img
//                                     src={miracleStory.image}
//                                     alt={miracleStory.alt}
//                                     className="h-auto w-full object-cover"
//                                     loading="lazy"
//                                 />
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             {/* YouTube Testimonials Section */}
//             <section id="testimonials" className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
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


//             {/* WhatsApp Results Section */}
//             <section id="whatsapp-results" className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
//                 <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#fffef8_0%,#f8fff6_100%)] px-4 py-4 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
//                     <div className="mb-4 text-center">
//                         <h2 className="text-xl font-extrabold text-green-900 sm:text-3xl">
//                             Jivan Darshan NDS के बेहतरीन परिणाम
//                         </h2>
//                         <p className="mt-1 text-sm font-semibold text-stone-500">
//                             देखिए कैसे लोग हमारे प्राकृतिक सिस्टम से अपना जीवन बदल रहे हैं
//                         </p>
//                     </div>

//                     <div className="group relative mt-5">
//                         <button
//                             type="button"
//                             onClick={prevWhatsappSlide}
//                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
//                             aria-label="Previous screenshots"
//                         >
//                             <ChevronLeft size={20} />
//                         </button>

//                         <button
//                             type="button"
//                             onClick={nextWhatsappSlide}
//                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
//                             aria-label="Next screenshots"
//                         >
//                             <ChevronRight size={20} />
//                         </button>

//                         <div className="flex items-center justify-center gap-4 overflow-hidden px-2 pb-4">
//                             {visibleWhatsappSlides.map((card, index) => (
//                                 <article
//                                     key={`${card.image}-${index}`}
//                                     className="relative w-[280px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_10px_30px_rgba(36,61,40,0.06)] transition-all duration-300"
//                                 >
//                                     <div className="bg-[linear-gradient(180deg,#f4fbf4_0%,#ffffff_100%)] p-2.5">
//                                         <div className="overflow-hidden rounded-[18px] border border-green-100 bg-white">
//                                             <img
//                                                 src={card.image}
//                                                 alt={card.title}
//                                                 className="h-full w-full object-cover"
//                                                 loading="lazy"
//                                             />
//                                         </div>
//                                     </div>
//                                 </article>
//                             ))}
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             {/* Trust Points Section */}
//             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
//                 <div className="rounded-[32px] border border-green-100 bg-white p-5 shadow-sm">
//                     <div className="grid gap-4 sm:grid-cols-3">
//                         {trustPoints.map((point, idx) => (
//                             <div key={idx} className="rounded-2xl border border-green-50 bg-green-50/30 px-4 py-3">
//                                 <ShieldCheck className="text-green-700" size={18} />
//                                 <p className="mt-2 text-sm leading-6 text-stone-700">{point}</p>
//                             </div>
//                         ))}
//                     </div>
//                 </div>
//             </section>

//             {/* FAQ Section */}
//             <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
//                 <div className="mx-auto max-w-4xl rounded-[32px] border border-green-100 bg-white p-5 shadow-[0_18px_60px_rgba(36,61,40,0.06)] sm:p-6">
//                     <div className="text-center">
//                         <h2 className="text-2xl font-bold text-green-950 sm:text-3xl">
//                             ❓ अक्सर पूछे जाने वाले सवाल
//                         </h2>
//                     </div>
//                     <div className="mt-5 space-y-3">
//                         {faqs.map((faq, index) => (
//                             <div
//                                 key={index}
//                                 className={`overflow-hidden rounded-2xl border transition-all duration-300 ${openFaqIndex === index ? "border-green-200 bg-green-50/50 shadow-sm" : "border-stone-100 bg-white hover:border-green-100"
//                                     }`}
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
//                                     className={`px-4 pb-4 transition-all duration-300 ease-in-out ${openFaqIndex === index ? "block opacity-100" : "hidden opacity-0"
//                                         }`}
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

//             {/* Final CTA Section */}
//             <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
//                 <div className="rounded-[28px] bg-green-950 px-5 py-6 text-white text-center">
//                     <h3 className="text-xl font-bold sm:text-2xl">
//                         🎓 ₹49 में बनें "खुद के डॉक्टर"
//                     </h3>
//                     <p className="mt-2 text-sm text-green-100 max-w-2xl mx-auto">
//                         FREE Health Consultation + घर बैठे NDS Natural Health Report बनाना सीखें + परिवार की सेहत खुद समझें + ₹10,600+ के फ्री बोनस पाएं
//                     </p>
//                     <div className="mt-5">
//                         <button
//                             type="button"
//                             onClick={openRegisterModal}
//                             className="inline-flex items-center justify-center rounded-full bg-white px-8 py-3 text-sm font-extrabold text-green-950 shadow-xl transition hover:bg-green-50"
//                         >
//                             ₹49 में अभी कोर्स जॉइन करें
//                         </button>
//                     </div>
//                     <p className="mt-4 text-xs text-green-200">
//                         ⚠️ सीमित सीटें • जल्दी करें • FREE Health Consultation के साथ
//                     </p>
//                 </div>
//             </section>

//             {/* Contact Section */}
//             <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8 mb-20">
//                 <div className="rounded-[34px] border border-green-100 bg-white px-4 py-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-6">
//                     <h2 className="text-xl font-bold text-green-950 sm:text-2xl">
//                         संपर्क करें
//                     </h2>
//                     <div className="mt-3 grid gap-3 md:grid-cols-2">
//                         <div className="rounded-3xl border border-amber-100 bg-amber-50 px-4 py-3">
//                             <p className="text-xs font-extrabold tracking-[0.18em] text-amber-800 uppercase">
//                                 मोबाइल नंबर
//                             </p>
//                             <p className="mt-1 flex items-center gap-2 text-base font-bold text-stone-900">
//                                 <Phone size={16} className="text-amber-800" />
//                                 +91 98248 78118
//                             </p>
//                         </div>
//                         <div className="rounded-3xl border border-green-100 bg-green-50 px-4 py-3">
//                             <p className="text-xs font-extrabold tracking-[0.18em] text-green-800 uppercase">
//                                 पता (सेंटर विजिट के लिए)
//                             </p>
//                             <div className="mt-1 text-sm leading-6 font-bold text-stone-900">
//                                 <p className="mb-2">
//                                     <span className="text-green-800 font-extrabold">अडाजन सेंटर:</span><br />
//                                     410, 4th फ्लोर, प्रोटॉन प्लस, क्रोमा शोरूम के ऊपर, स्टार बाज़ार के पीछे, पाल, अडाजन, सूरत
//                                 </p>
//                                 <p>
//                                     <span className="text-green-800 font-extrabold">वराछा सेंटर:</span><br />
//                                     1st फ्लोर, ईश्वरकृपा सोसाइटी, बॉम्बे मार्केट-पुणागाम रोड, त्रिकमनगर-2, लक्ष्मी कृपा सोसाइटी, वराछा, सूरत, गुजरात 395010
//                                 </p>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             {/* Sticky Bottom CTA */}
//             {/* <div className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-white via-white to-white/95 p-3 pb-4 flex justify-center shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
//                 <button
//                     type="button"
//                     onClick={openRegisterModal}
//                     className="flex w-full max-w-[90vw] sm:max-w-sm flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white shadow-lg transition hover:bg-green-900"
//                 >
//                     <span className="text-[15px] font-bold">👉 ₹49 में अभी जॉइन करें</span>
//                     <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 FREE Health Consultation + खुद के डॉक्टर खुद बनें</span>
//                 </button>
//             </div> */}

//              <div className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-white via-white to-white/95 pt-2 pb-3 flex flex-col items-center shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">

//                 <div className="flex flex-col items-center gap-1.5 px-3 w-full">

//                     {/* Top Line */}
//                     <div className="text-[10px] font-medium text-black bg-green-50 px-0 py-1 rounded-full w-full max-w-[98vw] sm:max-w-sm text-center leading-tight">
//                         ✅ Payment के बाद आपका Registration Confirm • पूरी जानकारी WhatsApp पर मिलेगी
//                     </div>

//                     {/* Main Button */}
//                     <button
//                         type="button"
//                         onClick={openRegisterModal}
//                         className="flex w-full max-w-[90vw] sm:max-w-sm flex-col items-center justify-center rounded-full bg-green-800 px-6 py-1.5 text-white shadow-lg transition hover:bg-green-900"
//                     >
//                         <span className="text-[15px] font-bold">
//                             👉 ₹49 में अभी जॉइन करें
//                         </span>
//                         <span className="text-[10px] font-medium mt-0.5 opacity-90">
//                             👉 FREE Health Consultation + खुद के डॉक्टर खुद बनें
//                         </span>
//                     </button>

//                     {/* Bottom Line */}
//                     <div className="text-[10px] font-medium text-black bg-amber-50 px-2 py-1 rounded-full w-full max-w-[92vw] sm:max-w-sm text-center leading-tight">
//                         📞 किसी भी जानकारी के लिए Call/WhatsApp करें: 98248 78118
//                     </div>

//                 </div>

//             </div>

//             {/* Registration Modal */}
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
//                                     Details भरें और जॉइन करें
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

//                         <form onSubmit={handleRegisterSubmit} className="space-y-4 px-5 py-5 sm:px-6 sm:py-6">
//                             <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-800 text-center font-bold">
//                                 🎁 FREE Health Consultation (₹500) + 4 परिवार रिपोर्ट FREE (₹8000)
//                             </div>

//                             <div>
//                                 <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
//                                     पूरा नाम
//                                 </label>
//                                 <input
//                                     type="text"
//                                     name="firstName"
//                                     value={registerForm.firstName}
//                                     onChange={handleRegisterInputChange}
//                                     placeholder="अपना नाम लिखें"
//                                     disabled={isProcessing}
//                                     required
//                                     className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
//                                 />
//                             </div>

//                             <div>
//                                 <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
//                                     मोबाइल नंबर
//                                 </label>
//                                 <input
//                                     type="tel"
//                                     name="phone"
//                                     value={registerForm.phone}
//                                     onChange={handleRegisterInputChange}
//                                     placeholder="10 अंकों का मोबाइल नंबर"
//                                     disabled={isProcessing}
//                                     required
//                                     className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
//                                 />
//                             </div>

//                             <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-900">
//                                 {effectiveTitle}
//                                 <div className="mt-1 font-bold">
//                                     कोर्स फीस: ₹{effectivePrice}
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
//                                     "Register & Pay Now"
//                                 )}
//                             </button>
//                         </form>
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// };

// export default ReportCourse;





// // // // import React, { useEffect, useState } from "react";
// // // // import { Link, useLocation } from "react-router-dom";
// // // // import { toast } from "react-hot-toast";
// // // // import {
// // // //     CheckCircle,
// // // //     ChevronRight,
// // // //     ChevronLeft,
// // // //     HeartPulse,
// // // //     ShieldCheck,
// // // //     X,
// // // //     Loader2,
// // // //     Gift,
// // // //     Phone,
// // // //     FileText,
// // // //     Leaf,
// // // //     CirclePlay,
// // // //     IndianRupee
// // // // } from "lucide-react";
// // // // import api from "../services/api";

// // // // const faqs = [
// // // //     {
// // // //         question: "1. આ Natural Health Report શું છે?",
// // // //         answer: "આ રિપોર્ટ દ્વારા તમે જાણી શકશો કે તમારા શરીરમાં કઈ જગ્યાએ કચરો (Toxins) જમા છે, જેના લીધે બીમારીઓ આવે છે. આ કોઈ મેડિકલ લેબ રિપોર્ટ નથી, પણ Jivan Darshan NDS મુજબ શરીરની સાચી સ્થિતિ સમજવાની રીત છે."
// // // //     },
// // // //     {
// // // //         question: "2. શું ₹49 માં કોઈ બીજી છુપી ફી (Hidden Charges) છે?",
// // // //         answer: "ના, બિલકુલ નહીં. માત્ર ₹49 માં તમને 1 નહિ પણ 5 પરિવારના સભ્યોના રિપોર્ટ કાઢતા શીખવવામાં આવશે. આ એક અવેરનેસ (Awareness) કેમ્પેઇન છે એટલે ફી સાવ ઓછી રાખી છે."
// // // //     },
// // // //     {
// // // //         question: "3. જો રિપોર્ટમાં કોઈ બીમારી દેખાય તો?",
// // // //         answer: "રિપોર્ટમાં તમને બીમારીનું મૂળ કારણ દેખાશે. ત્યારબાદ અમારા 18 વર્ષના અનુભવી એક્સપર્ટ મહેન્દ્ર કોરાટ તમને ઘરે બેઠા દવાઓ વગર natural રીતે કેમ ઠીક થવું તેનું માર્ગદર્શન આપશે."
// // // //     },
// // // //     {
// // // //         question: "4. મારે ક્યાંય જવાની જરૂર પડશે?",
// // // //         answer: "ના, બધું જ ઓનલાઈન છે. તમારે ક્યાંય જવાની જરૂર નથી. તમારા મોબાઈલમાં ઘરે બેઠા જ બધું સમજી શકશો."
// // // //     },
// // // //     {
// // // //         question: "5. તમારું સેન્ટર ક્યાં આવેલું છે? શું હું ત્યાં રૂબરૂ આવી શકું?",
// // // //         answer: "હા, તમે અમારા સેન્ટર પર રૂબરૂ આવી શકો છો. અમારું સરનામું છે: 125, પ્રથમ માળ, 4D સ્ક્વેર મોલ, મોટેરા, અમદાવાદ. તમે અહીં આવીને પણ માર્ગદર્શન મેળવી શકો છો."
// // // //     },
// // // //     {
// // // //         question: "6. આ કોર્સમાં કેવી રીતે જોડાવું?",
// // // //         answer: "આ પેજ પર આપેલા 'હવે રજીસ્ટર કરો' બટન પર ક્લિક કરો. તમારી વિગતો ભરીને ₹49 નું પેમેન્ટ કરો. પેમેન્ટ સફળ થતાં તમને WhatsApp પર વધુ માહિતી મળી જશે."
// // // //     },
// // // //     {
// // // //         question: "7. જો હું લાઇવ સેશન ચૂકી જાઉં તો શું?",
// // // //         answer: "જો તમે કોઈ કારણસર લાઇવ સેશન ચૂકી જાઓ છો, તો ચિંતા કરશો નહીં. તમારું રજીસ્ટ્રેશન આવનારા આગલા સેશન માટે આપમેળે (automatically) થઈ જશે. આ સેશન દર બુધવારે યોજવામાં આવે છે."
// // // //     }
// // // // ];

// // // // const testimonialSlides = [
// // // //     {
// // // //         id: 1,
// // // //         title: "જયશ્રી બેન, Bangalore થી",
// // // //         subtitle: "12 વર્ષથી Rheumatoid Arthritis થી પરેશાન, ચાલવું પણ મુશ્કેલ હતું",
// // // //         youtubeUrl: "https://youtube.com/shorts/xIY0PzaIuRQ?si=4T2zjAllW0bv7mIC",
// // // //     },
// // // //     {
// // // //         id: 2,
// // // //         title: "ભરત પરમાર – 14 બીમારીઓથી 1 સાથે સંઘર્ષ",
// // // //         subtitle: "BP 180 સુધી, શરીરમાં 14 બીમારીઓ અને દરરોજ ડર અને ગભરામણ",
// // // //         youtubeUrl: "https://youtube.com/shorts/EJKj1CByQ-Y?si=Eja2on9I-pyOY4r6",
// // // //     },
// // // //     {
// // // //         id: 3,
// // // //         title: "જૂની સ્કીન સમસ્યાથી રાહત",
// // // //         subtitle: "ઘણા વર્ષોથી સ્કીનની સમસ્યા (Psoriasis) થી પરેશાન હતા, દવાઓથી પણ ખાસ ફરક ન પડ્યો",
// // // //         youtubeUrl: "https://youtube.com/shorts/FWYIP5WcoSk?si=t1B4EAtFCmY9S3PR",
// // // //     },
// // // //     {
// // // //         id: 4,
// // // //         title: "ઉમેશ જી – BP, વજન",
// // // //         subtitle: "ડોક્ટરોએ કહ્યું હતું કે BP ની દવા ક્યારેય બંધ નહીં થાય, પણ Jivan Darshan NDS થી જોડાવા પછી દવાથી પણ રાહત મળી અને વજન પણ કંટ્રોલ થયો.",
// // // //         youtubeUrl: "https://youtube.com/shorts/J-2KJ44V8bg?si=Dz4_PM_MudMsL25W",
// // // //     },
// // // // ];

// // // // const miracleStory = {
// // // //     title: "ડોક્ટરે કહી દીધું હતું — 6 મહિનાથી વધારે નહીં",
// // // //     story: "જ્યારે ડોક્ટરોએ માત્ર 6 મહિનાનો સમય આપ્યો હતો, ત્યારે તેમણે NDS અપનાવ્યું. આજે 6 વર્ષ વીતી ગયા છે અને તેઓ સંપૂર્ણ સ્વસ્થ છે. કોઈ ઓપરેશન કે કીમો વગર, માત્ર પ્રાકૃતિક જીવનશૈલીથી. આ કોઈ ચમત્કાર નથી, પરંતુ NDS સિસ્ટમની તાકાત છે.",
// // // //     image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/WhatsApp_Image_2026-04-22_at_14.20.14_1.jpg?v=1776855977",
// // // //     alt: "Miracle Story - NDS Success"
// // // // };

// // // // const whatsappChatScreens = [
// // // //     {
// // // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/f3.jpg?v=1776856724",
// // // //         title: "Burns Extra Fat Increase Metabolism",
// // // //     },
// // // //     {
// // // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/1f.jpg?v=1776856724",
// // // //         title: "Cleanse Liver, Lungs & Kidneys",
// // // //     },
// // // //     {
// // // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/f4.jpg?v=1776856724",
// // // //         title: "Manage Blood Sugar Level",
// // // //     },
// // // //     {
// // // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/f2.jpg?v=1776856724",
// // // //         title: "Improves Heart Health",
// // // //     },
// // // // ];

// // // // const YOUTUBE_REGEX = /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtu\.be\/)([\w-]{6,})/i;

// // // // const getVideoEmbed = (url, autoplay = true) => {
// // // //     if (!url) return null;
// // // //     const trimmed = url.trim();
// // // //     const youtubeMatch = trimmed.match(YOUTUBE_REGEX);
// // // //     if (youtubeMatch) {
// // // //         const autoplayParam = autoplay ? "&autoplay=1" : "";
// // // //         return {
// // // //             type: "iframe",
// // // //             src: `https://www.youtube.com/embed/${youtubeMatch[1]}?fs=0&playsinline=1&modestbranding=1&rel=0&showinfo=0&controls=1${autoplayParam}`,
// // // //         };
// // // //     }
// // // //     if (trimmed.includes("youtube.com/embed/")) {
// // // //         return { type: "iframe", src: trimmed };
// // // //     }
// // // //     if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
// // // //         return { type: "video", src: trimmed };
// // // //     }
// // // //     return { type: "iframe", src: trimmed };
// // // // };

// // // // const ReportCourse = () => {
// // // //     const location = useLocation();
// // // //     const [activeSlide, setActiveSlide] = useState(0);
// // // //     const [showRegisterModal, setShowRegisterModal] = useState(false);
// // // //     const [isProcessing, setIsProcessing] = useState(false);
// // // //     const [openFaqIndex, setOpenFaqIndex] = useState(null);
// // // //     const [registerForm, setRegisterForm] = useState({
// // // //         firstName: "",
// // // //         phone: "",
// // // //     });

// // // //     const [activeWhatsappSlide, setActiveWhatsappSlide] = useState(0);

// // // //     const nextSlide = () => setActiveSlide((prev) => (prev + 1) % testimonialSlides.length);
// // // //     const prevSlide = () => setActiveSlide((prev) => prev === 0 ? testimonialSlides.length - 1 : prev - 1);

// // // //     const nextWhatsappSlide = () => {
// // // //         setActiveWhatsappSlide((prev) => (prev + 1) % whatsappChatScreens.length);
// // // //         const container = document.getElementById('whatsapp-scroll-container-report');
// // // //         if (container) {
// // // //             const cardWidth = container.scrollWidth / whatsappChatScreens.length;
// // // //             container.scrollBy({ left: cardWidth, behavior: 'smooth' });
// // // //         }
// // // //     };
// // // //     const prevWhatsappSlide = () => {
// // // //         setActiveWhatsappSlide((prev) => (prev === 0 ? whatsappChatScreens.length - 1 : prev - 1));
// // // //         const container = document.getElementById('whatsapp-scroll-container-report');
// // // //         if (container) {
// // // //             const cardWidth = container.scrollWidth / whatsappChatScreens.length;
// // // //             container.scrollBy({ left: -cardWidth, behavior: 'smooth' });
// // // //         }
// // // //     };

// // // //     const visibleSlides = [
// // // //         testimonialSlides[activeSlide === 0 ? testimonialSlides.length - 1 : activeSlide - 1],
// // // //         testimonialSlides[activeSlide],
// // // //         testimonialSlides[(activeSlide + 1) % testimonialSlides.length],
// // // //     ];

// // // //     useEffect(() => {
// // // //         document.title = "Natural Health Report Course | Jivan Darshan NDS";
// // // //     }, []);

// // // //     const toggleFaq = (index) => {
// // // //         setOpenFaqIndex(openFaqIndex === index ? null : index);
// // // //     };

// // // //     const handleRegisterInputChange = (e) => {
// // // //         const { name, value } = e.target;
// // // //         setRegisterForm((prev) => ({
// // // //             ...prev,
// // // //             [name]: name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value,
// // // //         }));
// // // //     };

// // // //     const loadCashfree = async () => {
// // // //         if (window.Cashfree) return window.Cashfree;
// // // //         return new Promise((resolve) => {
// // // //             const script = document.createElement("script");
// // // //             script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
// // // //             script.onload = () => resolve(window.Cashfree);
// // // //             script.onerror = () => resolve(null);
// // // //             document.body.appendChild(script);
// // // //         });
// // // //     };

// // // //     const handleOnlinePayment = async ({
// // // //         paymentSessionId,
// // // //         cashfreeOrderId,
// // // //         registrationId,
// // // //         cashfreeMode,
// // // //     }) => {
// // // //         try {
// // // //             if (!paymentSessionId) {
// // // //                 toast.error("Payment session id is missing.");
// // // //                 setIsProcessing(false);
// // // //                 return false;
// // // //             }

// // // //             const CashfreeInit = await loadCashfree();
// // // //             if (!CashfreeInit) {
// // // //                 toast.error("Failed to load Cashfree");
// // // //                 setIsProcessing(false);
// // // //                 return false;
// // // //             }

// // // //             const cashfree = CashfreeInit({
// // // //                 mode: cashfreeMode || "sandbox",
// // // //             });

// // // //             const checkoutOptions = {
// // // //                 paymentSessionId,
// // // //                 redirectTarget: "_modal",
// // // //             };

// // // //             return cashfree.checkout(checkoutOptions).then(async (result) => {
// // // //                 if (result.error) {
// // // //                     toast.error(result.error.message || "Payment Failed");
// // // //                     setIsProcessing(false);
// // // //                     return false;
// // // //                 }

// // // //                 if (result.redirect) {
// // // //                     setIsProcessing(false);
// // // //                     return false;
// // // //                 }

// // // //                 if (result.paymentDetails) {
// // // //                     try {
// // // //                         const verifyRes = await api.post(
// // // //                             "/site/session-course-registrations/verify-payment",
// // // //                             {
// // // //                                 registrationId,
// // // //                                 order_id: cashfreeOrderId,
// // // //                             }
// // // //                         );

// // // //                         if (verifyRes.data?.success) {
// // // //                             toast.success("Payment successful!");
// // // //                             return true;
// // // //                         }

// // // //                         toast.error("Verification failed");
// // // //                         setIsProcessing(false);
// // // //                         return false;
// // // //                     } catch (err) {
// // // //                         toast.error("Payment verification failed");
// // // //                         setIsProcessing(false);
// // // //                         return false;
// // // //                     }
// // // //                 }

// // // //                 setIsProcessing(false);
// // // //                 return false;
// // // //             });
// // // //         } catch (error) {
// // // //             toast.error("Failed to start online payment");
// // // //             setIsProcessing(false);
// // // //             return false;
// // // //         }
// // // //     };

// // // //     const handleRegisterSubmit = async (e) => {
// // // //         e.preventDefault();

// // // //         const trimmedName = registerForm.firstName.trim();
// // // //         const trimmedPhone = registerForm.phone.trim();

// // // //         if (!trimmedName) {
// // // //             toast.error("Please enter your name");
// // // //             return;
// // // //         }

// // // //         if (trimmedPhone.length < 10) {
// // // //             toast.error("Please enter a valid mobile number");
// // // //             return;
// // // //         }

// // // //         setIsProcessing(true);

// // // //         try {
// // // //             const response = await api.post("/site/session-course-registrations", {
// // // //                 fullName: trimmedName,
// // // //                 phone: trimmedPhone,
// // // //                 sessionTitle: "Natural Health Report Course",
// // // //                 paymentAmount: 49,
// // // //                 notes: "Registration for Natural Health Report Course",
// // // //                 sourcePage: "report-course",
// // // //             });

// // // //             if (!response.data?.success) {
// // // //                 toast.error(response.data?.message || "Registration failed");
// // // //                 return;
// // // //             }

// // // //             if (response.data?.paymentSessionId && response.data?.cashfreeOrderId && response.data?.data?._id) {
// // // //                 const paymentStarted = await handleOnlinePayment({
// // // //                     paymentSessionId: response.data?.paymentSessionId,
// // // //                     cashfreeOrderId: response.data?.cashfreeOrderId,
// // // //                     registrationId: response.data?.data?._id,
// // // //                     cashfreeMode: response.data?.cashfreeMode,
// // // //                 });

// // // //                 if (!paymentStarted) {
// // // //                     return;
// // // //                 }
// // // //             }

// // // //             toast.success("Registration successful!");
// // // //             setRegisterForm({ firstName: "", phone: "" });
// // // //             setShowRegisterModal(false);
// // // //         } catch (error) {
// // // //             const message = error.response?.data?.message || error.message || "An error occurred during registration";
// // // //             toast.error(message);
// // // //         } finally {
// // // //             setIsProcessing(false);
// // // //         }
// // // //     };

// // // //     return (
// // // //         <div className="min-h-screen bg-green-50 text-stone-900 font-sans pb-24">
// // // //             {/* Header / Hero Section */}
// // // //             <header className="bg-white shadow-sm py-4 relative overflow-hidden">
// // // //                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.1),transparent_50%)]" />
// // // //                 <div className="max-w-4xl mx-auto px-4 relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
// // // //                     <div className="flex-shrink-0">
// // // //                         <img src="/NDS.png" alt="Jivan Darshan Logo" className="h-16 md:h-20 object-contain drop-shadow-md" />
// // // //                     </div>
// // // //                     <div className="text-center md:text-right flex-1">
// // // //                         <span className="inline-block px-4 py-1 rounded-full bg-emerald-100 text-emerald-800 font-semibold text-xs mb-2 border border-emerald-200">
// // // //                             🌿 Jivan Darshan – New Diet System (NDS)
// // // //                         </span>
// // // //                         <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-green-950 mb-2 leading-tight">
// // // //                             Natural Health Report Course <span className="text-rose-600 text-lg sm:text-2xl block mt-1">(₹10,000 ના રિપોર્ટ માત્ર ₹49 માં)</span>
// // // //                         </h1>
// // // //                         <p className="text-sm sm:text-base text-stone-600 font-medium max-w-xl ml-auto">
// // // //                             માત્ર ₹49 ના કોર્સમાં તમે પોતાનો અને તમારા પરિવારનો હેલ્થ રિપોર્ટ કાઢવાનું શીખી શકશો. કોઈ દવા કે પાવડર વગર <strong className="text-emerald-700">ખુદ કે ડોક્ટર ખુદ બનો</strong>!
// // // //                         </p>
// // // //                         <div className="mt-3 flex flex-col sm:flex-row items-center justify-center md:justify-end gap-3">
// // // //                             <button onClick={() => {
// // // //                                 const el = document.getElementById('testimonials-section');
// // // //                                 if (el) el.scrollIntoView({ behavior: 'smooth' });
// // // //                             }} className="text-emerald-700 bg-emerald-50 px-4 py-1.5 rounded-full font-semibold text-xs sm:text-sm border border-emerald-200 hover:bg-emerald-100 transition inline-flex items-center">
// // // //                                 લોકોના અસલી પરિણામ જુઓ <ChevronRight size={16} className="ml-1" />
// // // //                             </button>
// // // //                         </div>
// // // //                     </div>
// // // //                 </div>
// // // //             </header>

// // // //             <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">

// // // //                 {/* Important Alert
// // // //                 <div className="bg-red-50 border border-red-200 rounded-2xl p-5 shadow-sm">
// // // //                     <h3 className="flex items-center text-red-800 font-bold text-lg mb-2">
// // // //                         <span className="text-xl mr-2">⚠️</span> Important & Honest Clarification (ખૂબ જ જરૂરી)
// // // //                     </h3>
// // // //                     <ul className="space-y-2 text-red-700/90 font-medium ml-8 list-disc">
// // // //                         <li>આ course કોઈપણ બીમારીને cure કરવાનો દાવો કરતું નથી.</li>
// // // //                         <li>આ medical treatment નો વિકલ્પ નથી.</li>
// // // //                         <li>કોઈ દવા, injection કે સારવાર આપવામાં આવતી નથી.</li>
// // // //                         <li>આ માત્ર awareness અને lifestyle guidance પર આધારિત છે.</li>
// // // //                     </ul>
// // // //                     <p className="mt-3 text-red-800 font-bold bg-white/50 px-3 py-2 rounded-lg inline-block">
// // // //                         👉 જરૂરી હોય તો doctor ની સારવાર ચાલુ રાખવી
// // // //                     </p>
// // // //                 </div> */}

// // // //                 {/* Course Overview */}
// // // //                 <div className="bg-white rounded-[24px] p-5 sm:p-6 shadow-sm border border-emerald-100 relative overflow-hidden">
// // // //                     <div className="absolute top-0 right-0 p-4 opacity-[0.03]"><FileText size={100} /></div>
// // // //                     <h2 className="text-xl font-bold text-emerald-900 mb-3 flex items-center">
// // // //                         <Leaf className="mr-2 text-emerald-600" /> Course Overview (કોર્સ વિશે)
// // // //                     </h2>
// // // //                     <p className="text-stone-700 leading-relaxed mb-4 font-medium text-sm sm:text-base">
// // // //                         Jivan Darshan NDS Natural Health Report Course એક <strong className="text-emerald-800">Practical Learning Course</strong> છે. આ Course ખાસ તેમના માટે છે જે સરળ રીતે Health વિશે સમજવા માંગે છે અને બહાર જવાની દોડધામ વગર clarity મેળવવા ઈચ્છે છે.
// // // //                     </p>
// // // //                     <div className="flex flex-wrap gap-2 mb-4">
// // // //                         <span className="bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-full font-bold text-xs sm:text-sm border border-emerald-200">🏠 ઘરે બેઠા શીખો</span>
// // // //                         {/* <span className="bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-full font-bold text-xs sm:text-sm border border-emerald-200">⏱ સમય બચાવો</span> */}
// // // //                         <span className="bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-full font-bold text-xs sm:text-sm border border-emerald-200">💰 મોટી બચત કરો</span>
// // // //                     </div>
// // // //                     <p className="text-stone-700 leading-relaxed font-medium text-sm bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
// // // //                         આ કોર્સમાં તમે શીખશો: પોતાનો રિપોર્ટ કઈ રીતે કાઢવો. ઘરે બેઠા જ તમારો અને તમારા પરિવારના સભ્યોના હેલ્થ વિશે જાણો. ₹10,000 રૂપિયા બચાવો! મહેન્દ્ર ભાઈ સાથે ₹500 નું ફ્રી હેલ્થ કન્સલ્ટેશન, કોઈ ઈસ્યુ આવે તો મોબાઈલમાં જ ડાયરેક્ટ રિપોર્ટ. <strong className="text-emerald-800 text-base">ખુદ કે ડોક્ટર ખુદ બનો!</strong>
// // // //                     </p>
// // // //                 </div>

// // // //                 {/* What You Will Learn */}
// // // //                 <div className="bg-emerald-900 text-white rounded-[24px] p-5 sm:p-6 shadow-lg relative overflow-hidden">
// // // //                     <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
// // // //                     <h3 className="text-lg sm:text-xl font-bold text-emerald-100 mb-4 flex items-center">🎯 આ કોર્સમાં શું શીખવા મળશે?</h3>
// // // //                     <ul className="space-y-3 font-medium text-sm sm:text-base">
// // // //                         <li className="flex items-start"><CheckCircle className="text-emerald-400 mr-3 shrink-0 mt-0.5" size={18} /> <span className="text-emerald-50">તમારા શરીરની અંદરની સ્થિતિને સમજવામાં</span></li>
// // // //                         <li className="flex items-start"><CheckCircle className="text-emerald-400 mr-3 shrink-0 mt-0.5" size={18} /> <span className="text-emerald-50">ઘરે બેઠા Natural Health Report કાઢવાની રીત</span></li>
// // // //                         <li className="flex items-start"><CheckCircle className="text-emerald-400 mr-3 shrink-0 mt-0.5" size={18} /> <span className="text-emerald-50">Report વાંચીને health વિશે સાચી સમજ બનાવવાની સરળ રીત</span></li>
// // // //                         <li className="flex items-start"><CheckCircle className="text-emerald-400 mr-3 shrink-0 mt-0.5" size={18} /> <span className="text-emerald-50">Health સંબંધિત signals ઓળખવા</span></li>
// // // //                         <li className="flex items-start"><CheckCircle className="text-emerald-400 mr-3 shrink-0 mt-0.5" size={18} /> <span className="text-emerald-50">LIVE Session દરમિયાન તમારા પ્રશ્નોના જવાબ</span></li>
// // // //                     </ul>
// // // //                 </div>

// // // //                 {/* Exclusive Offers - Main Focus */}
// // // //                 <div className="bg-gradient-to-br from-green-600 to-emerald-800 rounded-[28px] p-[2px] shadow-md">
// // // //                     <div className="bg-white rounded-[26px] p-5 sm:p-6 h-full flex flex-col md:flex-row gap-6">
// // // //                         <div className="flex-1">
// // // //                             <div className="mb-4">
// // // //                                 <h2 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center">
// // // //                                     <Gift className="mr-2 text-emerald-600" /> કોર્સ સાથે મળતા ખાસ ફાયદા
// // // //                                 </h2>
// // // //                             </div>

// // // //                             <div className="space-y-2.5">
// // // //                                 <div className="flex items-start text-sm font-semibold text-stone-800"><CheckCircle size={18} className="text-emerald-500 mr-2 shrink-0 mt-0.5" /> <span>30 મિનિટનું લાઈવ માર્ગદર્શન સેશન – <span className="text-emerald-700 ml-1 font-bold">FREE</span></span></div>
// // // //                                 <div className="flex items-start text-sm font-semibold text-stone-800"><CheckCircle size={18} className="text-emerald-500 mr-2 shrink-0 mt-0.5" /> <span>₹2000 નો Natural Health Report – <span className="text-emerald-700 ml-1 font-bold">FREE</span></span></div>

// // // //                                 <div className="flex items-start text-sm font-semibold text-stone-800"><CheckCircle size={18} className="text-emerald-500 mr-2 shrink-0 mt-0.5" /> <span>₹500 મહેન્દ્ર કોરાટ સાથે કન્સલ્ટેશન – <span className="text-emerald-700 ml-1 font-bold">FREE</span></span></div>

// // // //                                 <div className="flex items-start text-sm font-semibold text-stone-800 bg-emerald-50/50 p-2 rounded-lg border border-emerald-100 my-2"><CheckCircle size={18} className="text-emerald-500 mr-2 shrink-0 mt-0.5" /> <span>₹10,000 ના 5 પરિવારના સભ્યોના રિપોર્ટ – <span className="text-emerald-700 ml-1 font-bold">FREE</span></span></div>

// // // //                                 <div className="flex items-start text-sm font-semibold text-stone-800"><CheckCircle size={18} className="text-emerald-500 mr-2 shrink-0 mt-0.5" /> <span>₹100 ની ફ્રી સેન્ટર વિઝિટ + સેન્ટર પર ફ્રી BMI રિપોર્ટ</span></div>
// // // //                                 <div className="flex items-start text-sm font-semibold text-stone-800"><CheckCircle size={18} className="text-emerald-500 mr-2 shrink-0 mt-0.5" /> <span>પોતે રિપોર્ટ કાઢવા માટે એપ એક્સેસ</span></div>
// // // //                                 <div className="flex items-start text-sm font-semibold text-stone-800"><CheckCircle size={18} className="text-emerald-500 mr-2 shrink-0 mt-0.5" /> <span>B.V. Chauhan ના NDS E-Books – <span className="text-emerald-700 ml-1 font-bold">FREE</span></span></div>
// // // //                                 <div className="flex items-start text-sm font-semibold text-stone-800"><CheckCircle size={18} className="text-emerald-500 mr-2 shrink-0 mt-0.5" /> <span>તમારા Report અને Health પર Personal Guidance ઘરે બેઠા</span></div>
// // // //                             </div>
// // // //                         </div>

// // // //                         <div className="w-full md:w-[200px] flex-shrink-0 flex items-center justify-center relative">
// // // //                             {/* Softer Ticket */}
// // // //                             <div
// // // //                                 onClick={() => setShowRegisterModal(true)}
// // // //                                 className="cursor-pointer bg-green-600 text-white rounded-t-none rounded-b-[24px] md:rounded-[24px] p-4 text-center shadow-lg relative w-full border-t-2 border-dashed border-white/40 md:border-t-0 md:border-l-2 transform hover:scale-[1.02] transition"
// // // //                             >
// // // //                                 <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 md:top-1/2 md:-translate-y-1/2 md:left-[-10px] w-4 h-4 bg-white rounded-full"></div>
// // // //                                 <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:right-[-10px] w-4 h-4 bg-white rounded-full"></div>

// // // //                                 <div className="text-xs font-bold uppercase mb-1 tracking-wider text-rose-100">હવે રજીસ્ટર કરો</div>
// // // //                                 <div className="text-lg line-through text-rose-200/80 font-semibold mb-0.5">₹10000/-</div>
// // // //                                 <div className="text-[10px] font-semibold mb-0.5 text-rose-100">Only</div>
// // // //                                 <div className="text-3xl font-black drop-shadow-md">₹49/-</div>
// // // //                             </div>
// // // //                         </div>
// // // //                     </div>
// // // //                 </div>

// // // //                 {/* About Jivan Darshan */}
// // // //                 <div className="bg-white rounded-[24px] p-5 sm:p-6 shadow-sm border border-emerald-100">
// // // //                     <h2 className="text-xl font-bold text-emerald-900 mb-3 flex items-center">
// // // //                         <Leaf className="mr-2 text-emerald-600" /> Jivan Darshan (જીવન દર્શન) વિશે
// // // //                     </h2>
// // // //                     <p className="text-stone-700 leading-relaxed font-medium text-sm sm:text-base mb-3">
// // // //                         Jivan Darshan NDS કોઈ દવા કે ટ્રીટમેન્ટ નથી આપતું. આ એક <strong className="text-emerald-800">પ્રાકૃતિક જીવનશૈલી (Natural Lifestyle)</strong> અને અવેરનેસ સિસ્ટમ છે.
// // // //                     </p>
// // // //                     <ul className="space-y-2 text-sm text-stone-700 font-medium">
// // // //                         <li className="flex items-start"><CheckCircle className="text-emerald-500 mr-2 shrink-0 mt-0.5" size={16} /> <span>શરીરને અંદરથી સાફ (Detox) કરવા પર ફોકસ</span></li>
// // // //                         <li className="flex items-start"><CheckCircle className="text-emerald-500 mr-2 shrink-0 mt-0.5" size={16} /> <span>રોગના મૂળ કારણને સમજીને તેને દૂર કરવું</span></li>
// // // //                         <li className="flex items-start"><CheckCircle className="text-emerald-500 mr-2 shrink-0 mt-0.5" size={16} /> <span>આજીવન દવાઓથી મુક્તિ મેળવવાની સાચી દિશા</span></li>
// // // //                     </ul>
// // // //                 </div>
// // // //                 <div className="bg-white rounded-[24px] p-5 border border-emerald-100 shadow-sm">
// // // //                     <h3 className="font-bold text-lg text-emerald-900 mb-4 border-b border-emerald-50 pb-2">👨‍🏫 About Experts</h3>

// // // //                     <div className="grid md:grid-cols-3 gap-4 mb-4">
// // // //                         <div className="bg-stone-50 p-4 rounded-xl border border-stone-100 flex flex-col items-center text-center">
// // // //                             <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-800 font-extrabold text-2xl mb-3 border border-emerald-200 shadow-inner">
// // // //                                 BC
// // // //                             </div>
// // // //                             <p className="font-bold text-lg text-stone-900">B.V. Chauhan</p>
// // // //                             <p className="text-xs text-emerald-600 font-bold uppercase tracking-wider mb-2">NDS Founder</p>
// // // //                             <p className="text-xs text-stone-600 font-medium">
// // // //                                 <strong className="text-stone-800">34 વર્ષનો અનુભવ</strong> ન્યૂ ડાયેટ સિસ્ટમ (NDS) ના સ્થાપક અને પ્રણેતા.
// // // //                             </p>
// // // //                         </div>

// // // //                         <div className="bg-stone-50 p-4 rounded-xl border border-stone-100 flex flex-col items-center text-center">
// // // //                             <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-800 font-extrabold text-2xl mb-3 border border-emerald-200 shadow-inner">
// // // //                                 MK
// // // //                             </div>
// // // //                             <p className="font-bold text-lg text-stone-900">મહેન્દ્ર કોરાટ</p>
// // // //                             <p className="text-xs text-emerald-600 font-bold uppercase tracking-wider mb-2">NDS Expert</p>
// // // //                             <p className="text-xs text-stone-600 font-medium">
// // // //                                 <strong className="text-stone-800">18 વર્ષના અનુભવી</strong> માર્ગદર્શક જેમણે હજારો લોકોની દવાઓ વગર natural health મેળવવામાં મદદ કરી છે.
// // // //                             </p>
// // // //                         </div>

// // // //                         <div className="bg-stone-50 p-4 rounded-xl border border-stone-100 flex flex-col items-center text-center">
// // // //                             <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-800 font-extrabold text-2xl mb-3 border border-emerald-200 shadow-inner">
// // // //                                 AD
// // // //                             </div>
// // // //                             <p className="font-bold text-lg text-stone-900">Ajay Devmurari</p>
// // // //                             <p className="text-xs text-emerald-600 font-bold uppercase tracking-wider mb-2">NDS Follower</p>
// // // //                             <p className="text-xs text-stone-600 font-medium">
// // // //                                 <strong className="text-stone-800">Marketing Expert</strong> અને NDS ના પ્રખર અનુયાયી જેઓ લોકોને જાગૃત કરવાનું કાર્ય કરે છે.
// // // //                             </p>
// // // //                         </div>
// // // //                     </div>

// // // //                     <div className="text-center">
// // // //                         <button onClick={() => {
// // // //                             const el = document.getElementById('testimonials-section');
// // // //                             if (el) el.scrollIntoView({ behavior: 'smooth' });
// // // //                         }} className="bg-emerald-600 text-white px-6 py-2 rounded-full font-semibold text-sm shadow-md hover:bg-emerald-700 transition inline-flex items-center justify-center">
// // // //                             લોકોના અસલી પરિણામ જુઓ <ChevronRight size={16} className="ml-1" />
// // // //                         </button>
// // // //                     </div>
// // // //                 </div>

// // // //                 {/* Why 49 Section */}
// // // //                 <div className="bg-rose-50 rounded-[24px] p-5 sm:p-6 shadow-sm border border-rose-200">
// // // //                     <h2 className="text-xl sm:text-2xl font-extrabold text-rose-900 mb-4 text-center">
// // // //                         🤔 ₹10000 નો Natural Health Report Course માત્ર ₹49 માં શા માટે?
// // // //                     </h2>
// // // //                     <div className="space-y-4 text-stone-800 font-medium leading-relaxed">
// // // //                         <p className="text-center">
// // // //                             આ જીવન દર્શનનું એક <strong>Awareness Campaign</strong> છે. અમે એવા જરૂરિયાતમંદ લોકો સુધી પહોંચવા માંગીએ છીએ જેઓ હોસ્પિટલોના ચક્કર લગાવીને અને દવાઓ ખાઈને થાકી ગયા છે.
// // // //                         </p>
// // // //                         <div className="bg-white p-4 rounded-xl border border-rose-100 shadow-sm text-center">
// // // //                             <p className="text-lg mb-2">માત્ર <strong className="text-green-700 text-xl mx-1">₹49</strong> માં તમારો પોતાનો ₹2000 નો Natural Health Report <strong className="text-rose-600 mx-1">FREE</strong></p>
// // // //                             <span className="text-3xl leading-none text-stone-300 block my-2">+</span>
// // // //                             <p className="text-lg">તમારા પરિવારના અન્ય 5 સભ્યોના ₹10,000 ના રિપોર્ટ પણ <strong className="text-rose-600 mx-1">FREE</strong></p>
// // // //                         </div>
// // // //                         <p className="text-center bg-green-50 border border-green-100 p-3 rounded-lg text-green-900">
// // // //                             જો તમારે ઘરે બેઠા રિપોર્ટ પર <strong>FREE Consulting</strong> જોઈએ છે (જેની ફી ₹500 છે), તો તે પણ મળશે!
// // // //                         </p>
// // // //                         <div className="text-center mt-6">
// // // //                             <p className="text-lg font-bold text-rose-900 mb-3">તો પછી રાહ શેની જુઓ છો? આજે જ રજીસ્ટર કરો!</p>
// // // //                             <button onClick={() => setShowRegisterModal(true)} className="bg-green-700 text-white px-8 py-3 rounded-full font-bold text-lg shadow-lg transform hover:scale-105 transition-transform w-full sm:w-auto inline-flex items-center justify-center">
// // // //                                 અત્યારે જ ₹49 માં રજીસ્ટર કરો <ChevronRight className="ml-2" />
// // // //                             </button>
// // // //                         </div>
// // // //                     </div>
// // // //                 </div>

// // // //                 {/* Session Details */}
// // // //                 <div className="grid sm:grid-cols-2 gap-4">
// // // //                     <div className="bg-white rounded-[24px] p-5 border border-emerald-100 shadow-sm flex flex-col justify-center">
// // // //                         <h3 className="font-bold text-lg text-emerald-900 mb-3 border-b border-emerald-50 pb-2">📅 Session Schedule</h3>
// // // //                         <ul className="space-y-3 text-sm text-stone-700 font-medium">
// // // //                             <li className="flex items-center"><strong className="text-stone-900 w-16">તારીખ:</strong> <span className="bg-emerald-50 text-emerald-800 px-3 py-1 rounded-md font-bold">6 મે</span></li>
// // // //                             <li className="flex items-center"><strong className="text-stone-900 w-16">સમય:</strong> 7 PM થી 7:45 PM (45 મિનિટ)</li>
// // // //                             <li className="flex items-center"><strong className="text-stone-900 w-16">Mode:</strong> Online (Mobile)</li>
// // // //                         </ul>
// // // //                     </div>
// // // //                 </div>

// // // //                 {/* Whatsapp Testimonials */}
// // // //                 <div className="rounded-[24px] border border-green-100 bg-[linear-gradient(180deg,#fffef8_0%,#f8fff6_100%)] px-4 py-5 shadow-sm sm:px-6">
// // // //                     <div className="mb-4 text-center">
// // // //                         <h2 className="text-xl font-extrabold text-green-900 sm:text-2xl">
// // // //                             Jivan Darshan NDS ના ઉત્તમ પરિણામો
// // // //                         </h2>
// // // //                         <p className="mt-1 text-sm font-semibold text-stone-500">
// // // //                             જુઓ કેવી રીતે લોકો અમારી પ્રાકૃતિક સિસ્ટમથી પોતાનું જીવન બદલી રહ્યા છે
// // // //                         </p>
// // // //                     </div>

// // // //                     <div className="group relative">
// // // //                         <button
// // // //                             type="button"
// // // //                             onClick={prevWhatsappSlide}
// // // //                             className="absolute left-[-10px] top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-md transition hover:bg-green-50"
// // // //                         >
// // // //                             <ChevronLeft size={18} />
// // // //                         </button>
// // // //                         <button
// // // //                             type="button"
// // // //                             onClick={nextWhatsappSlide}
// // // //                             className="absolute right-[-10px] top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-md transition hover:bg-green-50"
// // // //                         >
// // // //                             <ChevronRight size={18} />
// // // //                         </button>

// // // //                         <div
// // // //                             id="whatsapp-scroll-container-report"
// // // //                             className="scrollbar-hide flex items-stretch gap-3 overflow-x-auto px-2 pb-2 snap-x snap-mandatory sm:px-0 lg:overflow-x-hidden"
// // // //                         >
// // // //                             {whatsappChatScreens.map((card, index) => (
// // // //                                 <article
// // // //                                     key={`${card.image}-${index}`}
// // // //                                     className="relative w-[75vw] max-w-[280px] shrink-0 snap-center overflow-hidden rounded-[20px] border border-green-100 bg-white shadow-sm sm:w-[calc(50%-6px)] md:w-[calc(33.33%-8px)]"
// // // //                                 >
// // // //                                     <div className="bg-[linear-gradient(180deg,#f4fbf4_0%,#ffffff_100%)] p-2">
// // // //                                         <div className="overflow-hidden rounded-[16px] border border-green-100 bg-white">
// // // //                                             <img
// // // //                                                 src={card.image}
// // // //                                                 alt={card.title}
// // // //                                                 className="h-full w-full object-cover"
// // // //                                                 loading="lazy"
// // // //                                             />
// // // //                                         </div>
// // // //                                     </div>
// // // //                                 </article>
// // // //                             ))}
// // // //                         </div>
// // // //                     </div>
// // // //                 </div>

// // // //                 {/* Miracle Story Section */}
// // // //                 <div className="rounded-[24px] border border-amber-200 bg-[linear-gradient(135deg,#fff8e7_0%,#ffffff_100%)] p-5 sm:p-6 shadow-sm">
// // // //                     <div className="flex flex-col gap-6 md:flex-row md:items-center">
// // // //                         <div className="md:w-2/3">
// // // //                             <p className="inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-extrabold text-red-800 uppercase tracking-wider mb-2">
// // // //                                 🔥 Miracle Story 🔥
// // // //                             </p>
// // // //                             <h3 className="text-xl font-extrabold text-stone-900 sm:text-2xl">
// // // //                                 {miracleStory.title}
// // // //                             </h3>
// // // //                             <p className="mt-3 text-sm leading-relaxed font-medium text-stone-700">
// // // //                                 {miracleStory.story}
// // // //                             </p>
// // // //                             {/* <p className="mt-4 text-sm font-bold text-green-800 bg-green-50/50 p-3 rounded-xl border border-green-100">
// // // //                                 👉 कोई भी ऑपरेशन या सर्जरी करवाने से पहले एक बार NDS की प्राकृतिक प्रणाली अवश्य अपनाएं। आप खुद चमत्कार देखेंगे।
// // // //                             </p> */}
// // // //                         </div>
// // // //                         <div className="md:w-1/3">
// // // //                             <div className="overflow-hidden rounded-2xl shadow-md border border-amber-100">
// // // //                                 <img
// // // //                                     src={miracleStory.image}
// // // //                                     alt={miracleStory.alt}
// // // //                                     className="h-auto w-full object-cover"
// // // //                                     loading="lazy"
// // // //                                 />
// // // //                             </div>
// // // //                         </div>
// // // //                     </div>
// // // //                 </div>

// // // //                 {/* Testimonials */}
// // // //                 <section id="testimonials-section" className="bg-white rounded-[24px] border border-emerald-100 p-5 sm:p-6 shadow-sm">
// // // //                     <div className="text-center mb-5">
// // // //                         <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">સચ્ચી ઘટના, નવું જીવન</h2>
// // // //                         <p className="text-sm text-stone-600 font-medium mt-1">લોકોના અસલી પરિણામ અને અનુભવ જુઓ</p>
// // // //                     </div>

// // // //                     <div className="relative max-w-3xl mx-auto">
// // // //                         <button
// // // //                             type="button"
// // // //                             onClick={prevSlide}
// // // //                             className="absolute left-[-12px] top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-emerald-200 bg-white/95 text-emerald-900 shadow-md transition hover:bg-emerald-50"
// // // //                         >
// // // //                             <ChevronLeft size={18} />
// // // //                         </button>
// // // //                         <button
// // // //                             type="button"
// // // //                             onClick={nextSlide}
// // // //                             className="absolute right-[-12px] top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-emerald-200 bg-white/95 text-emerald-900 shadow-md transition hover:bg-emerald-50"
// // // //                         >
// // // //                             <ChevronRight size={18} />
// // // //                         </button>

// // // //                         <div className="flex overflow-hidden justify-center gap-4 px-2 sm:px-4 py-2">
// // // //                             {visibleSlides.map((slide, index) => {
// // // //                                 const videoEmbed = getVideoEmbed(slide.youtubeUrl, false);
// // // //                                 return (
// // // //                                     <article
// // // //                                         key={`${slide.id}-${index}`}
// // // //                                         className={`relative w-full max-w-[260px] shrink-0 overflow-hidden rounded-[20px] border border-stone-200 bg-stone-50 shadow-sm ${index !== 1 ? 'hidden sm:block opacity-50 scale-95 pointer-events-none' : 'z-10 scale-100'} transition-all duration-300`}
// // // //                                     >
// // // //                                         <div className="relative aspect-[4/5] bg-stone-950">
// // // //                                             {videoEmbed?.type === "iframe" ? (
// // // //                                                 <iframe className="h-full w-full" src={videoEmbed.src} allowFullScreen />
// // // //                                             ) : (
// // // //                                                 <div className="flex h-full items-center justify-center text-white"><CirclePlay size={32} /></div>
// // // //                                             )}
// // // //                                         </div>
// // // //                                         <div className="p-4">
// // // //                                             <h3 className="text-sm font-bold text-stone-900 line-clamp-1">{slide.title}</h3>
// // // //                                             <p className="mt-1 text-[13px] font-medium leading-relaxed text-stone-600 line-clamp-2">{slide.subtitle}</p>
// // // //                                         </div>
// // // //                                     </article>
// // // //                                 );
// // // //                             })}
// // // //                         </div>
// // // //                     </div>
// // // //                 </section>

// // // //                 {/* FAQs */}
// // // //                 <div className="bg-white rounded-[24px] p-5 sm:p-6 shadow-sm border border-emerald-100">
// // // //                     <h2 className="text-xl font-bold text-emerald-900 mb-5 text-center">Frequently Asked Questions</h2>
// // // //                     <div className="space-y-3">
// // // //                         {faqs.map((faq, index) => (
// // // //                             <div key={index} className="border border-emerald-100 rounded-xl overflow-hidden transition-all duration-200">
// // // //                                 <button
// // // //                                     onClick={() => toggleFaq(index)}
// // // //                                     className="w-full text-left px-4 py-3.5 bg-emerald-50/50 hover:bg-emerald-50 focus:outline-none flex justify-between items-center"
// // // //                                 >
// // // //                                     <span className="text-sm font-bold text-emerald-900 pr-4 leading-relaxed">{faq.question}</span>
// // // //                                     {openFaqIndex === index ? <X size={18} className="text-emerald-600 shrink-0" /> : <ChevronRight size={18} className="text-emerald-600 shrink-0" />}
// // // //                                 </button>
// // // //                                 {openFaqIndex === index && (
// // // //                                     <div className="px-4 py-3.5 bg-white text-stone-700 border-t border-emerald-50 leading-relaxed font-medium text-sm">
// // // //                                         {faq.answer}
// // // //                                     </div>
// // // //                                 )}
// // // //                             </div>
// // // //                         ))}
// // // //                     </div>
// // // //                 </div>

// // // //                 {/* Contact Us */}
// // // //                 <div className="bg-white rounded-[24px] p-5 sm:p-6 shadow-sm border border-emerald-100">
// // // //                     <h2 className="text-xl font-bold text-emerald-900 sm:text-2xl">
// // // //                         અમારો સંપર્ક કરો
// // // //                     </h2>
// // // //                     <p className="mt-1 text-sm leading-relaxed text-stone-700 sm:text-base font-medium">
// // // //                         જો તમારે કોર્સ, રજીસ્ટ્રેશન અથવા હેલ્થ ગાઈડન્સ વિશે કંઈપણ પૂછવું હોય, તો અમારી સાથે સીધા જોડાવ.
// // // //                     </p>

// // // //                     <div className="mt-5 grid gap-4 md:grid-cols-2">
// // // //                         <div className="rounded-[20px] border border-amber-100 bg-amber-50 p-4 sm:p-5">
// // // //                             <p className="text-xs font-extrabold tracking-[0.18em] text-amber-800 uppercase mb-2">
// // // //                                 મોબાઇલ નંબર
// // // //                             </p>
// // // //                             <p className="flex items-center gap-2 text-base font-bold text-stone-900 sm:text-lg">
// // // //                                 <Phone size={18} className="text-amber-700" />
// // // //                                 +91 98248 78118
// // // //                             </p>
// // // //                         </div>

// // // //                         <div className="rounded-[20px] border border-emerald-100 bg-emerald-50 p-4 sm:p-5">
// // // //                             <p className="text-xs font-extrabold tracking-[0.18em] text-emerald-800 uppercase mb-2">
// // // //                                 સરનામું
// // // //                             </p>
// // // //                             <p className="text-sm sm:text-base leading-relaxed font-bold text-stone-900">
// // // //                                 સુરત, ગુજરાત
// // // //                                 <br />
// // // //                                 પહેલો માળ, ઈશ્વરકૃપા સોસાયટી, બોમ્બે માર્કેટ-પુણાગામ રોડ,
// // // //                                 ત્રિકમનગર-2, લક્ષ્મી કૃપા સોસાયટી, વરાછા, સુરત, ગુજરાત 395010
// // // //                             </p>
// // // //                         </div>
// // // //                     </div>
// // // //                 </div>
// // // //             </main>

// // // //             {/* Bottom Sticky CTA */}
// // // //             <div className="fixed bottom-0 left-0 right-0 p-3 sm:p-4 bg-white/95 backdrop-blur-md border-t border-emerald-100 shadow-[0_-10px_30px_rgba(16,185,129,0.15)] z-40 transform transition-transform duration-300">
// // // //                 <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
// // // //                     <div className="text-center sm:text-left flex-1 hidden sm:block">
// // // //                         <p className="text-sm font-bold text-stone-900">Natural Health Report Course</p>
// // // //                         <p className="text-xs text-emerald-600 font-semibold">Includes Free Reports for 4 Family Members</p>
// // // //                     </div>
// // // //                     <button
// // // //                         onClick={() => setShowRegisterModal(true)}
// // // //                         className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-emerald-600 to-green-700 text-white font-bold rounded-full shadow-lg hover:shadow-xl transform transition hover:-translate-y-0.5 flex flex-col items-center justify-center relative overflow-hidden group"
// // // //                     >
// // // //                         <span className="absolute inset-0 w-full h-full bg-white/20 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></span>
// // // //                         <span className="text-lg">માત્ર ₹49 માં Enroll કરો</span>
// // // //                     </button>
// // // //                 </div>
// // // //             </div>

// // // //             {/* Registration Modal */}
// // // //             {showRegisterModal && (
// // // //                 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-sm bg-stone-900/60">
// // // //                     <div className="relative w-full max-w-md bg-white rounded-[24px] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
// // // //                         {/* Header */}
// // // //                         <div className="bg-emerald-50 px-6 py-5 border-b border-emerald-100 flex items-center justify-between">
// // // //                             <div>
// // // //                                 <h3 className="text-xl font-bold text-emerald-950">Registration Details</h3>
// // // //                                 <p className="text-sm font-semibold text-emerald-700 mt-1">₹49 Payment Required</p>
// // // //                             </div>
// // // //                             <button
// // // //                                 onClick={() => !isProcessing && setShowRegisterModal(false)}
// // // //                                 className="rounded-full p-2 text-stone-400 hover:bg-white hover:text-stone-700 transition"
// // // //                                 disabled={isProcessing}
// // // //                             >
// // // //                                 <X size={20} />
// // // //                             </button>
// // // //                         </div>

// // // //                         {/* Form */}
// // // //                         <form onSubmit={handleRegisterSubmit} className="p-6">
// // // //                             <div className="space-y-4">
// // // //                                 <div>
// // // //                                     <label className="block text-sm font-bold text-stone-700 mb-1.5">
// // // //                                         Full Name <span className="text-red-500">*</span>
// // // //                                     </label>
// // // //                                     <input
// // // //                                         type="text"
// // // //                                         name="firstName"
// // // //                                         required
// // // //                                         value={registerForm.firstName}
// // // //                                         onChange={handleRegisterInputChange}
// // // //                                         className="w-full rounded-xl border border-stone-200 px-4 py-3 text-stone-800 placeholder-stone-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 bg-stone-50 focus:bg-white transition"
// // // //                                         placeholder="Enter your full name"
// // // //                                         disabled={isProcessing}
// // // //                                     />
// // // //                                 </div>
// // // //                                 <div>
// // // //                                     <label className="block text-sm font-bold text-stone-700 mb-1.5">
// // // //                                         WhatsApp Number <span className="text-red-500">*</span>
// // // //                                     </label>
// // // //                                     <div className="flex">
// // // //                                         <span className="flex items-center justify-center rounded-l-xl border border-r-0 border-stone-200 bg-stone-100 px-4 text-stone-500 font-medium">
// // // //                                             +91
// // // //                                         </span>
// // // //                                         <input
// // // //                                             type="tel"
// // // //                                             name="phone"
// // // //                                             required
// // // //                                             value={registerForm.phone}
// // // //                                             onChange={handleRegisterInputChange}
// // // //                                             className="w-full rounded-r-xl border border-stone-200 px-4 py-3 text-stone-800 placeholder-stone-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 bg-stone-50 focus:bg-white transition"
// // // //                                             placeholder="10 digit number"
// // // //                                             maxLength="10"
// // // //                                             pattern="[0-9]{10}"
// // // //                                             disabled={isProcessing}
// // // //                                         />
// // // //                                     </div>
// // // //                                 </div>

// // // //                                 <div className="mt-4 p-3 bg-emerald-50 rounded-lg border border-emerald-100 flex items-start gap-2">
// // // //                                     <CheckCircle size={16} className="text-emerald-600 mt-0.5 shrink-0" />
// // // //                                     <p className="text-xs text-emerald-800 font-medium">By proceeding, you agree to our Terms & Conditions and understand this is an awareness course, not medical treatment.</p>
// // // //                                 </div>
// // // //                             </div>

// // // //                             <button
// // // //                                 type="submit"
// // // //                                 disabled={isProcessing}
// // // //                                 className="mt-6 w-full flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-3.5 text-base font-bold text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-md"
// // // //                             >
// // // //                                 {isProcessing ? (
// // // //                                     <>
// // // //                                         <Loader2 className="mr-2 h-5 w-5 animate-spin" />
// // // //                                         Processing Payment...
// // // //                                     </>
// // // //                                 ) : (
// // // //                                     "Pay ₹49 & Enroll Now"
// // // //                                 )}
// // // //                             </button>
// // // //                         </form>
// // // //                     </div>
// // // //                 </div>
// // // //             )}
// // // //         </div>
// // // //     );
// // // // };

// // // // export default ReportCourse;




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
// // //     ChevronUp,
// // //     FileText,
// // //     Users,
// // //     Smartphone,
// // //     Video,
// // //     Award
// // // } from "lucide-react";
// // // import { Link, useLocation } from "react-router-dom";
// // // import { toast } from "react-hot-toast";
// // // import api from "../services/api";

// // // const DEFAULT_VIDEO_URL =
// // //     "https://cdn.shopify.com/videos/c/o/v/dac6b7f2cdea40a3953973e3954745be.mp4";
// // // const DEFAULT_VIDEO_POSTER_URL = "";
// // // const DEFAULT_ABOUT_URL = "/about";
// // // const YOUTUBE_REGEX =
// // //     /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtu\.be\/)([\w-]{6,})/i;

// // // // Course Benefits in Hindi
// // // const benefitPoints = [
// // //     "घर बैठे Natural Health Report निकालना सीखें",
// // //     "अपनी सेहत की सही स्थिति समझने की क्षमता",
// // //     "परिवार के सदस्यों के लिए भी उपयोगी",
// // //     "लाइव सेशन में महेंद्र सर से सीधे सवाल पूछने का मौका",
// // //     "बिना डॉक्टर के चक्कर लगाए सेहत को समझें",
// // // ];

// // // // Bonus Items
// // // const bonusItems = [
// // //     "₹500 का FREE Health Consultation - महेंद्र सर से सीधे बात करें!",
// // //     "₹2000 का Natural Health Report - बिल्कुल FREE",
// // //     "₹8000 के 4 परिवार सदस्यों के रिपोर्ट - बिल्कुल FREE",
// // //     "₹100 की FREE सेंटर विजिट + FREE BMI रिपोर्ट",
// // //     "FREE मोबाइल एप एक्सेस",
// // //     "FREE NDS ई-बुक्स का कलेक्शन",
// // // ];

// // // const trustPoints = [
// // //     "यह कोर्स सिर्फ जानकारी नहीं देता, बल्कि खुद रिपोर्ट निकालने की स्किल सिखाता है",
// // //     "घर बैठे सीखने की सुविधा - समय और पैसे की बचत",
// // //     "लाइव सेशन में प्रैक्टिकल गाइडेंस के साथ आत्मविश्वास बढ़ता है",
// // // ];

// // // const keyBenefits = [
// // //     "🎁 FREE Health Consultation (₹500) - महेंद्र सर से सीधे बात करें!",
// // //     "🏠 घर बैठे खुद अपनी Natural Health Report बनाएं!",
// // //     "👨‍👩‍👧‍👦 4 परिवार सदस्यों के रिपोर्ट बिल्कुल FREE!",
// // //     "📱 मोबाइल एप्लिकेशन एक्सेस - कभी भी रिपोर्ट बनाएं!",
// // //     "🎥 45 मिनट लाइव वर्कशॉप - सीधे सवाल करें!",
// // //     "🏥 FREE सेंटर विजिट + BMI रिपोर्ट!",
// // //     "📚 FREE NDS ई-बुक्स - ज्ञानवर्धक सामग्री!",
// // // ];

// // // const whatYouWillLearn = [
// // //     "Natural Health Report घर बैठे कैसे निकालें?",
// // //     "रिपोर्ट को पढ़ने और समझने का आसान तरीका",
// // //     "आपकी सेहत से जुड़े संकेतों को पहचानना",
// // //     "आपके रिपोर्ट के अनुसार सरल जीवनशैली मार्गदर्शन",
// // //     "FREE Health Consultation में महेंद्र सर से सीधे बात करना",
// // //     "लाइव सेशन में सीधे अपने प्रश्न पूछना",
// // // ];

// // // const courseFeatures = [
// // //     {
// // //         icon: <HeartPulse size={24} />,
// // //         title: "FREE Health Consultation",
// // //         description: "₹500 का FREE कंसल्टेशन - महेंद्र कोराट सर से सीधे अपनी सेहत पर बात करें"
// // //     },
// // //     {
// // //         icon: <FileText size={24} />,
// // //         title: "खुद रिपोर्ट बनाना सीखें",
// // //         description: "घर बैठे Natural Health Report निकालने की पूरी विधि सीखें"
// // //     },
// // //     {
// // //         icon: <Users size={24} />,
// // //         title: "परिवार के लिए उपयोगी",
// // //         description: "4 परिवार सदस्यों के रिपोर्ट FREE में बना सकेंगे"
// // //     },
// // //     {
// // //         icon: <Smartphone size={24} />,
// // //         title: "एप एक्सेस FREE",
// // //         description: "मोबाइल एप्लिकेशन से कभी भी रिपोर्ट बनाएं"
// // //     },
// // //     {
// // //         icon: <Video size={24} />,
// // //         title: "लाइव लर्निंग",
// // //         description: "45 मिनट का LIVE सेशन, सीधे सवाल पूछने का मौका"
// // //     }
// // // ];

// // // // Testimonial Slides (same as before)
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

// // // // WhatsApp Chat Screens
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
// // // ];

// // // // Expert Reviews
// // // const expertReviews = [
// // //     {
// // //         name: "डॉ. श्री शंकर होतचंदानी",
// // //         degree: "[MBBS.MD.Medicine, Dean, Baroda University]",
// // //         summary: '"NDS(New Diet System) और नेचुरल पंचकर्मा किसी भी पैथी या दवा से बेहतर तरीका है। अस्पतालों में पैसा बर्बाद करने के बजाय इसे एक बार आजमाएं। एक मुलाकात, जीवनभर का साथ — यही NDS का सच है।"',
// // //     },
// // //     {
// // //         name: "डॉ. वाधवाणी, जेतपुर",
// // //         degree: "[M.D.Physician]",
// // //         summary: '"डिटॉक्सिफिकेशन और मेटाबॉलिज्म बढ़ाने के लिए उत्कृष्ट। मेरे मरीजों को लगातार वजन घटाने और अंगों के स्वास्थ्य में सुधार देखने को मिला। अत्यधिक अनुशंसित।"',
// // //     },
// // //     {
// // //         name: "डॉ. सुरेजा वी. जे., जूनागढ़",
// // //         degree: "[स्त्री रोग विशेषज्ञ (गायनेकोलॉजिस्ट)]",
// // //         summary: '"महिलाओं से जुड़ी समस्याओं जैसे PCOS, अनियमित पीरियड्स, हार्मोन असंतुलन और वजन बढ़ना में इस सिस्टम से अच्छे परिणाम देखने को मिले हैं।"',
// // //     },
// // // ];

// // // // Celebrity Followers
// // // const ndsCelebrityFollowers = [
// // //     {
// // //         name: "Savjibhai Dholakia",
// // //         note: "सूरत के डायमंड किंग और प्रसिद्ध व्यवसायी। अपनी अत्यधिक व्यस्त दिनचर्या के बावजूद ये NDS की प्राकृतिक जीवनशैली अपनाकर समाज को स्वस्थ और निरोगी रहने के लिए प्रेरित कर रहे हैं।",
// // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/BD5A3746.jpg?v=1776857555",
// // //     },
// // //     {
// // //         name: "Radhanath Swami",
// // //         note: "लाखों लोगों के प्रेरणास्रोत राधानाथ स्वामी जी भी सात्विक आहार और NDS के नियमों का समर्थन करते हैं।",
// // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/thumbnail_16.9_size_1_2.png?v=1776857554",
// // //     },
// // //     {
// // //         name: "Mukesh Khanna",
// // //         note: "'शक्तिमान' और 'भीष्म पितामह' के रूप में मशहूर दिग्गज अभिनेता। ये अपनी फिटनेस का राज प्राकृतिक जीवनशैली को मानते हैं।",
// // //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/muk.png?v=1776857606",
// // //     },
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

// // // const miracleStory = {
// // //     title: "डॉक्टर ने कह दिया था — 6 महीने से ज़्यादा नहीं",
// // //     story: "",
// // //     image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/WhatsApp_Image_2026-04-22_at_14.20.14_1.jpg?v=1776855977",
// // //     alt: "Miracle Story - NDS Success"
// // // };

// // // // International Clients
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

// // // const faqs = [
// // //     {
// // //         question: "1. यह कोर्स क्या है?",
// // //         answer: "यह एक प्रैक्टिकल लर्निंग कोर्स है जिसमें आप घर बैठे Natural Health Report निकालना और समझना सीखेंगे।"
// // //     },
// // //     {
// // //         question: "2. FREE Health Consultation में क्या मिलेगा?",
// // //         answer: "₹500 का FREE कंसल्टेशन मिलेगा जिसमें आप महेंद्र कोराट सर से सीधे अपनी सेहत से जुड़े सवाल पूछ सकते हैं और सही मार्गदर्शन प्राप्त कर सकते हैं।"
// // //     },
// // //     {
// // //         question: "3. कोर्स में क्या-क्या मिलेगा?",
// // //         answer: "₹500 का FREE Health Consultation, ₹2000 का FREE Natural Health Report, 4 परिवार सदस्यों के FREE रिपोर्ट (₹8000 वैल्यू), फ्री एप एक्सेस, 45 मिनट लाइव वर्कशॉप, फ्री सेंटर विजिट + BMI रिपोर्ट, और FREE NDS ई-बुक्स।"
// // //     },
// // //     {
// // //         question: "4. यह कोर्स कितने समय का है?",
// // //         answer: "कोर्स में 45 मिनट का लाइव वर्कशॉप सेशन होता है, जिसके बाद आप एप के माध्यम से कभी भी रिपोर्ट बना सकते हैं।"
// // //     },
// // //     {
// // //         question: "5. क्या मैं घर बैठे जॉइन कर सकता/सकती हूँ?",
// // //         answer: "जी हाँ, यह पूरी तरह ऑनलाइन कोर्स है। आप मोबाइल या लैपटॉप से घर बैठे जॉइन कर सकते हैं।"
// // //     },
// // //     {
// // //         question: "6. परिवार के सदस्यों के रिपोर्ट कैसे बनाएंगे?",
// // //         answer: "कोर्स के बाद आपको एप एक्सेस मिलेगा, जिससे आप परिवार के 4 सदस्यों के FREE रिपोर्ट बना सकते हैं।"
// // //     },
// // //     {
// // //         question: "7. क्या लाइव सेशन में सवाल पूछ सकते हैं?",
// // //         answer: "हाँ, 45 मिनट के लाइव सेशन में आप महेंद्र सर से सीधे अपने प्रश्न पूछ सकते हैं।"
// // //     },
// // //     {
// // //         question: "8. FREE Health Consultation कैसे मिलेगा?",
// // //         answer: "कोर्स जॉइन करने के बाद आपको कंसल्टेशन के लिए स्लॉट बुक करने की जानकारी मिल जाएगी।"
// // //     },
// // //     {
// // //         question: "9. क्या यह कोर्स शुरुआती लोगों के लिए है?",
// // //         answer: "हाँ, यह कोर्स बिल्कुल सरल और आसान भाषा में है। किसी भी पूर्व जानकारी की आवश्यकता नहीं है।"
// // //     },
// // //     {
// // //         question: "10. सेंटर विजिट कहाँ कर सकते हैं?",
// // //         answer: "हमारे सूरत में 2 सेंटर हैं - अडाजन और वराछा। आप FREE में विजिट कर FREE BMI रिपोर्ट प्राप्त कर सकते हैं।"
// // //     }
// // // ];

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

// // // const ReportCourse = () => {
// // //     const location = useLocation();
// // //     const [activeSlide, setActiveSlide] = useState(0);
// // //     const [activeWhatsappSlide, setActiveWhatsappSlide] = useState(0);
// // //     const [activeCelebritySlide, setActiveCelebritySlide] = useState(0);
// // //     const [activeGlobalSlide, setActiveGlobalSlide] = useState(0);
// // //     const [activeExpertSlide, setActiveExpertSlide] = useState(0);
// // //     const [activeFeatureSlide, setActiveFeatureSlide] = useState(0);
// // //     const [showRegisterModal, setShowRegisterModal] = useState(false);
// // //     const [isProcessing, setIsProcessing] = useState(false);
// // //     const [showIntroVideo, setShowIntroVideo] = useState(false);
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
// // //     const videoPosterUrl = searchParams.get("poster") || DEFAULT_VIDEO_POSTER_URL;
// // //     const courseTitle = searchParams.get("title") || "Natural Health Report Course | Jivan Darshan NDS";
// // //     const coursePrice = Number(searchParams.get("price") || 49);
// // //     const embeddedVideo = useMemo(() => getVideoEmbed(videoUrl), [videoUrl]);

// // //     useEffect(() => {
// // //         document.title = "Natural Health Report Course | खुद के डॉक्टर खुद बनें | ₹49";
// // //     }, []);

// // //     useEffect(() => {
// // //         setShowIntroVideo(embeddedVideo?.type !== "iframe" || !videoPosterUrl);
// // //     }, [embeddedVideo?.type, videoPosterUrl, videoUrl]);

// // //     const effectiveTitle = courseTitle;
// // //     const effectivePrice = Number.isNaN(coursePrice) ? 49 : coursePrice;

// // //     // Carousel navigation functions
// // //     const nextSlide = () => {
// // //         setActiveSlide((prev) => (prev + 1) % testimonialSlides.length);
// // //     };

// // //     const prevSlide = () => {
// // //         setActiveSlide((prev) =>
// // //             prev === 0 ? testimonialSlides.length - 1 : prev - 1
// // //         );
// // //     };

// // //     const nextWhatsappSlide = () => {
// // //         setActiveWhatsappSlide((prev) => (prev + 1) % whatsappChatScreens.length);
// // //     };

// // //     const prevWhatsappSlide = () => {
// // //         setActiveWhatsappSlide((prev) =>
// // //             prev === 0 ? whatsappChatScreens.length - 1 : prev - 1
// // //         );
// // //     };

// // //     const nextCelebritySlide = () => {
// // //         setActiveCelebritySlide((prev) => (prev + 1) % ndsCelebrityFollowers.length);
// // //     };

// // //     const prevCelebritySlide = () => {
// // //         setActiveCelebritySlide((prev) =>
// // //             prev === 0 ? ndsCelebrityFollowers.length - 1 : prev - 1
// // //         );
// // //     };

// // //     const nextGlobalSlide = () => {
// // //         setActiveGlobalSlide((prev) => (prev + 1) % internationalNdsClients.length);
// // //     };

// // //     const prevGlobalSlide = () => {
// // //         setActiveGlobalSlide((prev) =>
// // //             prev === 0 ? internationalNdsClients.length - 1 : prev - 1
// // //         );
// // //     };

// // //     const nextExpertSlide = () => {
// // //         setActiveExpertSlide((prev) => (prev + 1) % expertReviews.length);
// // //     };

// // //     const prevExpertSlide = () => {
// // //         setActiveExpertSlide((prev) =>
// // //             prev === 0 ? expertReviews.length - 1 : prev - 1
// // //         );
// // //     };

// // //     const nextFeatureSlide = () => {
// // //         setActiveFeatureSlide((prev) => (prev + 1) % courseFeatures.length);
// // //     };

// // //     const prevFeatureSlide = () => {
// // //         setActiveFeatureSlide((prev) =>
// // //             prev === 0 ? courseFeatures.length - 1 : prev - 1
// // //         );
// // //     };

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
// // //             [name]: name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value,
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
// // //                 mode: cashfreeMode || "sandbox",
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
// // //             toast.error("कृपया अपना नाम दर्ज करें");
// // //             return;
// // //         }

// // //         if (trimmedPhone.length < 10) {
// // //             toast.error("कृपया सही मोबाइल नंबर दर्ज करें");
// // //             return;
// // //         }

// // //         setIsProcessing(true);

// // //         try {
// // //             const response = await api.post("/site/session-course-registrations", {
// // //                 fullName: trimmedName,
// // //                 phone: trimmedPhone,
// // //                 sessionTitle: effectiveTitle,
// // //                 paymentAmount: effectivePrice,
// // //                 notes: `Natural Health Report Course Registration: ${effectiveTitle}`,
// // //             });

// // //             if (!response.data?.success) {
// // //                 toast.error(response.data?.message || "Registration failed");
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

// // //             toast.success("सफलतापूर्वक रजिस्टर हो गए!");
// // //             setRegisterForm({
// // //                 firstName: "",
// // //                 phone: "",
// // //             });
// // //             setShowRegisterModal(false);
// // //         } catch (error) {
// // //             const message =
// // //                 error.response?.data?.message ||
// // //                 error.message ||
// // //                 "Registration me problem aayi";
// // //             toast.error(message);
// // //         } finally {
// // //             setIsProcessing(false);
// // //         }
// // //     };

// // //     const visibleSlides = [
// // //         testimonialSlides[activeSlide === 0 ? testimonialSlides.length - 1 : activeSlide - 1],
// // //         testimonialSlides[activeSlide],
// // //         testimonialSlides[(activeSlide + 1) % testimonialSlides.length],
// // //     ];

// // //     const visibleWhatsappSlides = [
// // //         whatsappChatScreens[activeWhatsappSlide === 0 ? whatsappChatScreens.length - 1 : activeWhatsappSlide - 1],
// // //         whatsappChatScreens[activeWhatsappSlide],
// // //         whatsappChatScreens[(activeWhatsappSlide + 1) % whatsappChatScreens.length],
// // //     ];

// // //     const visibleExpertSlides = [
// // //         expertReviews[activeExpertSlide === 0 ? expertReviews.length - 1 : activeExpertSlide - 1],
// // //         expertReviews[activeExpertSlide],
// // //         expertReviews[(activeExpertSlide + 1) % expertReviews.length],
// // //     ];

// // //     const visibleCelebritySlides = [
// // //         ndsCelebrityFollowers[activeCelebritySlide === 0 ? ndsCelebrityFollowers.length - 1 : activeCelebritySlide - 1],
// // //         ndsCelebrityFollowers[activeCelebritySlide],
// // //         ndsCelebrityFollowers[(activeCelebritySlide + 1) % ndsCelebrityFollowers.length],
// // //     ];

// // //     return (
// // //         <div className="min-h-screen bg-[linear-gradient(180deg,#fffaf4_0%,#fffef9_36%,#f2f7f2_100%)] text-stone-900">
// // //             {/* Hero Section */}
// // //             <section className="relative overflow-hidden py-2">
// // //                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(21,128,61,0.10),transparent_30%),radial-gradient(circle_at_top_right,rgba(245,158,11,0.12),transparent_34%)]" />
// // //                 <div className="relative mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
// // //                     <div className="mb-2 rounded-[22px] border border-amber-200 bg-[linear-gradient(135deg,#fff5cf_0%,#fff9eb_100%)] px-5 py-2 shadow-[0_12px_30px_rgba(180,132,20,0.18)]">
// // //                         <div className="text-center text-sm font-extrabold tracking-[0.14em] text-amber-900 uppercase sm:text-base">
// // //                             🎓 Natural Health Report Course | LIVE Session: 6 May, 7 PM to 7:45 PM
// // //                         </div>
// // //                     </div>
// // //                     <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
// // //                         <div>
// // //                             <h1 className="mt-2 text-[1.55rem] leading-tight font-bold text-green-950 sm:text-4xl lg:text-5xl">
// // //                                 🏠 घर बैठे NDS Health Report करें और जानें अपनी Health की पूरी सच्चाई - <span className="text-amber-700">खुद के डॉक्टर खुद बनें</span>
// // //                             </h1>
// // //                             <p className="mt-3 text-sm leading-6 text-stone-700 sm:text-base sm:leading-7">
// // //                                 <strong className="text-red-700">₹10,000 का कोर्स मात्र ₹49 में!</strong>
// // //                                 यह एक प्रैक्टिकल लर्निंग कोर्स है। खुद रिपोर्ट करना सीखें, Report के base पर आपकी Health की current status मोबाइल में ही जानें, समय बचाएं और पैसे बचाएं।
// // //                             </p>

// // //                             <div className="mt-4 rounded-[24px] border border-green-100 bg-white/95 p-4 shadow-sm">
// // //                                 <p className="text-sm font-bold text-green-800 leading-6">🎁 इस 45 मिनट के LIVE Session (7 PM - 7:45 PM) में आपको मिलेगा:</p>
// // //                                 <ul className="mt-2 space-y-2 text-sm text-stone-700">
// // //                                     <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">₹2000 का खुद का Natural Health Report FREE</strong></span></li>
// // //                                     <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">₹8,000 के 4 परिवार के सदस्यों के रिपोर्ट FREE</strong></span></li>
// // //                                     <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">₹500 का Health Consultation FREE (महेंद्र सर से सीधे सवाल पूछें)</strong></span></li>
// // //                                     <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">फ्री सेंटर विजिट + BMI रिपोर्ट FREE</strong></span></li>
// // //                                     <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">B.V. Chauhan की NDS E-Books FREE</strong></span></li>
// // //                                 </ul>
// // //                             </div>

// // //                             <div className="mt-4 rounded-[24px] border border-amber-100 bg-amber-50 p-4 shadow-sm">
// // //                                 <p className="text-sm font-bold text-amber-900">🏠 घर बैठे, अपने मोबाइल पर सीखें</p>
// // //                                 <p className="mt-2 text-sm font-medium leading-6 text-stone-800">
// // //                                     कोई भी मेडिकल नॉलेज की जरूरत नहीं। सारी जानकारी आपके मोबाइल पर आसान भाषा में।
// // //                                 </p>
// // //                             </div>

// // //                             <div className="mt-5 flex flex-col gap-3">
// // //                                 <button
// // //                                     type="button"
// // //                                     onClick={openRegisterModal}
// // //                                     className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-3 text-white shadow-[0_14px_28px_rgba(22,101,52,0.24)] transition hover:bg-green-900"
// // //                                 >
// // //                                     <span className="text-[15px] font-bold">👉 ₹49 में अभी जॉइन करें - खुद के डॉक्टर खुद बनें</span>
// // //                                     <span className="text-xs font-medium mt-0.5 opacity-90">👉 FREE Health Consultation + 4 परिवार रिपोर्ट FREE</span>
// // //                                 </button>
// // //                                 <a
// // //                                     href="#whatsapp-results"
// // //                                     className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-6 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-50"
// // //                                 >
// // //                                     असली परिणाम देखें
// // //                                 </a>
// // //                             </div>
// // //                         </div>

// // //                         {/* Right Side - Offer Card */}
// // //                         <div className="rounded-[28px] border border-amber-100 bg-[linear-gradient(180deg,#fffdf8_0%,#fff6e2_100%)] p-3 shadow-[0_20px_60px_rgba(62,47,18,0.10)] sm:p-4">
// // //                             <div className="grid gap-3">
// // //                                 <div className="rounded-[22px] border border-white/70 bg-white p-3 shadow-sm">
// // //                                     <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900">
// // //                                         <Gift size={14} />
// // //                                         फ्री बोनस (कुल वैल्यू: ₹10,600+)
// // //                                     </p>

// // //                                     <div className="mt-3 space-y-2.5">
// // //                                         {bonusItems.map((item, idx) => (
// // //                                             <div key={idx} className="rounded-2xl border border-emerald-100 bg-emerald-50 px-3.5 py-2">
// // //                                                 <div className="flex items-start gap-3">
// // //                                                     <BadgeCheck size={16} className="mt-0.5 shrink-0 text-green-700" />
// // //                                                     <p className="text-sm font-medium text-stone-700">{item}</p>
// // //                                                 </div>
// // //                                             </div>
// // //                                         ))}
// // //                                     </div>

// // //                                     <div className="mt-3 rounded-[20px] border border-rose-100 bg-white p-3 shadow-sm">
// // //                                         <p className="text-[13px] font-bold text-amber-800">✨ एक्स्ट्रा फ़ायदे:</p>
// // //                                         <ul className="mt-2 space-y-1 text-xs font-medium text-stone-600">
// // //                                             <li>• FREE मोबाइल ऐप एक्सेस</li>
// // //                                             <li>• FREE 45 मिनट लाइव वर्कशॉप</li>
// // //                                             <li>• महेंद्र सर से सीधे सवाल पूछने का मौका</li>
// // //                                             <li>• FREE सेंटर विजिट + BMI रिपोर्ट</li>
// // //                                         </ul>
// // //                                     </div>

// // //                                     <div className="mt-3 text-center text-[13px] leading-5 font-bold text-green-800 bg-green-50 p-2 rounded-[16px]">
// // //                                         🔥 सिर्फ ₹49 में —<br />FREE Health Consultation + घर बैठे खुद के डॉक्टर बनने की स्किल
// // //                                     </div>

// // //                                     <div className="mt-3 rounded-2xl border border-dashed border-rose-200 bg-rose-50 px-3.5 py-2.5">
// // //                                         <div className="flex items-start gap-3">
// // //                                             <BadgeCheck size={16} className="mt-0.5 shrink-0 text-green-700" />
// // //                                             <div className="flex-1">
// // //                                                 <p className="text-xs text-stone-500 line-through">
// // //                                                     Total Value: ₹10,600+
// // //                                                 </p>
// // //                                                 <p className="mt-1 flex items-center text-xl font-extrabold text-green-800">
// // //                                                     <IndianRupee size={18} className="mr-1" />
// // //                                                     49
// // //                                                 </p>
// // //                                                 <p className="text-sm font-semibold text-stone-700">
// // //                                                     आज सिर्फ: ₹49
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
// // //                                     <span className="text-sm font-bold">👉 ₹49 में कोर्स जॉइन करें</span>
// // //                                     <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 Natural Health Report Expert बनें</span>
// // //                                 </button>
// // //                             </div>
// // //                         </div>
// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             {/* Video + Info Section */}
// // //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// // //                 <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
// // //                     <div className="rounded-[28px] border border-green-100 bg-white p-3 shadow-[0_18px_50px_rgba(36,61,40,0.08)] sm:p-4">
// // //                         <p className="mb-2 px-1 text-sm leading-6 font-semibold text-stone-800">
// // //                             📹 जानिए इस कोर्स के बारे में - एक झलक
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
// // //                                 ) : embeddedVideo?.type === "iframe" && !showIntroVideo && videoPosterUrl ? (
// // //                                     <button
// // //                                         type="button"
// // //                                         onClick={() => setShowIntroVideo(true)}
// // //                                         className="group relative h-full w-full"
// // //                                         aria-label="Play course intro video"
// // //                                     >
// // //                                         <img
// // //                                             src={videoPosterUrl}
// // //                                             alt="Course intro thumbnail"
// // //                                             className="h-full w-full object-cover"
// // //                                         />
// // //                                         <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent transition group-hover:from-black/70" />
// // //                                         <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
// // //                                             <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/18 ring-1 ring-white/40 backdrop-blur">
// // //                                                 <CirclePlay size={34} className="text-white" />
// // //                                             </span>
// // //                                             <p className="mt-4 text-sm font-bold tracking-[0.12em] uppercase">
// // //                                                 कोर्स के बारे में जानें
// // //                                             </p>
// // //                                         </div>
// // //                                     </button>
// // //                                 ) : embeddedVideo?.type === "iframe" ? (
// // //                                     <iframe
// // //                                         className="h-full w-full"
// // //                                         src={embeddedVideo.src}
// // //                                         title="Natural Health Report Course Video"
// // //                                         allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
// // //                                         allowFullScreen
// // //                                     />
// // //                                 ) : (
// // //                                     <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
// // //                                         <CirclePlay size={48} className="text-amber-300" />
// // //                                         <p className="mt-4 text-base font-semibold">
// // //                                             Course Introduction
// // //                                         </p>
// // //                                     </div>
// // //                                 )}
// // //                             </div>
// // //                         </div>
// // //                     </div>

// // //                     <div className="rounded-[28px] border border-green-100 bg-[linear-gradient(180deg,#f5fbf5_0%,#fffdf8_100%)] p-5 shadow-sm sm:p-6">
// // //                         <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-green-900 shadow-sm">
// // //                             <HeartPulse size={14} className="text-green-700" />
// // //                             आप क्या सीखेंगे?
// // //                         </p>

// // //                         <h2 className="mt-3 text-xl leading-tight font-bold text-green-950 sm:text-2xl">
// // //                             📚 Natural Health Report कोर्स करके आप बन जाएंगे "खुद के डॉक्टर"
// // //                         </h2>

// // //                         <div className="mt-4 space-y-3">
// // //                             {whatYouWillLearn.map((item, idx) => (
// // //                                 <div key={idx} className="flex items-start gap-3">
// // //                                     <CheckCircle size={18} className="mt-0.5 shrink-0 text-green-600" />
// // //                                     <p className="text-sm font-medium text-stone-700">{item}</p>
// // //                                 </div>
// // //                             ))}
// // //                         </div>

// // //                         <div className="mt-4 rounded-2xl bg-amber-50 p-4 border border-amber-200">
// // //                             <p className="font-bold text-amber-900">🎁 याद रखें: FREE Health Consultation (₹500) भी मिलेगा!</p>
// // //                             <p className="mt-2 text-sm font-medium leading-6 text-stone-800">
// // //                                 महेंद्र कोराट सर से सीधे बात करने का मौका - अपनी सेहत से जुड़े सवाल पूछें और सही मार्गदर्शन पाएं!
// // //                             </p>
// // //                         </div>

// // //                         <div className="mt-4 flex flex-wrap gap-2">
// // //                             <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-900">
// // //                                 🏠 100% ऑनलाइन कोर्स
// // //                             </span>
// // //                             <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-900">
// // //                                 📱 मोबाइल ऐप एक्सेस
// // //                             </span>
// // //                             <span className="rounded-full bg-purple-50 px-3 py-1.5 text-xs font-bold text-purple-900">
// // //                                 🎓 LIVE प्रैक्टिकल सेशन
// // //                             </span>
// // //                             <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-900">
// // //                                 💬 FREE Consultation
// // //                             </span>
// // //                         </div>
// // //                     </div>
// // //                 </div>
// // //             </section>


// // //             {/* Button before Key Benefits */}
// // //             <div className="flex justify-center mt-6 mb-2">
// // //                 <a
// // //                     href="#whatsapp-results"
// // //                     className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-8 py-3 text-sm font-bold text-green-900 shadow-sm transition hover:bg-green-50"
// // //                 >
// // //                     असली परिणाम देखें
// // //                 </a>
// // //             </div>

// // //             {/* Key Benefits Section */}
// // //             <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
// // //                 <div className="text-center mb-6">
// // //                     <h2 className="text-2xl font-extrabold text-green-950 sm:text-3xl">
// // //                         ✨ इस कोर्स के अनोखे फ़ायदे
// // //                     </h2>
// // //                     <p className="mt-2 text-sm text-stone-600 max-w-2xl mx-auto">
// // //                         सिर्फ ₹49 में पाएं ₹10,600+ वैल्यू के फ्री बोनस
// // //                     </p>
// // //                 </div>

// // //                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
// // //                     {keyBenefits.map((benefit, idx) => (
// // //                         <div key={idx} className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm hover:shadow-md transition">
// // //                             <p className="text-sm font-bold text-stone-800">{benefit}</p>
// // //                         </div>
// // //                     ))}
// // //                 </div>
// // //             </section>
// // //             {/* Why 49 Section */}
// // //             <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
// // //                 <div className="rounded-[34px] border border-amber-200 bg-[linear-gradient(135deg,#fff8e7_0%,#ffffff_100%)] p-6 shadow-md sm:p-10 text-center">
// // //                     <h2 className="text-2xl font-extrabold text-stone-900 sm:text-3xl">
// // //                         🤔 ₹10,000 का Natural Health Report Course मात्र ₹49 में क्यों?
// // //                     </h2>
// // //                     <p className="mt-4 text-base leading-7 font-medium text-stone-700 max-w-3xl mx-auto">
// // //                         यह जीवन दर्शन का एक <strong className="text-green-800">Awareness Campaign (जागरूकता अभियान)</strong> है। हम उन जरूरतमंद लोगों तक पहुंचना चाहते हैं जो अस्पतालों के चक्कर लगाकर और दवाइयां खाकर थक चुके हैं।
// // //                     </p>

// // //                     <div className="mt-6 inline-block rounded-2xl border border-green-100 bg-green-50 p-5 shadow-sm text-left">
// // //                         <ul className="space-y-3 text-sm sm:text-base font-bold text-stone-800">
// // //                             <li className="flex items-start gap-3">
// // //                                 <BadgeCheck size={20} className="mt-0.5 shrink-0 text-green-700" />
// // //                                 <span>मात्र ₹49 में आपका अपना <span className="text-green-800">₹2000 का Natural Health Report FREE</span></span>
// // //                             </li>
// // //                             <li className="flex items-center justify-center py-1">
// // //                                 <Plus size={20} className="text-amber-600 font-extrabold" />
// // //                             </li>
// // //                             <li className="flex items-start gap-3">
// // //                                 <BadgeCheck size={20} className="mt-0.5 shrink-0 text-green-700" />
// // //                                 <span>आपके परिवार के अन्य 4 सदस्यों के <span className="text-green-800">₹8,000 के रिपोर्ट भी FREE</span></span>
// // //                             </li>
// // //                             <li className="flex items-center justify-center py-1">
// // //                                 <Plus size={20} className="text-amber-600 font-extrabold" />
// // //                             </li>
// // //                             <li className="flex items-start gap-3">
// // //                                 <BadgeCheck size={20} className="mt-0.5 shrink-0 text-green-700" />
// // //                                 <span>घर बैठे रिपोर्ट पर <span className="text-green-800">FREE Consulting</span> (जिसकी रेगुलर फीस ₹500 है)</span>
// // //                             </li>
// // //                         </ul>
// // //                     </div>

// // //                     <div className="mt-8">
// // //                         <p className="text-lg font-bold text-stone-900 mb-4">तो फिर इंतजार किस बात का? आज ही रजिस्टर करें!</p>
// // //                         <button
// // //                             type="button"
// // //                             onClick={openRegisterModal}
// // //                             className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-8 py-3.5 text-white shadow-lg transition hover:bg-green-900"
// // //                         >
// // //                             <span className="text-[16px] font-extrabold">👉 अभी ₹49 में रजिस्टर करें</span>
// // //                             <span className="text-xs font-medium mt-1 opacity-90">👉 घर बैठे खुद के डॉक्टर बनें</span>
// // //                         </button>
// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             {/* Button before Infographic Section */}
// // //             <div className="flex justify-center mt-6 mb-6">
// // //                 <a
// // //                     href="#whatsapp-results"
// // //                     className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-8 py-3 text-sm font-bold text-green-900 shadow-sm transition hover:bg-green-50"
// // //                 >
// // //                     असली परिणाम देखें
// // //                 </a>
// // //             </div>

// // //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// // //                 <div className="overflow-hidden rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#f8fff6_0%,#fffdf7_100%)] shadow-[0_20px_60px_rgba(36,61,40,0.10)]">
// // //                     <div className="bg-[linear-gradient(180deg,rgba(34,197,94,0.08)_0%,rgba(255,248,232,0.55)_100%)] px-5 py-4 text-center sm:px-8">
// // //                         <h2 className="mx-auto max-w-5xl text-xl font-extrabold leading-tight text-green-900 sm:text-3xl">
// // //                             🌿 जानिए आपके शरीर में रोग कैसे हुआ और उसकी असली वजह क्या है — Jivan Darshan NDS किसी भी बीमारी को जड़ से कैसे ठीक करता है?
// // //                         </h2>
// // //                         <div className="mx-auto mt-2 max-w-4xl space-y-3">
// // //                             <p className="text-[16px] font-bold leading-6 text-stone-800 sm:text-lg">
// // //                                 <span className="bg-amber-100 px-2 py-1 rounded">घर बैठे कराएं रिपोर्ट और खुद के डॉक्टर खुद बनें — बिना दवा, बिना पाउडर के!</span>
// // //                             </p>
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

// // //             {/* Doctor's Opinion Section */}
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
// // //                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
// // //                             aria-label="Previous expert cards"
// // //                         >
// // //                             <ChevronLeft size={20} />
// // //                         </button>

// // //                         <button
// // //                             type="button"
// // //                             onClick={nextExpertSlide}
// // //                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
// // //                             aria-label="Next expert cards"
// // //                         >
// // //                             <ChevronRight size={20} />
// // //                         </button>

// // //                         <div className="flex items-center justify-center gap-4 overflow-hidden px-2 pb-2">
// // //                             {visibleExpertSlides.map((expert, index) => (
// // //                                 <article
// // //                                     key={`${expert.name}-${index}`}
// // //                                     className="relative w-[320px] shrink-0 snap-center overflow-hidden rounded-[28px] border border-green-100 bg-white px-5 pb-6 pt-6 text-center shadow-[0_16px_40px_rgba(36,61,40,0.08)] transition-all duration-300"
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
// // //                                     <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-[linear-gradient(90deg,#f59e0b_0%,#22c55e_100%)]" />
// // //                                     <p className="mt-4 text-sm font-semibold leading-7 text-stone-700">
// // //                                         {expert.summary}
// // //                                     </p>
// // //                                 </article>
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
// // //                     </div>

// // //                     <div className="group relative mt-5">
// // //                         <button
// // //                             type="button"
// // //                             onClick={prevCelebritySlide}
// // //                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
// // //                             aria-label="Previous celebrity cards"
// // //                         >
// // //                             <ChevronLeft size={20} />
// // //                         </button>

// // //                         <button
// // //                             type="button"
// // //                             onClick={nextCelebritySlide}
// // //                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
// // //                             aria-label="Next celebrity cards"
// // //                         >
// // //                             <ChevronRight size={20} />
// // //                         </button>

// // //                         <div className="flex items-center justify-center gap-4 overflow-hidden px-2 pb-2">
// // //                             {visibleCelebritySlides.map((person, index) => (
// // //                                 <article
// // //                                     key={`${person.name}-${index}`}
// // //                                     className="relative w-[280px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_12px_32px_rgba(36,61,40,0.08)] transition-all duration-300"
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
// // //                             <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
// // //                                 <p className="text-sm font-bold text-green-800">
// // //                                     👉 ₹2000 का Natural Health Report सिर्फ ₹49 में + FREE Consultation
// // //                                 </p>
// // //                             </div>
// // //                             <p className="mt-4 text-sm font-bold text-green-800">
// // //                                 👉 कोई भी ऑपरेशन या सर्जरी कराने से पहले एक बार NDS का प्राकृतिक तरीका जरूर आजमाएं। आप खुद ही चमत्कार देखेंगे।
// // //                             </p>
// // //                         </div>
// // //                         <div className="md:w-1/3">
// // //                             <div className="overflow-hidden rounded-2xl shadow-xl">
// // //                                 <img
// // //                                     src={miracleStory.image}
// // //                                     alt={miracleStory.alt}
// // //                                     className="h-auto w-full object-cover"
// // //                                     loading="lazy"
// // //                                 />
// // //                             </div>
// // //                         </div>
// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             {/* YouTube Testimonials Section */}
// // //             <section id="testimonials" className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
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


// // //             {/* WhatsApp Results Section */}
// // //             <section id="whatsapp-results" className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// // //                 <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#fffef8_0%,#f8fff6_100%)] px-4 py-4 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
// // //                     <div className="mb-4 text-center">
// // //                         <h2 className="text-xl font-extrabold text-green-900 sm:text-3xl">
// // //                             Jivan Darshan NDS के बेहतरीन परिणाम
// // //                         </h2>
// // //                         <p className="mt-1 text-sm font-semibold text-stone-500">
// // //                             देखिए कैसे लोग हमारे प्राकृतिक सिस्टम से अपना जीवन बदल रहे हैं
// // //                         </p>
// // //                     </div>

// // //                     <div className="group relative mt-5">
// // //                         <button
// // //                             type="button"
// // //                             onClick={prevWhatsappSlide}
// // //                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
// // //                             aria-label="Previous screenshots"
// // //                         >
// // //                             <ChevronLeft size={20} />
// // //                         </button>

// // //                         <button
// // //                             type="button"
// // //                             onClick={nextWhatsappSlide}
// // //                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
// // //                             aria-label="Next screenshots"
// // //                         >
// // //                             <ChevronRight size={20} />
// // //                         </button>

// // //                         <div className="flex items-center justify-center gap-4 overflow-hidden px-2 pb-4">
// // //                             {visibleWhatsappSlides.map((card, index) => (
// // //                                 <article
// // //                                     key={`${card.image}-${index}`}
// // //                                     className="relative w-[280px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_10px_30px_rgba(36,61,40,0.06)] transition-all duration-300"
// // //                                 >
// // //                                     <div className="bg-[linear-gradient(180deg,#f4fbf4_0%,#ffffff_100%)] p-2.5">
// // //                                         <div className="overflow-hidden rounded-[18px] border border-green-100 bg-white">
// // //                                             <img
// // //                                                 src={card.image}
// // //                                                 alt={card.title}
// // //                                                 className="h-full w-full object-cover"
// // //                                                 loading="lazy"
// // //                                             />
// // //                                         </div>
// // //                                     </div>
// // //                                 </article>
// // //                             ))}
// // //                         </div>
// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             {/* Trust Points Section */}
// // //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// // //                 <div className="rounded-[32px] border border-green-100 bg-white p-5 shadow-sm">
// // //                     <div className="grid gap-4 sm:grid-cols-3">
// // //                         {trustPoints.map((point, idx) => (
// // //                             <div key={idx} className="rounded-2xl border border-green-50 bg-green-50/30 px-4 py-3">
// // //                                 <ShieldCheck className="text-green-700" size={18} />
// // //                                 <p className="mt-2 text-sm leading-6 text-stone-700">{point}</p>
// // //                             </div>
// // //                         ))}
// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             {/* FAQ Section */}
// // //             <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
// // //                 <div className="mx-auto max-w-4xl rounded-[32px] border border-green-100 bg-white p-5 shadow-[0_18px_60px_rgba(36,61,40,0.06)] sm:p-6">
// // //                     <div className="text-center">
// // //                         <h2 className="text-2xl font-bold text-green-950 sm:text-3xl">
// // //                             ❓ अक्सर पूछे जाने वाले सवाल
// // //                         </h2>
// // //                     </div>
// // //                     <div className="mt-5 space-y-3">
// // //                         {faqs.map((faq, index) => (
// // //                             <div
// // //                                 key={index}
// // //                                 className={`overflow-hidden rounded-2xl border transition-all duration-300 ${openFaqIndex === index ? "border-green-200 bg-green-50/50 shadow-sm" : "border-stone-100 bg-white hover:border-green-100"
// // //                                     }`}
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
// // //                                     className={`px-4 pb-4 transition-all duration-300 ease-in-out ${openFaqIndex === index ? "block opacity-100" : "hidden opacity-0"
// // //                                         }`}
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

// // //             {/* Final CTA Section */}
// // //             <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
// // //                 <div className="rounded-[28px] bg-green-950 px-5 py-6 text-white text-center">
// // //                     <h3 className="text-xl font-bold sm:text-2xl">
// // //                         🎓 ₹49 में बनें "खुद के डॉक्टर"
// // //                     </h3>
// // //                     <p className="mt-2 text-sm text-green-100 max-w-2xl mx-auto">
// // //                         FREE Health Consultation + घर बैठे Natural Health Report बनाना सीखें + परिवार की सेहत खुद समझें + ₹10,600+ के फ्री बोनस पाएं
// // //                     </p>
// // //                     <div className="mt-5">
// // //                         <button
// // //                             type="button"
// // //                             onClick={openRegisterModal}
// // //                             className="inline-flex items-center justify-center rounded-full bg-white px-8 py-3 text-sm font-extrabold text-green-950 shadow-xl transition hover:bg-green-50"
// // //                         >
// // //                             ₹49 में अभी कोर्स जॉइन करें
// // //                         </button>
// // //                     </div>
// // //                     <p className="mt-4 text-xs text-green-200">
// // //                         ⚠️ सीमित सीटें • जल्दी करें • FREE Health Consultation के साथ
// // //                     </p>
// // //                 </div>
// // //             </section>

// // //             {/* Contact Section */}
// // //             <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8 mb-20">
// // //                 <div className="rounded-[34px] border border-green-100 bg-white px-4 py-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-6">
// // //                     <h2 className="text-xl font-bold text-green-950 sm:text-2xl">
// // //                         संपर्क करें
// // //                     </h2>
// // //                     <div className="mt-3 grid gap-3 md:grid-cols-2">
// // //                         <div className="rounded-3xl border border-amber-100 bg-amber-50 px-4 py-3">
// // //                             <p className="text-xs font-extrabold tracking-[0.18em] text-amber-800 uppercase">
// // //                                 मोबाइल नंबर
// // //                             </p>
// // //                             <p className="mt-1 flex items-center gap-2 text-base font-bold text-stone-900">
// // //                                 <Phone size={16} className="text-amber-800" />
// // //                                 +91 98248 78118
// // //                             </p>
// // //                         </div>
// // //                         <div className="rounded-3xl border border-green-100 bg-green-50 px-4 py-3">
// // //                             <p className="text-xs font-extrabold tracking-[0.18em] text-green-800 uppercase">
// // //                                 पता (सेंटर विजिट के लिए)
// // //                             </p>
// // //                             <div className="mt-1 text-sm leading-6 font-bold text-stone-900">
// // //                                 <p className="mb-2">
// // //                                     <span className="text-green-800 font-extrabold">अडाजन सेंटर:</span><br />
// // //                                     410, 4th फ्लोर, प्रोटॉन प्लस, क्रोमा शोरूम के ऊपर, स्टार बाज़ार के पीछे, पाल, अडाजन, सूरत
// // //                                 </p>
// // //                                 <p>
// // //                                     <span className="text-green-800 font-extrabold">वराछा सेंटर:</span><br />
// // //                                     1st फ्लोर, ईश्वरकृपा सोसाइटी, बॉम्बे मार्केट-पुणागाम रोड, त्रिकमनगर-2, लक्ष्मी कृपा सोसाइटी, वराछा, सूरत, गुजरात 395010
// // //                                 </p>
// // //                             </div>
// // //                         </div>
// // //                     </div>
// // //                 </div>
// // //             </section>

// // //             {/* Sticky Bottom CTA */}
// // //             <div className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-white via-white to-white/95 p-3 pb-4 flex justify-center shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
// // //                 <button
// // //                     type="button"
// // //                     onClick={openRegisterModal}
// // //                     className="flex w-full max-w-[90vw] sm:max-w-sm flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white shadow-lg transition hover:bg-green-900"
// // //                 >
// // //                     <span className="text-[15px] font-bold">👉 ₹49 में अभी जॉइन करें</span>
// // //                     <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 FREE Health Consultation + खुद के डॉक्टर बनें</span>
// // //                 </button>
// // //             </div>

// // //             {/* Registration Modal */}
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
// // //                                     Details भरें और जॉइन करें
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

// // //                         <form onSubmit={handleRegisterSubmit} className="space-y-4 px-5 py-5 sm:px-6 sm:py-6">
// // //                             <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-800 text-center font-bold">
// // //                                 🎁 FREE Health Consultation (₹500) + 4 परिवार रिपोर्ट FREE (₹8000)
// // //                             </div>

// // //                             <div>
// // //                                 <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
// // //                                     पूरा नाम
// // //                                 </label>
// // //                                 <input
// // //                                     type="text"
// // //                                     name="firstName"
// // //                                     value={registerForm.firstName}
// // //                                     onChange={handleRegisterInputChange}
// // //                                     placeholder="अपना नाम लिखें"
// // //                                     disabled={isProcessing}
// // //                                     required
// // //                                     className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
// // //                                 />
// // //                             </div>

// // //                             <div>
// // //                                 <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
// // //                                     मोबाइल नंबर
// // //                                 </label>
// // //                                 <input
// // //                                     type="tel"
// // //                                     name="phone"
// // //                                     value={registerForm.phone}
// // //                                     onChange={handleRegisterInputChange}
// // //                                     placeholder="10 अंकों का मोबाइल नंबर"
// // //                                     disabled={isProcessing}
// // //                                     required
// // //                                     className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
// // //                                 />
// // //                             </div>

// // //                             <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-900">
// // //                                 {effectiveTitle}
// // //                                 <div className="mt-1 font-bold">
// // //                                     कोर्स फीस: ₹{effectivePrice}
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
// // //                                     "Register & Pay Now"
// // //                                 )}
// // //                             </button>
// // //                         </form>
// // //                     </div>
// // //                 </div>
// // //             )}
// // //         </div>
// // //     );
// // // };

// // // export default ReportCourse;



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
// //     ChevronUp,
// //     FileText,
// //     Users,
// //     Smartphone,
// //     Video,
// //     Award
// // } from "lucide-react";
// // import { Link, useLocation } from "react-router-dom";
// // import { toast } from "react-hot-toast";
// // import api from "../services/api";

// // const DEFAULT_VIDEO_URL =
// //     "https://cdn.shopify.com/videos/c/o/v/dac6b7f2cdea40a3953973e3954745be.mp4";
// // const DEFAULT_VIDEO_POSTER_URL = "";
// // const DEFAULT_ABOUT_URL = "/about";
// // const YOUTUBE_REGEX =
// //     /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtu\.be\/)([\w-]{6,})/i;

// // // Course Benefits in Hindi
// // const benefitPoints = [
// //     "घर बैठे NDS Natural Health Report निकालना सीखें",
// //     "अपनी सेहत की सही स्थिति समझने की क्षमता",
// //     "परिवार के सदस्यों के लिए भी उपयोगी",
// //     "लाइव सेशन में महेंद्र सर से सीधे सवाल पूछने का मौका",
// //     "बिना डॉक्टर के चक्कर लगाए सेहत को समझें",
// // ];

// // // Bonus Items
// // const bonusItems = [
// //     "₹500 का FREE Health Consultation - महेंद्र सर से सीधे बात करें!",
// //     "₹2000 का NDS Natural Health Report - बिल्कुल FREE",
// //     "₹8000 के 4 परिवार सदस्यों के रिपोर्ट - बिल्कुल FREE",
// //     "₹100 की FREE Jivan Darshan NDS सेंटर विजिट + सेंटर पर FREE BMI रिपोर्ट!",
// //     "FREE मोबाइल एप एक्सेस",
// //     "FREE NDS ई-बुक्स का कलेक्शन",
// // ];

// // const trustPoints = [
// //     "यह कोर्स सिर्फ जानकारी नहीं देता, बल्कि खुद रिपोर्ट निकालने की स्किल सिखाता है",
// //     "घर बैठे सीखने की सुविधा - समय और पैसे की बचत",
// //     "लाइव सेशन में प्रैक्टिकल गाइडेंस के साथ आत्मविश्वास बढ़ता है",
// // ];

// // const keyBenefits = [
// //     "🎁 FREE Health Consultation (₹500) - महेंद्र सर से सीधे बात करें!",
// //     "🏠 घर बैठे खुद अपनी Free NDS Natural Health Report बनाएं!",
// //     "👨‍👩‍👧‍👦 4 परिवार सदस्यों के रिपोर्ट बिल्कुल FREE!",
// //     "📱 मोबाइल एप्लिकेशन एक्सेस - कभी भी रिपोर्ट बनाएं!",
// //     "🎥 45 मिनट लाइव वर्कशॉप - सीधे सवाल करें!",
// //     "🏥 ₹100 की FREE Jivan Darshan NDS सेंटर विजिट + सेंटर पर FREE BMI रिपोर्ट",
// //     "📚 FREE NDS ई-बुक्स - ज्ञानवर्धक सामग्री!",
// // ];

// // const whatYouWillLearn = [
// //     "NDS Natural Health Report घर बैठे कैसे निकालें?",
// //     "रिपोर्ट को पढ़ने और समझने का आसान तरीका",
// //     "Natural Panchkarma से शरीर को डिटॉक्स करने के तरीके",
// //     "आपकी सेहत से जुड़े संकेतों को पहचानना",
// //     "आपके रिपोर्ट के अनुसार सरल जीवनशैली मार्गदर्शन",
// //     "FREE Health Consultation में महेंद्र सर से सीधे बात करना",
// //     "लाइव सेशन में सीधे अपने प्रश्न पूछना",
// // ];

// // const courseFeatures = [
// //     {
// //         icon: <HeartPulse size={24} />,
// //         title: "FREE Health Consultation",
// //         description: "₹500 का FREE कंसल्टेशन - महेंद्र कोराट सर से सीधे अपनी सेहत पर बात करें"
// //     },
// //     {
// //         icon: <FileText size={24} />,
// //         title: "खुद रिपोर्ट बनाना सीखें",
// //         description: "घर बैठे NDS Natural Health Report निकालने और Natural Panchkarma के सिद्धांत सीखें"
// //     },
// //     {
// //         icon: <Users size={24} />,
// //         title: "परिवार के लिए उपयोगी",
// //         description: "4 परिवार सदस्यों के रिपोर्ट FREE में बना सकेंगे"
// //     },
// //     {
// //         icon: <Smartphone size={24} />,
// //         title: "एप एक्सेस FREE",
// //         description: "मोबाइल एप्लिकेशन से कभी भी रिपोर्ट बनाएं"
// //     },
// //     {
// //         icon: <Video size={24} />,
// //         title: "लाइव लर्निंग",
// //         description: "45 मिनट का LIVE सेशन, सीधे सवाल पूछने का मौका"
// //     }
// // ];

// // // Testimonial Slides (same as before)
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

// // // WhatsApp Chat Screens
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
// // ];

// // // Expert Reviews
// // const expertReviews = [
// //     {
// //         name: "डॉ. श्री शंकर होतचंदानी",
// //         degree: "[MBBS.MD.Medicine, Dean, Baroda University]",
// //         summary: '"NDS(New Diet System) और नेचुरल पंचकर्मा किसी भी पैथी या दवा से बेहतर तरीका है। अस्पतालों में पैसा बर्बाद करने के बजाय इसे एक बार आजमाएं। एक मुलाकात, जीवनभर का साथ — यही NDS का सच है।"',
// //     },
// //     {
// //         name: "डॉ. वाधवाणी, जेतपुर",
// //         degree: "[M.D.Physician]",
// //         summary: '"डिटॉक्सिफिकेशन और मेटाबॉलिज्म बढ़ाने के लिए उत्कृष्ट। मेरे मरीजों को लगातार वजन घटाने और अंगों के स्वास्थ्य में सुधार देखने को मिला। अत्यधिक अनुशंसित।"',
// //     },
// //     {
// //         name: "डॉ. सुरेजा वी. जे., जूनागढ़",
// //         degree: "[स्त्री रोग विशेषज्ञ (गायनेकोलॉजिस्ट)]",
// //         summary: '"महिलाओं से जुड़ी समस्याओं जैसे PCOS, अनियमित पीरियड्स, हार्मोन असंतुलन और वजन बढ़ना में इस सिस्टम से अच्छे परिणाम देखने को मिले हैं।"',
// //     },
// // ];

// // // Celebrity Followers
// // const ndsCelebrityFollowers = [
// //     {
// //         name: "Savjibhai Dholakia",
// //         note: "सूरत के डायमंड किंग और प्रसिद्ध व्यवसायी। अपनी अत्यधिक व्यस्त दिनचर्या के बावजूद ये NDS की प्राकृतिक जीवनशैली अपनाकर समाज को स्वस्थ और निरोगी रहने के लिए प्रेरित कर रहे हैं।",
// //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/BD5A3746.jpg?v=1776857555",
// //     },
// //     {
// //         name: "Radhanath Swami",
// //         note: "लाखों लोगों के प्रेरणास्रोत राधानाथ स्वामी जी भी सात्विक आहार और NDS के नियमों का समर्थन करते हैं।",
// //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/thumbnail_16.9_size_1_2.png?v=1776857554",
// //     },
// //     {
// //         name: "Mukesh Khanna",
// //         note: "'शक्तिमान' और 'भीष्म पितामह' के रूप में मशहूर दिग्गज अभिनेता। ये अपनी फिटनेस का राज प्राकृतिक जीवनशैली को मानते हैं।",
// //         image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/muk.png?v=1776857606",
// //     },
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
// //         issue: "Natural तरीके से Metabolism Boost करें और Weight Loss (वजन घटाना)",
// //         badge: "⚖️",
// //         rootCause: "धीमा मेटाबॉलिज्म, हार्मोन असंतुलन और गलत खाने की आदतें",
// //         help: "मेटाबॉलिज्म को प्राकृतिक रूप से सुधारता है, शरीर तेजी से अतिरिक्त फैट को बर्न करने लगता है, बिना क्रैश डाइट या जिम के वजन कम होता है",
// //     },
// //     {
// //         issue: "त्वचा की समस्याएँ, समय से पहले बुढ़ापा और बालों का झड़ना",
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
// //         issue: "माइग्रेन, तनाव, चिंता, मानसिक असंतुलन और नशा मुक्ति",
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
// //         issue: "जोड़ों का दर्द, घुटने का दर्द, सायटिका, गर्दन व कमर दर्द, सूजन, स्लिप डिस्क और सर्वाइकल देखभाल",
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

// // const miracleStory = {
// //     title: "डॉक्टर ने कह दिया था — 6 महीने से ज़्यादा नहीं",
// //     story: "",
// //     image: "https://cdn.shopify.com/s/files/1/0987/8896/6722/files/WhatsApp_Image_2026-04-22_at_14.20.14_1.jpg?v=1776855977",
// //     alt: "Miracle Story - NDS Success"
// // };

// // // International Clients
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

// // const faqs = [
// //     {
// //         question: "1. यह कोर्स क्या है?",
// //         answer: "यह एक प्रैक्टिकल लर्निंग कोर्स है जिसमें आप घर बैठे NDS Natural Health Report निकालना और समझना सीखेंगे।"
// //     },
// //     {
// //         question: "2. FREE Health Consultation में क्या मिलेगा?",
// //         answer: "₹500 का FREE कंसल्टेशन मिलेगा जिसमें आप महेंद्र कोराट सर से सीधे अपनी सेहत से जुड़े सवाल पूछ सकते हैं और सही मार्गदर्शन प्राप्त कर सकते हैं।"
// //     },
// //     {
// //         question: "3. कोर्स में क्या-क्या मिलेगा?",
// //         answer: "₹500 का FREE Health Consultation, ₹2000 का FREE NDS Natural Health Report, 4 परिवार सदस्यों के FREE रिपोर्ट (₹8000 वैल्यू), फ्री एप एक्सेस, 45 मिनट लाइव वर्कशॉप, फ्री Jivan Darshan NDS सेंटर विजिट + BMI रिपोर्ट, और FREE NDS ई-बुक्स।"
// //     },
// //     {
// //         question: "4. यह कोर्स कितने समय का है?",
// //         answer: "कोर्स में 45 मिनट का लाइव वर्कशॉप सेशन होता है, जिसके बाद आप एप के माध्यम से कभी भी रिपोर्ट बना सकते हैं।"
// //     },
// //     {
// //         question: "5. क्या मैं घर बैठे जॉइन कर सकता/सकती हूँ?",
// //         answer: "जी हाँ, यह पूरी तरह ऑनलाइन कोर्स है। आप मोबाइल या लैपटॉप से घर बैठे जॉइन कर सकते हैं।"
// //     },
// //     {
// //         question: "6. परिवार के सदस्यों के रिपोर्ट कैसे बनाएंगे?",
// //         answer: "कोर्स के बाद आपको एप एक्सेस मिलेगा, जिससे आप परिवार के 4 सदस्यों के FREE रिपोर्ट बना सकते हैं।"
// //     },
// //     {
// //         question: "7. क्या लाइव सेशन में सवाल पूछ सकते हैं?",
// //         answer: "हाँ, 45 मिनट के लाइव सेशन में आप महेंद्र सर से सीधे अपने प्रश्न पूछ सकते हैं।"
// //     },
// //     {
// //         question: "8. FREE Health Consultation कैसे मिलेगा?",
// //         answer: "कोर्स जॉइन करने के बाद आपको कंसल्टेशन के लिए स्लॉट बुक करने की जानकारी मिल जाएगी।"
// //     },
// //     {
// //         question: "9. क्या यह कोर्स शुरुआती लोगों के लिए है?",
// //         answer: "हाँ, यह कोर्स बिल्कुल सरल और आसान भाषा में है। किसी भी पूर्व जानकारी की आवश्यकता नहीं है।"
// //     },
// //     {
// //         question: "10. सेंटर विजिट कहाँ कर सकते हैं?",
// //         answer: "हमारे सूरत में 2 सेंटर हैं - अडाजन और वराछा। आप FREE में विजिट कर FREE BMI रिपोर्ट प्राप्त कर सकते हैं।"
// //     }
// // ];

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

// // const ReportCourse = () => {
// //     const location = useLocation();
// //     const [activeSlide, setActiveSlide] = useState(0);
// //     const [activeWhatsappSlide, setActiveWhatsappSlide] = useState(0);
// //     const [activeCelebritySlide, setActiveCelebritySlide] = useState(0);
// //     const [activeGlobalSlide, setActiveGlobalSlide] = useState(0);
// //     const [activeExpertSlide, setActiveExpertSlide] = useState(0);
// //     const [activeFeatureSlide, setActiveFeatureSlide] = useState(0);
// //     const [showRegisterModal, setShowRegisterModal] = useState(false);
// //     const [isProcessing, setIsProcessing] = useState(false);
// //     const [showIntroVideo, setShowIntroVideo] = useState(false);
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
// //     const videoPosterUrl = searchParams.get("poster") || DEFAULT_VIDEO_POSTER_URL;
// //     const courseTitle = searchParams.get("title") || "NDS Natural Health Report Course | Jivan Darshan NDS";
// //     const coursePrice = Number(searchParams.get("price") || 49);
// //     const embeddedVideo = useMemo(() => getVideoEmbed(videoUrl), [videoUrl]);

// //     useEffect(() => {
// //         document.title = "NDS Natural Health Report Course | खुद के डॉक्टर खुद बनें | ₹49";
// //     }, []);

// //     useEffect(() => {
// //         setShowIntroVideo(embeddedVideo?.type !== "iframe" || !videoPosterUrl);
// //     }, [embeddedVideo?.type, videoPosterUrl, videoUrl]);

// //     const effectiveTitle = courseTitle;
// //     const effectivePrice = Number.isNaN(coursePrice) ? 49 : coursePrice;

// //     // Carousel navigation functions
// //     const nextSlide = () => {
// //         setActiveSlide((prev) => (prev + 1) % testimonialSlides.length);
// //     };

// //     const prevSlide = () => {
// //         setActiveSlide((prev) =>
// //             prev === 0 ? testimonialSlides.length - 1 : prev - 1
// //         );
// //     };

// //     const nextWhatsappSlide = () => {
// //         setActiveWhatsappSlide((prev) => (prev + 1) % whatsappChatScreens.length);
// //     };

// //     const prevWhatsappSlide = () => {
// //         setActiveWhatsappSlide((prev) =>
// //             prev === 0 ? whatsappChatScreens.length - 1 : prev - 1
// //         );
// //     };

// //     const nextCelebritySlide = () => {
// //         setActiveCelebritySlide((prev) => (prev + 1) % ndsCelebrityFollowers.length);
// //     };

// //     const prevCelebritySlide = () => {
// //         setActiveCelebritySlide((prev) =>
// //             prev === 0 ? ndsCelebrityFollowers.length - 1 : prev - 1
// //         );
// //     };

// //     const nextGlobalSlide = () => {
// //         setActiveGlobalSlide((prev) => (prev + 1) % internationalNdsClients.length);
// //     };

// //     const prevGlobalSlide = () => {
// //         setActiveGlobalSlide((prev) =>
// //             prev === 0 ? internationalNdsClients.length - 1 : prev - 1
// //         );
// //     };

// //     const nextExpertSlide = () => {
// //         setActiveExpertSlide((prev) => (prev + 1) % expertReviews.length);
// //     };

// //     const prevExpertSlide = () => {
// //         setActiveExpertSlide((prev) =>
// //             prev === 0 ? expertReviews.length - 1 : prev - 1
// //         );
// //     };

// //     const nextFeatureSlide = () => {
// //         setActiveFeatureSlide((prev) => (prev + 1) % courseFeatures.length);
// //     };

// //     const prevFeatureSlide = () => {
// //         setActiveFeatureSlide((prev) =>
// //             prev === 0 ? courseFeatures.length - 1 : prev - 1
// //         );
// //     };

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
// //             [name]: name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value,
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
// //             toast.error("कृपया अपना नाम दर्ज करें");
// //             return;
// //         }

// //         if (trimmedPhone.length < 10) {
// //             toast.error("कृपया सही मोबाइल नंबर दर्ज करें");
// //             return;
// //         }

// //         setIsProcessing(true);

// //         try {
// //             const response = await api.post("/site/session-course-registrations", {
// //                 fullName: trimmedName,
// //                 phone: trimmedPhone,
// //                 sessionTitle: effectiveTitle,
// //                 paymentAmount: effectivePrice,
// //                 notes: `NDS Natural Health Report Course Registration: ${effectiveTitle}`,
// //             });

// //             if (!response.data?.success) {
// //                 toast.error(response.data?.message || "Registration failed");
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

// //             toast.success("सफलतापूर्वक रजिस्टर हो गए!");
// //             setRegisterForm({
// //                 firstName: "",
// //                 phone: "",
// //             });
// //             setShowRegisterModal(false);
// //         } catch (error) {
// //             const message =
// //                 error.response?.data?.message ||
// //                 error.message ||
// //                 "Registration me problem aayi";
// //             toast.error(message);
// //         } finally {
// //             setIsProcessing(false);
// //         }
// //     };

// //     const visibleSlides = [
// //         testimonialSlides[activeSlide === 0 ? testimonialSlides.length - 1 : activeSlide - 1],
// //         testimonialSlides[activeSlide],
// //         testimonialSlides[(activeSlide + 1) % testimonialSlides.length],
// //     ];

// //     const visibleWhatsappSlides = [
// //         whatsappChatScreens[activeWhatsappSlide === 0 ? whatsappChatScreens.length - 1 : activeWhatsappSlide - 1],
// //         whatsappChatScreens[activeWhatsappSlide],
// //         whatsappChatScreens[(activeWhatsappSlide + 1) % whatsappChatScreens.length],
// //     ];

// //     const visibleExpertSlides = [
// //         expertReviews[activeExpertSlide === 0 ? expertReviews.length - 1 : activeExpertSlide - 1],
// //         expertReviews[activeExpertSlide],
// //         expertReviews[(activeExpertSlide + 1) % expertReviews.length],
// //     ];

// //     const visibleCelebritySlides = [
// //         ndsCelebrityFollowers[activeCelebritySlide === 0 ? ndsCelebrityFollowers.length - 1 : activeCelebritySlide - 1],
// //         ndsCelebrityFollowers[activeCelebritySlide],
// //         ndsCelebrityFollowers[(activeCelebritySlide + 1) % ndsCelebrityFollowers.length],
// //     ];

// //     return (
// //         <div className="min-h-screen bg-[linear-gradient(180deg,#fffaf4_0%,#fffef9_36%,#f2f7f2_100%)] text-stone-900">
// //             {/* Hero Section */}
// //             <section className="relative overflow-hidden py-2">
// //                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(21,128,61,0.10),transparent_30%),radial-gradient(circle_at_top_right,rgba(245,158,11,0.12),transparent_34%)]" />
// //                 <div className="relative mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
// //                     <div className="mb-2 rounded-[22px] border border-amber-200 bg-[linear-gradient(135deg,#fff5cf_0%,#fff9eb_100%)] px-5 py-2 shadow-[0_12px_30px_rgba(180,132,20,0.18)]">
// //                         <div className="text-center text-sm font-extrabold tracking-[0.14em] text-amber-900 uppercase sm:text-base">
// //                             🎓 Free NDS Natural Health Report Course | LIVE Session: 6 May, 7 PM to 7:45 PM
// //                         </div>
// //                     </div>
// //                     <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
// //                         <div>
// //                             <h1 className="mt-2 text-[1.55rem] leading-tight font-bold text-green-950 sm:text-4xl lg:text-5xl">
// //                                 🏠 घर बैठे FREE NDS Health Report करें और जानें अपनी Health की पूरी सच्चाई - <span className="text-amber-700">खुद के डॉक्टर खुद बनें</span>
// //                             </h1>
// //                             <p className="mt-3 text-sm leading-6 text-stone-700 sm:text-base sm:leading-7">
// //                                 <strong className="text-red-700">₹10,000 का कोर्स मात्र ₹49 में! </strong>
// //                                 यह एक प्रैक्टिकल लर्निंग कोर्स है। खुद रिपोर्ट करना सीखें, Report के Base पर आपकी Health की current status मोबाइल में ही जानें, समय बचाएं और पैसे बचाएं।
// //                             </p>

// //                             <div className="mt-4 rounded-[24px] border border-green-100 bg-white/95 p-4 shadow-sm">
// //                                 <p className="text-sm font-bold text-green-800 leading-6">🎁 इस 45 मिनट के LIVE Session (7 PM - 7:45 PM) में आपको मिलेगा:</p>
// //                                 <ul className="mt-2 space-y-2 text-sm text-stone-700">
// //                                     <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">₹2000 का खुद का NDS Natural Health Report FREE</strong></span></li>
// //                                     <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">₹8,000 के 4 परिवार के सदस्यों के रिपोर्ट FREE</strong></span></li>
// //                                     <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">₹500 का Health Consultation FREE (महेंद्र सर से सीधे सवाल पूछें)</strong></span></li>
// //                                     <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">₹100 की FREE Jivan Darshan NDS सेंटर विजिट + सेंटर पर FREE BMI रिपोर्ट</strong></span></li>
// //                                     <li className="flex items-start gap-2">✓ <span><strong className="text-stone-900">B.V. Chauhan की NDS E-Books FREE</strong></span></li>
// //                                 </ul>
// //                             </div>

// //                             <div className="mt-4 rounded-[24px] border border-amber-100 bg-amber-50 p-4 shadow-sm">
// //                                 <p className="text-sm font-bold text-amber-900">🏠 घर बैठे, अपने मोबाइल पर सीखें</p>
// //                                 <p className="mt-2 text-sm font-medium leading-6 text-stone-800">
// //                                     कोई भी मेडिकल नॉलेज की जरूरत नहीं। सारी जानकारी आपके मोबाइल पर आसान भाषा में।
// //                                 </p>
// //                             </div>

// //                             <div className="mt-5 flex flex-col gap-3">
// //                                 <button
// //                                     type="button"
// //                                     onClick={openRegisterModal}
// //                                     className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-6 py-3 text-white shadow-[0_14px_28px_rgba(22,101,52,0.24)] transition hover:bg-green-900"
// //                                 >
// //                                     <span className="text-[15px] font-bold">👉 ₹49 में अभी जॉइन करें - खुद के डॉक्टर खुद बनें</span>
// //                                     <span className="text-xs font-medium mt-0.5 opacity-90">👉 FREE Health Consultation + 4 परिवार रिपोर्ट FREE</span>
// //                                 </button>
// //                                 <a
// //                                     href="#whatsapp-results"
// //                                     className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-6 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-50"
// //                                 >
// //                                     लोगों के असली परिणाम और अनुभव देखें
// //                                 </a>
// //                             </div>
// //                         </div>

// //                         {/* Right Side - Offer Card */}
// //                         <div className="rounded-[28px] border border-amber-100 bg-[linear-gradient(180deg,#fffdf8_0%,#fff6e2_100%)] p-3 shadow-[0_20px_60px_rgba(62,47,18,0.10)] sm:p-4">
// //                             <div className="grid gap-3">
// //                                 <div className="rounded-[22px] border border-white/70 bg-white p-3 shadow-sm">
// //                                     <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900">
// //                                         <Gift size={14} />
// //                                         फ्री बोनस (कुल वैल्यू: ₹10,600+)
// //                                     </p>

// //                                     <div className="mt-3 space-y-2.5">
// //                                         {bonusItems.map((item, idx) => (
// //                                             <div key={idx} className="rounded-2xl border border-emerald-100 bg-emerald-50 px-3.5 py-2">
// //                                                 <div className="flex items-start gap-3">
// //                                                     <BadgeCheck size={16} className="mt-0.5 shrink-0 text-green-700" />
// //                                                     <p className="text-sm font-medium text-stone-700">{item}</p>
// //                                                 </div>
// //                                             </div>
// //                                         ))}
// //                                     </div>

// //                                     <div className="mt-3 rounded-[20px] border border-rose-100 bg-white p-3 shadow-sm">
// //                                         <p className="text-[13px] font-bold text-amber-800">✨ एक्स्ट्रा फ़ायदे:</p>
// //                                         <ul className="mt-2 space-y-1 text-xs font-medium text-stone-600">
// //                                             <li>• FREE मोबाइल ऐप एक्सेस</li>
// //                                             <li>• FREE 45 मिनट लाइव वर्कशॉप</li>
// //                                             <li>• महेंद्र सर से सीधे सवाल पूछने का मौका</li>
// //                                             <li>• ₹100 की FREE Jivan Darshan NDS सेंटर विजिट + सेंटर पर FREE BMI रिपोर्ट</li>
// //                                         </ul>
// //                                     </div>

// //                                     <div className="mt-3 text-center text-[13px] leading-5 font-bold text-green-800 bg-green-50 p-2 rounded-[16px]">
// //                                         🔥 सिर्फ ₹49 में —<br />FREE Health Consultation + घर बैठे खुद के डॉक्टर बनने की स्किल
// //                                     </div>

// //                                     <div className="mt-3 rounded-2xl border border-dashed border-rose-200 bg-rose-50 px-3.5 py-2.5">
// //                                         <div className="flex items-start gap-3">
// //                                             <BadgeCheck size={16} className="mt-0.5 shrink-0 text-green-700" />
// //                                             <div className="flex-1">
// //                                                 <p className="text-xs text-stone-500 line-through">
// //                                                     Total Value: ₹10,600+
// //                                                 </p>
// //                                                 <p className="mt-1 flex items-center text-xl font-extrabold text-green-800">
// //                                                     <IndianRupee size={18} className="mr-1" />
// //                                                     49
// //                                                 </p>
// //                                                 <p className="text-sm font-semibold text-stone-700">
// //                                                     आज सिर्फ: ₹49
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
// //                                     <span className="text-sm font-bold">👉 ₹49 में कोर्स जॉइन करें</span>
// //                                     <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 NDS Natural Health Report Expert बनें</span>
// //                                 </button>
// //                             </div>
// //                         </div>
// //                     </div>
// //                 </div>
// //             </section>

// //             {/* Video + Info Section */}
// //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// //                 <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
// //                     <div className="rounded-[28px] border border-green-100 bg-white p-3 shadow-[0_18px_50px_rgba(36,61,40,0.08)] sm:p-4">
// //                         <p className="mb-2 px-1 text-sm leading-6 font-semibold text-stone-800">
// //                             📹 जानिए इस कोर्स के बारे में - एक झलक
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
// //                                 ) : embeddedVideo?.type === "iframe" && !showIntroVideo && videoPosterUrl ? (
// //                                     <button
// //                                         type="button"
// //                                         onClick={() => setShowIntroVideo(true)}
// //                                         className="group relative h-full w-full"
// //                                         aria-label="Play course intro video"
// //                                     >
// //                                         <img
// //                                             src={videoPosterUrl}
// //                                             alt="Course intro thumbnail"
// //                                             className="h-full w-full object-cover"
// //                                         />
// //                                         <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent transition group-hover:from-black/70" />
// //                                         <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
// //                                             <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/18 ring-1 ring-white/40 backdrop-blur">
// //                                                 <CirclePlay size={34} className="text-white" />
// //                                             </span>
// //                                             <p className="mt-4 text-sm font-bold tracking-[0.12em] uppercase">
// //                                                 कोर्स के बारे में जानें
// //                                             </p>
// //                                         </div>
// //                                     </button>
// //                                 ) : embeddedVideo?.type === "iframe" ? (
// //                                     <iframe
// //                                         className="h-full w-full"
// //                                         src={embeddedVideo.src}
// //                                         title="Natural Health Report Course Video"
// //                                         allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
// //                                         allowFullScreen
// //                                     />
// //                                 ) : (
// //                                     <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
// //                                         <CirclePlay size={48} className="text-amber-300" />
// //                                         <p className="mt-4 text-base font-semibold">
// //                                             Course Introduction
// //                                         </p>
// //                                     </div>
// //                                 )}
// //                             </div>
// //                         </div>
// //                     </div>

// //                     <div className="rounded-[28px] border border-green-100 bg-[linear-gradient(180deg,#f5fbf5_0%,#fffdf8_100%)] p-5 shadow-sm sm:p-6">
// //                         <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-green-900 shadow-sm">
// //                             <HeartPulse size={14} className="text-green-700" />
// //                             आप क्या सीखेंगे?
// //                         </p>

// //                         <h2 className="mt-3 text-xl leading-tight font-bold text-green-950 sm:text-2xl">
// //                             📚 NDS Natural Health Report कोर्स करके आप बन जाएंगे "खुद के डॉक्टर"
// //                         </h2>

// //                         <div className="mt-4 space-y-3">
// //                             {whatYouWillLearn.map((item, idx) => (
// //                                 <div key={idx} className="flex items-start gap-3">
// //                                     <CheckCircle size={18} className="mt-0.5 shrink-0 text-green-600" />
// //                                     <p className="text-sm font-medium text-stone-700">{item}</p>
// //                                 </div>
// //                             ))}
// //                         </div>

// //                         <div className="mt-4 rounded-2xl bg-amber-50 p-4 border border-amber-200">
// //                             <p className="font-bold text-amber-900">🎁 याद रखें: ₹500 का Health Consultation भी बिल्कुल FREE मिलेगा!</p>
// //                             <p className="mt-2 text-sm font-medium leading-6 text-stone-800">
// //                                 महेंद्र कोराट सर से सीधे बात करने का मौका – अपनी सेहत से जुड़े सवाल पूछें, जानें रोग कहाँ से आया और कैसे ठीक होता है, और अपनी सेहत के लिए सही मार्गदर्शन पाएं!
// //                             </p>
// //                         </div>

// //                         <div className="mt-4 flex flex-wrap gap-2">
// //                             <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-900">
// //                                 🏠 100% ऑनलाइन कोर्स
// //                             </span>
// //                             <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-900">
// //                                 📱 मोबाइल ऐप एक्सेस
// //                             </span>
// //                             <span className="rounded-full bg-purple-50 px-3 py-1.5 text-xs font-bold text-purple-900">
// //                                 🎓 LIVE प्रैक्टिकल सेशन
// //                             </span>
// //                             <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-900">
// //                                 💬 FREE Consultation
// //                             </span>
// //                             <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-red-900">
// //                                 📚 FREE B.V Chauhan NDS E-Boooks
// //                             </span>
// //                         </div>
// //                     </div>
// //                 </div>
// //             </section>


// //             {/* Button before Key Benefits */}
// //             <div className="flex justify-center mt-6 mb-2">
// //                 <a
// //                     href="#whatsapp-results"
// //                     className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-8 py-3 text-sm font-bold text-green-900 shadow-sm transition hover:bg-green-50"
// //                 >
// //                     लोगों के असली परिणाम और अनुभव देखें
// //                 </a>
// //             </div>

// //             {/* Key Benefits Section */}
// //             <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
// //                 <div className="text-center mb-6">
// //                     <h2 className="text-2xl font-extrabold text-green-950 sm:text-3xl">
// //                         ✨ इस कोर्स के अनोखे फ़ायदे
// //                     </h2>
// //                     <p className="mt-2 text-sm text-stone-600 max-w-2xl mx-auto">
// //                         सिर्फ ₹49 में पाएं ₹10,600+ वैल्यू के फ्री बोनस
// //                     </p>
// //                 </div>

// //                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
// //                     {keyBenefits.map((benefit, idx) => (
// //                         <div key={idx} className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm hover:shadow-md transition">
// //                             <p className="text-sm font-bold text-stone-800">{benefit}</p>
// //                         </div>
// //                     ))}
// //                 </div>
// //             </section>
// //             {/* Why 49 Section */}
// //             <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
// //                 <div className="rounded-[34px] border border-amber-200 bg-[linear-gradient(135deg,#fff8e7_0%,#ffffff_100%)] p-6 shadow-md sm:p-10 text-center">
// //                     <h2 className="text-2xl font-extrabold text-stone-900 sm:text-3xl">
// //                         🤔 ₹10,000 का NDS Natural Health Report Course मात्र ₹49 में क्यों?
// //                     </h2>
// //                     <p className="mt-4 text-base leading-7 font-medium text-stone-700 max-w-3xl mx-auto">
// //                         यह जीवन दर्शन का एक <strong className="text-green-800">Awareness Campaign (जागरूकता अभियान)</strong> है। हम उन जरूरतमंद लोगों तक पहुंचना चाहते हैं जो अस्पतालों के चक्कर लगाकर और दवाइयां खाकर थक चुके हैं।
// //                     </p>

// //                     <div className="mt-6 inline-block rounded-2xl border border-green-100 bg-green-50 p-5 shadow-sm text-left">
// //                         <ul className="space-y-3 text-sm sm:text-base font-bold text-stone-800">
// //                             <li className="flex items-start gap-3">
// //                                 <BadgeCheck size={20} className="mt-0.5 shrink-0 text-green-700" />
// //                                 <span>मात्र ₹49 में आपका अपना <span className="text-green-800">₹2000 का NDS Natural Health Report FREE</span></span>
// //                             </li>
// //                             <li className="flex items-center justify-center py-1">
// //                                 <Plus size={20} className="text-amber-600 font-extrabold" />
// //                             </li>
// //                             <li className="flex items-start gap-3">
// //                                 <BadgeCheck size={20} className="mt-0.5 shrink-0 text-green-700" />
// //                                 <span>आपके परिवार के अन्य 4 सदस्यों के <span className="text-green-800">₹8,000 के रिपोर्ट भी FREE</span></span>
// //                             </li>
// //                             <li className="flex items-center justify-center py-1">
// //                                 <Plus size={20} className="text-amber-600 font-extrabold" />
// //                             </li>
// //                             <li className="flex items-start gap-3">
// //                                 <BadgeCheck size={20} className="mt-0.5 shrink-0 text-green-700" />
// //                                 <span>घर बैठे रिपोर्ट पर <span className="text-green-800">FREE Consulting</span> (जिसकी रेगुलर फीस ₹500 है)</span>
// //                             </li>
// //                         </ul>
// //                     </div>

// //                     <div className="mt-8">
// //                         <p className="text-lg font-bold text-stone-900 mb-4">तो फिर इंतजार किस बात का? आज ही रजिस्टर करें!</p>
// //                         <button
// //                             type="button"
// //                             onClick={openRegisterModal}
// //                             className="inline-flex flex-col items-center justify-center rounded-full bg-green-800 px-8 py-3.5 text-white shadow-lg transition hover:bg-green-900"
// //                         >
// //                             <span className="text-[16px] font-extrabold">👉 अभी ₹49 में रजिस्टर करें</span>
// //                             <span className="text-xs font-medium mt-1 opacity-90">👉 घर बैठे खुद के डॉक्टर खुद बनें</span>
// //                         </button>
// //                     </div>
// //                 </div>
// //             </section>

// //             {/* Button before Infographic Section */}
// //             <div className="flex justify-center mt-6 mb-6">
// //                 <a
// //                     href="#whatsapp-results"
// //                     className="inline-flex items-center justify-center rounded-full border border-green-200 bg-white px-8 py-3 text-sm font-bold text-green-900 shadow-sm transition hover:bg-green-50"
// //                 >
// //                     लोगों के असली परिणाम और अनुभव देखें
// //                 </a>
// //             </div>

// //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// //                 <div className="overflow-hidden rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#f8fff6_0%,#fffdf7_100%)] shadow-[0_20px_60px_rgba(36,61,40,0.10)]">
// //                     <div className="bg-[linear-gradient(180deg,rgba(34,197,94,0.08)_0%,rgba(255,248,232,0.55)_100%)] px-5 py-4 text-center sm:px-8">
// //                         <h2 className="mx-auto max-w-5xl text-xl font-extrabold leading-tight text-green-900 sm:text-3xl">
// //                             🌿 जानिए आपके शरीर में रोग कैसे हुआ और उसकी असली वजह क्या है — Jivan Darshan NDS किसी भी बीमारी को जड़ से कैसे ठीक करता है?
// //                         </h2>
// //                         <div className="mx-auto mt-2 max-w-4xl space-y-3">
// //                             <p className="text-[16px] font-bold leading-6 text-stone-800 sm:text-lg">
// //                                 <span className="bg-amber-100 px-2 py-1 rounded">घर बैठे कराएं NDS NATURAL HEALTH REPORT और खुद के डॉक्टर खुद बनें — बिना दवा, बिना पाउडर के!</span>
// //                             </p>
// //                             <p className="text-sm font-medium leading-6 text-stone-600 sm:text-base">
// //                                 अधिकतर दवाई केवल लक्षणों को दबाते हैं… लेकिन सही उपचार तब होता है जब शरीर, मन और जीवनशैली को संतुलित किया जाता है।
// //                             </p>
// //                             <p className="text-[15px] font-bold text-green-800 sm:text-lg">
// //                                 Jivan Darshan NDS आपके शरीर को प्राकृतिक तरीके से डिटॉक्स, संतुलित और मजबूत करता है — बिना किसी दवा या पाउडर के।
// //                             </p>
// //                             <div className="mt-4 flex justify-center">
// //                                 <p className="text-[15px] font-extrabold text-amber-900 bg-amber-100/80 inline-block px-4 py-2 rounded-xl border border-amber-300 shadow-sm sm:text-lg">
// //                                     ✨ NDS Natural Health Report निकालना सीखें और Natural Panchkarma के जरिए अपने शरीर को डिटॉक्स करें!
// //                                 </p>
// //                             </div>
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

// //             {/* Doctor's Opinion Section */}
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
// //                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
// //                             aria-label="Previous expert cards"
// //                         >
// //                             <ChevronLeft size={20} />
// //                         </button>

// //                         <button
// //                             type="button"
// //                             onClick={nextExpertSlide}
// //                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
// //                             aria-label="Next expert cards"
// //                         >
// //                             <ChevronRight size={20} />
// //                         </button>

// //                         <div className="flex items-center justify-center gap-4 overflow-hidden px-2 pb-2">
// //                             {visibleExpertSlides.map((expert, index) => (
// //                                 <article
// //                                     key={`${expert.name}-${index}`}
// //                                     className="relative w-[320px] shrink-0 snap-center overflow-hidden rounded-[28px] border border-green-100 bg-white px-5 pb-6 pt-6 text-center shadow-[0_16px_40px_rgba(36,61,40,0.08)] transition-all duration-300"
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
// //                                     <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-[linear-gradient(90deg,#f59e0b_0%,#22c55e_100%)]" />
// //                                     <p className="mt-4 text-sm font-semibold leading-7 text-stone-700">
// //                                         {expert.summary}
// //                                     </p>
// //                                 </article>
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
// //                     </div>

// //                     <div className="group relative mt-5">
// //                         <button
// //                             type="button"
// //                             onClick={prevCelebritySlide}
// //                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
// //                             aria-label="Previous celebrity cards"
// //                         >
// //                             <ChevronLeft size={20} />
// //                         </button>

// //                         <button
// //                             type="button"
// //                             onClick={nextCelebritySlide}
// //                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
// //                             aria-label="Next celebrity cards"
// //                         >
// //                             <ChevronRight size={20} />
// //                         </button>

// //                         <div className="flex items-center justify-center gap-4 overflow-hidden px-2 pb-2">
// //                             {visibleCelebritySlides.map((person, index) => (
// //                                 <article
// //                                     key={`${person.name}-${index}`}
// //                                     className="relative w-[280px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_12px_32px_rgba(36,61,40,0.08)] transition-all duration-300"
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
// //                             <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
// //                                 <p className="text-sm font-bold text-green-800">
// //                                     👉 ₹2000 का NDS Natural Health Report सिर्फ ₹49 में + FREE Consultation
// //                                 </p>
// //                             </div>
// //                             <p className="mt-4 text-sm font-bold text-green-800">
// //                                 👉 कोई भी ऑपरेशन या सर्जरी कराने से पहले एक बार NDS का प्राकृतिक तरीका जरूर आजमाएं। आप खुद ही चमत्कार देखेंगे।
// //                             </p>
// //                         </div>
// //                         <div className="md:w-1/3">
// //                             <div className="overflow-hidden rounded-2xl shadow-xl">
// //                                 <img
// //                                     src={miracleStory.image}
// //                                     alt={miracleStory.alt}
// //                                     className="h-auto w-full object-cover"
// //                                     loading="lazy"
// //                                 />
// //                             </div>
// //                         </div>
// //                     </div>
// //                 </div>
// //             </section>

// //             {/* YouTube Testimonials Section */}
// //             <section id="testimonials" className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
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


// //             {/* WhatsApp Results Section */}
// //             <section id="whatsapp-results" className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// //                 <div className="rounded-[34px] border border-green-100 bg-[linear-gradient(180deg,#fffef8_0%,#f8fff6_100%)] px-4 py-4 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-8">
// //                     <div className="mb-4 text-center">
// //                         <h2 className="text-xl font-extrabold text-green-900 sm:text-3xl">
// //                             Jivan Darshan NDS के बेहतरीन परिणाम
// //                         </h2>
// //                         <p className="mt-1 text-sm font-semibold text-stone-500">
// //                             देखिए कैसे लोग हमारे प्राकृतिक सिस्टम से अपना जीवन बदल रहे हैं
// //                         </p>
// //                     </div>

// //                     <div className="group relative mt-5">
// //                         <button
// //                             type="button"
// //                             onClick={prevWhatsappSlide}
// //                             className="absolute left-[-8px] sm:left-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
// //                             aria-label="Previous screenshots"
// //                         >
// //                             <ChevronLeft size={20} />
// //                         </button>

// //                         <button
// //                             type="button"
// //                             onClick={nextWhatsappSlide}
// //                             className="absolute right-[-8px] sm:right-[-15px] top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white/95 text-green-900 shadow-lg transition hover:bg-green-50"
// //                             aria-label="Next screenshots"
// //                         >
// //                             <ChevronRight size={20} />
// //                         </button>

// //                         <div className="flex items-center justify-center gap-4 overflow-hidden px-2 pb-4">
// //                             {visibleWhatsappSlides.map((card, index) => (
// //                                 <article
// //                                     key={`${card.image}-${index}`}
// //                                     className="relative w-[280px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-[0_10px_30px_rgba(36,61,40,0.06)] transition-all duration-300"
// //                                 >
// //                                     <div className="bg-[linear-gradient(180deg,#f4fbf4_0%,#ffffff_100%)] p-2.5">
// //                                         <div className="overflow-hidden rounded-[18px] border border-green-100 bg-white">
// //                                             <img
// //                                                 src={card.image}
// //                                                 alt={card.title}
// //                                                 className="h-full w-full object-cover"
// //                                                 loading="lazy"
// //                                             />
// //                                         </div>
// //                                     </div>
// //                                 </article>
// //                             ))}
// //                         </div>
// //                     </div>
// //                 </div>
// //             </section>

// //             {/* Trust Points Section */}
// //             <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
// //                 <div className="rounded-[32px] border border-green-100 bg-white p-5 shadow-sm">
// //                     <div className="grid gap-4 sm:grid-cols-3">
// //                         {trustPoints.map((point, idx) => (
// //                             <div key={idx} className="rounded-2xl border border-green-50 bg-green-50/30 px-4 py-3">
// //                                 <ShieldCheck className="text-green-700" size={18} />
// //                                 <p className="mt-2 text-sm leading-6 text-stone-700">{point}</p>
// //                             </div>
// //                         ))}
// //                     </div>
// //                 </div>
// //             </section>

// //             {/* FAQ Section */}
// //             <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
// //                 <div className="mx-auto max-w-4xl rounded-[32px] border border-green-100 bg-white p-5 shadow-[0_18px_60px_rgba(36,61,40,0.06)] sm:p-6">
// //                     <div className="text-center">
// //                         <h2 className="text-2xl font-bold text-green-950 sm:text-3xl">
// //                             ❓ अक्सर पूछे जाने वाले सवाल
// //                         </h2>
// //                     </div>
// //                     <div className="mt-5 space-y-3">
// //                         {faqs.map((faq, index) => (
// //                             <div
// //                                 key={index}
// //                                 className={`overflow-hidden rounded-2xl border transition-all duration-300 ${openFaqIndex === index ? "border-green-200 bg-green-50/50 shadow-sm" : "border-stone-100 bg-white hover:border-green-100"
// //                                     }`}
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
// //                                     className={`px-4 pb-4 transition-all duration-300 ease-in-out ${openFaqIndex === index ? "block opacity-100" : "hidden opacity-0"
// //                                         }`}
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

// //             {/* Final CTA Section */}
// //             <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
// //                 <div className="rounded-[28px] bg-green-950 px-5 py-6 text-white text-center">
// //                     <h3 className="text-xl font-bold sm:text-2xl">
// //                         🎓 ₹49 में बनें "खुद के डॉक्टर"
// //                     </h3>
// //                     <p className="mt-2 text-sm text-green-100 max-w-2xl mx-auto">
// //                         FREE Health Consultation + घर बैठे NDS Natural Health Report बनाना सीखें + परिवार की सेहत खुद समझें + ₹10,600+ के फ्री बोनस पाएं
// //                     </p>
// //                     <div className="mt-5">
// //                         <button
// //                             type="button"
// //                             onClick={openRegisterModal}
// //                             className="inline-flex items-center justify-center rounded-full bg-white px-8 py-3 text-sm font-extrabold text-green-950 shadow-xl transition hover:bg-green-50"
// //                         >
// //                             ₹49 में अभी कोर्स जॉइन करें
// //                         </button>
// //                     </div>
// //                     <p className="mt-4 text-xs text-green-200">
// //                         ⚠️ सीमित सीटें • जल्दी करें • FREE Health Consultation के साथ
// //                     </p>
// //                 </div>
// //             </section>

// //             {/* Contact Section */}
// //             <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8 mb-20">
// //                 <div className="rounded-[34px] border border-green-100 bg-white px-4 py-5 shadow-[0_18px_60px_rgba(36,61,40,0.08)] sm:px-6">
// //                     <h2 className="text-xl font-bold text-green-950 sm:text-2xl">
// //                         संपर्क करें
// //                     </h2>
// //                     <div className="mt-3 grid gap-3 md:grid-cols-2">
// //                         <div className="rounded-3xl border border-amber-100 bg-amber-50 px-4 py-3">
// //                             <p className="text-xs font-extrabold tracking-[0.18em] text-amber-800 uppercase">
// //                                 मोबाइल नंबर
// //                             </p>
// //                             <p className="mt-1 flex items-center gap-2 text-base font-bold text-stone-900">
// //                                 <Phone size={16} className="text-amber-800" />
// //                                 +91 98248 78118
// //                             </p>
// //                         </div>
// //                         <div className="rounded-3xl border border-green-100 bg-green-50 px-4 py-3">
// //                             <p className="text-xs font-extrabold tracking-[0.18em] text-green-800 uppercase">
// //                                 पता (सेंटर विजिट के लिए)
// //                             </p>
// //                             <div className="mt-1 text-sm leading-6 font-bold text-stone-900">
// //                                 <p className="mb-2">
// //                                     <span className="text-green-800 font-extrabold">अडाजन सेंटर:</span><br />
// //                                     410, 4th फ्लोर, प्रोटॉन प्लस, क्रोमा शोरूम के ऊपर, स्टार बाज़ार के पीछे, पाल, अडाजन, सूरत
// //                                 </p>
// //                                 <p>
// //                                     <span className="text-green-800 font-extrabold">वराछा सेंटर:</span><br />
// //                                     1st फ्लोर, ईश्वरकृपा सोसाइटी, बॉम्बे मार्केट-पुणागाम रोड, त्रिकमनगर-2, लक्ष्मी कृपा सोसाइटी, वराछा, सूरत, गुजरात 395010
// //                                 </p>
// //                             </div>
// //                         </div>
// //                     </div>
// //                 </div>
// //             </section>

// //             {/* Sticky Bottom CTA */}
// //             <div className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-white via-white to-white/95 p-3 pb-4 flex justify-center shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
// //                 <button
// //                     type="button"
// //                     onClick={openRegisterModal}
// //                     className="flex w-full max-w-[90vw] sm:max-w-sm flex-col items-center justify-center rounded-full bg-green-800 px-6 py-2.5 text-white shadow-lg transition hover:bg-green-900"
// //                 >
// //                     <span className="text-[15px] font-bold">👉 ₹49 में अभी जॉइन करें</span>
// //                     <span className="text-[10px] font-medium mt-0.5 opacity-90">👉 FREE Health Consultation + खुद के डॉक्टर खुद बनें</span>
// //                 </button>
// //             </div>

// //             {/* Registration Modal */}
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
// //                                     Details भरें और जॉइन करें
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

// //                         <form onSubmit={handleRegisterSubmit} className="space-y-4 px-5 py-5 sm:px-6 sm:py-6">
// //                             <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-800 text-center font-bold">
// //                                 🎁 FREE Health Consultation (₹500) + 4 परिवार रिपोर्ट FREE (₹8000)
// //                             </div>

// //                             <div>
// //                                 <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
// //                                     पूरा नाम
// //                                 </label>
// //                                 <input
// //                                     type="text"
// //                                     name="firstName"
// //                                     value={registerForm.firstName}
// //                                     onChange={handleRegisterInputChange}
// //                                     placeholder="अपना नाम लिखें"
// //                                     disabled={isProcessing}
// //                                     required
// //                                     className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
// //                                 />
// //                             </div>

// //                             <div>
// //                                 <label className="text-xs font-bold tracking-[0.18em] text-stone-500 uppercase">
// //                                     मोबाइल नंबर
// //                                 </label>
// //                                 <input
// //                                     type="tel"
// //                                     name="phone"
// //                                     value={registerForm.phone}
// //                                     onChange={handleRegisterInputChange}
// //                                     placeholder="10 अंकों का मोबाइल नंबर"
// //                                     disabled={isProcessing}
// //                                     required
// //                                     className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-green-700 focus:bg-white"
// //                                 />
// //                             </div>

// //                             <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-900">
// //                                 {effectiveTitle}
// //                                 <div className="mt-1 font-bold">
// //                                     कोर्स फीस: ₹{effectivePrice}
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
// //                                     "Register & Pay Now"
// //                                 )}
// //                             </button>
// //                         </form>
// //                     </div>
// //                 </div>
// //             )}
// //         </div>
// //     );
// // };

// // export default ReportCourse;


