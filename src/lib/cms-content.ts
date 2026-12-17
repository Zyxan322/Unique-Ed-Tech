import { grades, images, pageDetails, programs } from "./site-data";
import { activityCategories, dailyActivities, facultyDepartments, facultyMembers, leadershipProfile } from "./faculty-data";
import logo from "@/assets/logo-256.webp";
import popupArtwork from "@/assets/Unlock Your Digital Future.webp";

type JsonObject = Record<string, unknown>;

const titleCase = (value: string) =>
  value.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

const navigation = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  {
    label: "Academics",
    href: "/academics",
    children: [
      { label: "Play Group", href: "/academics/play-group" },
      { label: "Nursery", href: "/academics/nursery" },
      { label: "Prep", href: "/academics/prep" },
      ...Array.from({ length: 9 }, (_, index) => ({
        label: `Grade ${index + 1}`,
        href: `/academics/grade-${index + 1}`,
      })),
    ],
  },
  {
    label: "Programs",
    href: "/programs",
    children: [
      { label: "Information Technology", href: "/programs/information-technology" },
      { label: "Computer Science", href: "/programs/computer-science" },
      { label: "Coding", href: "/programs/coding" },
      { label: "Robotics", href: "/programs/robotics" },
      { label: "Artificial Intelligence", href: "/programs/artificial-intelligence" },
      { label: "STEM", href: "/programs/stem" },
      { label: "Digital Literacy", href: "/programs/digital-literacy" },
      { label: "Creative Design", href: "/programs/creative-design" },
    ],
  },
  { label: "Campus", href: "/campus-life" },
  {
    label: "Admissions",
    href: "/admissions",
    children: [
      { label: "Admissions Process", href: "/admissions/process" },
      { label: "Apply Now", href: "/admissions/apply" },
      { label: "Book a Visit", href: "/admissions/book-visit" },
      { label: "FAQs", href: "/admissions/faq" },
    ],
  },
  { label: "Activities", href: "/activities" },
  { label: "Faculty", href: "/faculty" },
  { label: "Gallery", href: "/gallery" },
  { label: "Resources", href: "/resources" },
  { label: "Contact", href: "/contact" },
];

export const defaultSiteSettings: JsonObject = {
  header: {
    logo,
    applyLabel: "Apply",
    applyHref: "/admissions/apply",
    navigation,
  },
  footer: {
    eyebrow: "Admissions · 2026",
    heading: "Let's build a brighter future together.",
    description: "Begin a learning journey shaped by academic purpose, technology, creativity and confidence.",
    applyLabel: "Apply now",
    applyHref: "/admissions/apply",
    contactLabel: "Contact us",
    contactHref: "/contact",
    schoolName: "Unique EdTech",
    schoolDescription: "School System · DM Chapter G, Magnolia\nLearning with purpose. Creating with confidence.",
    linkGroups: [
      { heading: "Academics", links: [{ label: "Play Group", href: "/academics/play-group" }, { label: "Nursery", href: "/academics/nursery" }, { label: "Prep", href: "/academics/prep" }, { label: "Grades 1–5", href: "/academics" }, { label: "Grades 6–9", href: "/academics" }] },
      { heading: "Programs", links: [{ label: "Information Technology", href: "/programs/information-technology" }, { label: "Coding", href: "/programs/coding" }, { label: "Robotics", href: "/programs/robotics" }, { label: "STEM", href: "/programs/stem" }, { label: "Artificial Intelligence", href: "/programs/artificial-intelligence" }] },
      { heading: "Explore", links: [{ label: "About", href: "/about" }, { label: "Campus", href: "/campus-life" }, { label: "Activities", href: "/activities" }, { label: "Gallery", href: "/gallery" }, { label: "News & Events", href: "/news" }, { label: "Contact", href: "/contact" }] },
    ],
    address: "DM Chapter G, Magnolia",
    phone: "0300 4140855",
    phoneHref: "+923004140855",
    email: "uniquedmchapter@gmail.com",
    copyright: "© 2026 Unique EdTech — DM Chapter G, Magnolia",
    headOfficeLabel: "Head Office: www.uniqueschool.edu.pk",
    headOfficeHref: "https://www.uniqueschool.edu.pk",
    whatsappLabel: "Chat with us",
    whatsappNumber: "923004140855",
    socialLinks: [
      { label: "YouTube", href: "https://www.youtube.com/@DMChapter" },
      { label: "WhatsApp", href: "https://wa.me/923004140855" },
      { label: "Facebook", href: "https://www.facebook.com/dmchapter" },
      { label: "Instagram", href: "https://www.instagram.com/uniqueschoolsystemdmchapter/" },
    ],
  },
  popup: {
    enabled: true,
    image: popupArtwork,
    href: "/programs",
    alt: "Unique School System: Unlock Your Digital Future — view IT courses and special offers",
    delayMilliseconds: 450,
    frequency: "every-visit",
  },
  contact: {
    phone: "0300 4140855",
    phoneHref: "+923004140855",
    email: "uniquedmchapter@gmail.com",
    whatsappNumber: "923004140855",
    address: "DM Chapter G, Magnolia",
  },
};

