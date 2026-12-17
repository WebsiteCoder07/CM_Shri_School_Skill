"use client";

import { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";
import { ArrowUpRight, BookOpen, Compass, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

export function AuthFrame({ children }: { children: React.ReactNode }) {
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = frameRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ornaments = animate(root.querySelectorAll("[data-auth-orbit]"), {
      rotate: [0, 360],
      duration: 42000,
      loop: true,
      ease: "linear",
    });
    const content = animate(root.querySelectorAll("[data-auth-enter]"), {
      opacity: [0, 1],
      y: [22, 0],
      duration: 760,
      delay: stagger(100, { start: 80 }),
      ease: "out(3)",
    });

    return () => {
      ornaments.revert();
      content.revert();
    };
  }, []);

  return (
    <main ref={frameRef} className="auth-screen">
      <div aria-hidden="true" className="auth-grain" />
      <div aria-hidden="true" className="auth-backdrop-orbit auth-backdrop-orbit--one" data-auth-orbit />
      <div aria-hidden="true" className="auth-backdrop-orbit auth-backdrop-orbit--two" data-auth-orbit />
      <div className="auth-layout">
        <aside className="auth-story">
          <div className="auth-story-top" data-auth-enter>
            <Logo />
            <span className="auth-school-chip"><span /> SCHOOL WORKSPACE</span>
          </div>
          <div className="auth-story-main">
            <p className="auth-overline" data-auth-enter>CM SHRI SCHOOL · STUDENT SKILLS PORTAL</p>
            <h2 data-auth-enter>Make room for<br />every kind of <span>brilliance.</span></h2>
            <p className="auth-story-copy" data-auth-enter>One place to see the strengths, progress and possibility in every student.</p>
            <div className="auth-pillar-list" data-auth-enter>
              <div><span className="auth-pillar-icon"><Compass /></span><span><strong>Discover strengths</strong><small>See talent in every skill area</small></span><ArrowUpRight className="auth-pillar-arrow" /></div>
              <div><span className="auth-pillar-icon auth-pillar-icon--gold"><BookOpen /></span><span><strong>Celebrate progress</strong><small>Keep each achievement in view</small></span><ArrowUpRight className="auth-pillar-arrow" /></div>
              <div><span className="auth-pillar-icon auth-pillar-icon--red"><ShieldCheck /></span><span><strong>Built for school teams</strong><small>Private access for authorised staff</small></span><ArrowUpRight className="auth-pillar-arrow" /></div>
            </div>
          </div>
          <div className="auth-story-footer" data-auth-enter>
            <span className="auth-footer-rule" />
            <span>KNOWLEDGE · GROWTH · POSSIBILITY</span>
            <span className="auth-footer-year">© CM SHRI</span>
          </div>
        </aside>
        <section className="auth-form-zone">
          <div className="auth-form-card" data-auth-enter>
            <div className="auth-mobile-brand"><Logo /></div>
            {children}
          </div>
          <p className="auth-privacy-note" data-auth-enter><ShieldCheck /> Secure school access · Your data stays protected</p>
        </section>
      </div>
    </main>
  );
}
