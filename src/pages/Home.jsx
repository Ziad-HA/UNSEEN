import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import useProducts from "../lib/useProducts";
import { motion, useReducedMotion } from "motion/react";
import ProductCard from "../components/ProductCard";
import ScrollFrames from "../components/ScrollFrames";
import VelocityMarquee from "../components/VelocityMarquee";

const SCROLL_CAPTIONS = [
  { at: 0.02, kicker: "UNSEEN / In rotation", text: "Own the night." },
  { at: 0.36, kicker: "After hours", text: "Every angle." },
  { at: 0.68, kicker: "Heavy fabric", text: "Small runs." },
  { at: 0.92, kicker: "Drop 26", text: "No reruns." },
];
import OrbitGallery from "../components/OrbitGallery";
import TiltLink, { Glare } from "../components/TiltLink";
import { lookbook } from "../data/products";
import usePageMeta from "../lib/usePageMeta";
import DropCountdown from "../components/DropCountdown";
import Reveal from "../components/Reveal";
import RecentlyViewed from "../components/RecentlyViewed";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function shouldUseStaticHero(reduceMotion) {
  if (reduceMotion || typeof navigator === "undefined") return true;

  // On phones, use the existing poster instead of downloading/decoding a large
  // background video. This keeps the hero visually identical but much lighter.
  if (typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches) {
    return true;
  }

  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  return Boolean(connection?.saveData || ["slow-2g", "2g"].includes(connection?.effectiveType));
}

