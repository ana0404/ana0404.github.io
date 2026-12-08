import AINewsCalendar from "./AINewsCalendar";
import WipeReveal from "./ui/WipeReveal";

export default function AINews() {
  return (
    <section id="ai-news" className="w-full relative bg-background border-t border-border mt-24 px-6 md:px-12 pt-24">
      <div className="max-w-7xl mx-auto w-full">
        <WipeReveal width="100%" wipeColor="var(--accent-red)">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 border-b border-border pb-4 pr-4">
            <span className="font-mono text-sm tracking-widest text-accent-red shrink-0">06</span>
            <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl uppercase tracking-tighter leading-tight pb-1 break-words max-w-full w-full">
              AI News — Daily Brief
            </h2>
          </div>
        </WipeReveal>
        <p className="font-sans text-sm leading-relaxed text-muted-foreground mt-8 max-w-2xl">
          A daily microblog from Anamika Dashore, AI engineer: the top artificial
          intelligence stories of the day, distilled into a short read with
          sources. Updated every day. For the systems behind the headlines, see{" "}
          <a href="#ai-engineering" className="text-foreground/80 hover:text-accent-red hover:underline underline-offset-4 transition-colors">how production AI is engineered</a>.
        </p>
        <nav aria-label="Explore more of the site" className="flex flex-wrap gap-x-5 gap-y-2 mt-6 font-mono text-[11px] tracking-wide text-muted-foreground">
          <a href="#projects" className="hover:text-accent-red hover:underline underline-offset-4 transition-colors">AI projects →</a>
          <a href="#certifications" className="hover:text-accent-red hover:underline underline-offset-4 transition-colors">Certifications →</a>
          <a href="#contact" className="hover:text-accent-red hover:underline underline-offset-4 transition-colors">Work with Anamika →</a>
        </nav>

        <AINewsCalendar />
      </div>
    </section>
  );
}
