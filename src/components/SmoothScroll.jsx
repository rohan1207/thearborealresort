import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { useLocation } from 'react-router-dom';

// Home is heavy (hero video, slider, parallax); smoothed wheel lags behind input there.
const NATIVE_WHEEL_ROUTES = ['/home', '/services'];

const usesNativeWheel = (pathname) => NATIVE_WHEEL_ROUTES.includes(pathname);

/**
 * Uses Lenis so mouse wheel / trackpad scroll works on all pages.
 * Native-only scroll was failing (all pages stopped scrolling); Lenis handles wheel reliably.
 * Lenis stays mounted everywhere; only wheel smoothing is switched off on heavy routes.
 */
const SmoothScroll = ({ children }) => {
  const location = useLocation();
  const lenisRef = useRef(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 0.8,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: !usesNativeWheel(window.location.pathname),
      wheelMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
      syncTouch: false,
      syncTouchLerp: 0.075,
      lerp: 0.15,
    });

    lenisRef.current = lenis;
    window.lenis = lenis;

    // Lets autoplaying widgets (e.g. ImageSlider) pause while the user scrolls
    let scrollIdleTimer;
    const handleScroll = () => {
      window.isLenisScrolling = true;
      clearTimeout(scrollIdleTimer);
      scrollIdleTimer = setTimeout(() => {
        window.isLenisScrolling = false;
      }, 200);
    };
    lenis.on('scroll', handleScroll);

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(scrollIdleTimer);
      window.isLenisScrolling = false;
      lenis.off('scroll', handleScroll);
      lenis.destroy();
      lenisRef.current = null;
      delete window.lenis;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    lenis.options.smoothWheel = !usesNativeWheel(location.pathname);
    if (lenis.isStopped) lenis.start();
    lenis.scrollTo(0, { immediate: true });
  }, [location.pathname]);

  return <>{children}</>;
};

export default SmoothScroll;