const standardCardTitles = (kind: string) => {
  if (kind === "about") return ["Our Story", "Our Vision", "Our Mission", "Our Philosophy", "Learning Approach", "Student Development"];
  if (kind === "admissions") return ["01 Explore", "02 Apply", "03 Visit", "04 Assessment", "05 Enrollment"];
  return ["Purposeful learning", "Designed for participation", "Progress with confidence", "Connected experiences"];
};

const courseImages = [images.creative, images.mentoring, images.classroom, images.library, images.campus, images.sports];
const programImages: Record<string, string> = {
  "information-technology": images.classroom,
  "computer-science": images.coding,
  coding: images.coding,
  robotics: images.robotics,
  "artificial-intelligence": images.classroom,
  stem: images.robotics,
  "digital-literacy": images.library,
  "creative-design": images.creative,
};

const courseCatalog = {
  eyebrow: "All courses",
  heading: "Choose a course and apply.",
  academicLevelsLabel: "Academic levels",
  technologyProgramsLabel: "Technology & STEM programs",
  courseCtaLabel: "Explore course",
  academicLevels: grades.map((slug, index) => ({
    title: titleCase(slug),
    image: courseImages[index % courseImages.length]!,
    description: index < 3
      ? "Early years foundations through play, language and discovery."
      : "Core subjects, reading, reasoning and confident expression.",
    href: `/academics/${slug}`,
    enabled: true,
  })),
  technologyPrograms: programs.map((slug) => ({
    title: titleCase(slug),
    image: programImages[slug] ?? images.coding,
    description: "Hands-on projects that build digital skills, problem-solving and creativity.",
    href: `/programs/${slug}`,
    enabled: true,
  })),
};

