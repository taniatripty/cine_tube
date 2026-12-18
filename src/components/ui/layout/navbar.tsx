"use client"
import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Clapperboard, Menu } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  getCurrentUserAction,
  logOutAction,
} from "@/services/auth.services"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const navigationLinks = [
  { label: "Home", href: "/" },
  { label: "Movies", href: "/movies" },
  { label: "TV Shows", href: "/tv-shows" },
  { label: "Top Rated", href: "/top-rated" },
  { label: "Popular Series", href: "/popular-series" },
  { label: "Newly Added", href: "/newly-added" },
  { label: "Plans", href: "/plans" },
  { label: "About", href: "/about" },
]

type NavbarUser = {
  name: string
  email: string
  role?: string
}

export function NavbarSkeleton() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-slate-950 text-slate-100 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex shrink-0 items-center gap-2 font-semibold tracking-tight text-white">
          <Clapperboard className="size-6 text-red-600" aria-hidden="true" />
          <span className="text-lg">
            Cine<span className="text-red-600">Tube</span>
          </span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="h-9 w-24 animate-pulse rounded-md bg-white/10" />
        </div>
      </div>
    </header>
  )
}

function NavbarContent() {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<NavbarUser | null>(null)
  const [authPending, setAuthPending] = useState(true)

  useEffect(() => {
    let active = true

    getCurrentUserAction()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser)
        }
      })
      .catch((error: unknown) => {
        console.error("Failed to load navbar user:", error)
        if (active) {
          setUser(null)
        }
      })
      .finally(() => {
        if (active) {
          setAuthPending(false)
        }
      })

    return () => {
      active = false
    }
  }, [pathname])

  const handleLogOut = async () => {
    await logOutAction()
    setUser(null)
    router.replace("/")
    router.refresh()
  }

  const dashboardHref =
    user?.role?.toUpperCase() === "ADMIN"
      ? "/admin/dashboard"
      : "/user/dashboard"
  const navLinks = user
    ? [...navigationLinks, { label: "Dashboard", href: dashboardHref }]
    : navigationLinks

  const isLinkActive = (href: string) => {
    return href === "/"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-slate-950 text-slate-100 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 font-semibold tracking-tight text-white"
          aria-label="CineTube home"
        >
          <Clapperboard className="size-6 text-red-600" aria-hidden="true" />
          <span className="text-lg">
            Cine<span className="text-red-600">Tube</span>
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 xl:flex"
        >
          {navLinks.map((link) => {
            const active = isLinkActive(link.href)

            return (
              <Button
                key={link.label}
                variant="ghost"
                className={
                  active
                    ? "bg-red-600/20 text-white hover:bg-red-600/30 hover:text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }
                aria-current={active ? "page" : undefined}
                nativeButton={false}
                render={<Link href={link.href} />}
              >
                {link.label}
              </Button>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {authPending ? (
            <div
              className="hidden h-9 w-40 animate-pulse rounded-md bg-white/10 sm:block"
              aria-hidden="true"
            />
          ) : user ? (
            <div className="hidden items-center gap-3 sm:flex">
              <div className="max-w-40 text-right">
                <p className="truncate text-sm font-medium text-white">
                  {user.name}
                </p>
                <p className="truncate text-xs text-slate-400">
                  {user.email}
                </p>
              </div>
              <form action={handleLogOut}>
                <Button
                  type="submit"
                  variant="outline"
                  className="border-white/20 bg-transparent text-slate-100 hover:bg-white/10 hover:text-white"
                >
                  Log out
                </Button>
              </form>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button
                variant="outline"
                className="border-white/20 bg-transparent text-slate-100 hover:bg-white/10 hover:text-white"
                nativeButton={false}
                render={<Link href="/login" />}
              >
                Sign in
              </Button>
              <Button
                className="bg-red-600 text-white hover:bg-red-500"
                nativeButton={false}
                render={<Link href="/register" />}
              >
                Register
              </Button>
            </div>
          )}

          <Sheet>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-slate-200 hover:bg-white/10 hover:text-white xl:hidden"
                  aria-label="Open navigation menu"
                />
              }
            >
              <Menu aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="right" className="w-80 max-w-[85vw]">
              <SheetHeader>
                <SheetTitle>Explore CineTube</SheetTitle>
              </SheetHeader>
              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-1 px-4"
              >
                {navLinks.map((link) => {
                  const active = isLinkActive(link.href)

                  return (
                    <Button
                      key={link.label}
                      variant="ghost"
                      className={`justify-start ${
                        active
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground"
                      }`}
                      aria-current={active ? "page" : undefined}
                      nativeButton={false}
                      render={<Link href={link.href} />}
                    >
                      {link.label}
                    </Button>
                  )
                })}
                {authPending ? null : user ? (
                  <div className="mt-3 space-y-3 rounded-md border p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                    <form action={handleLogOut}>
                      <Button type="submit" variant="outline" className="w-full">
                        Log out
                      </Button>
                    </form>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-col gap-2">
                    <Button
                      variant="outline"
                      nativeButton={false}
                      render={<Link href="/login" />}
                    >
                      Sign in
                    </Button>
                    <Button
                      nativeButton={false}
                      render={<Link href="/register" />}
                    >
                      Register
                    </Button>
                  </div>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

export default function Navbar() {
  return (
    <Suspense fallback={<NavbarSkeleton />}>
      <NavbarContent />
    </Suspense>
  )
}
