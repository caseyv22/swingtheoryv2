import { useRef, type ReactNode } from "react";
import SEO from "@/components/SEO";
import SectionHead from "@/components/SectionHead";
import { cn } from "@/lib/cn";
import { site } from "@/data/site-config";

// A highlight over a screenshot. x/y/w/h are percentages of the image, so they scale with it.
type Mark = { x: number; y: number; w: number; h: number };
type Shot = { src: string; w: number; h: number; alt: string; marks?: Mark[]; zoom?: boolean };

// Converts a box measured as [left, top, right, bottom] on a reference frame into percentages.
function box(
  [l, t, r, b]: [number, number, number, number],
  [fx, fy, fw, fh]: [number, number, number, number] = [0, 0, 1400, 787],
): Mark {
  return {
    x: ((l - fx) / fw) * 100,
    y: ((t - fy) / fh) * 100,
    w: ((r - l) / fw) * 100,
    h: ((b - t) / fh) * 100,
  };
}

function Picture({ shot }: { shot: Shot }) {
  const marks = shot.marks ?? [];
  const base = `/images/how-to/${shot.src}`;
  return (
    <div className="relative">
      <picture>
        <source srcSet={`${base}.avif`} type="image/avif" />
        <img
          src={`${base}.webp`}
          alt={shot.alt}
          width={shot.w}
          height={shot.h}
          loading="lazy"
          decoding="async"
          className="block w-full h-auto rounded-xl border border-line"
        />
      </picture>
      {marks.map((m, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="absolute rounded-md outline outline-2 sm:outline-[3px] outline-gold shadow-[0_0_0_4px_rgba(4,29,19,0.85),0_0_14px_5px_rgba(200,162,74,0.8)]"
          style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${m.w}%`, height: `${m.h}%` }}
        >
          {marks.length > 1 && (
            <span className="absolute right-full top-1/2 mr-1 -translate-y-1/2 grid h-5 w-5 sm:h-6 sm:w-6 place-items-center rounded-full bg-gold text-green-900 font-disp font-extrabold text-xs sm:text-sm leading-none ring-2 ring-green-900">
              {i + 1}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

// Full screens are small on a phone, so they open larger and can be swiped sideways.
function Screenshot({ shot }: { shot: Shot }) {
  const dialog = useRef<HTMLDialogElement>(null);
  if (!shot.zoom) return <Picture shot={shot} />;
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="block w-full p-0 text-left cursor-zoom-in"
      >
        <Picture shot={shot} />
        <span className="mt-2 block text-sm font-bold text-green-700 underline underline-offset-4">
          Tap to enlarge
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label={shot.alt}
        className="w-[96vw] max-w-[1200px] rounded-2xl bg-green-900 p-3 backdrop:bg-black/80"
      >
        <form method="dialog" className="flex justify-end pb-2">
          <button className="rounded-full bg-gold px-5 py-2 font-disp font-extrabold text-green-900">
            Close
          </button>
        </form>
        <div className="overflow-x-auto">
          <div className="min-w-[900px] px-7 py-1">
            <Picture shot={shot} />
          </div>
        </div>
      </dialog>
    </>
  );
}

type Step = { title: string; body: ReactNode; shot?: Shot };

function StepCards({ steps, className }: { steps: Step[]; className?: string }) {
  return (
    <ol className={cn("grid gap-5 list-none p-0 m-0", className)}>
      {steps.map((step, i) => (
        <li
          key={step.title}
          className={cn(
            "rounded-2xl border border-line bg-paper p-4 sm:p-5",
            // An odd last card in a two-column grid is centred, not left hanging.
            className?.includes("grid-cols-2") && steps.length % 2 === 1 && i === steps.length - 1 && "md:col-span-2 md:w-1/2 md:justify-self-center",
          )}
        >
          <span className="font-disp font-extrabold text-gold-dk text-sm tracking-[0.12em]">
            STEP {i + 1}
          </span>
          <h3 className="font-disp font-extrabold text-green-700 text-2xl mt-1 mb-1">
            {step.title}
          </h3>
          <p className={cn("text-ink m-0", step.shot && "mb-4")}>{step.body}</p>
          {step.shot && <Screenshot shot={step.shot} />}
        </li>
      ))}
    </ol>
  );
}

// An on-screen button name, as it reads in GSPro.
function Tap({ children }: { children: ReactNode }) {
  return <strong className="font-bold text-green-700">{children}</strong>;
}

const full = { w: 1600, h: 900, zoom: true };

const rangeSteps: Step[] = [
  {
    title: "Tap Practice",
    body: (
      <>
        On the main screen, tap <Tap>Practice</Tap>.
      </>
    ),
    shot: {
      ...full,
      src: "main-menu",
      alt: "GSPro main screen with the Practice tile highlighted",
      marks: [box([333, 439, 556, 698])],
    },
  },
  {
    title: "Pick the practice range",
    body: (
      <>
        Tap <Tap>GSPro Practice Range</Tap>.
      </>
    ),
    shot: {
      ...full,
      h: 890,
      src: "range-menu",
      alt: "Practice Range menu with the GSPro Practice Range tile highlighted",
      marks: [box([612, 805, 1026, 1285], [0, 0, 2576, 1433])],
    },
  },
  {
    title: "Start hitting",
    body: "You're on the range. Your shot numbers show on both sides of the screen.",
    shot: { ...full, src: "range", alt: "GSPro driving range with shot data on both sides" },
  },
];

const courseSteps: Step[] = [
  {
    title: "Tap Play",
    body: (
      <>
        On the main screen, tap <Tap>Play</Tap>.
      </>
    ),
    shot: {
      ...full,
      src: "main-menu",
      alt: "GSPro main screen with the Play tile highlighted",
      marks: [box([78, 439, 301, 698])],
    },
  },
  {
    title: "Pick a course",
    body: (
      <>
        Search by name (1), then tap <Tap>Play</Tap> next to the course (2).
      </>
    ),
    shot: {
      src: "find-course",
      zoom: true,
      w: 1600,
      h: 491,
      alt: "Course search with the search bar and a Play button highlighted",
      marks: [box([18, 79, 915, 119], [0, 0, 1400, 430]), box([812, 149, 904, 180], [0, 0, 1400, 430])],
    },
  },
  {
    title: "Add players",
    body: (
      <>
        Pick your name (1). Tap <Tap>+</Tap> to add a friend (2), or{" "}
        <Tap>Create new player</Tap> (3).
      </>
    ),
    shot: {
      ...full,
      src: "players",
      alt: "Round settings Players tab with the name list, add button and Create new player highlighted",
      marks: [box([62, 180, 319, 226]), box([845, 262, 884, 301]), box([306, 729, 552, 772])],
    },
  },
  {
    title: "Set up the match",
    body: (
      <>
        Tap the <Tap>Match</Tap> tab (1). Choose your <Tap>Tee box</Tap> (2), set{" "}
        <Tap>Gimme</Tap> to <Tap>Auto Putt Fixed</Tap> (3), then tap the blue <Tap>Play</Tap>{" "}
        button (4).
      </>
    ),
    shot: {
      ...full,
      src: "match-settings",
      alt: "Round settings Match tab with Tee box, Gimme and the Play button highlighted",
      marks: [
        box([640, 86, 738, 118]),
        box([209, 305, 407, 339]),
        box([209, 432, 407, 467]),
        box([1114, 729, 1360, 773]),
      ],
    },
  },
  {
    title: "Tee off",
    body: "Your name shows at the top left, with the hole map at the bottom right. Time to swing.",
    shot: {
      src: "on-course",
      zoom: true,
      w: 1600,
      h: 898,
      alt: "First tee on a course with player names at the top left and the hole map at the bottom right",
    },
  },
];

const endSteps: Step[] = [
  {
    title: "Open the menu",
    body: "Tap the three lines at the top right of the screen.",
    shot: {
      src: "end-1-menu",
      w: 658,
      h: 493,
      alt: "Top right corner of the screen with the menu button highlighted",
      marks: [box([1352, 20, 1379, 42], [920, 0, 480, 360])],
    },
  },
  {
    title: "Tap End Round",
    body: "It's at the bottom of the Game Menu.",
    shot: {
      src: "end-2-end-round",
      w: 658,
      h: 493,
      alt: "Game Menu with the End Round button highlighted",
      marks: [box([1150, 475, 1381, 526], [920, 220, 480, 360])],
    },
  },
  {
    title: "Tap Confirm",
    body: "Tap Cancel instead if you want to keep playing.",
    shot: {
      src: "end-3-confirm",
      w: 658,
      h: 493,
      alt: "End round confirmation with the Confirm button highlighted",
      marks: [box([556, 437, 684, 474], [460, 255, 480, 360])],
    },
  },
];

const jumpLinks = [
  { href: "#range", label: "Practice range" },
  { href: "#course", label: "Play a course" },
  { href: "#shot", label: "Take your shot" },
  { href: "#end-round", label: "End your round" },
  { href: "#ball-stuck", label: "Ball stuck?" },
];

const shotSteps = [
  { title: "Place", body: "Place the ball in the dark green area." },
  { title: "Wait", body: "Wait for the screen to turn green, or for solid red dots overhead." },
  { title: "Swing", body: "Take your swing." },
];

export default function HowTo() {
  return (
    <>
      <SEO
        title="How to use the golf simulator | Swing Theory, Old Town Pasadena"
        description="Step-by-step guide to the golf simulators at Swing Theory in Old Town Pasadena: start the practice range, play a course, take your shot, and end your round."
        path="/how-to"
      />

      <section className="bg-green-900 text-white">
        <div className="wrap py-14 md:py-20">
          <span className="kicker !text-gold">How to</span>
          <h1 className="text-white font-extrabold mt-4 text-[clamp(2.6rem,8vw,5rem)] leading-[0.95]">
            Use the simulator
          </h1>
          <p className="max-w-[54ch] mt-6 text-[clamp(1.05rem,1.6vw,1.25rem)] text-[#e7e4d8] font-light">
            How to use the golf simulator at Swing Theory in Old Town Pasadena. Choose the practice
            range or a course on the screen, place the ball in the dark green area, wait for the
            screen to turn green, then swing. If anything goes wrong, text{" "}
            <a href={`sms:${site.phone.tel}`} className="text-gold underline underline-offset-4">
              {site.phone.display}
            </a>
            .
          </p>
        </div>
      </section>

      <nav aria-label="On this page" className="border-b border-line bg-paper">
        <div className="wrap">
          <ul className="flex flex-wrap gap-2 py-4 px-0 list-none m-0">
            {jumpLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="inline-flex rounded-full border-2 border-green-700 px-4 py-2 font-disp font-bold text-green-700 text-sm hover:bg-green-700 hover:text-white transition"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <section id="range" className="py-14 md:py-20 scroll-mt-20">
        <div className="wrap">
          <SectionHead title="Practice range" className="!mb-8" />
          <StepCards steps={rangeSteps} className="md:grid-cols-2" />
        </div>
      </section>

      <section id="course" className="py-14 md:py-20 bg-cream scroll-mt-20">
        <div className="wrap">
          <SectionHead title="Play a course" className="!mb-8" />
          <StepCards steps={courseSteps} className="md:grid-cols-2" />
        </div>
      </section>

      <section id="shot" className="py-14 md:py-20 bg-paper scroll-mt-20">
        <div className="wrap">
          <SectionHead title="Take your shot" className="!mb-8" />
          <div className="grid gap-8 md:grid-cols-2 items-start">
            <Screenshot
              shot={{
                src: "ball-placement",
                w: 1200,
                h: 876,
                alt: "Golf ball sitting on the dark green strip of the hitting mat",
              }}
            />
            <StepCards steps={shotSteps} />
          </div>
        </div>
      </section>

      <section id="end-round" className="py-14 md:py-20 scroll-mt-20">
        <div className="wrap">
          <SectionHead
            title="End or leave your round"
            intro="Done, or want to switch between the range and a course? This works on both."
            className="!mb-8"
          />
          <StepCards steps={endSteps} className="md:grid-cols-3" />
        </div>
      </section>

      <section id="ball-stuck" className="py-14 md:py-20 bg-paper scroll-mt-20">
        <div className="wrap grid gap-8 md:grid-cols-2 items-center">
          <div>
            <SectionHead title="Ball stuck?" className="!mb-3" />
            <p className="text-ink m-0">
              If balls get stuck under the screen, gently lift the bottom of the screen to get them.
            </p>
          </div>
          <Screenshot
            shot={{
              src: "ball-stuck",
              w: 1200,
              h: 853,
              alt: "A hand lifting the bottom of the simulator screen to reach golf balls underneath",
            }}
          />
        </div>
      </section>

      <section className="py-14 md:pb-28">
        <div className="wrap">
          <a
            href={`sms:${site.phone.tel}`}
            className="block rounded-full bg-green-700 text-white text-center font-disp font-extrabold px-6 py-5 text-[clamp(1.1rem,3.2vw,1.9rem)] hover:bg-green-600 transition"
          >
            Text {site.phone.display} for any technical issues
          </a>
        </div>
      </section>
    </>
  );
}
