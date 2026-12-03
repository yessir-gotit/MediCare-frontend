import Image from "next/image";
import { ArrowRight, Search, ShieldCheck } from "lucide-react";

// Static by design: the first fold never waits on the API, so a cold backend
// cannot blank the hero. Search is a plain GET form — it works before hydration.
export function Hero() {
  return (
    <section className="pb-11 pt-9 md:pb-12 md:pt-12" aria-labelledby="hero-title">
      <div className="shell grid items-start gap-7 md:gap-9 lg:grid-cols-[minmax(0,555px)_minmax(0,590px)] lg:justify-between lg:gap-14">
        <div className="pt-1 lg:pt-6">
          <p className="eyebrow">Appointment booking in Bangladesh</p>
          <h1
            id="hero-title"
            className="display-1 mt-3.5 text-[clamp(2.4rem,5vw,4.5rem)] leading-[1.05] text-foreground"
          >
            Find a doctor.
            <em className="mt-[0.02em] block font-medium italic tracking-[-0.005em]">
              Book your visit.
            </em>
          </h1>
          <p className="mt-5 max-w-[25em] text-[17px] leading-[26px] text-muted-foreground">
            Search verified doctors by name or specialty, compare fees, and pick an appointment
            that works for you.
          </p>

          <form
            role="search"
            action="/find-doctors"
            method="get"
            className="mt-6 flex min-h-15 w-full max-w-[555px] flex-col gap-2 rounded-2xl border border-border bg-card p-1.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30 sm:flex-row sm:items-center sm:gap-1.5 sm:rounded-full"
          >
            <label htmlFor="doctor-search" className="sr-only">
              Doctor name or specialty
            </label>
            <span className="flex min-h-12.5 min-w-0 flex-1 items-center gap-3 rounded-xl border border-border bg-card px-3.5 sm:min-h-0 sm:border-0 sm:pl-3 sm:focus-within:ring-0">
              <Search className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <input
                id="doctor-search"
                type="search"
                name="search"
                placeholder="Doctor name or specialty"
                autoComplete="off"
                spellCheck="false"
                className="w-full min-w-0 border-0 bg-transparent py-3 text-[17px] text-foreground outline-none placeholder:text-muted-foreground sm:py-2.5"
              />
            </span>
            <button
              type="submit"
              className="inline-flex min-h-11.5 shrink-0 items-center justify-center gap-2.5 rounded-full bg-primary px-5 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-primary-strong sm:min-h-12"
            >
              Search doctors
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-4 flex items-center gap-2.5 text-sm text-foreground">
            <ShieldCheck className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            Every listed doctor is verified.
          </p>
        </div>

        <figure className="m-0 lg:mt-0">
          <Image
            src="/images/consultation.jpg"
            width={1300}
            height={867}
            priority
            sizes="(max-width: 1024px) 100vw, 590px"
            alt="A doctor and patient talking during a consultation"
            className="h-auto w-full rounded-2xl object-cover object-[50%_46%] sm:aspect-[590/430]"
          />
        </figure>
      </div>
    </section>
  );
}