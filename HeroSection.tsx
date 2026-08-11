import React, { useEffect, useRef, useState } from "react";

/**
 * HeroSection Component
 * 
 * FIXES APPLIED FOR MOBILE VIDEO PLAYBACK:
 * 1. REMOVED `(max-width: 767px)` JS media query that was explicitly unmounting <video> on mobile.
 * 2. Added `playsInline`, `webkit-playsinline="true"`, and `x5-playsinline="true"` attributes.
 * 3. Enforced `video.muted = true` in DOM state via useEffect before calling `play()`.
 * 4. Programmatic `.play()` with async catch fallback to prevent iOS Low Power Mode or Android Data Saver silent failures.
 * 5. Included an optional subtle manual play tap trigger if the browser OS strictly blocks autoplay.
 * 6. Set `pointer-events: none` on the video element so touch scrolling/gestures on mobile pass through cleanly.
 */
export function HeroSection() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [autoplayFailed, setAutoplayFailed] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // 1. Detect user accessibility preference (prefers-reduced-motion)
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(motionQuery.matches);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    motionQuery.addEventListener("change", handleMotionChange);
    return () => motionQuery.removeEventListener("change", handleMotionChange);
  }, []);

  // 2. Programmatic video initialization for Mobile Browsers (iOS Safari, Android Chrome, WebViews)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion) return;

    // Explicitly set DOM properties (Required for iOS Safari & Android WebViews)
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    // Trigger play asynchronously and handle mobile autoplay policy rejections
    const playVideo = async () => {
      try {
        await video.play();
        setAutoplayFailed(false);
      } catch (err) {
        console.warn("Mobile background video autoplay blocked by OS or browser policy:", err);
        setAutoplayFailed(true);
      }
    };

    playVideo();
  }, [prefersReducedMotion]);

  // 3. User manual tap fallback (If iOS Battery Saver or Android Data Saver blocks autoplay)
  const handleManualPlay = () => {
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.play()
        .then(() => setAutoplayFailed(false))
        .catch((err) => console.error("Manual play failed:", err));
    }
  };

  return (
    <section className="hero-section hero-has-video">
      {!prefersReducedMotion ? (
        <>
          <video
            ref={videoRef}
            className="hero-video"
            autoPlay
            muted
            loop
            playsInline
            // @ts-ignore iOS WebKit legacy inline attribute
            webkit-playsinline="true"
            // @ts-ignore Tencent / WeChat WebView inline attribute
            x5-playsinline="true"
            preload="auto"
            poster="/hero-poster.jpg"
            aria-hidden="true"
          >
            {/* Standard MP4 (H.264 + AAC) for maximum mobile compatibility */}
            <source src="/hero-bg.mp4" type="video/mp4; codecs=avc1.42E01E, mp4a.40.2" />
            <source src="/hero-bg.mp4" type="video/mp4" />
          </video>

          {/* Golden glow overlay */}
          <div className="hero-video-gold-overlay" aria-hidden="true" />
        </>
      ) : (
        /* Poster background fallback if user prefers reduced motion */
        <div className="hero-poster-bg" aria-hidden="true" />
      )}

      {/* Dark gradient scrim overlay for text contrast */}
      <div className="hero-scrim" aria-hidden="true" />

      {/* Manual play button if mobile Low Power Mode blocked autoplay */}
      {autoplayFailed && !prefersReducedMotion && (
        <button
          onClick={handleManualPlay}
          className="hero-play-fallback-btn"
          aria-label="Play background video"
          type="button"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
      )}

      {/* Hero Content */}
      <div className="container hero-content">
        <h1 className="reveal">Complete Digital Solutions For Your Business</h1>
        <p className="hero-subline reveal reveal-delay-1">
          Your trusted digital marketing partner — e-commerce, social media, SEO, AI tools, and more under one roof.
        </p>
        <div className="hero-actions reveal reveal-delay-2">
          <a href="/contact" className="btn btn-primary btn-lg">
            Contact Us
          </a>
          <a href="/pricing" className="btn btn-secondary btn-lg">
            View Services
          </a>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
