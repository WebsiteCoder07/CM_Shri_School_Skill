"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { animate, stagger } from "animejs";
import { ArrowRight, BookOpenCheck, Compass, Sparkles } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { useAuth } from "@/lib/auth/AuthContext";
import { SUPABASE_CONFIGURED } from "@/lib/supabase/client";

export function HomeExperience() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const sceneRef = useRef<HTMLElement>(null);
  const [animationFinished, setAnimationFinished] = useState(false);
  const [manualContinue, setManualContinue] = useState(false);

  useEffect(() => {
    const scene = sceneRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let animations: ReturnType<typeof animate>[] = [];

    if (scene && !reduceMotion) {
      animations = [
        animate(scene.querySelectorAll(".home-entrance"), {
          opacity: [0, 1],
          y: [24, 0],
          duration: 820,
          delay: stagger(105, { start: 120 }),
          ease: "out(3)",
        }),
        animate(scene.querySelectorAll(".home-mark"), {
          opacity: [0, 1],
          scale: [0.72, 1],
          rotate: [-8, 0],
          duration: 1080,
          delay: 100,
          ease: "out(4)",
        }),
        animate(scene.querySelectorAll(".home-orbit-spin"), {
          rotate: [0, 360],
          duration: 32000,
          loop: true,
          ease: "linear",
        }),
        animate(scene.querySelectorAll(".home-float"), {
          y: [-7, 7],
          duration: 2400,
          alternate: true,
          loop: true,
          ease: "inOut(2)",
        }),
        animate(scene.querySelectorAll(".home-progress-fill"), {
          scaleX: [0, 1],
          duration: 2050,
          delay: 80,
          ease: "inOut(3)",
        }),
      ];
    }

    const timer = window.setTimeout(() => setAnimationFinished(true), reduceMotion ? 360 : 2150);
    return () => {
      window.clearTimeout(timer);
      animations.forEach(animation => animation.revert());
    };
  }, []);

  useEffect(() => {
    if (!animationFinished && !manualContinue) return;
    if (SUPABASE_CONFIGURED && loading) return;
    router.replace(SUPABASE_CONFIGURED && !user ? "/login" : "/dashboard");
  }, [animationFinished, manualContinue, loading, router, user]);

  function continueToPortal() {
    setManualContinue(true);
    if (!loading || !SUPABASE_CONFIGURED) {
      router.replace(SUPABASE_CONFIGURED && !user ? "/login" : "/dashboard");
    }
  }

  return (
    <main ref={sceneRef} className="home-scene">
      <div aria-hidden="true" className="home-grid" />
      <div aria-hidden="true" className="home-glow home-glow--gold" />
      <div aria-hidden="true" className="home-glow home-glow--red" />
      <div aria-hidden="true" className="home-orbit home-orbit--outer home-orbit-spin"><span /></div>
      <div aria-hidden="true" className="home-orbit home-orbit--inner home-orbit-spin"><span /></div>

      <div className="home-frame">
        <header className="home-header home-entrance">
          <Logo />
          <div className="home-header-status"><span className="home-status-dot" /> SCHOOL PORTAL <span className="home-status-divider" /> SECURE ACCESS</div>
        </header>

        <div className="home-content">
          <section className="home-copy">
            <div className="home-crest home-mark">
              <div className="home-crest-ring"><span className="home-crest-spark"><Sparkles /></span></div>
              <div className="home-logo-tile"><Logo compact /></div>
            </div>
            <p className="home-kicker home-entrance"><span /> CM SHRI SCHOOL <span className="home-kicker-separator">/</span> STUDENT SKILLS PORTAL</p>
            <h1 className="home-title home-entrance">Every learner.<br /><span>A universe</span><br />of potential.</h1>
            <p className="home-description home-entrance">A place to see strengths, celebrate progress, and give every talent room to grow.</p>
            <div className="home-values home-entrance">
              <div><span className="home-value-number">01</span><span>Discover</span></div>
              <i />
              <div><span className="home-value-number">02</span><span>Celebrate</span></div>
              <i />
              <div><span className="home-value-number">03</span><span>Grow</span></div>
            </div>
          </section>

          <section className="home-art" aria-label="A visual welcome to the student skills portal">
            <div className="home-art-orbit home-orbit-spin"><span className="home-orbit-node home-orbit-node--gold" /></div>
            <div className="home-art-orbit home-art-orbit--two home-orbit-spin"><span className="home-orbit-node home-orbit-node--red" /></div>
            <div className="home-journey-card home-float">
              <div className="home-card-overline"><span>YOUR JOURNEY</span><Sparkles /></div>
              <div className="home-card-emblem"><BookOpenCheck /></div>
              <p className="home-card-title">Skills take you<br /><span>somewhere.</span></p>
              <div className="home-card-rule"><span /></div>
              <div className="home-card-footer"><span>CURIOUS MINDS</span><span>BRIGHT FUTURES</span></div>
            </div>
            <div className="home-float-chip home-float-chip--top home-float">
              <span className="home-chip-icon home-chip-icon--gold"><Compass /></span>
              <span><small>THE FIRST STEP</small><strong>Find your spark</strong></span>
            </div>
            <div className="home-float-chip home-float-chip--bottom home-float">
              <span className="home-chip-icon home-chip-icon--red"><Sparkles /></span>
              <span><small>THE POSSIBILITIES</small><strong>Keep growing</strong></span>
            </div>
            <div className="home-art-caption"><span /> A SCHOOL THAT SEES EVERY STRENGTH</div>
          </section>
        </div>

        <footer className="home-footer home-entrance">
          <div className="home-progress"><span className="home-progress-fill" /></div>
          <div className="home-footer-row">
            <span className="home-loading-label"><span className="home-loading-pulse" /> {loading && SUPABASE_CONFIGURED ? "SECURELY CHECKING YOUR ACCESS" : "PREPARING YOUR SCHOOL WORKSPACE"}</span>
            <button type="button" onClick={continueToPortal} className="home-continue">Enter portal <ArrowRight /></button>
            <span className="home-copyright">KNOWLEDGE <b>·</b> PROGRESS <b>·</b> POSSIBILITY</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
