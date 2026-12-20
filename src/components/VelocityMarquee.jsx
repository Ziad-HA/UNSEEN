import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Scroll Based Velocity marquee (Magic UI pattern, recreated): two rows
// moving in opposite directions; scroll velocity temporarily speeds them
// up and flips direction with scroll direction. Reduced motion = static.
const ROW_A = ["STAY UNSEEN", "DROP 26", "OWN THE NIGHT", "NO RERUNS"];
const ROW_B = ["HEAVY FABRIC", "SMALL RUNS", "AFTER HOURS", "UNSEEN / 09"];

function Row({ items, rowRef, outline }) {
  const loop = [...items, ...items, ...items, ...items];
  return (
    <div className="velocity-row" aria-hidden="true">
      <div className={`velocity-track${outline ? " is-outline" : ""}`} ref={rowRef}>
        {loop.map((item, i) => (
          <span className="velocity-item" key={`${item}-${i}`}>
            {item}
            <i>✳</i>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function VelocityMarquee() {
  const trackA = useRef(null);
  const trackB = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tweens = [
      gsap.fromTo(trackA.current, { xPercent: 0 }, { xPercent: -50, ease: "none", duration: 28, repeat: -1 }),
      gsap.fromTo(trackB.current, { xPercent: -50 }, { xPercent: 0, ease: "none", duration: 34, repeat: -1 }),
    ];
    let proxy = { scale: 1 };
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const velocity = gsap.utils.clamp(-6, 6, self.getVelocity() / -220);
        if (Math.abs(velocity) > Math.abs(proxy.scale)) {
          proxy.scale = velocity;
          gsap.to(proxy, {
            scale: velocity < 0 ? -1 : 1,
            duration: 0.9,
            ease: "power3.out",
            overwrite: true,
            onUpdate: () => tweens.forEach((t) => t.timeScale(proxy.scale)),
          });
        }
      },
    });
    return () => {
      trigger.kill();
      tweens.forEach((t) => t.kill());
    };
  }, []);

  return (
    <section className="velocity-marquee" aria-label="UNSEEN — stay unseen, drop 26, own the night">
      <Row items={ROW_A} rowRef={trackA} />
      <Row items={ROW_B} rowRef={trackB} outline />
    </section>
  );
}