const defaultHomeContent: JsonObject = {
  hero: {
    enabled: true,
    eyebrow: "Unique EdTech · DM Chapter G, Magnolia",
    subtitle: "Where Learning Becomes Limitless",
    heading: "Welcome to Unique EdTech.",
    description: "A premier campus where academic excellence, future-ready technology, STEM, and character development flourish together.",
    ctaText: "Explore academics",
    ctaHref: "/academics",
    secondaryCtaText: "Apply now",
    secondaryCtaHref: "/admissions/apply",
    backgroundImage: images.building,
    highlights: ["Future-Ready Learning", "STEM + Technology"],
    videoEnabled: true,
  },
  announcement_ticker: {
    enabled: true,
    label: "ANNOUNCEMENTS",
    speed: 36,
    announcements: [
      "Shaping Bright Futures Through Quality Education.",
      "Admissions Open – Join Unique School System.",
      "Empowering Students With Knowledge, Skills & Confidence.",
      "Excellence in Education, Innovation in Learning.",
    ],
  },
  it_courses: {
    enabled: true,
    heading: "Upgrade Your Skills. Shape Your Future.",
    subtitle: "Explore professional IT courses with exclusive admission offers and take your first step towards a successful digital career.",
    autoplay: true,
    interval: 5000,
    courses: [
      { enabled: true, title: "Web Development", description: "Build modern, responsive websites and practical digital products.", image: images.coding, badge: "Limited Time Offer", ctaText: "Get Your Offer Now", ctaHref: "/contact" },
      { enabled: true, title: "Graphic Design & UI/UX", description: "Create engaging visual identities and intuitive user experiences.", image: images.creative, badge: "Limited Time Offer", ctaText: "Get Your Offer Now", ctaHref: "/contact" },
      { enabled: true, title: "Digital Marketing", description: "Learn practical strategies for content, campaigns and online growth.", image: images.classroom, badge: "Limited Time Offer", ctaText: "Get Your Offer Now", ctaHref: "/contact" },
      { enabled: true, title: "Python & Artificial Intelligence", description: "Explore programming, automation and foundations of intelligent systems.", image: images.robotics, badge: "Limited Time Offer", ctaText: "Get Your Offer Now", ctaHref: "/programs/artificial-intelligence" },
    ],
  },
  introduction: {
    eyebrow: "Welcome to Unique EdTech",
    heading: "Learning Beyond the Classroom",
    description: "A modern educational environment where strong academics meet technology, creativity and personal growth.",
    image: images.mentoring,
    imageAlt: "Teacher supporting students beyond the classroom",
    calloutTitle: "Learning with purpose",
    calloutDescription: "Knowledge, creativity and character grow together.",
    highlights: ["Academic Excellence", "Future-Ready Learning", "Student Development"],
    statistics: [
      { value: 12, label: "Academic Stages" },
      { value: 8, label: "Tech & STEM Tracks" },
      { value: 12, label: "Daily Activities" },
    ],
  },
  values: {
    eyebrow: "Why Unique EdTech",
    heading: "An education designed for what comes next.",
    description: "Every pillar balances disciplined academics, practical digital skills, and a supportive school culture.",
    cards: [
      { title: "Academic Excellence", description: "Strong foundations, active inquiry and confident progress.", icon: "microscope" },
      { title: "Technology-Enabled Learning", description: "Digital tools used thoughtfully to deepen understanding.", icon: "cpu" },
      { title: "STEM & Innovation", description: "Hands-on investigation that turns curiosity into ideas.", icon: "lightbulb" },
      { title: "Creative Development", description: "Space to imagine, design and express original thinking.", icon: "palette" },
      { title: "Confidence & Communication", description: "Learners find their voice through purposeful participation.", icon: "sparkles" },
      { title: "Safe Learning Environment", description: "A respectful culture where every learner can belong.", icon: "shield" },
    ],
  },
  learningJourney: {
    eyebrow: "Academic journey",
    heading: "Explore Our Learning Journey",
    description: "From early learning to future-ready skills, every stage is designed to help students learn, create and grow with confidence.",
    focusLabel: "Learning focus",
    courseCtaLabel: "Explore course",
    allCoursesLabel: "View all courses",
    allCoursesHref: "/academics",
    categories: ["All", "Early Years", "Primary", "Middle School", "Secondary", "Technology"],
    courses: [
      { category: "Early Years", title: "Play Group", description: "Playful discovery, language and social confidence.", focus: "Foundation stage", image: images.creative, href: "/academics/play-group", enabled: true },
      { category: "Early Years", title: "Nursery", description: "Early literacy, numeracy and curious exploration.", focus: "Early years", image: images.classroom, href: "/academics/nursery", enabled: true },
      { category: "Early Years", title: "Prep", description: "Confident foundations for the primary journey.", focus: "School readiness", image: images.library, href: "/academics/prep", enabled: true },
      ...Array.from({ length: 9 }, (_, index) => {
        const grade = index + 1;
        const category = grade <= 5 ? "Primary" : grade <= 7 ? "Middle School" : "Secondary";
        const focus = grade <= 5 ? "Core foundations" : grade <= 7 ? "Independent inquiry" : "Secondary readiness";
        const photos = [images.classroom, images.library, images.mentoring];
        return { category, title: `Grade ${grade}`, description: "Knowledge, skills and confidence developed through active learning.", focus, image: photos[index % photos.length]!, href: `/academics/grade-${grade}`, enabled: true };
      }),
      ...[
        ["Information Technology", "Practical digital fluency for purposeful learning.", "Digital systems", images.coding, "information-technology"],
        ["Computer Science", "Computational thinking and structured problem-solving.", "Computing", images.coding, "computer-science"],
        ["Coding", "Create, test and improve ideas through code.", "Creative computing", images.coding, "coding"],
        ["Robotics", "Design and build responsive working systems.", "Engineering", images.robotics, "robotics"],
        ["Artificial Intelligence", "Age-appropriate foundations for responsible AI learning.", "Emerging technology", images.classroom, "artificial-intelligence"],
        ["STEM", "Connect science, technology, engineering and mathematics.", "Applied inquiry", images.robotics, "stem"],
        ["Digital Skills", "Confident, safe and responsible participation online.", "Digital literacy", images.coding, "digital-literacy"],
      ].map(([title, description, focus, image, slug]) => ({ category: "Technology", title, description, focus, image, href: `/programs/${slug}`, enabled: true })),
    ],
  },
  technology: {
    eyebrow: "Technology & EdTech",
    heading: "Preparing Students for the Digital Future",
    description: "Technology supports active learning, responsible participation and confident creation—not passive screen time.",
    image: images.coding,
    tags: ["Coding", "Digital Literacy", "Robotics", "AI", "Computer Science"],
    ctaText: "Explore programs",
    ctaHref: "/programs",
  },
  robotics: {
    eyebrow: "STEM + Robotics",
    heading: "Imagine. Build. Innovate.",
    description: "Students connect science, technology, engineering, mathematics and coding through practical challenges, prototypes and reflection.",
    image: images.robotics,
    tags: ["Robotics", "Engineering", "Science", "Coding", "Experiments", "STEM"],
    ctaText: "Explore STEM",
    ctaHref: "/programs/stem",
  },
  growthSteps: {
    eyebrow: "Learning experience",
    heading: "How We Help Students Grow",
    steps: ["Discover", "Learn", "Create", "Collaborate", "Lead"],
    description: "Each stage builds knowledge, agency and confidence for the next.",
  },
  gallery: {
    eyebrow: "Campus life",
    heading: "Spaces that invite possibility.",
    description: "Learning moves between focused classrooms, collaborative spaces, technology areas and places to create, move and connect.",
    viewLabel: "View",
    images: [
      { label: "Campus", image: images.campus },
      { label: "Classrooms", image: images.classroom },
      { label: "Library", image: images.library },
      { label: "Computer Lab", image: images.coding },
      { label: "Science & Robotics Lab", image: images.robotics },
      { label: "Sports", image: images.sports },
      { label: "Activities", image: images.creative },
      { label: "Student Areas", image: images.mentoring },
    ],
  },
  activities: {
    eyebrow: "Beyond lessons",
    heading: "A fuller school experience.",
    items: ["Sports", "Debate", "Public Speaking", "Science Fair", "Robotics", "Coding", "Arts", "Competitions", "Field Trips", "Events"]
      .map((title, index) => ({ title, image: [images.sports, images.library, images.mentoring, images.robotics, images.robotics, images.coding, images.creative, images.classroom, images.campus, images.sports][index]!, href: "/activities" })),
    ctaText: "View all activities & teachers",
    ctaHref: "/activities",
  },
  youtube: {
    eyebrow: "On YouTube · @DMChapter",
    heading: "Watch Life at Unique EdTech",
    description: "Celebrations, classroom moments, events and student achievements — straight from our official channel.",
    channel: "https://www.youtube.com/@DMChapter/videos",
    videos: ["_d0Dh5rIRAk", "HFeELMDvsGI", "96rhzLAIooo", "ip7wsClCAYY", "A9iYlDOtkoA", "hPaniDPQ9vQ"],
  },
  families: {
    eyebrow: "For families",
    heading: "Parents' Dream Is Our Responsibility",
    items: [
      { title: "Parent partnership", description: "Regular communication keeps families involved in every stage of learning." },
      { title: "Progress you can see", description: "Clear feedback on academic growth, skills and personal development." },
      { title: "A structured day", description: "Balanced routines of lessons, activities, technology and reflection." },
      { title: "Always reachable", description: "Talk to us on WhatsApp at 0300 4140855 or email uniquedmchapter@gmail.com." },
    ],
    ctaText: "Contact us",
    ctaHref: "/contact",
  },
  explore: {
    eyebrow: "Explore Unique EdTech",
    heading: "Discover learning across our school.",
    items: [
      { image: images.campus, category: "Campus life", description: "Explore spaces for focused learning, practical discovery and collaboration.", ctaText: "Explore campus", href: "/campus-life" },
      { image: images.robotics, category: "Programs", description: "Discover coding, robotics, digital literacy and hands-on STEM.", ctaText: "Explore programs", href: "/programs" },
      { image: images.creative, category: "Activities", description: "Find sport, creative work and experiences beyond lessons.", ctaText: "Explore activities", href: "/activities" },
    ],
  },
  location: {
    eyebrow: "Find us",
    heading: "In the Heart of Gujranwala",
    description: "Visit Unique School System & Science Academy, DM Chapter G, Magnolia — easy to reach and ready to welcome your family.",
    mapQuery: "Unique School System DM Chapter G Magnolia Gujranwala",
    directionsLabel: "Get directions",
    openMapLabel: "Open in Maps",
  },
  admissions: {
    eyebrow: "Admissions",
    heading: "Start Your Child's Journey With Us",
    description: "Explore a learning environment shaped by academic purpose, technology, creativity and care.",
    backgroundImage: images.campus,
    applyLabel: "Apply now",
    contactLabel: "Contact us",
  },
  seo: {
    title: "Unique EdTech | DM Chapter G, Magnolia",
    description: "Unique EdTech provides a modern learning environment combining academic excellence, technology, creativity, STEM and future-ready education.",
    canonical: "/",
    openGraphTitle: "Unique EdTech | DM Chapter G, Magnolia",
    openGraphDescription: "A modern learning environment combining academic excellence, technology, creativity, STEM and future-ready education.",
    openGraphImage: images.building,
  },
};

