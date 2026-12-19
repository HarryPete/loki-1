"use client";

import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/fints.png";
import defaultDP from "@/assets/defaultDP.png";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown, ArrowUpRight, LayoutDashboard, User, LogOut } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useSession, signOut } from "next-auth/react";
import axios from "axios";

import { Button, StatusDot } from "../components/fints";
import { ThemeToggle } from "@/app/components/fints/ThemeToggle";
import { cn } from "@/lib/utils";

const LEVEL_ORDER = ['Fundamentals', 'Intermediate', 'Advanced', 'Expert'];

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

const profileLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profile", label: "Profile", icon: User },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [coursesOpen, setCoursesOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [courseList, setCourseList] = useState([]);
  const profileRef = useRef(null);
  const { data } = useSession();

  useEffect(() => {
    axios.get('/api/course').then(({ data }) => setCourseList(data)).catch(() => {})
  }, [])

  const groupedCourses = courseList.reduce((acc, c) => {
    const key = c.level || 'Other'
    if (!acc[key]) acc[key] = []
    acc[key].push(c)
    return acc
  }, {})
  const courseLevels = [
    ...LEVEL_ORDER.filter(l => groupedCourses[l]),
    ...Object.keys(groupedCourses).filter(l => !LEVEL_ORDER.includes(l))
  ]

  const pathname = usePathname();
  const role = data?.user?.role;
  const loggedIn = role === "user" || role === "admin";
  const firstName = data?.user?.name?.split(" ")[0];
  const imageURL = data?.user?.imageURL;
  const onDashboard = pathname === "/dashboard" || pathname === "/admin/dashboard";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close profile dropdown on outside click
  useEffect(() => {
    if (!profileOpen) return;
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [profileOpen]);

  // lock page scroll while mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  return (
    <>
      <nav
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-all duration-base",
          scrolled ? "border-border bg-background/70 backdrop-blur-xl" : "border-transparent"
        )}
      >
        <div className="page-container">
          <div
            className={cn(
              "flex items-center justify-between transition-all duration-base",
              scrolled ? "h-16 sm:h-[4.5rem]" : "h-20 sm:h-24"
            )}
          >
            <Link href="/" className="shrink-0 rounded outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Image src={logo} alt="FINTS" priority className="h-8 w-auto sm:h-9" />
            </Link>

            {/* desktop nav */}
            <div className="hidden items-center gap-8 md:flex">
              {loggedIn && !onDashboard && <NavLink href="/dashboard">Dashboard</NavLink>}

              <div
                className="relative"
                onMouseEnter={() => setCoursesOpen(true)}
                onMouseLeave={() => setCoursesOpen(false)}
                onFocus={() => setCoursesOpen(true)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setCoursesOpen(false);
                }}
              >
                <button
                  aria-haspopup="menu"
                  aria-expanded={coursesOpen}
                  className="flex items-center gap-1.5 rounded text-small text-muted-foreground outline-none transition hover:text-foreground focus-visible:text-foreground"
                >
                  Courses
                  <ChevronDown
                    size={14}
                    className={cn("transition-transform duration-fast", coursesOpen && "rotate-180 text-primary")}
                  />
                </button>

                <AnimatePresence>
                  {coursesOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-1/2 top-full w-60 -translate-x-1/2 pt-4"
                    >
                      <div className="rounded-card border border-border bg-popover/95 shadow-elevated backdrop-blur-xl" style={{ minWidth: '14rem', maxWidth: '18rem' }}>
                        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent rounded-t-card" />
                        <div className="max-h-[min(70vh,26rem)] overflow-y-auto overscroll-contain p-1.5">
                          {courseLevels.length === 0 ? (
                            <p className="px-3 py-2 text-xs text-muted-foreground">Loading…</p>
                          ) : (
                            courseLevels.map(level => (
                              <div key={level}>
                                <p className="px-3 pb-1 pt-2 text-[0.6rem] font-semibold uppercase tracking-widest text-primary/70">{level}</p>
                                {groupedCourses[level].map(c => (
                                  <CourseLink key={c._id} href={`/courses/${c.id}`} title={c.title} subtitle={`${c.lectures?.length ?? 0} lectures`} />
                                ))}
                              </div>
                            ))
                          )}
                        </div>
                        <div className="border-t border-border p-1.5">
                          <Link
                            href="/courses"
                            className="group flex items-center justify-between rounded-control px-3 py-2 text-xs font-medium text-muted-foreground transition hover:bg-foreground/5 hover:text-primary"
                          >
                            View all courses
                            <ArrowUpRight size={13} className="text-transparent transition group-hover:text-primary" />
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <ThemeToggle />

              {!role ? (
                <Button href="/login" size="sm" arrow>
                  Login
                </Button>
              ) : (
                <div ref={profileRef} className="relative">
                  <button
                    onClick={() => setProfileOpen((v) => !v)}
                    aria-haspopup="menu"
                    aria-expanded={profileOpen}
                    className="flex items-center gap-2.5 rounded-full border border-border bg-foreground/5 py-1.5 pl-1.5 pr-3 text-small text-foreground/80 outline-none transition hover:border-primary/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Image
                      src={imageURL || defaultDP}
                      alt={firstName || "Profile"}
                      width={28}
                      height={28}
                      className="size-7 rounded-full border border-border object-cover object-top"
                    />
                    <StatusDot pulse />
                    {firstName}
                    <ChevronDown
                      size={13}
                      className={cn("transition-transform duration-fast", profileOpen && "rotate-180 text-primary")}
                    />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.97 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 top-full w-52 pt-3"
                      >
                        <div className="overflow-hidden rounded-card border border-border bg-popover/95 p-1.5 shadow-elevated backdrop-blur-xl">
                          <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

                          {/* user info header */}
                          <div className="flex items-center gap-2.5 px-3 py-2.5">
                            <Image
                              src={imageURL || defaultDP}
                              alt={firstName || "Profile"}
                              width={36}
                              height={36}
                              className="size-9 rounded-full border border-border object-cover object-top"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium text-foreground">{data?.user?.name}</p>
                              <p className="truncate text-[0.65rem] text-muted-foreground">{data?.user?.email}</p>
                            </div>
                          </div>

                          <div className="my-1 h-px bg-border" />

                          {profileLinks.filter(l => !(l.href === "/dashboard" && onDashboard)).map(({ href, label, icon: Icon }) => (
                            <Link
                              key={href}
                              href={href}
                              onClick={() => setProfileOpen(false)}
                              className="group flex items-center gap-2.5 rounded-control px-3 py-2 text-small text-muted-foreground outline-none transition hover:bg-foreground/5 hover:text-foreground focus-visible:bg-foreground/5"
                            >
                              <Icon size={14} className="text-primary/70 transition group-hover:text-primary" />
                              {label}
                            </Link>
                          ))}

                          <div className="my-1 h-px bg-border" />

                          <button
                            onClick={() => signOut({ callbackUrl: "/" })}
                            className="group flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-small text-muted-foreground outline-none transition hover:bg-destructive/10 hover:text-destructive focus-visible:bg-destructive/10"
                          >
                            <LogOut size={14} className="transition group-hover:text-destructive" />
                            Sign out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            <button
              onClick={() => setIsOpen(true)}
              className="rounded-control p-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </nav>

      {/* mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] overflow-y-auto bg-background"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-glow-top-right" />

            <div className="relative mx-auto w-[88%]">
              <div className="flex h-20 items-center justify-between sm:h-24">
                <Image src={logo} alt="FINTS" className="h-8 w-auto sm:h-9" />
                <button
                  onClick={() => setIsOpen(false)}
                  className="rounded-control p-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Close menu"
                >
                  <X size={23} />
                </button>
              </div>

              <motion.div
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } } }}
                className="pt-10 sm:pt-14"
              >
                {/* mobile profile section */}
                {loggedIn && (
                  <motion.div variants={item} className="mb-6 flex items-center gap-3 rounded-2xl border border-border bg-foreground/[0.03] p-4">
                    <Image
                      src={imageURL || defaultDP}
                      alt={firstName || "Profile"}
                      width={44}
                      height={44}
                      className="size-11 rounded-full border border-border object-cover object-top"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{data?.user?.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{data?.user?.email}</p>
                    </div>
                    <StatusDot pulse />
                  </motion.div>
                )}

                {loggedIn && !onDashboard && <MobileLink href="/dashboard" label="Dashboard" close={() => setIsOpen(false)} />}
                {loggedIn && <MobileLink href="/profile" label="Profile" close={() => setIsOpen(false)} />}

                <motion.div variants={item} className="border-b border-border">
                  <button
                    onClick={() => setCoursesOpen(!coursesOpen)}
                    aria-expanded={coursesOpen}
                    className="flex w-full items-center justify-between py-5 text-h3 text-foreground"
                  >
                    Courses
                    <ChevronDown size={20} className={cn("text-primary transition-transform", coursesOpen && "rotate-180")} />
                  </button>

                  <AnimatePresence initial={false}>
                    {coursesOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        {courseLevels.map(level => (
                          <div key={level} className="mb-4">
                            <p className="mb-2 text-[0.6rem] font-semibold uppercase tracking-widest text-primary/70">{level}</p>
                            {groupedCourses[level].map(c => (
                              <Link
                                key={c._id}
                                href={`/courses/${c.id}`}
                                onClick={() => setIsOpen(false)}
                                className="mb-3 block border-l border-primary/50 pl-4"
                              >
                                <p className="text-body text-foreground">{c.title}</p>
                                <p className="text-small text-muted-foreground">{c.lectures?.length ?? 0} lectures</p>
                              </Link>
                            ))}
                          </div>
                        ))}
                        <Link
                          href="/courses"
                          onClick={() => setIsOpen(false)}
                          className="mb-4 flex items-center gap-2 text-small font-medium text-primary"
                        >
                          View all courses <ArrowUpRight size={13} />
                        </Link>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                <motion.div variants={item} className="flex items-center justify-between border-b border-border py-5">
                  <span className="text-h3 text-foreground">Theme</span>
                  <ThemeToggle />
                </motion.div>

                {!role && (
                  <motion.div variants={item} className="pt-8">
                    <Button href="/login" size="lg" arrow className="w-full" onClick={() => setIsOpen(false)}>
                      Login
                    </Button>
                  </motion.div>
                )}

                {loggedIn && (
                  <motion.div variants={item} className="pt-6">
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="group flex w-full items-center gap-3 rounded-2xl border border-border bg-foreground/[0.03] px-5 py-4 text-sm text-muted-foreground transition hover:border-destructive/30 hover:bg-destructive/5 hover:text-destructive"
                    >
                      <LogOut size={16} />
                      Sign out
                    </button>
                  </motion.div>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const NavLink = ({ href, children }) => (
  <Link
    href={href}
    className="group relative rounded text-small text-muted-foreground outline-none transition hover:text-foreground focus-visible:text-foreground"
  >
    {children}
    <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-primary transition-transform duration-base group-hover:scale-x-100 group-focus-visible:scale-x-100" />
  </Link>
);

const CourseLink = ({ href, title, subtitle }) => (
  <Link
    href={href}
    className="group flex items-center justify-between rounded-control px-3 py-2.5 outline-none transition hover:bg-foreground/5 focus-visible:bg-foreground/5"
  >
    <div>
      <p className="text-small text-foreground transition group-hover:text-primary-soft">{title}</p>
      <p className="mt-0.5 text-caption text-subtle-foreground">{subtitle}</p>
    </div>
    <ArrowUpRight
      size={15}
      className="text-transparent transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
    />
  </Link>
);

const MobileLink = ({ href, label, close }) => (
  <motion.div variants={item}>
    <Link
      href={href}
      onClick={close}
      className="flex items-center justify-between border-b border-border py-5 text-h3 text-foreground"
    >
      {label}
      <ArrowUpRight size={20} className="text-primary" />
    </Link>
  </motion.div>
);

export default Navbar;
