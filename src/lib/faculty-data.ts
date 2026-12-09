import directorPhoto from "@/assets/Anees.webp?url";
import { images } from "@/lib/site-data";

export interface FacultyMember {
  id: string;
  name: string;
  designation: string;
  specialization: string;
  department: string;
  qualification: string;
  experience: string;
  photo?: string;
  isPlaceholder?: boolean;
}

export interface DailyActivity {
  id: string;
  name: string;
  category: "Physical & Sports" | "Academic & STEM" | "Creative & Cultural" | "Character & Leadership";
  responsibleTeachers: string[];
  image: string;
  description: string;
  learningBenefits: string;
}

export const facultyDepartments = [
  "All Specializations",
  "Mathematics Specialists",
  "Physics Specialists",
  "Chemistry Specialists",
  "Biology Specialists",
  "Computer Science / IT Teachers",
  "English Language Teachers",
  "Urdu Language Teachers",
  "Islamic Studies Teachers",
  "Pakistan Studies / Social Studies Teachers",
  "General Science Teachers",
  "Primary and Early Years Educators",
] as const;

/**
 * Verified leadership and editable specialization directory.
 * Replace placeholder entries with verified teacher names, qualifications,
 * experience, and photographs provided by the school office.
 */
export const leadershipProfile: FacultyMember = {
  id: "director-anees",
  name: "Anees",
  designation: "Director, Unique EdTech · DM Chapter G, Magnolia",
  specialization: "Academic Leadership & Vision",
  department: "Leadership",
  qualification: "Verified leadership profile",
  experience: "Guiding Unique EdTech DM Chapter G, Magnolia",
  photo: directorPhoto,
  isPlaceholder: false,
};

export const facultyMembers: FacultyMember[] = [
  {
    id: "math-specialist",
    name: "Mathematics Faculty (To Be Updated)",
    designation: "Mathematics Specialist",
    specialization: "Algebra, Geometry & Problem Solving",
    department: "Mathematics Specialists",
    qualification: "Qualification to be confirmed by school office",
    experience: "Experience details pending",
    isPlaceholder: true,
  },
  {
    id: "physics-specialist",
    name: "Physics Faculty (To Be Updated)",
    designation: "Physics Specialist",
    specialization: "Mechanics, Electricity & Applied Physics",
    department: "Physics Specialists",
    qualification: "Qualification to be confirmed by school office",
    experience: "Experience details pending",
    isPlaceholder: true,
  },
  {
    id: "chemistry-specialist",
    name: "Chemistry Faculty (To Be Updated)",
    designation: "Chemistry Specialist",
    specialization: "Chemical Foundations & Lab Experiments",
    department: "Chemistry Specialists",
    qualification: "Qualification to be confirmed by school office",
    experience: "Experience details pending",
    isPlaceholder: true,
  },
  {
    id: "biology-specialist",
    name: "Biology Faculty (To Be Updated)",
    designation: "Biology Specialist",
    specialization: "Life Sciences, Anatomy & Inquiry",
    department: "Biology Specialists",
    qualification: "Qualification to be confirmed by school office",
    experience: "Experience details pending",
    isPlaceholder: true,
  },
  {
    id: "cs-it-teacher",
    name: "Computer Science & IT Faculty (To Be Updated)",
    designation: "Computer Science / IT Instructor",
    specialization: "Coding, Robotics, Digital Literacy & Computing",
    department: "Computer Science / IT Teachers",
    qualification: "Qualification to be confirmed by school office",
    experience: "Experience details pending",
    isPlaceholder: true,
  },
  {
    id: "english-teacher",
    name: "English Language Faculty (To Be Updated)",
    designation: "English Language Teacher",
    specialization: "Reading, Academic Writing & Communication",
    department: "English Language Teachers",
    qualification: "Qualification to be confirmed by school office",
    experience: "Experience details pending",
    isPlaceholder: true,
  },
  {
    id: "urdu-teacher",
    name: "Urdu Language Faculty (To Be Updated)",
    designation: "Urdu Language Teacher",
    specialization: "Urdu Literature, Grammar & Expression",
    department: "Urdu Language Teachers",
    qualification: "Qualification to be confirmed by school office",
    experience: "Experience details pending",
    isPlaceholder: true,
  },
  {
    id: "islamic-studies-teacher",
    name: "Islamic Studies Faculty (To Be Updated)",
    designation: "Islamic Studies Teacher",
    specialization: "Islamiat, Ethics & Character Formation",
    department: "Islamic Studies Teachers",
    qualification: "Qualification to be confirmed by school office",
    experience: "Experience details pending",
    isPlaceholder: true,
  },
  {
    id: "pak-studies-teacher",
    name: "Pakistan & Social Studies Faculty (To Be Updated)",
    designation: "Pakistan Studies / Social Studies Teacher",
    specialization: "History, Geography & Civic Awareness",
    department: "Pakistan Studies / Social Studies Teachers",
    qualification: "Qualification to be confirmed by school office",
    experience: "Experience details pending",
    isPlaceholder: true,
  },
  {
    id: "general-science-teacher",
    name: "General Science Faculty (To Be Updated)",
    designation: "General Science Teacher",
    specialization: "Foundational Scientific Inquiry & Discovery",
    department: "General Science Teachers",
    qualification: "Qualification to be confirmed by school office",
    experience: "Experience details pending",
    isPlaceholder: true,
  },
  {
    id: "early-years-educator",
    name: "Primary & Early Years Faculty (To Be Updated)",
    designation: "Primary & Early Years Educator",
    specialization: "Play Group, Nursery, Prep & Primary Foundations",
    department: "Primary and Early Years Educators",
    qualification: "Qualification to be confirmed by school office",
    experience: "Experience details pending",
    isPlaceholder: true,
  },
];

