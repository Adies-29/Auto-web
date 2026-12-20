import type { SyntheticEvent } from "react";

/** Sembunyikan gambar yang gagal dimuat supaya tidak muncul ikon rusak. */
export function hideBrokenImage(e: SyntheticEvent<HTMLImageElement>) {
  e.currentTarget.style.display = "none";
}
