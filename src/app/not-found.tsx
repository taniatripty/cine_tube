
import Link from "next/link"
import {
  ArrowLeft,
  Clapperboard,
  Film,
  Home,
  Search,
  Sparkles,
} from "lucide-react"

import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-[#08090d] px-5 py-20">

      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 size-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-600/10 blur-[130px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#08090d_75%)]" />

        <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:60px_60px]" />
      </div>

      {/* Main content */}
      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center">

        {/* Icon */}
        <div className="mb-8 flex size-20 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 shadow-xl shadow-red-500/5">
          <Clapperboard className="size-9 text-red-500" />
        </div>

        {/* 404 */}
        <h1 className="select-none text-[110px] font-black leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-white/80 to-white/10 sm:text-[160px]">
          404
        </h1>

        {/* Accent */}
        <div className="mt-2 flex items-center gap-2">
          <span className="h-px w-10 bg-red-500/50" />
          <Sparkles className="size-4 text-red-500" />
          <span className="h-px w-10 bg-red-500/50" />
        </div>

        {/* Message */}
        <h2 className="mt-7 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Oops! This Scene Is Missing
        </h2>

        <p className="mt-4 max-w-md text-sm leading-7 text-white/50 sm:text-base">
          Looks like you have wandered off the script. The page you are looking
          for doesnot exist, may have been moved, or is no longer available.
        </p>

        {/* Actions */}
        <div className="mt-9 flex flex-wrap justify-center gap-3">

          <Button
            
            className="h-12 gap-2 rounded-xl bg-red-600 px-6 font-semibold text-white hover:bg-red-500"
          >
            <Link href="/">
              <Home className="size-4" />
              Back to Home
            </Link>
          </Button>

          <Button
            
            variant="outline"
            className="h-12 gap-2 rounded-xl border-white/15 bg-white/5 px-6 text-white hover:bg-white/10 hover:text-white"
          >
            <Link href="/movies">
              <Film className="size-4" />
              Explore Movies
            </Link>
          </Button>

        </div>

        {/* Footer message */}
        <div className="mt-14 flex items-center gap-2 text-xs text-white/30">
          <Search className="size-3.5" />
          <span>Lost in the wrong scene? Let is get you back on track.</span>
        </div>

        {/* Branding */}
        <div className="mt-8 text-xs font-bold uppercase tracking-[0.3em] text-white/20">
          CINE <span className="text-red-500/60">TUBE</span>
        </div>

      </div>
    </main>
  )
}
