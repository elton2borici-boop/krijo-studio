/**
 * Illustrative mini-sites, drawn in CSS at ~360px with 6-13px type.
 *
 * These live apart from any one section because the format picker shows them
 * as worked examples of each structure. They are inventions, not client work,
 * and the copy around them says so.
 *
 * All four share the page's palette — neutral surfaces, one blue accent —
 * rather than each inventing its own. Four unrelated colour schemes sitting
 * inside a page with one made the examples read as clip art. They stay told
 * apart by layout, which is what the picker is asking you to compare.
 */

/* Mock 1 — gastronomi: foto-first, menu e lexueshme, rezervim i dukshëm.
   The old version leaned on a dark chocolate gradient panel that read as mud
   against the light page and dated the whole section. Same restaurant, same
   structure — now a single clay accent on warm paper, with the hero band
   carrying an actual dish rather than a brown rectangle. */
export function GastroPreview() {
  return (
    <div className="flex h-full flex-col bg-[#ffffff] text-[#15181d]">
      <div className="flex items-center justify-between border-b border-[#15181d]/10 px-4 py-2.5">
        <span className="font-serif text-[11px] font-semibold tracking-tight">Bukë &amp; Verë</span>
        <span className="flex items-center gap-2.5 text-[7px] text-[#15181d]/70">
          <span>Menuja</span>
          <span>Historia</span>
          <span className="rounded-[3px] bg-[#1f5fbf] px-1.5 py-0.5 text-white">Rezervo</span>
        </span>
      </div>

      <div className="relative mx-3 mt-2.5 flex h-[70px] shrink-0 items-center gap-2.5 overflow-hidden rounded-[3px] bg-[#eef2f8] px-3">
        <div className="min-w-0 flex-1">
          <span className="font-serif block text-[11.5px] font-semibold leading-tight text-[#15181d]">
            Kuzhinë shqiptare,
            <br />
            me zjarr të ngadaltë.
          </span>
          <span className="mt-1 block text-[7px] text-[#15181d]/70">
            Hapur çdo ditë, nga ora 12 deri në 23
          </span>
        </div>
        {/* Stand-in for the dish photograph that would sit here on a real build. */}
        <div className="grid shrink-0 grid-cols-2 gap-1" aria-hidden>
          <span className="size-[19px] rounded-[2px] bg-[#d8dde5]" />
          <span className="size-[19px] rounded-[2px] bg-[#1f5fbf]/75" />
          <span className="size-[19px] rounded-[2px] bg-[#b9c2ce]" />
          <span className="size-[19px] rounded-[2px] bg-[#e7eaf0]" />
        </div>
      </div>

      <div className="flex-1 px-4 pt-3">
        <div className="flex items-baseline justify-between border-b border-[#15181d]/12 pb-1">
          <span className="text-[8px] font-semibold">Menuja e ditës</span>
          <span className="text-[6.5px] text-[#1f5fbf]">Shiko të plotën →</span>
        </div>
        {[
          ["Tavë kosi me mish qengji", "9.50 €"],
          ["Fërgesë tiranase", "7.00 €"],
          ["Byrek me spinaq, i shtëpisë", "3.50 €"],
        ].map(([dish, price]) => (
          <div key={dish} className="flex items-baseline justify-between py-[3px] text-[7px]">
            <span>{dish}</span>
            <span className="tabular-nums font-semibold text-[#1f5fbf]">{price}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Mock 2 — profesion serioz: tipografi e përmbajtur, shërbime të qarta, takim i lehtë. */
export function LawPreview() {
  return (
    <div className="flex h-full flex-col bg-white text-[#15181d]">
      <div className="flex items-center justify-between border-b border-[#15181d]/12 px-4 py-2.5">
        <span className="font-serif text-[10.5px] font-semibold tracking-tight">
          Avokatura <span className="text-[#1f5fbf]">Arta</span>
        </span>
        <span className="rounded-sm border border-[#15181d]/25 px-1.5 py-0.5 text-[7px]">
          Cakto takim
        </span>
      </div>
      <div className="px-4 pt-3">
        <p className="font-serif text-[15px] font-semibold leading-snug">
          Këshillim i qartë,
          <br />
          pa zhargon ligjor.
        </p>
      </div>
      <div className="mt-3 flex flex-1 flex-col px-4 pb-3">
        {[
          ["E drejta civile", "Pronësi, trashëgimi, dëmshpërblime"],
          ["Kontratat", "Hartim dhe rishikim për biznese"],
          ["E drejta familjare", "Me përkujdes dhe diskrecion"],
          ["Regjistrim biznesi", "NIPT, licenca, përfaqësim"],
        ].map(([t, d]) => (
          <div
            key={t}
            className="grid flex-1 grid-cols-[2fr_3fr] items-center border-t border-[#15181d]/12 text-[7.5px]"
          >
            <span className="font-semibold">{t}</span>
            <span className="text-[#15181d]/70">{d}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Mock 3 — dyqan online: blerje e shpejtë nga telefoni, çmime të dukshme. */
export function ShopPreview() {
  return (
    <div className="flex h-full flex-col bg-white text-[#15181d]">
      <div className="flex items-center justify-between px-4 py-2.5">
        <span className="font-serif text-[10.5px] font-semibold tracking-tight">Atelier № 12</span>
        <span className="flex items-center gap-2 text-[7px] text-[#15181d]/70">
          <span>Koleksioni</span>
          <span className="relative">
            Shporta
            <span className="absolute -right-2 -top-1 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-[#1f5fbf] text-[5px] font-bold text-white">
              2
            </span>
          </span>
        </span>
      </div>
      <div className="grid flex-1 grid-cols-3 gap-1.5 px-4 pb-2">
        {[
          ["Çanta 'Drini'", "45 €", "#e2e5ea"],
          ["Shall leshi", "28 €", "#cbd1da"],
          ["Rrip lëkure", "32 €", "#9aa3b1"],
          ["Portofol 'Mali'", "38 €", "#dadee5"],
          ["Doreza dimri", "24 €", "#b3bac5"],
          ["Çelësmbajtëse", "12 €", "#e8eaee"],
        ].map(([name, price, tone]) => (
          <div key={name} className="flex flex-col">
            <div className="aspect-square rounded-sm" style={{ backgroundColor: tone }} />
            <span className="mt-1 truncate text-[6.5px] font-medium">{name}</span>
            <span className="tabular-nums text-[6.5px] font-semibold text-[#1f5fbf]">{price}</span>
          </div>
        ))}
      </div>
      <div className="mx-4 mb-3 rounded-sm bg-[#15181d] py-1.5 text-center text-[7.5px] font-semibold text-white">
        Bli tani — dërgesa në 24 orë
      </div>
    </div>
  );
}

/* Mock 4 — portfolio vizual: fotografia mban faqen, teksti hapet mënjanë. */
export function StudioPreview() {
  return (
    <div className="flex h-full flex-col bg-[#15181d] text-white">
      <div className="flex items-center justify-between px-4 py-2.5">
        <span className="font-serif text-[10.5px] font-semibold tracking-tight">
          Elira Nushi
        </span>
        <span className="flex items-center gap-2.5 text-[7px] text-white/70">
          <span>Punët</span>
          <span>Rreth meje</span>
          <span className="border-b border-white/40">Kontakt</span>
        </span>
      </div>
      <div className="px-4 pb-1.5">
        <span className="text-[7px] text-white/70">Fotografe në Tiranë</span>
      </div>
      {/* Uneven grid: a portfolio should look composed, not tabulated. */}
      <div className="grid flex-1 grid-cols-3 grid-rows-2 gap-1.5 px-4 pb-3">
        <div className="col-span-2 row-span-2 rounded-sm bg-[#aeb5c0]" />
        <div className="rounded-sm bg-[#d5d9e0]" />
        <div className="rounded-sm bg-[#8a93a1]" />
      </div>
    </div>
  );
}