export const activityCategories = [
  "All Activities",
  "Physical & Sports",
  "Academic & STEM",
  "Creative & Cultural",
  "Character & Leadership",
] as const;

/**
 * Daily Activities & Responsible Teachers directory.
 * Replace instructor placeholders once confirmed by the school office.
 */
export const dailyActivities: DailyActivity[] = [
  {
    id: "gymnastics",
    name: "Gymnastics",
    category: "Physical & Sports",
    responsibleTeachers: ["Instructor assignment pending — confirm with school office"],
    image: images.sports,
    description: "Guided movement, balance, flexibility, and coordination sessions tailored by age group.",
    learningBenefits: "Builds core strength, body awareness, discipline, and physical confidence.",
  },
  {
    id: "physical-education",
    name: "Physical Education (PE)",
    category: "Physical & Sports",
    responsibleTeachers: ["PE Teacher assignment pending — confirm with school office"],
    image: images.sports,
    description: "Structured physical fitness routines, warm-ups, and active outdoor participation.",
    learningBenefits: "Supports healthy growth, stamina, focus in class, and active daily habits.",
  },
  {
    id: "sports-athletics",
    name: "Sports and Athletics",
    category: "Physical & Sports",
    responsibleTeachers: ["Sports Coach assignment pending — confirm with school office"],
    image: images.sports,
    description: "Team games, track activities, and friendly inter-house athletic practice.",
    learningBenefits: "Encourages teamwork, sportsmanship, resilience, and healthy competition.",
  },
  {
    id: "morning-assembly",
    name: "Morning Assembly",
    category: "Character & Leadership",
    responsibleTeachers: ["Duty Teacher / Assembly Coordinator (To Be Updated)"],
    image: images.campus,
    description: "Daily school gathering featuring recitation, student speeches, announcements, and reflection.",
    learningBenefits: "Develops public speaking confidence, punctuality, respect, and school unity.",
  },
  {
    id: "art-craft",
    name: "Art and Craft",
    category: "Creative & Cultural",
    responsibleTeachers: ["Art & Craft Teacher (To Be Updated)"],
    image: images.creative,
    description: "Hands-on drawing, painting, paper craft, and visual design projects.",
    learningBenefits: "Nurtures imagination, fine motor skills, visual expression, and patience.",
  },
  {
    id: "science-activities",
    name: "Science Activities",
    category: "Academic & STEM",
    responsibleTeachers: ["Science & STEM Facilitator (To Be Updated)"],
    image: images.robotics,
    description: "Practical observations, lab demonstrations, and inquiry-based experiments.",
    learningBenefits: "Connects textbook concepts to real-world curiosity and scientific reasoning.",
  },
  {
    id: "computer-it-activities",
    name: "Computer and IT Activities",
    category: "Academic & STEM",
    responsibleTeachers: ["Computer / IT Instructor (To Be Updated)"],
    image: images.coding,
    description: "Guided digital literacy, coding exercises, and responsible technology practice in the lab.",
    learningBenefits: "Strengthens computational thinking, digital fluency, and problem-solving.",
  },
  {
    id: "reading-library",
    name: "Reading and Library Activities",
    category: "Academic & STEM",
    responsibleTeachers: ["Library & Language Coordinator (To Be Updated)"],
    image: images.library,
    description: "Scheduled quiet reading, storytelling, and guided research in the school library.",
    learningBenefits: "Expands vocabulary, reading comprehension, focus, and independent inquiry.",
  },
  {
    id: "creative-learning",
    name: "Creative Learning",
    category: "Creative & Cultural",
    responsibleTeachers: ["Subject & Activity Educators (To Be Updated)"],
    image: images.classroom,
    description: "Interactive group challenges, model-making, and open-ended classroom projects.",
    learningBenefits: "Promotes original thinking, collaboration, and confident idea presentation.",
  },
  {
    id: "co-curricular",
    name: "Co-curricular Activities",
    category: "Character & Leadership",
    responsibleTeachers: ["Co-curricular Coordinator (To Be Updated)"],
    image: images.mentoring,
    description: "Debates, quizzes, elocution, and student clubs held alongside regular academics.",
    learningBenefits: "Sharpens communication, critical thinking, and stage confidence.",
  },
  {
    id: "character-building",
    name: "Character Building Activities",
    category: "Character & Leadership",
    responsibleTeachers: ["Class Educators & Mentors (To Be Updated)"],
    image: images.mentoring,
    description: "Guided discussions, manners, responsibility, and peer-care habits woven into daily life.",
    learningBenefits: "Cultivates empathy, honesty, accountability, and respectful citizenship.",
  },
  {
    id: "cultural-events",
    name: "Cultural and Educational Events",
    category: "Creative & Cultural",
    responsibleTeachers: ["Events & Cultural Committee (To Be Updated)"],
    image: images.campus,
    description: "National days, science exhibitions, prize distributions, and seasonal school celebrations.",
    learningBenefits: "Builds cultural pride, teamwork, event leadership, and community connection.",
  },
];
