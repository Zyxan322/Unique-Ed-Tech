import { useState } from "react";
import { ArrowRight, Award, BookOpen, CalendarCheck2, CheckCircle2, GraduationCap, Sparkles, UserCheck } from "lucide-react";
import { AppLink } from "@/components/app-link";
import { SectionReveal, StaggerHeading } from "@/components/section-reveal";
import { TiltCard } from "@/components/tilt-card";
import { Button } from "@/components/ui/button";
import { ResponsiveImage } from "@/components/responsive-image";
import {
  activityCategories,
  dailyActivities,
  facultyDepartments,
  facultyMembers,
  leadershipProfile,
} from "@/lib/faculty-data";
import type { DailyActivity, FacultyMember } from "@/lib/faculty-data";

const objectValue = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const stringValue = (value: unknown, fallback: string) => typeof value === "string" ? value : fallback;
const isFacultyMember = (value: unknown): value is FacultyMember => {
  const member = objectValue(value);
  return ["id", "name", "designation", "specialization", "department", "qualification", "experience"]
    .every((key) => typeof member[key] === "string");
};
const isDailyActivity = (value: unknown): value is DailyActivity => {
  const activity = objectValue(value);
  return ["id", "name", "category", "image", "description", "learningBenefits"]
    .every((key) => typeof activity[key] === "string")
    && Array.isArray(activity["responsibleTeachers"])
    && activity["responsibleTeachers"].every((teacher) => typeof teacher === "string");
};

