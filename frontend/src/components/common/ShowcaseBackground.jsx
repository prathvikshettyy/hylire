import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { mountLithoScene } from '../../pages/showcase/lithoScene';

const ROUTE_PRESETS = {
  '/login': { progress: 0.0, scrollRange: 0.12, offsetX: 0 },
  '/register': { progress: 0.08, scrollRange: 0.18, offsetX: 1.35 },
  '/': { progress: 0.0, scrollRange: 0.28, offsetX: 1.35 },
  '/projects': { progress: 0.5, scrollRange: 0.2, offsetX: 1.35 },
  '/sites': { progress: 0.5, scrollRange: -0.2, offsetX: 1.35 },
  '/calculators': { progress: 0.5, scrollRange: 0.24, offsetX: 1.35 },
  '/tasks': { progress: 1.0, scrollRange: -0.22, offsetX: 1.35 },
  '/documents': { progress: 1.0, scrollRange: -0.18, offsetX: 1.35 },
  '/chat': { progress: 0.96, scrollRange: -0.15, offsetX: 1.35 },
  '/profile': { progress: 0.92, scrollRange: -0.18, offsetX: 1.35 }
};

const getPreset = (pathname) => ROUTE_PRESETS[pathname] || { progress: 0.0, scrollRange: 0.22, offsetX: 1.35 };

const computeScrollFraction = () => {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  if (maxScroll <= 10) return 0;
  return Math.min(1, Math.max(0, window.scrollY / maxScroll));
};

const ShowcaseBackground = () => {
  const { pathname } = useLocation();
  const { theme } = useTheme();
  const wrapRef = useRef(null);
  const ctrlRef = useRef(null);
  const presetRef = useRef(getPreset(pathname));
  const themeRef = useRef(theme);
  const isShowcaseRoute = pathname === '/showcase';

  themeRef.current = theme;
  presetRef.current = getPreset(pathname);

  // Mount a single persistent WebGL scene for all non-showcase routes
  useEffect(() => {
    if (isShowcaseRoute || !wrapRef.current) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const initialPreset = presetRef.current;

    const ctrl = mountLithoScene(wrapRef.current, {
      ambientMode: true,
      reducedMotion: reduced,
      theme: themeRef.current,
      initialProgress: initialPreset.progress,
      initialOffsetX: initialPreset.offsetX
    });
    ctrlRef.current = ctrl;

    const handleScroll = () => {
      const preset = presetRef.current;
      const frac = computeScrollFraction();
      const target = Math.min(1, Math.max(0, preset.progress + frac * preset.scrollRange));
      ctrl.setScrollProgress(target);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      ctrl.dispose();
      ctrlRef.current = null;
    };
  }, [isShowcaseRoute]);

  // Smoothly morph sculpture & horizontal framing on route changes
  useEffect(() => {
    if (isShowcaseRoute || !ctrlRef.current) return;
    const preset = getPreset(pathname);
    const frac = computeScrollFraction();
    ctrlRef.current.setOffsetX(preset.offsetX);
    ctrlRef.current.setScrollProgress(Math.min(1, Math.max(0, preset.progress + frac * preset.scrollRange)));
  }, [pathname, isShowcaseRoute]);

  // Update WebGL palette and blending mode live when switching dark / cream / light themes
  useEffect(() => {
    if (isShowcaseRoute || !ctrlRef.current) return;
    ctrlRef.current.setTheme(theme);
  }, [theme, isShowcaseRoute]);

  if (isShowcaseRoute) return null;

  return <div ref={wrapRef} className="showcase-bg-layer" aria-hidden="true" />;
};

export default ShowcaseBackground;
