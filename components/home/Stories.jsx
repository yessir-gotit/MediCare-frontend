import Link from "next/link";
import { ArrowRight, Quote, Star } from "lucide-react";
import { loadFeaturedDoctors, loadPatientStories } from "@/lib/home-loaders";
import { Reveal } from "@/components/home/Reveal";

function Stars({ rating }) {
  return (
    <span
      className="flex items-center gap-0.5"
      role="img"
      aria-label={`Rated ${rating} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={
            star <= rating
              ? "h-3.5 w-3.5 fill-primary text-primary"
              : "h-3.5 w-3.5 text-border"
          }
        />
      ))}
    </span>
  );
}

function StoryCard({ story, index }) {
  const initial = (story.patient?.[0] ?? "V").toUpperCase();
  return (
    <Reveal delay={index * 0.08} y={20} className="min-w-0">
      <figure className="flex h-full flex-col rounded-xl border border-border bg-card p-6">
        <Quote className="h-6 w-6 text-primary/40" aria-hidden="true" />
        <blockquote className="mt-4 grow text-[15px] leading-relaxed text-foreground">
          “{story.quote}”
        </blockquote>
        <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent font-display text-sm font-semibold text-accent-foreground">
            {initial}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-foreground">
              {story.patient}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              Saw {story.doctor} · {story.specialization}
            </span>
          </span>
          <span className="ml-auto shrink-0">
            <Stars rating={story.rating} />
          </span>
        </figcaption>
      </figure>
    </Reveal>
  );
}

function StoriesEmpty() {
  return (
    <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center">
      <p className="font-display text-lg font-semibold text-foreground">
        Stories appear after real visits
      </p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        Reviews from completed, paid appointments are published here automatically. Once
        patients start rating their doctors, this wall fills itself.
      </p>
      <Link
        href="/find-doctors"
        className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
      >
        Book the first visit
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

export async function Stories() {
  const featured = await loadFeaturedDoctors(6);
  const stories = await loadPatientStories(featured ?? [], 3);

  return (
    <section className="border-t border-border bg-card/60 py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              Only from completed, paid visits
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Patients, in their own words
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Every quote below is a real review from the database — tied to a completed
              appointment, never anonymous, never edited.
            </p>
          </div>
        </Reveal>

        <div className="mt-10">
          {stories.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-3">
              {stories.map((story, index) => (
                <StoryCard key={story.id} story={story} index={index} />
              ))}
            </div>
          ) : (
            <StoriesEmpty />
          )}
        </div>
      </div>
    </section>
  );
}
