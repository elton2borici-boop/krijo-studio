import Image from "next/image";
import { EdgeFade } from "@/components/ui/EdgeFade";
import { CopyButton } from "@/components/ui/CopyButton";
import { Section } from "@/components/ui/Section";
import { site, addressLine, telHref, whatsappHref } from "@/lib/site";
import { ContactForm } from "./ContactForm";

/** Only the channels that are actually reachable — see src/lib/site.ts. */
function contactDetails() {
  const tel = telHref();
  const whatsapp = whatsappHref();
  const address = addressLine();

  return [
    { term: "Email", value: site.email, href: `mailto:${site.email}` },
    tel && site.phoneDisplay
      ? { term: "Telefon", value: site.phoneDisplay, href: tel }
      : null,
    whatsapp && site.phoneDisplay
      ? { term: "WhatsApp", value: site.phoneDisplay, href: whatsapp }
      : null,
    // Only claim a visitable studio once there is a street to visit — "Tiranë
    // — me takim" alone promises a place without saying where.
    site.street && address
      ? { term: "Studio", value: `${address} — me takim`, href: null }
      : null,
    site.openingHours
      ? { term: "Orari", value: site.openingHours, href: null }
      : null,
  ].filter(
    (d): d is { term: string; value: string; href: string | null } => Boolean(d)
  );
}

export function Contact() {
  const details = contactDetails();
  return (
    <Section
      id="kontakt"
      labelledBy="kontakt-titulli"
      className="isolate"
      background={
        <>
          {/* The café still life, washed back to a texture under the text. */}
          <div aria-hidden className="absolute inset-0 -z-20">
            <Image
              src="/images/kafe.webp"
              alt=""
              fill
              sizes="100vw"
              // Under a page-colour wash, so the default quality is wasted bytes.
              quality={50}
              // Lands the cup in the open space below the contact details.
              className="object-cover object-[center_55%]"
            />
          </div>
          {/* Page-colour wash: solid behind the heading and details, thinning
              below them so the cup shows beside the taller form. Even on
              phones, where the form follows the text. */}
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-page/90 lg:bg-transparent lg:bg-gradient-to-b lg:from-page lg:from-50% lg:to-page/60 lg:to-80%"
          />
          <EdgeFade side="top" />
          <EdgeFade side="bottom" />
        </>
      }
    >
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h2
            id="kontakt-titulli"
            className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-fg sm:text-5xl"
          >
            Le të flasim me një kafe ose me një email
          </h2>

          <p className="mt-6 max-w-md text-lg leading-relaxed text-fg-muted">
            Plotëso formularin ose na shkruaj drejtpërdrejt. Përgjigjemi brenda
            24 orësh, me një propozim falas e pa asnjë angazhim.
          </p>

          <dl className="mt-10 flex flex-col text-sm">
            {details.map((d) => (
              <div
                key={d.term}
                className="grid min-h-14 grid-cols-[3.5rem_1fr] items-center sm:grid-cols-[5rem_1fr] gap-3 border-t border-hairline py-1.5"
              >
                <dt className="text-fg-muted">
                  {d.term}
                </dt>
                <dd className="flex min-w-0 items-center justify-between gap-x-2 text-fg">
                  {d.href ? (
                    <a
                      href={d.href}
                      className="link-underline inline-flex min-h-11 min-w-0 items-center break-all"
                    >
                      {d.value}
                    </a>
                  ) : (
                    d.value
                  )}
                  {d.term === "Email" && (
                    <CopyButton value={d.value} label="adresën e email-it" />
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <ContactForm />
        </div>
      </div>
    </Section>
  );
}
