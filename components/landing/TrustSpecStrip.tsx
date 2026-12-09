import {
  CloudSyncIcon,
  DocumentCheckIcon,
  PageRatioIcon,
  ShieldLockIcon,
} from "./EditorialIcons";

const TRUST_SPECS = [
  {
    title: "SINGLE-COLUMN ATS",
    subtitle: "Zero tables, text boxes, or parser traps",
    Icon: DocumentCheckIcon,
  },
  {
    title: "1-SECOND AUTO-SAVE",
    subtitle: "6 structured sections, reorderable anytime",
    Icon: CloudSyncIcon,
  },
  {
    title: "US LETTER & A4 PDF",
    subtitle: "Shared Inter metrics for true print parity",
    Icon: PageRatioIcon,
  },
  {
    title: "DATA PRESERVED",
    subtitle: "Plan changes never delete your resumes",
    Icon: ShieldLockIcon,
  },
];

export function TrustSpecStrip() {
  return (
    <section
      aria-label="Engineering specifications"
      className="border-y border-[#0E0E0E]/10 bg-[#EFEFEB]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4 lg:gap-6">
          {TRUST_SPECS.map(({ title, subtitle, Icon }) => (
            <div key={title} className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#0E0E0E]/15 bg-[#F7F7F5] text-[#0E0E0E]">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-[11.5px] font-semibold tracking-[0.16em] text-[#0E0E0E] uppercase">
                  {title}
                </h3>
                <p className="mt-1 text-[12px] leading-[1.45] text-[#52524E]">
                  {subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