export default function Home() {
  const { products } = useProducts();
  const reduceMotion = useReducedMotion();
  const useStaticHero = shouldUseStaticHero(reduceMotion);
  const reveal = reduceMotion
    ? {}
    : { initial: { opacity: 0, y: 34 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.16 }, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } };
  const featured = products.slice(0, 4);
  const heroRef = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(heroRef);
      const intro = gsap.timeline({ paused: true, defaults: { ease: "power3.out", duration: 0.8 } })
        .fromTo(q(".home-hero-copy > *"), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, stagger: 0.12 });
      const play = () => intro.play();
      // wait for the intro video to finish before revealing the hero text
      if (document.documentElement.classList.contains("nobi-intro-active")) {
        window.addEventListener("nobi-intro-end", play, { once: true });
      } else play();

      gsap.to(q(":scope > img, :scope > video"), {
        yPercent: 10,
        ease: "none",
        scrollTrigger: { trigger: heroRef.current, start: "top top", end: "bottom top", scrub: true },
      });
      return () => window.removeEventListener("nobi-intro-end", play);
    });
  }, { scope: heroRef });
  // Below-hero only: gentle GSAP parallax on the story backdrop and final
  // headline. The hero and its video are deliberately not selected here.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".home-story .split-media img",
        { yPercent: -5, scale: 1.14 },
        { yPercent: 5, scale: 1.14, ease: "none",
          scrollTrigger: { trigger: ".home-story", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".home-final h2",
        { y: 36 },
        { y: 0, ease: "power3.out", duration: 0.9,
          scrollTrigger: { trigger: ".home-final", start: "top 82%", once: true } });
    });
    return () => mm.revert();
  }, []);

  usePageMeta('', undefined, `${import.meta.env.BASE_URL}images/TRAP.jpg`);

  return (
    <>
      <section ref={heroRef} className="hero home-hero video-hero">
        {useStaticHero ? (
          <img
            src={`${import.meta.env.BASE_URL}images/TRAP.jpg`}
            alt="UNSEEN campaign"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        ) : (
          <video
            className="hero-video"
            src={`${import.meta.env.BASE_URL}videos/hero.mp4#t=2`}
            poster={`${import.meta.env.BASE_URL}images/TRAP.jpg`}
            autoPlay
            muted
            onEnded={(event) => {
              event.currentTarget.currentTime = 2;
              event.currentTarget.play().catch(() => {});
            }}
            playsInline
            preload="none"
            aria-hidden="true"
          />
        )}
        <div className="hero-overlay" />
        <div className="hero-copy home-hero-copy">
          <p className="eyebrow">Season 04 · Night Shift</p>
          <h1 aria-label="Stay unseen.">
            <small aria-hidden="true">STAY</small>
            <strong aria-hidden="true">UNSEEN<i>.</i></strong>
          </h1>
          <p className="lede">
            Limited drops. Heavy fabrics. Made for the ones who move after dark.
          </p>
          <div className="hero-actions">
            <Link to="/shop" className="btn btn-primary">Shop drop 26</Link>
            <Link to="/lookbook" className="btn btn-ghost">Explore lookbook</Link>
          </div>
        </div>
        <p className="hero-stamp">UNSEEN / 09</p>
        <span className="hero-bottom-label">UNIFORM FOR THE AFTER HOURS</span>
      </section>

      <motion.section className="section home-products" {...reveal}>
        <div className="section-head">
          <div>
            <p className="eyebrow">01 / The latest selection</p>
            <h2>DROP 26<span>.</span></h2>
          </div>
          <Link to="/shop" className="text-link">View all products ↗</Link>
        </div>
        <div className="product-grid">
          {featured.map((product, index) => (
            <Reveal key={product.id} delay={index * 0.08} y={30}>
              <ProductCard product={product} priority={index === 0} />
            </Reveal>
          ))}
        </div>
      </motion.section>

      <ScrollFrames base="hero-frames" cols={6} count={60} captions={SCROLL_CAPTIONS} />

      <VelocityMarquee />

      <motion.section className="split split-bg home-story" {...reveal}>
        <div className="split-media">
          <img
            src={`${import.meta.env.BASE_URL}images/download.jpg`}
            alt="UNSEEN editorial campaign"
            loading="lazy"
            decoding="async"
          />
          <span className="story-image-label">UNSEEN / EDITORIAL 004</span>
        </div>
        <div className="split-copy">
          <p className="eyebrow">02 / House notes</p>
          <h2>
            BUILT LIKE A NIGHT SHIFT,
            <br />
            NOT A TREND CYCLE<span>.</span>
          </h2>
          <p>
            UNSEEN cuts streetwear for people who actually wear it — late trains,
            wet pavement, rooms that don’t close until four. Every piece is a
            small run. When it’s gone, it’s gone.
          </p>
          <Link to="/about" className="btn btn-primary">Discover UNSEEN</Link>
        </div>
      </motion.section>

      <OrbitGallery
        className="section home-lookbook"
        gridClassName="look-strip"
        head={
          <div className="section-head">
            <div>
              <p className="eyebrow">03 / Captured after dark</p>
              <h2>LOOKBOOK<span>.</span></h2>
            </div>
            <Link to="/lookbook" className="text-link">View full edit ↗</Link>
          </div>
        }
        items={lookbook.slice(0, 4).map((shot, index) => (
          <TiltLink
            key={shot.id}
            to="/lookbook"
            className="look-tile"
            max={11}
            hoverScale={1.05}
            aria-label={`Season ${shot.city} lookbook`}
          >
            <img src={shot.image} alt={`UNSEEN ${shot.city} lookbook`} loading="lazy" decoding="async" />
            <Glare />
            <span className="look-number" aria-hidden="true">0{index + 1}</span>
            <span className="look-city">{shot.city}</span>
          </TiltLink>
        ))}
      />

      <DropCountdown />
      <RecentlyViewed />

      <motion.section className="home-final" {...reveal}>
        <p className="eyebrow">04 / UNSEEN after hours</p>
        <h2>OWN THE NIGHT<span>.</span></h2>
        <p className="home-final-sub">Small runs. Heavy fabric. No reruns promised.</p>
        <Link to="/shop" className="btn btn-primary">Shop the collection</Link>
      </motion.section>
    </>
  );
}
