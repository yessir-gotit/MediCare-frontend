import { CreditCard, FileText, ShieldCheck } from "lucide-react";
import { WHY_POINTS } from "@/lib/home-data";

const ICONS = {
  ShieldCheck,
  CreditCard,
  FileText,
};

// Three points, matching the homepage narrative: verified, paid, documented.
export function BenefitsList() {
  return (
    <ul className="mt-4 grid gap-3.5 lg:mt-5.5 lg:gap-3.75">
      {WHY_POINTS.slice(0, 3).map((point) => {
        const Icon = ICONS[point.icon] ?? ShieldCheck;
        return (
          <li key={point.title} className="grid grid-cols-[20px_minmax(0,1fr)] items-start gap-3.25 lg:grid-cols-[22px_minmax(0,1fr)] lg:gap-3.75">
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-foreground lg:h-5.5 lg:w-5.5" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground lg:text-[15px]">{point.title}</p>
              <p className="mt-0.5 text-sm leading-[21px] text-muted-foreground lg:text-[15px] lg:leading-[22px]">
                {point.text}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}