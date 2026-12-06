import Link from "next/link";

export default function SectionHeader({
  title,
  muted,
  linkHref,
  linkLabel = "View all",
  children,
}: {
  title: string;
  // Second half of the heading, shown in a softer tone ("New" + "arrivals").
  muted?: string;
  linkHref?: string;
  linkLabel?: string;
  children?: React.ReactNode;
}) {
  return (
    <div data-reveal className="flex items-center justify-between gap-6 mb-6 md:mb-8">
      <h2 className="font-display font-normal text-[1.75rem] md:text-4xl leading-none tracking-[-0.015em]">
        {title}
        {muted && <span className="text-ink/50"> {muted}</span>}
      </h2>
      <div className="flex items-center gap-3 shrink-0">
        {linkHref && (
          <Link href={linkHref} className="link-sweep pt-[3px] text-sm font-medium text-ink">
            {linkLabel}
          </Link>
        )}
        {children}
      </div>
    </div>
  );
}
