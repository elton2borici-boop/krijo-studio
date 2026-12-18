import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { EdgeFade } from "@/components/ui/EdgeFade";
import { HeroCreature } from "./HeroCreature";

export function Hero() {
  return (
    <section className="tone-ink relative isolate grid min-h-[clamp(44rem,94svh,62rem)] items-center pt-52 pb-44 lg:pt-44 lg:pb-40">
      <HeroCreature />
      <EdgeFade side="bottom" />

      <Container>
        <div className="hero-copy mx-auto flex w-fit flex-col items-center text-center">
          <h1 className="font-display text-[clamp(2.5rem,11.8vw,4.25rem)] font-extrabold leading-[1.04] tracking-[-0.045em] text-fg min-[900px]:text-[min(7vw,6.5rem)]">
            Krijojmë faqe<br />
            që <span className="text-accent">punojnë.</span>
          </h1>

          <p className="mt-7 max-w-md text-lg leading-relaxed text-balance text-fg/85 sm:text-xl">
            Zhvillim, hosting dhe mirëmbajtje — gjithçka në një vend.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="#kontakt" className="gap-2 px-2.5 min-[375px]:gap-3 min-[375px]:px-4 sm:px-6">
              Nis një projekt
              <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M2 8h12m-5-5 5 5-5 5" />
              </svg>
            </ButtonLink>
            <ButtonLink href="#cmimet" variant="secondary" className="gap-2 bg-transparent px-2.5 min-[375px]:gap-3 min-[375px]:px-4 sm:px-6">
              Shiko çmimet
              <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M8 2v12m-5-5 5 5 5-5" />
              </svg>
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