export function FacultyDirectorySection({ config }: { config?: unknown }) {
  const content = objectValue(config);
  const leadership = isFacultyMember(content["leadership"]) ? content["leadership"] : leadershipProfile;
  const departmentOptions = Array.isArray(content["departments"])
    ? content["departments"].filter((item): item is string => typeof item === "string")
    : [...facultyDepartments];
  const members = Array.isArray(content["members"]) ? content["members"].filter(isFacultyMember) : facultyMembers;
  const [selectedDepartment, setSelectedDepartment] = useState<string>("All Specializations");

  const visibleFaculty =
    selectedDepartment === "All Specializations"
      ? members
      : members.filter((member) => member.department === selectedDepartment);

  return (
    <>
      {/* Verified Leadership */}
      <section className="border-b border-border/70 bg-brand-soft/40 py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionReveal>
            <div className="grid items-center gap-10 rounded-3xl border border-border/80 bg-background/92 p-6 shadow-sm md:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] md:gap-12 md:p-10">
              <div className="mx-auto w-full max-w-xs overflow-hidden rounded-2xl border border-border/70 shadow-md">
                {leadership.photo && (
                  <ResponsiveImage
                    src={leadership.photo}
                    alt={`${leadership.name}, ${leadership.designation}`}
                    width={768}
                    height={960}
                    sizes="(min-width: 768px) 256px, 100vw"
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover object-top"
                  />
                )}
              </div>
              <div>
                <p className="eyebrow">{stringValue(content["leadershipEyebrow"], "Academic Leadership")}</p>
                <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">{leadership.name}</h2>
                <p className="mt-2 text-sm font-semibold text-brand-red">{leadership.designation}</p>
                <p className="mt-5 text-base leading-7 text-muted-foreground">{stringValue(content["leadershipDescription"], "Our educators guide students to build strong academic foundations, explore ideas with confidence, and connect learning with technology, creativity, and character.")}</p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border/70 bg-brand-soft/45 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Specialization</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">{leadership.specialization}</p>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-brand-soft/45 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Campus</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">{stringValue(content["campus"], "DM Chapter G, Magnolia")}</p>
                  </div>
                </div>
              </div>
            </div>
          </SectionReveal>
        </div>
      </section>

      {/* Teaching Staff by Specialization */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <SectionReveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p className="eyebrow">{stringValue(content["directoryEyebrow"], "Teaching Staff Directory")}</p>
                <StaggerHeading text={stringValue(content["directoryHeading"], "Subject Specialists & Educators")} className="section-title" />
                <p className="section-copy">{stringValue(content["directoryDescription"], "Browse our teaching departments by academic specialization. Individual teacher profiles and verified credentials are updated directly with the school office.")}</p>
              </div>
              <Button asChild variant="premium" size="lg" className="shrink-0">
                <AppLink href="/contact">
                  {stringValue(content["directoryCtaText"], "Request full staff list")} <ArrowRight />
                </AppLink>
              </Button>
            </div>
          </SectionReveal>

          {/* Department Filter Tabs */}
          <div
            className="mt-10 flex gap-2 overflow-x-auto pb-3"
            role="tablist"
            aria-label="Filter faculty by subject specialization"
          >
            {departmentOptions.map((department) => (
              <Button
                key={department}
                type="button"
                role="tab"
                aria-selected={selectedDepartment === department}
                variant={selectedDepartment === department ? "premium" : "premiumOutline"}
                size="sm"
                onClick={() => setSelectedDepartment(department)}
                className="shrink-0"
              >
                {department}
              </Button>
            ))}
          </div>

          {/* Faculty Cards Grid */}
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleFaculty.map((member, index) => (
              <SectionReveal key={member.id} delay={(index % 3) * 80}>
                <TiltCard className="flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-background/92 p-6">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-border bg-brand-soft/60 text-primary">
                        {member.photo ? (
                          <ResponsiveImage
                            src={member.photo}
                            alt={member.name}
                            width={56}
                            height={56}
                            sizes="56px"
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <GraduationCap className="size-6" aria-hidden="true" />
                        )}
                      </div>
                      <span className="rounded-full border border-border bg-brand-soft/60 px-3 py-1 text-[11px] font-bold text-primary">
                        {member.department}
                      </span>
                    </div>

                    <h3 className="mt-5 text-xl font-bold text-foreground">{member.name}</h3>
                    <p className="mt-1 text-sm font-semibold text-brand-red">{member.designation}</p>

                    <dl className="mt-5 space-y-3 border-t border-border/70 pt-4 text-sm">
                      <div className="flex items-start gap-2.5">
                        <BookOpen className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Specialization</dt>
                          <dd className="mt-0.5 text-foreground">{member.specialization}</dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <Award className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Qualification</dt>
                          <dd className="mt-0.5 text-muted-foreground">{member.qualification}</dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <CalendarCheck2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Experience</dt>
                          <dd className="mt-0.5 text-muted-foreground">{member.experience}</dd>
                        </div>
                      </div>
                    </dl>
                  </div>

                  {member.isPlaceholder && (
                    <p className="mt-5 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                      Office-verified profile pending update.
                    </p>
                  )}
                </TiltCard>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function DailyActivitiesSection({ config }: { config?: unknown }) {
  const content = objectValue(config);
  const categories = Array.isArray(content["categories"])
    ? content["categories"].filter((item): item is string => typeof item === "string")
    : [...activityCategories];
  const activities = Array.isArray(content["items"]) ? content["items"].filter(isDailyActivity) : dailyActivities;
  const [selectedCategory, setSelectedCategory] = useState<string>(categories[0] ?? "All Activities");

  const visibleActivities =
    selectedCategory === (categories[0] ?? "All Activities")
      ? activities
      : activities.filter((activity) => activity.category === selectedCategory);

  return (
    <section id="daily-activities" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionReveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="eyebrow">{stringValue(content["eyebrow"], "Daily School Life")}</p>
              <StaggerHeading text={stringValue(content["heading"], "Daily Activities & Responsible Teachers")} className="section-title" />
              <p className="section-copy">{stringValue(content["description"], "Structured physical, academic, creative, and character-building activities keep every school day balanced, active, and purposeful.")}</p>
            </div>
            <Button asChild variant="premiumOutline" size="lg" className="shrink-0">
              <AppLink href={stringValue(content["ctaHref"], "/contact")}>
                {stringValue(content["ctaText"], "Confirm schedule with office")} <ArrowRight />
              </AppLink>
            </Button>
          </div>
        </SectionReveal>

        {/* Activity Category Tabs */}
        <div
          className="mt-10 flex gap-2 overflow-x-auto pb-3"
          role="tablist"
          aria-label="Filter daily activities by category"
        >
          {categories.map((category) => (
            <Button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              variant={selectedCategory === category ? "premium" : "premiumOutline"}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              className="shrink-0"
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Activities Grid */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleActivities.map((activity, index) => (
            <SectionReveal key={activity.id} delay={(index % 3) * 80}>
              <TiltCard className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-background/92">
                <div className="card-media relative aspect-[16/10] overflow-hidden">
                  <ResponsiveImage
                    src={activity.image}
                    alt={activity.name}
                    width={1024}
                    height={683}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-primary/90 px-3 py-1 text-[11px] font-bold text-primary-foreground shadow-sm">
                    {activity.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="text-xl font-bold text-foreground">{activity.name}</h3>
                    <p className="mt-2.5 text-sm leading-6 text-muted-foreground">{activity.description}</p>

                    <div className="mt-4 rounded-xl border border-border/70 bg-brand-soft/45 p-3.5">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-red">
                        <Sparkles className="size-3.5" aria-hidden="true" /> {stringValue(content["benefitsLabel"], "Learning Benefits")}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-foreground/85">{activity.learningBenefits}</p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-border/70 pt-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      <UserCheck className="size-3.5 text-primary" aria-hidden="true" /> {stringValue(content["teachersLabel"], "Responsible Teacher(s)")}
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      {activity.responsibleTeachers.map((teacher) => (
                        <li key={teacher} className="flex items-start gap-2 text-xs font-medium text-foreground">
                          <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                          <span>{teacher}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </TiltCard>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
