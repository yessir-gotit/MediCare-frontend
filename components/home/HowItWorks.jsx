import { BOOKING_STEPS } from "@/lib/home-data";

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-y border-border bg-soft py-9 lg:pt-9.5 lg:pb-13.5"
      aria-labelledby="booking-heading"
    >
      <div className="shell">
        <h2
          id="booking-heading"
          className="display-2 text-foreground text-[2.1rem] leading-[1.06] sm:text-[2.8rem]"
        >
          How booking works
        </h2>

        <ol className="mt-6 grid lg:mt-9.5 lg:grid-cols-3 lg:gap-12">
          {BOOKING_STEPS.map((step) => (
            <li
              key={step.index}
              className="grid grid-cols-[30px_minmax(0,1fr)] gap-x-3 border-t border-border py-3.5 pt-3.5 lg:block lg:py-0 lg:pt-[17px]"
            >
              <p className="row-span-2 pt-1 text-[11px] font-semibold tracking-[0.09em] text-muted-foreground lg:row-span-1 lg:pt-0">
                {step.index}
              </p>
              <h3 className="font-display text-[24px] leading-[1.15] font-semibold tracking-[-0.014em] text-foreground lg:mt-2.75 lg:text-[27px]">
                {step.title}
              </h3>
              <p className="mt-1.5 max-w-[24em] text-sm leading-[21px] text-muted-foreground lg:mt-2 lg:text-[15px] lg:leading-[23px]">
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}