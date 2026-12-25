import { Button } from "../Button"
import { TRANSPORT_APP_URL } from "../../data/systems"
import { heroFaintTextClass, heroMutedTextClass, heroTextClass, heroTextShadow, type Theme } from "./theme"

export default function HeroContent({ theme }: { theme: Theme }) {
  const shadow = { textShadow: heroTextShadow(theme) }

  return (
    <div className="max-w-xl px-6 pt-[clamp(0.5rem,2dvh,1.25rem)] sm:px-10 sm:pt-[clamp(0.75rem,3dvh,2rem)] md:max-w-2xl lg:max-w-3xl">
      <div className="flex items-center gap-3">
        <span
          style={shadow}
          className={`text-[11px] font-bold uppercase tracking-[0.22em] sm:text-xs ${heroFaintTextClass}`}
        >
          Built for a Moving World
        </span>
        <span className="h-px w-8 bg-white/30" />
      </div>

      <h1
        style={shadow}
        className={`mt-3 text-[clamp(2rem,11vw,2.75rem)] font-bold leading-[0.94] tracking-tight max-[430px]:text-[clamp(1.75rem,9.5vw,2.5rem)] max-[380px]:text-[clamp(1.75rem,9vw,2rem)] sm:text-[clamp(2.25rem,7dvh,4.75rem)] ${heroTextClass}`}
      >
        From Movement
        <br />
        to Management.
        <br />
        <span className="text-brand-500">Without Limits.</span>
      </h1>

      <p style={shadow} className={`mt-3 max-w-md text-base leading-relaxed sm:mt-4 sm:text-lg ${heroMutedTextClass}`}>
        Track vehicles. Manage excavators. Reconcile accounts.
        <br className="hidden sm:block" /> All in one intelligent platform.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-3 sm:mt-6 sm:gap-y-4">
        {/* Get Started opens the platform overview (Transport app landing); its Sign In /
            Launch App come back here to /login and /get-started to pick a system. */}
        <Button href={`${TRANSPORT_APP_URL}/`}>
          Get Started
          <span aria-hidden="true">→</span>
        </Button>
      </div>

      <div className="mt-4 max-w-[13rem] border-t border-white/15 pt-3 sm:mt-5">
        <span
          style={shadow}
          className={`text-[10px] font-bold uppercase leading-relaxed tracking-[0.2em] ${heroFaintTextClass}`}
        >
          Driving a Stronger Tomorrow
        </span>
      </div>
    </div>
  )
}
