const STEPS = [
  {
    number: "01",
    title: "Unduh dan install AUTO",
    description:
      "Ambil versi terbaru dari halaman Version, lalu install aplikasi di ponsel Android.",
  },
  {
    number: "02",
    title: "Hubungkan perangkat OBD-II",
    description:
      "Pasang perangkat OBD-II yang kompatibel pada kendaraan, kemudian hubungkan melalui aplikasi.",
  },
  {
    number: "03",
    title: "Mulai periksa kendaraan",
    description:
      "Pantau data kendaraan secara real-time dan baca kode kerusakan dengan penjelasan yang mudah dipahami.",
  },
] as const;

export function HowToUse() {
  return (
    <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] text-neutral-500">
          HOW TO USE AUTO
        </p>
        <h2 className="mt-4 max-w-md font-serif text-4xl font-normal leading-tight tracking-tight sm:text-5xl">
          Mulai dalam tiga langkah
        </h2>
        <p className="mt-4 max-w-md text-sm leading-6 text-neutral-600 sm:text-base sm:leading-7">
          Hubungkan ponsel dengan kendaraan dan dapatkan informasi yang
          membantu memahami kondisinya.
        </p>
      </div>

      <ol className="border-t border-neutral-900/10">
        {STEPS.map((step) => (
          <li
            key={step.number}
            className="grid grid-cols-[3rem_1fr] gap-4 border-b border-neutral-900/10 py-6 sm:grid-cols-[4rem_1fr] sm:gap-6 sm:py-7"
          >
            <span className="pt-1 font-serif text-2xl text-neutral-300 sm:text-3xl">
              {step.number}
            </span>
            <div>
              <h3 className="font-serif text-2xl font-normal tracking-tight sm:text-3xl">
                {step.title}
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-6 text-neutral-600 sm:text-base sm:leading-7">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