const rootSeeds: Array<{ slug: string; title: string; published: JsonObject }> = [
  {
    slug: "home",
    title: "Home",
    published: defaultHomeContent,
  },
  ...Object.entries(pageDetails).map(([slug, detail]) => {
    const cards = standardCardTitles(slug).map((title) => ({
      title,
      description: "Students build understanding through clear instruction, guided practice, active inquiry and purposeful reflection.",
    }));
    const published: JsonObject = {
      hero: {
        kicker: detail.kicker,
        heading: detail.title,
        description: detail.description,
        backgroundImage: detail.image,
      },
      introduction: {
        heading: detail.title,
        description: detail.description,
      },
      cards,
      standardContent: {
        eyebrow: "The experience",
        heading: "A thoughtful environment for meaningful growth.",
        cards,
        learningHeading: "Learning that connects.",
        learningDescription: "The classroom experience brings together subject knowledge, creativity, communication and responsible technology use.",
        learningImage: slug.includes("program") ? images.coding : images.classroom,
        learningImageAlt: "Learning in action",
        learningPoints: [
          "Clear learning intentions",
          "Active student participation",
          "Feedback that supports progress",
          "Age-appropriate digital tools",
        ],
        faqHeading: "Frequently asked questions",
        faqs: [
          { question: "How is learning assessed?", answer: "Detailed guidance is shared with families by the school. Contact the chapter for current, level-specific information." },
          { question: "How is technology used?", answer: "Technology is used thoughtfully to support understanding, creativity and responsible participation." },
          { question: "How can families support learning?", answer: "Families can stay connected with teachers and encourage regular reading, curiosity and reflection." },
        ],
        ctaText: "Apply now",
        ctaHref: "/admissions/apply",
      },
      seo: {
        title: `${detail.kicker} | Unique EdTech`,
        description: detail.description,
        canonical: `/${slug}`,
        openGraphTitle: `${detail.kicker} | Unique EdTech`,
        openGraphDescription: detail.description,
        openGraphImage: detail.image,
      },
      courseCatalog: slug === "academics" || slug === "programs" ? courseCatalog : undefined,
    };
    if (slug === "updates" || slug === "news" || slug === "events" || slug === "blog") {
      published["updates"] = {
        heading: "Updates will appear here when confirmed.",
        description: `For current ${slug} information, contact the school office directly.`,
        ctaText: "Contact the school",
        ctaHref: "/contact",
      };
    }
    if (slug === "about") {
      published["directorMessage"] = {
        eyebrow: "Leadership",
        heading: "A message from our Director",
        paragraphs: [
          "Every child has the potential to ask bold questions, discover new strengths and shape a better future. Our responsibility is to nurture that potential with care, high expectations and learning connected to life.",
          "At Unique EdTech, we bring strong academic foundations together with technology, creativity and character. We want every student to leave our classrooms curious, confident and ready to contribute with purpose.",
          "Thank you for trusting us with your child's learning journey.",
        ],
        name: "Anees",
        designation: "Director, Unique EdTech · DM Chapter G, Magnolia",
        image: leadershipProfile.photo ?? "",
        imageAlt: "Anees, Director of Unique EdTech",
      };
    }
    if (slug === "faculty") {
      published["facultyDirectory"] = {
        leadership: leadershipProfile,
        departments: [...facultyDepartments],
        members: facultyMembers,
        leadershipEyebrow: "Academic Leadership",
        leadershipDescription: "Our educators guide students to build strong academic foundations, explore ideas with confidence, and connect learning with technology, creativity, and character.",
        campus: "DM Chapter G, Magnolia",
        directoryEyebrow: "Teaching Staff Directory",
        directoryHeading: "Subject Specialists & Educators",
        directoryDescription: "Browse our teaching departments by academic specialization. Individual teacher profiles and verified credentials are updated directly with the school office.",
        directoryCtaText: "Request full staff list",
      };
    }
    if (slug === "activities") {
      published["dailyActivities"] = {
        categories: [...activityCategories],
        items: dailyActivities,
        eyebrow: "Daily School Life",
        heading: "Daily Activities & Responsible Teachers",
        description: "Structured physical, academic, creative, and character-building activities keep every school day balanced, active, and purposeful.",
        ctaText: "Confirm schedule with office",
        ctaHref: "/contact",
        benefitsLabel: "Learning Benefits",
        teachersLabel: "Responsible Teacher(s)",
      };
    }
    if (slug === "resources") {
      published["resources"] = {
        heading: "Family & student resources.",
        description: "Request the latest school documents from the office. The school can confirm current versions and availability.",
        items: ["Academic Calendar", "School Policies", "Admission Information", "Downloads", "Parent Resources", "Student Resources", "Forms"]
          .map((title) => ({ title, description: "Email the school office to request this resource.", href: `mailto:uniquedmchapter@gmail.com?subject=${encodeURIComponent(`Request: ${title}`)}`, ctaText: "Request by email" })),
      };
    }
    return { slug, title: detail.kicker, published };
  }),
];

