"use client";

import { AvatarCircles } from "@/components/magicui/avatar-circles";
import Navbar from "./Navbar";
import { Reveal } from "@/app/components/fints/Reveal";
import { Pill } from "@/app/components/fints/Pill";
import { Button } from "@/app/components/fints/Button";
import { GradientText } from "@/app/components/fints/GradientText";
import { SimulationConsole } from "@/app/components/fints/hero/SimulationConsole";

const avatars = [
  { imageUrl: "https://res.cloudinary.com/dzuaagm1a/image/upload/v1735372630/karanvir_jga0tj.jpg",    profileUrl: "https://www.linkedin.com/in/mr-index-karanvir-chouhan-acams-66ab3a78/" },
  { imageUrl: "https://res.cloudinary.com/dzuaagm1a/image/upload/v1735371846/deepshika_nzikle.jpg",   profileUrl: "https://www.linkedin.com/in/cs-deepshikha-srivastava-49264177/" },
  { imageUrl: "https://res.cloudinary.com/dzuaagm1a/image/upload/v1735372786/sara_vsc52l.jpg",        profileUrl: "https://linkedin.com/in/sara-alsaegh" },
  { imageUrl: "https://res.cloudinary.com/dzuaagm1a/image/upload/v1735322764/profiles/kdkzowuba72xwry4wgij.jpg", profileUrl: "https://www.linkedin.com/in/nagesh-bangera-cams-417b2279/" },
  { imageUrl: "https://res.cloudinary.com/dzuaagm1a/image/upload/v1735373073/vibitha_adma3f.jpg",     profileUrl: "https://www.linkedin.com/in/vibitha-vijayan-9199b12b2/" },
  { imageUrl: "https://res.cloudinary.com/dzuaagm1a/image/upload/v1735372493/aslam_qoi4yu.jpg",       profileUrl: "https://www.linkedin.com/in/mohamed-aslam-28b826276" },
];

const HeroSection = () => {
  return (
    <main className="relative min-h-screen overflow-hidden text-foreground">
      {/* bottom fade only — background comes from page-level layer */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />

      <Navbar />

      <section className="relative z-10 flex min-h-screen items-center pb-16 pt-28 sm:pt-32 lg:pt-28">
        <div className="page-container">
          <div className="grid w-full items-center gap-14 lg:grid-cols-[1fr_1fr] lg:gap-10">

            <div className="max-w-3xl">
              <Reveal>
                <Pill className="mb-6 sm:mb-8">
                  <span className="rounded-full bg-primary/20 px-2 py-0.5 text-caption font-medium text-primary-soft">
                    New
                  </span>
                  AI-assisted simulations for AML teams
                </Pill>
              </Reveal>

              <Reveal delay={0.1}>
                <h1 className="text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl md:text-7xl">
                  Master AML.
                  <br />
                  <GradientText>Train for reality.</GradientText>
                </h1>
              </Reveal>

              <Reveal delay={0.3}>
                <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:leading-8 md:text-lg">
                  Train on realistic cases in a live simulator. Practice transaction monitoring,
                  sanctions screening and KYC, with an AI coach that explains every call you make.
                </p>
              </Reveal>

              <Reveal delay={0.4}>
                <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row">
                  <Button href="/courses" arrow>Explore learning</Button>
                  <Button href="/tool" variant="secondary">Explore FINTS</Button>
                </div>
              </Reveal>

              <Reveal delay={0.6}>
                <div className="mt-10 flex items-center gap-4 sm:mt-14">
                  <AvatarCircles numPeople={99} avatarUrls={avatars} />
                  <div className="h-7 w-px bg-border" />
                  <p className="text-caption text-muted-foreground sm:text-small">
                    Trusted by AML professionals
                  </p>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.35} className="flex justify-center lg:justify-end">
              <SimulationConsole />
            </Reveal>

          </div>
        </div>
      </section>
    </main>
  );
};

export default HeroSection;
