import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { SiteChrome } from "@/components/site-chrome";
import { SectionReveal } from "@/components/section-reveal";
import campusImg from "@/assets/hero-campus.webp";
import codingImg from "@/assets/hero-coding.webp";
import creativeImg from "@/assets/hero-creative.webp";
import libraryImg from "@/assets/hero-library.webp";
import mentoringImg from "@/assets/hero-mentoring.webp";
import roboticsImg from "@/assets/hero-robotics.webp";
import sportsImg from "@/assets/hero-sports.webp";
import techClassroomImg from "@/assets/hero-tech-classroom.webp";

export const GALLERY_CATEGORIES = [
  "All",
  "School Events",
  "Academic Activities",
  "Sports",
  "Celebrations",
  "Student Activities",
  "Educational Trips",
  "School Facilities",
  "Annual Functions",
];

type GalleryEntry = {
  id: string;
  title: string;
  description: string;
  category: string;
  image_url: string;
  alt_text: string;
};

const CURATED_SCHOOL_GALLERY: GalleryEntry[] = [
  {
    id: "curated-campus",
    title: "Unique EdTech Campus",
    description: "Our main campus building and welcoming learning environment at DM Chapter G, Magnolia.",
    category: "School Facilities",
    image_url: campusImg,
    alt_text: "Unique EdTech school campus building",
  },
  {
    id: "curated-library",
    title: "School Library & Reading Hall",
    description: "A quiet, well-stocked library supporting independent reading and academic research.",
    category: "School Facilities",
    image_url: libraryImg,
    alt_text: "Students reading in the school library",
  },
  {
    id: "curated-tech-classroom",
    title: "Interactive Digital Classroom",
    description: "Modern smart classrooms equipped for collaborative and technology-assisted learning.",
    category: "Academic Activities",
    image_url: techClassroomImg,
    alt_text: "Students learning in a modern technology classroom",
  },
  {
    id: "curated-coding",
    title: "Computer & Coding Lab",
    description: "Students developing problem-solving and programming skills in guided lab sessions.",
    category: "Academic Activities",
    image_url: codingImg,
    alt_text: "Students working on computers in coding lab",
  },
  {
    id: "curated-robotics",
    title: "Robotics & STEM Workshop",
    description: "Hands-on engineering and robotics projects fostering creativity and teamwork.",
    category: "Student Activities",
    image_url: roboticsImg,
    alt_text: "Students building robotics projects",
  },
  {
    id: "curated-creative",
    title: "Creative Arts & Design",
    description: "Students exploring visual arts, design thinking, and creative expression.",
    category: "Student Activities",
    image_url: creativeImg,
    alt_text: "Students participating in creative arts",
  },
  {
    id: "curated-mentoring",
    title: "Faculty Mentoring & Guidance",
    description: "Dedicated teachers providing personalized academic support and mentorship.",
    category: "Academic Activities",
    image_url: mentoringImg,
    alt_text: "Teacher mentoring students",
  },
  {
    id: "curated-sports",
    title: "Campus Sports & Athletics",
    description: "Physical education, team sports, and healthy competition on the school grounds.",
    category: "Sports",
    image_url: sportsImg,
    alt_text: "Students participating in school sports",
  },
];

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Photo Gallery | Unique EdTech" },
      {
        name: "description",
        content:
          "Explore moments of learning, sports, celebrations, and campus life at Unique EdTech.",
      },
    ],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  const [cmsItems, setCmsItems] = useState<GalleryEntry[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/cms/public/gallery", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setCmsItems(Array.isArray(data) ? data : []))
      .catch(() => setCmsItems([]));
  }, []);

  const allItems = useMemo(() => {
    const seen = new Set<string>();
    const combined: GalleryEntry[] = [];
    for (const item of [...cmsItems, ...CURATED_SCHOOL_GALLERY]) {
      if (!item.image_url || seen.has(item.image_url)) continue;
      seen.add(item.image_url);
      combined.push(item);
    }
    return combined;
  }, [cmsItems]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return allItems;
    return allItems.filter((item) => item.category === selectedCategory);
  }, [allItems, selectedCategory]);

  const activeLightbox = lightboxIndex !== null ? filtered[lightboxIndex] ?? null : null;

  return (
    <SiteChrome>
      <section className="relative overflow-hidden bg-[#171536] pt-28 pb-16 text-white sm:pt-36 sm:pb-20">
        <img
          src={creativeImg}
          alt="Life at Unique EdTech"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="container-page relative z-10 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            Gallery
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Life at Unique EdTech.
          </h1>
          <p className="mt-4 text-base text-slate-200 sm:text-lg">
            Explore moments of learning, collaboration, sports, celebrations, and campus life at DM Chapter G, Magnolia.
          </p>
        </div>
      </section>

      <section className="section-band">
        <div className="container-page space-y-8">
          <div className="flex flex-wrap gap-2">
            {GALLERY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setLightboxIndex(null);
                }}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? "bg-[#1a183b] text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-12 text-center">
              <p className="text-sm text-slate-600">No photos in this category yet.</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item, idx) => (
                <SectionReveal key={item.id}>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                      <img
                        src={item.image_url}
                        alt={item.alt_text || item.title || "School gallery photo"}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                      <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-slate-900 opacity-0 shadow-sm transition group-hover:opacity-100">
                        <Expand className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="p-4">
                      <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        {item.category}
                      </span>
                      {item.title && (
                        <h3 className="mt-2 font-display text-base font-bold text-slate-900">
                          {item.title}
                        </h3>
                      )}
                      {item.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </button>
                </SectionReveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {activeLightbox && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-3xl bg-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close lightbox"
              className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/60 text-white transition hover:bg-black/80"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative flex max-h-[72vh] items-center justify-center bg-black">
              <img
                src={activeLightbox.image_url}
                alt={activeLightbox.alt_text || activeLightbox.title}
                className="max-h-[72vh] w-auto object-contain"
              />
              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex - 1 + filtered.length) % filtered.length)
                    }
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 grid h-10 w-10 place-items-center rounded-full bg-black/60 text-white transition hover:bg-black/80"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % filtered.length)}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 grid h-10 w-10 place-items-center rounded-full bg-black/60 text-white transition hover:bg-black/80"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-5 text-white">
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">
                {activeLightbox.category}
              </span>
              {activeLightbox.title && (
                <h3 className="mt-2 font-display text-lg font-bold">{activeLightbox.title}</h3>
              )}
              {activeLightbox.description && (
                <p className="mt-1 text-sm text-slate-300">{activeLightbox.description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </SiteChrome>
  );
}
