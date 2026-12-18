"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { packages, type INTEREST_IDS, type PackageId } from "@/content/packages";
import { ButtonLink } from "@/components/ui/Button";

type Interest = (typeof INTEREST_IDS)[number];
const recommended = packages.find((p) => p.starred)?.id;

const Selection = createContext<{
  interest?: Interest;
  choose: (id?: Interest) => void;
  sent: boolean;
  confirm: () => void;
} | null>(null);

export function PackageSelection({ children }: { children: ReactNode }) {
  const [interest, setInterest] = useState<Interest | undefined>(recommended);
  const [sent, setSent] = useState(false);

  function choose(id: Interest | undefined = recommended) {
    setInterest(id);
    setSent(false);
  }

  return (
    <Selection.Provider value={{ interest, choose, sent, confirm: () => setSent(true) }}>
      {children}
    </Selection.Provider>
  );
}

export function usePackageSelection() {
  const selection = useContext(Selection);
  if (!selection) throw new Error("Missing PackageSelection provider");
  return selection;
}

export function PackageLink({ id, children }: { id: PackageId; children: ReactNode }) {
  const { choose } = usePackageSelection();
  return (
    <ButtonLink
      href="#kontakt"
      variant={id === recommended ? "primary" : "secondary"}
      className="w-full justify-between px-3"
      onClick={(e) => {
        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) choose(id);
      }}
    >
      {children}
      <span aria-hidden>→</span>
    </ButtonLink>
  );
}
