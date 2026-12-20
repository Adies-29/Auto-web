import { useEffect, useState } from "react";

/** Menandai section mana yang sedang tampil di tengah layar. */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string>(ids[0] ?? "");

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const updateActiveSection = () => {
      const threshold = window.innerHeight * 0.4;
      let current = elements[0].id;

      for (const element of elements) {
        if (element.getBoundingClientRect().top <= threshold) {
          current = element.id;
        } else {
          break;
        }
      }

      if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2
      ) {
        current = elements[elements.length - 1].id;
      }

      setActive(current);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, [ids]);

  return active;
}
