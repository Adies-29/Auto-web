import { Button } from "@/components/ui/button";
import phoneCenter from "@/assets/img/hp tengah.png";
import phoneLeft from "@/assets/img/hp kiri.png";
import phoneRight from "@/assets/img/hp kanan.png";

interface HeroProps {
  downloadUrl?: string;
}

export function Hero({ downloadUrl }: HeroProps) {
  return (
    <div className="relative flex min-h-[calc(100svh-4.25rem)] flex-col overflow-hidden bg-[#f3f3f3] text-neutral-950">
      <div className="relative z-10 mx-auto w-full max-w-4xl px-5 pt-7 text-center sm:pt-8">
        <h1 className="font-serif text-[clamp(2.25rem,4.2vw,3.75rem)] font-normal leading-[1.08] tracking-[-0.045em]">
          <span className="block">Know Your Car,</span>
          <span className="block">Drive with Confidence</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-neutral-600 sm:text-base sm:leading-7">
          Pahami kondisi mobil dengan diagnosis OBD-II real-time dan solusi
          pintar dalam satu aplikasi.
        </p>

        <div className="mt-6">
          {downloadUrl ? (
            <Button
              render={<a href={downloadUrl} download />}
              nativeButton={false}
              className="h-11 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white shadow-[0_16px_30px_-14px_rgba(0,0,0,0.5)] hover:bg-neutral-800"
            >
              Download App Now
            </Button>
          ) : (
            <Button
              disabled
              className="h-11 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white"
            >
              Download App Now
            </Button>
          )}
        </div>
      </div>

      <div
        role="group"
        aria-label="Preview aplikasi pada ponsel"
        className="relative mx-auto mt-8 flex min-h-84 w-full max-w-5xl flex-1 items-start justify-center gap-2 px-4 sm:mt-10 sm:gap-6"
      >
        {/* Cahaya putih lembut di belakang ponsel tengah */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-112 w-88 -translate-x-1/2 rounded-[3rem] bg-white opacity-80 blur-3xl"
        />

        <img
          src={phoneLeft}
          alt="Tampilan diagnosis AUTO di ponsel"
          className="relative z-0 mt-14 hidden h-104 w-auto max-w-[30vw] origin-bottom-right -rotate-[7deg] shrink-0 object-contain object-top drop-shadow-[0_18px_24px_rgba(0,0,0,0.10)] transition-transform duration-500 ease-out hover:z-10 hover:-translate-y-4 hover:-rotate-[4deg] motion-reduce:transition-none md:block"
        />
        <img
          src={phoneCenter}
          alt="Tampilan utama aplikasi AUTO di ponsel"
          className="relative z-10 h-124 w-auto max-w-[58vw] shrink-0 object-contain object-top drop-shadow-[0_24px_32px_rgba(0,0,0,0.10)] transition-transform duration-500 ease-out hover:z-10 hover:-translate-y-6 motion-reduce:transition-none sm:h-[35rem]"
        />
        <img
          src={phoneRight}
          alt="Tampilan Live Data AUTO di ponsel"
          className="relative z-0 mt-14 hidden h-[26rem] w-auto max-w-[30vw] origin-bottom-left rotate-[7deg] shrink-0 object-contain object-top drop-shadow-[0_18px_24px_rgba(0,0,0,0.10)] transition-transform duration-500 ease-out hover:z-10 hover:-translate-y-4 hover:rotate-[4deg] motion-reduce:transition-none md:block"
        />
      </div>

      {/* Fade bawah: ponsel melebur ke background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-28 bg-gradient-to-b from-transparent via-[#f3f3f3]/70 to-[#f3f3f3] sm:h-32"
      />
    </div>
  );
}