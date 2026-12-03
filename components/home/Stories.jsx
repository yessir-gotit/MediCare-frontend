import Link from "next/link";
import { Quote, Star } from "lucide-react";
import { loadFeaturedDoctors, loadPatientStories, loadPublicStats } from "@/lib/home-loaders";
import { STAT_ROWS } from "@/lib/home-data";
import { BenefitsList } from "@/components/home/BenefitsList";
import { Reveal } from "@/components/home/Reveal";

function Stars({ rating }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={
            star <= rating
              ? "h-3.5 w-3.5 fill-primary text-primary"
              : "h-3.5 w-3.5 text-border"
          }
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

async function Activity() {
  const stats = await loadPublicStats();

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,471px)_minmax(0,1fr)] lg:gap-6">
      <div>
        <h2
          id="activity-heading"
          className="display-2 text-foreground text-[2.1rem] leading-[1.06] sm:text-[2.4rem]"
        >
          Platform activity
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {stats
            ? "Live counts from the platform."
            : "Live counts are unavailable while the backend is offline."}
        </p>
      </div>

      <ul className="grid grid-cols-2 gap-y-5 lg:mt-0.5 lg:grid-cols-4 lg:gap-y-0">
        {STAT_ROWS.map(({ key, label }, index) => {
          const value = stats ? stats[key] : null;
          return (
            <li
              key={key}
              className={"border-border lg:border-l lg:py-1 lg:pl-5" + (index % 2 === 1 ? " max-lg:pl-5" : "")}
            >
              <p className="font-display text-[2rem] leading-[1.1] font-medium tracking-[-0.02em] text-foreground tabular-nums">
                {value === null || value === undefined ? "—" : value.toLocaleString("en-US")}
              </p>
              <p className="mt-2 text-[13px] text-muted-foreground lg:mt-3 lg:text-sm">{label}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function StoriesEmpty() {
  return (
    <div className="mt-4 rounded-xl border border-dashed border-border px-5 py-8">
      <p className="font-display text-lg font-semibold text-foreground">
        Stories appear after real visits
      </p>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        Reviews from completed, paid appointments are published here automatically.
      </p>
      <Link
        href="/find-doctors"
        className="mt-4 inline-flex h-10 items-center rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-soft"
      >
        Book the first visit
      </Link>
    </div>
  );
}

async function PatientStories() {
  const featured = await loadFeaturedDoctors(6);
  const stories = await loadPatientStories(featured ?? [], 1);
  const story = stories[0];

  return (
    <div>
      <h2 id="stories-heading" className="display-2 text-foreground text-[1.8rem] leading-[1.15] sm:text-[2.6rem]">
        Patient stories
      </h2>

      {story ? (
        <figure className="mt-4 rounded-xl border border-border bg-soft px-4.5 py-4 pb-3.5">
          <p className="text-[11px] font-semibold tracking-[0.11em] text-foreground uppercase">
            Verified patient review
          </p>
          <blockquote className="mt-3">
            <p className="font-display text-[19px] leading-[1.35] tracking-[-0.008em] italic text-foreground sm:text-[25px] sm:leading-[1.28]">
              “{story.quote}”
            </p>
          </blockquote>
          <figcaption className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted-foreground sm:text-sm">
            <span className="font-medium text-foreground">{story.patient}</span>
            <span aria-hidden="true">·</span>
            <span>
              Saw {story.doctor} · {story.specialization}
            </span>
            <span className="ml-auto">
              <Stars rating={story.rating} />
            </span>
          </figcaption>
        </figure>
      ) : (
        <StoriesEmpty />
      )}
    </div>
  );
}

export function Stories() {
  return (
    <section className="py-8.5 lg:py-13.5" aria-labelledby="activity-heading">
      <div className="shell">
        <Activity />
        <hr className="mt-7 border-0 border-t border-border lg:mt-9.5" />
        <div className="mt-8 grid gap-7 lg:mt-10.5 lg:grid-cols-2 lg:gap-17">
          <PatientStories />
          <div>
            <h2 className="display-2 text-foreground text-[1.8rem] leading-[1.15] sm:text-[2.6rem]">
              Why MediCare Connect?
            </h2>
            <BenefitsList />
          </div>
        </div>
      </div>
    </section>
  );
}