const routeChildren = [
  ...grades.map((slug) => ({ slug: `academics/${slug}`, root: "academics", title: titleCase(slug) })),
  ...programs.map((slug) => ({ slug: `programs/${slug}`, root: "programs", title: titleCase(slug) })),
  ...["process", "apply", "book-visit", "faq"].map((slug) => ({
    slug: `admissions/${slug}`,
    root: "admissions",
    title: titleCase(slug),
  })),
];

export const cmsPageSeeds = [
  ...rootSeeds,
  ...routeChildren.map(({ slug, root, title }) => {
    const parent = rootSeeds.find((page) => page.slug === root)!;
    const published = structuredClone(parent.published);
    const parentHero = published["hero"] as JsonObject;
    published["hero"] = { ...parentHero, heading: title };
    published["seo"] = {
      title: `${title} | Unique EdTech`,
      description: String(parentHero["description"] ?? ""),
      canonical: `/${slug}`,
      openGraphTitle: `${title} | Unique EdTech`,
      openGraphDescription: String(parentHero["description"] ?? ""),
      openGraphImage: String(parentHero["backgroundImage"] ?? ""),
    };
    return { slug, title, published };
  }),
];

export const cmsSectionLabel = (key: string) =>
  key.replaceAll("_", " ").replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

export const getSeedSections = (published: JsonObject) =>
  Object.entries(published)
    .filter(([, value]) => value !== undefined && value !== null && typeof value === "object")
    .map(([key, value]) => ({ key, label: cmsSectionLabel(key), value }));

export const getSeedMedia = () => {
  const media = new Map<string, string>();
  const collect = (value: unknown, key = "", altText = "") => {
    if (Array.isArray(value)) {
      value.forEach((item) => collect(item, key, altText));
      return;
    }
    if (!value || typeof value !== "object") {
      if (typeof value === "string" && /image|photo|artwork|logo|thumbnail/i.test(key) && value.trim()) {
        media.set(value, altText || "Unique EdTech website image");
      }
      return;
    }
    const object = value as Record<string, unknown>;
    const nestedAlt = [object["alt"], object["imageAlt"], object["title"], object["name"], object["label"]]
      .find((item): item is string => typeof item === "string" && item.trim().length > 0) ?? altText;
    Object.entries(object).forEach(([childKey, child]) => collect(child, childKey, nestedAlt));
  };
  cmsPageSeeds.forEach((page) => collect(page.published));
  collect(defaultSiteSettings);
  return [...media].map(([url, altText]) => ({ url, altText }));
};

export const homepageSectionDefaults = defaultHomeContent;
