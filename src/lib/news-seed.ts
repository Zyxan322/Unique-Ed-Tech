import campusImg from "@/assets/hero-campus.webp";
import codingImg from "@/assets/hero-coding.webp";
import creativeImg from "@/assets/hero-creative.webp";
import libraryImg from "@/assets/hero-library.webp";
import mentoringImg from "@/assets/hero-mentoring.webp";
import roboticsImg from "@/assets/hero-robotics.webp";
import sportsImg from "@/assets/hero-sports.webp";
import techClassroomImg from "@/assets/hero-tech-classroom.webp";

export type SeedNewsArticle = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  cover_image: string;
  images: Array<{ url: string; alt?: string }>;
  published_at: string;
  featured: boolean;
  author: string;
  alt_text: string;
};

export const SAMPLE_NEWS_ARTICLES: SeedNewsArticle[] = [
  {
    id: "seed-1",
    slug: "celebrating-academic-excellence-and-student-growth",
    title: "Celebrating Academic Excellence and Everyday Student Growth",
    excerpt:
      "A closer look at how consistent study habits, curiosity-driven classrooms, and supportive mentorship help learners reach meaningful academic milestones.",
    category: "Student Achievements",
    cover_image: techClassroomImg,
    alt_text: "Students engaged in an interactive digital classroom lesson",
    images: [{ url: libraryImg, alt: "Quiet study session in the school library" }],
    published_at: "2026-12-15T09:00:00.000Z",
    featured: true,
    author: "Editorial Desk — Sample Feature",
    content: `Academic excellence is rarely the result of a single examination or an isolated triumph. More often, it grows steadily through daily habits of curiosity, careful reading, structured reflection, and constructive feedback between teachers and learners.

## Building Strong Foundations in the Classroom
Across modern classrooms, the emphasis has shifted from passive memorization toward deeper conceptual understanding. When students are encouraged to ask thoughtful questions, explain their reasoning aloud, and collaborate on practical tasks, they retain knowledge far more effectively and gain lasting confidence.

## The Role of Mentorship and Feedback
Dedicated educators play a vital role in recognizing both emerging strengths and areas where a learner needs patient guidance. Timely, specific feedback helps students view challenges as opportunities to improve rather than fixed limitations.

## Recognizing Consistent Effort
Celebrating academic progress means honoring not only top scorers, but also students who demonstrate remarkable persistence, teamwork, and personal improvement throughout the term. *(Sample editorial article for portal preview — replace or edit via Admin Panel.)*`,
  },
  {
    id: "seed-2",
    slug: "annual-sports-day-building-teamwork-and-resilience",
    title: "Annual Sports Day: Building Teamwork, Fitness, and Resilience",
    excerpt:
      "Physical education and friendly inter-house competition bring energy, sportsmanship, and healthy collaboration to school life.",
    category: "Sports Activities",
    cover_image: sportsImg,
    alt_text: "Students participating in school sports and athletic activities",
    images: [{ url: campusImg, alt: "School campus grounds prepared for outdoor activities" }],
    published_at: "2026-12-12T10:00:00.000Z",
    featured: false,
    author: "Editorial Desk — Sample Feature",
    content: `Sports and physical activity are essential pillars of a balanced education. Beyond promoting physical fitness, organized athletics teach young people how to collaborate under pressure, respect rules, and support their peers through both victory and setback.

## Spirit of Fair Play
Track races, relay events, and team games encourage healthy competition while reinforcing the value of sportsmanship. Cheering for classmates, congratulating opponents, and upholding team commitments help build a positive campus culture.

## Lessons Beyond the Playing Field
Whether practicing for a sprint or coordinating strategy in a team match, students learn goal-setting, discipline, and time management. These habits naturally carry back into classroom focus and everyday responsibility.

## Community Participation
Sports events also strengthen the connection between students, teachers, and families, creating joyful memories that celebrate energy, health, and school spirit. *(Sample editorial article for portal preview — replace or edit via Admin Panel.)*`,
  },
  {
    id: "seed-3",
    slug: "science-exhibition-and-innovation-showcase",
    title: "Science Exhibition: Turning Classroom Curiosity into Working Prototypes",
    excerpt:
      "Hands-on experiments, robotics models, and inquiry-based projects empower students to test ideas and present real-world solutions.",
    category: "Academic Competitions",
    cover_image: roboticsImg,
    alt_text: "Students working on robotics and STEM engineering projects",
    images: [{ url: codingImg, alt: "Students testing code in the computer lab" }],
    published_at: "2026-12-10T08:30:00.000Z",
    featured: false,
    author: "Editorial Desk — Sample Feature",
    content: `Science exhibitions offer students a memorable stage to step beyond textbooks and explore how scientific principles shape the world around them. Through hands-on modeling and experimentation, learners transform abstract concepts into tangible demonstrations.

## Inquiry and Problem-Solving
Preparing a project begins with a clear question. Students research background ideas, design experiments, observe outcomes, and refine their approach when results surprise them. This iterative process mirrors real scientific inquiry.

## Integrating Technology and Creativity
Modern school showcases frequently blend traditional physics, chemistry, and biology with coding, electronics, and simple robotics. These interdisciplinary projects help students see connections across subjects.

## Developing Communication Skills
Explaining a complex experiment clearly to visitors, teachers, and peers sharpens public speaking and critical thinking skills—qualities that serve students well throughout their academic journey. *(Sample editorial article for portal preview — replace or edit via Admin Panel.)*`,
  },
  {
    id: "seed-4",
    slug: "student-art-and-creative-expression-competitions",
    title: "Student Art and Creative Competitions: Nurturing Original Voices",
    excerpt:
      "Visual arts, design challenges, and creative storytelling give learners meaningful space to imagine, experiment, and express ideas.",
    category: "School Events",
    cover_image: creativeImg,
    alt_text: "Students participating in creative arts and design activities",
    images: [],
    published_at: "2026-12-08T11:00:00.000Z",
    featured: false,
    author: "Editorial Desk — Sample Feature",
    content: `Creativity is a vital life skill that enriches academic thinking and personal expression. Art and design competitions invite students to observe the world closely, experiment with color and composition, and communicate ideas visually.

## Exploring Diverse Mediums
From sketching and watercolor painting to digital illustration and recycled-material sculpture, creative workshops encourage learners to try unfamiliar techniques and discover new passions.

## Confidence Through Expression
Sharing original artwork in a supportive school exhibition builds confidence and mutual appreciation. Students learn to value diverse perspectives and celebrate the effort behind every piece.

## Connecting Art with Everyday Learning
Visual thinking strengthens geometry, storytelling, design planning, and presentation skills—making creative education a valuable complement to core academic subjects. *(Sample editorial article for portal preview — replace or edit via Admin Panel.)*`,
  },
  {
    id: "seed-5",
    slug: "teachers-professional-development-and-modern-pedagogy",
    title: "Teachers' Professional Development: Investing in Modern Classroom Practice",
    excerpt:
      "Ongoing faculty workshops focus on engaging pedagogy, formative assessment, and purposeful integration of classroom technology.",
    category: "School News",
    cover_image: mentoringImg,
    alt_text: "Teachers collaborating and mentoring students",
    images: [],
    published_at: "2026-12-05T09:15:00.000Z",
    featured: false,
    author: "Editorial Desk — Sample Feature",
    content: `Great schools are built by educators who remain lifelong learners themselves. Regular professional development sessions allow teachers to reflect on classroom practice, exchange proven strategies, and adapt to the evolving needs of students.

## Student-Centered Learning Strategies
Workshops explore practical ways to encourage active participation, differentiated instruction, and collaborative group work so that every learner feels challenged and supported.

## Purposeful Use of Digital Tools
Rather than treating technology as a novelty, faculty discussions emphasize how digital resources can clarify difficult concepts, streamline feedback, and cultivate responsible digital citizenship.

## Strengthening Academic Alignment
Collaborative planning across grade levels ensures smooth transitions for students as they progress from early years through primary and secondary studies. *(Sample editorial article for portal preview — replace or edit via Admin Panel.)*`,
  },
  {
    id: "seed-6",
    slug: "annual-prize-distribution-honoring-dedication",
    title: "Annual Prize Distribution: Honoring Dedication, Character, and Effort",
    excerpt:
      "School assemblies recognizing academic progress, leadership, attendance, and co-curricular participation inspire the entire student body.",
    category: "School Functions",
    cover_image: campusImg,
    alt_text: "Unique EdTech main campus building",
    images: [],
    published_at: "2026-12-02T10:30:00.000Z",
    featured: false,
    author: "Editorial Desk — Sample Feature",
    content: `Award ceremonies provide a meaningful moment to pause and appreciate the dedication shown by students across an entire academic year. Recognizing both excellence and steady improvement reinforces a culture where effort truly matters.

## Broad Categories of Recognition
Alongside subject achievements, thoughtful recognition highlights qualities such as kindness, reliable attendance, creative contribution, athletic commitment, and community service.

## Inspiring Younger Learners
When younger students witness older peers recognized on stage for integrity and hard work, it sets positive role models and encourages them to pursue their own goals with optimism.

## Partnering with Families
Inviting parents and guardians to share in these milestones strengthens the partnership between home and school in supporting every child's development. *(Sample editorial article for portal preview — replace or edit via Admin Panel.)*`,
  },
  {
    id: "seed-7",
    slug: "educational-trips-and-experiential-learning",
    title: "Educational Trips: Bringing Lessons to Life Beyond Campus Walls",
    excerpt:
      "Guided visits to museums, science centers, and community spaces help students connect classroom theory with real-world context.",
    category: "Educational Trips",
    cover_image: codingImg,
    alt_text: "Students engaged in practical applied learning",
    images: [],
    published_at: "2026-11-28T08:00:00.000Z",
    featured: false,
    author: "Editorial Desk — Sample Feature",
    content: `Some of the most memorable lessons happen when students step outside the classroom to observe ideas in action. Well-planned educational trips deepen understanding and spark curiosity that lasts long after returning to school.

## Preparing Before the Visit
Effective field experiences begin with clear learning objectives and guiding questions, helping students look closely, take thoughtful notes, and connect what they see to current topics of study.

## Reflection and Discussion
Back in the classroom, follow-up discussions, visual journals, and group presentations encourage learners to synthesize their observations and ask new questions.

## Building Independence and Respect
Traveling together with teachers and peers also teaches practical life skills: punctuality, teamwork, public courtesy, and attentiveness in shared community spaces. *(Sample editorial article for portal preview — replace or edit via Admin Panel.)*`,
  },
  {
    id: "seed-8",
    slug: "school-cultural-celebrations-and-unity",
    title: "Cultural Celebrations: Appreciating Heritage, Respect, and Unity",
    excerpt:
      "Seasonal gatherings and cultural showcases foster mutual respect, shared pride, and joyful expression across the school community.",
    category: "School Functions",
    cover_image: creativeImg,
    alt_text: "Students celebrating cultural and creative heritage",
    images: [],
    published_at: "2026-11-24T12:00:00.000Z",
    featured: false,
    author: "Editorial Desk — Sample Feature",
    content: `Cultural celebrations enrich school life by inviting students to learn about traditions, stories, music, and shared values. These occasions bring warmth, color, and a strong sense of belonging to the campus community.

## Learning Through Storytelling and Performance
Recitations, student-led presentations, and traditional displays allow learners to express pride in their heritage while developing empathy and curiosity about the wider world.

## Collaborative Preparation
Organizing a cultural program requires teamwork among students, teachers, and families—building planning skills, responsibility, and creative pride.

## Fostering an Inclusive Atmosphere
Celebrating together reminds every student that a thriving school community is built on respect, hospitality, and shared appreciation. *(Sample editorial article for portal preview — replace or edit via Admin Panel.)*`,
  },
  {
    id: "seed-9",
    slug: "reading-and-library-activities-lifelong-habits",
    title: "Reading and Library Activities: Cultivating Lifelong Habits of Inquiry",
    excerpt:
      "Quiet reading corners, book discussions, and guided research sessions help students develop strong literacy and independent thinking.",
    category: "School News",
    cover_image: libraryImg,
    alt_text: "Students reading books in the school library",
    images: [],
    published_at: "2026-11-20T09:00:00.000Z",
    featured: false,
    author: "Editorial Desk — Sample Feature",
    content: `A vibrant school library is the heart of independent learning. Encouraging regular reading from an early age builds vocabulary, comprehension, empathy, and the ability to concentrate deeply.

## Creating Inviting Reading Spaces
When students have access to a calm, well-organized collection of fiction, biography, science, and reference titles, reading becomes a joyful habit rather than a chore.

## Guided Discussion and Reflection
Book clubs, read-aloud sessions, and short student reviews help learners share insights, practice listening respectfully, and discover new genres recommended by peers.

## Information Literacy for the Digital Age
Alongside printed books, modern library programs guide students in evaluating sources carefully, taking organized notes, and researching responsibly. *(Sample editorial article for portal preview — replace or edit via Admin Panel.)*`,
  },
  {
    id: "seed-10",
    slug: "student-leadership-and-character-development",
    title: "Student Leadership and Character Development in Daily School Life",
    excerpt:
      "Small responsibilities—from leading morning assemblies to mentoring younger peers—help students grow into thoughtful, accountable citizens.",
    category: "Student Achievements",
    cover_image: mentoringImg,
    alt_text: "Teacher mentoring students on leadership and character",
    images: [],
    published_at: "2026-11-16T10:00:00.000Z",
    featured: false,
    author: "Editorial Desk — Sample Feature",
    content: `Leadership begins long before someone holds an official title. It grows through everyday choices: listening carefully to others, keeping promises, helping a classmate, and standing up for fairness.

## Learning Through Service
Classroom roles, peer-reading buddies, and student council initiatives give learners safe opportunities to practice organization, delegation, and accountability.

## Character at the Core
Strong academic skills achieve their fullest purpose when paired with honesty, empathy, humility, and respect for others. Schools reinforce these values consistently through both guidance and example.

## Preparing Confident Communicators
When students lead assemblies, welcome visitors, or coordinate school drives, they build poise and civic responsibility that stay with them for life. *(Sample editorial article for portal preview — replace or edit via Admin Panel.)*`,
  },
  {
    id: "seed-11",
    slug: "parent-teacher-engagement-building-strong-partnerships",
    title: "Parent-Teacher Engagement: Building Strong Partnerships for Every Learner",
    excerpt:
      "Open, respectful communication between home and school creates consistent support for student well-being and academic progress.",
    category: "Important Notices",
    cover_image: techClassroomImg,
    alt_text: "Modern classroom supporting student and parent engagement",
    images: [],
    published_at: "2026-11-12T11:30:00.000Z",
    featured: false,
    author: "Editorial Desk — Sample Feature",
    content: `Students thrive best when parents and teachers work together as a unified team. Regular, constructive communication ensures that both home and school understand a child's strengths, interests, and evolving needs.

## Meaningful Progress Conversations
Parent-teacher meetings are most valuable when they go beyond grades to discuss study habits, classroom participation, social well-being, and practical next steps for growth.

## Consistent Routines at Home and School
Simple shared expectations—regular sleep, dedicated reading time, and balanced screen use—reinforce the focus and resilience students develop during the school day.

## Staying Informed Together
Clear school notices, calendars, and accessible channels for questions help families feel welcomed, informed, and actively engaged in the school community. *(Sample editorial article for portal preview — replace or edit via Admin Panel.)*`,
  },
  {
    id: "seed-12",
    slug: "environmental-awareness-and-campus-plantation-drives",
    title: "Environmental Awareness and Plantation Activities for a Greener Tomorrow",
    excerpt:
      "Hands-on gardening, recycling awareness, and stewardship lessons encourage students to care thoughtfully for their surroundings.",
    category: "School Events",
    cover_image: sportsImg,
    alt_text: "Outdoor green campus grounds for environmental learning",
    images: [],
    published_at: "2026-11-08T08:45:00.000Z",
    featured: false,
    author: "Editorial Desk — Sample Feature",
    content: `Environmental stewardship starts with simple, hands-on habits practiced right at school. Plantation activities, classroom recycling projects, and water-conservation reminders help young learners appreciate their connection to the natural world.

## Learning Through Care and Patience
Planting and tending a sapling teaches students responsibility over time. Observing seasonal growth connects classroom science lessons to living ecosystems right outside their window.

## Everyday Eco-Friendly Habits
Small daily actions—reducing paper waste, keeping shared spaces clean, and turning off unused lights—demonstrate that collective care creates meaningful impact.

## Raising Responsible Citizens
By nurturing respect for nature early, schools empower the next generation to approach environmental challenges with awareness, creativity, and practical commitment. *(Sample editorial article for portal preview — replace or edit via Admin Panel.)*`,
  },
];
