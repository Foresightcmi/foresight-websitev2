'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';

const ANTHEM_SRC = '/audio/foresight-anthem.mp3';
const TARGET_VOLUME = 0.20;
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
const GESTURE_EVENTS = ['pointerdown', 'touchstart', 'click', 'keydown'];

function isExcludedRoute(pathname) {
  return Boolean(
    pathname &&
      (pathname.startsWith('/dashboard') ||
        pathname.startsWith('/admin') ||
        pathname.startsWith('/concierge'))
  );
}

export default function BackgroundAudioPlayer() {
  const pathname = usePathname();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [waitingForGesture, setWaitingForGesture] = useState(false);

  const audioRef = useRef(null);
  const pausedByConciergeRef = useRef(false);
  const hasUserStartedRef = useRef(false);
  const wasPlayingBeforeHideRef = useRef(false);
  const fadeTimerRef = useRef(null);
  const cleanupGesturesRef = useRef(null);

  const clearGestureListeners = useCallback(() => {
    if (cleanupGesturesRef.current) {
      cleanupGesturesRef.current();
      cleanupGesturesRef.current = null;
    }
    setWaitingForGesture(false);
  }, []);

  const fadeVolume = useCallback((startVol, endVol, durationMs, onComplete) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (fadeTimerRef.current) {
      clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }

    const steps = 15;
    const stepDuration = durationMs / steps;
    let currentStep = 0;
    audio.volume = Math.max(0, Math.min(1, startVol));

    fadeTimerRef.current = setInterval(() => {
      currentStep++;
      const ratio = currentStep / steps;
      const newVol = startVol + (endVol - startVol) * ratio;
      audio.volume = Math.max(0, Math.min(1, newVol));

      if (currentStep >= steps) {
        clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
        if (onComplete) onComplete();
      }
    }, stepDuration);
  }, []);

  const playAnthem = useCallback(
    ({ allowWhenPaused = false } = {}) => {
      const audio = audioRef.current;
      if (!audio || typeof window === 'undefined') return Promise.resolve(false);
      if (isExcludedRoute(window.location.pathname)) return Promise.resolve(false);
      if (sessionStorage.getItem('foresight_bg_audio_dismissed') === 'true') {
        return Promise.resolve(false);
      }
      if (!allowWhenPaused && sessionStorage.getItem('foresight_bg_audio_paused') === 'true') {
        return Promise.resolve(false);
      }

      if (!audio.src || audio.src === window.location.href) {
        audio.src = ANTHEM_SRC;
      }
      audio.volume = 0.04;

      let playPromise;
      try {
        playPromise = audio.play();
      } catch {
        return Promise.resolve(false);
      }

      if (!playPromise || typeof playPromise.then !== 'function') {
        hasUserStartedRef.current = true;
        pausedByConciergeRef.current = false;
        clearGestureListeners();
        setIsPlaying(true);
        fadeVolume(0.04, TARGET_VOLUME, 450);
        return Promise.resolve(true);
      }

      return playPromise
        .then(() => {
          hasUserStartedRef.current = true;
          pausedByConciergeRef.current = false;
          clearGestureListeners();
          setIsPlaying(true);
          fadeVolume(0.04, TARGET_VOLUME, 450);
          return true;
        })
        .catch(() => false);
    },
    [clearGestureListeners, fadeVolume]
  );

  const armFirstGestureAutoplay = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (cleanupGesturesRef.current) {
      cleanupGesturesRef.current();
      cleanupGesturesRef.current = null;
    }

    const handleFirstGesture = (e) => {
      const target = e && e.target;
      if (
        target &&
        typeof target.closest === 'function' &&
        target.closest('.foresight-bg-music-pill, video, audio, [data-vsl-trigger]')
      ) {
        return;
      }

      const dismissedNow = sessionStorage.getItem('foresight_bg_audio_dismissed') === 'true';
      const pausedNow = sessionStorage.getItem('foresight_bg_audio_paused') === 'true';
      if (dismissedNow || pausedNow || isExcludedRoute(window.location.pathname) || pausedByConciergeRef.current) {
        clearGestureListeners();
        return;
      }

      GESTURE_EVENTS.forEach((evt) => window.removeEventListener(evt, handleFirstGesture, true));
      cleanupGesturesRef.current = null;

      const audio = audioRef.current;
      if (!audio) return;

      if (!audio.src || audio.src === window.location.href) {
        audio.src = ANTHEM_SRC;
      }
      audio.volume = 0.04;

      let playPromise;
      try {
        playPromise = audio.play();
      } catch {
        armFirstGestureAutoplay();
        return;
      }

      if (!playPromise || typeof playPromise.then !== 'function') {
        hasUserStartedRef.current = true;
        pausedByConciergeRef.current = false;
        setWaitingForGesture(false);
        setIsPlaying(true);
        fadeVolume(0.04, TARGET_VOLUME, 450);
        return;
      }

      playPromise
        .then(() => {
          hasUserStartedRef.current = true;
          pausedByConciergeRef.current = false;
          setWaitingForGesture(false);
          setIsPlaying(true);
          fadeVolume(0.04, TARGET_VOLUME, 450);
        })
        .catch(() => {
          const stillActive =
            sessionStorage.getItem('foresight_bg_audio_dismissed') !== 'true' &&
            sessionStorage.getItem('foresight_bg_audio_paused') !== 'true' &&
            !isExcludedRoute(window.location.pathname) &&
            !pausedByConciergeRef.current;
          if (stillActive) {
            armFirstGestureAutoplay();
          } else {
            setWaitingForGesture(false);
          }
        });
    };

    GESTURE_EVENTS.forEach((evt) => {
      window.addEventListener(evt, handleFirstGesture, { passive: true, capture: true });
    });

    cleanupGesturesRef.current = () => {
      GESTURE_EVENTS.forEach((evt) => window.removeEventListener(evt, handleFirstGesture, true));
    };
    setWaitingForGesture(true);
  }, [clearGestureListeners, fadeVolume]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (sessionStorage.getItem('foresight_bg_audio_dismissed') === 'true') {
      setIsDismissed(true);
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    audio.loop = true;
    audio.preload = 'none';

    let cancelled = false;
    let probe = null;

    const isManuallyPaused = sessionStorage.getItem('foresight_bg_audio_paused') === 'true';
    if (!isManuallyPaused && !isExcludedRoute(window.location.pathname)) {
      try {
        probe = new Audio(SILENT_WAV_DATA_URI);
        probe.volume = 0.01;
        const probePromise = probe.play();
        if (probePromise && typeof probePromise.then === 'function') {
          probePromise
            .then(() => {
              if (probe) probe.pause();
              if (
                !cancelled &&
                sessionStorage.getItem('foresight_bg_audio_paused') !== 'true' &&
                sessionStorage.getItem('foresight_bg_audio_dismissed') !== 'true'
              ) {
                playAnthem();
              }
            })
            .catch(() => {
              if (!cancelled) armFirstGestureAutoplay();
            });
        } else {
          if (probe) probe.pause();
          armFirstGestureAutoplay();
        }
      } catch {
        armFirstGestureAutoplay();
      }
    }

    const handlePauseBgMusic = () => {
      clearGestureListeners();
      if (audio && !audio.paused) {
        pausedByConciergeRef.current = true;
        fadeVolume(audio.volume, 0, 120, () => {
          audio.pause();
          setIsPlaying(false);
        });
      }
    };

    const handleResumeBgMusic = () => {
      const isStillPaused = sessionStorage.getItem('foresight_bg_audio_paused') === 'true';
      if (
        hasUserStartedRef.current &&
        pausedByConciergeRef.current &&
        !isStillPaused &&
        !isExcludedRoute(window.location.pathname) &&
        audio &&
        audio.paused &&
        audio.src
      ) {
        pausedByConciergeRef.current = false;
        audio.volume = 0.04;
        audio
          .play()
          .then(() => {
            setIsPlaying(true);
            fadeVolume(0.04, TARGET_VOLUME, 500);
          })
          .catch(() => {});
      } else {
        pausedByConciergeRef.current = false;
      }
    };

    const handleGlobalMediaPlay = (e) => {
      if (!e.target) return;
      if (e.target.tagName === 'VIDEO' || (e.target.tagName === 'AUDIO' && e.target !== audio && e.target !== probe)) {
        clearGestureListeners();
        if (audio && !audio.paused) {
          pausedByConciergeRef.current = true;
          audio.pause();
          setIsPlaying(false);
        }
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (audio && !audio.paused) {
          wasPlayingBeforeHideRef.current = true;
          audio.pause();
          setIsPlaying(false);
        }
      } else if (wasPlayingBeforeHideRef.current) {
        wasPlayingBeforeHideRef.current = false;
        const isPausedNow = sessionStorage.getItem('foresight_bg_audio_paused') === 'true';
        const isDismissedNow = sessionStorage.getItem('foresight_bg_audio_dismissed') === 'true';
        if (
          hasUserStartedRef.current &&
          !isPausedNow &&
          !isDismissedNow &&
          !isExcludedRoute(window.location.pathname) &&
          !pausedByConciergeRef.current &&
          audio.src
        ) {
          audio
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {});
        }
      }
    };

    window.addEventListener('foresight_pause_bg_music', handlePauseBgMusic);
    window.addEventListener('open_foresight_live_consultation', handlePauseBgMusic);
    window.addEventListener('foresight_resume_bg_music', handleResumeBgMusic);
    document.addEventListener('play', handleGlobalMediaPlay, true);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      if (probe) {
        try {
          probe.pause();
        } catch {}
      }
      clearGestureListeners();
      window.removeEventListener('foresight_pause_bg_music', handlePauseBgMusic);
      window.removeEventListener('open_foresight_live_consultation', handlePauseBgMusic);
      window.removeEventListener('foresight_resume_bg_music', handleResumeBgMusic);
      document.removeEventListener('play', handleGlobalMediaPlay, true);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
    };
  }, [armFirstGestureAutoplay, clearGestureListeners, fadeVolume, playAnthem]);

  useEffect(() => {
    const audio = audioRef.current;
    if (isExcludedRoute(pathname)) {
      clearGestureListeners();
      if (audio && !audio.paused) {
        audio.pause();
        setIsPlaying(false);
        pausedByConciergeRef.current = true;
      }
    } else if (hasUserStartedRef.current && pausedByConciergeRef.current) {
      const userPaused = sessionStorage.getItem('foresight_bg_audio_paused') === 'true';
      if (!userPaused && audio && audio.paused && audio.src) {
        pausedByConciergeRef.current = false;
        audio.volume = 0.04;
        audio
          .play()
          .then(() => {
            setIsPlaying(true);
            fadeVolume(0.04, TARGET_VOLUME, 500);
          })
          .catch(() => {});
      }
    }
  }, [pathname, clearGestureListeners, fadeVolume]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    clearGestureListeners();

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      hasUserStartedRef.current = false;
      wasPlayingBeforeHideRef.current = false;
      pausedByConciergeRef.current = false;
      sessionStorage.setItem('foresight_bg_audio_paused', 'true');
    } else {
      sessionStorage.setItem('foresight_bg_audio_paused', 'false');
      playAnthem({ allowWhenPaused: true });
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setIsMuted(audio.muted);
  };

  const handleDismiss = (e) => {
    e.stopPropagation();
    clearGestureListeners();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
    }
    hasUserStartedRef.current = false;
    wasPlayingBeforeHideRef.current = false;
    setIsPlaying(false);
    setIsDismissed(true);
    sessionStorage.setItem('foresight_bg_audio_dismissed', 'true');
    sessionStorage.setItem('foresight_bg_audio_paused', 'true');
  };

  if (isExcludedRoute(pathname) || isDismissed) {
    return null;
  }

  return (
    <>
      <audio
        ref={audioRef}
        loop
        playsInline
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <aside
        className="foresight-bg-music-pill"
        aria-label="Foresight Anthem Audio Player"
        style={{
          position: 'fixed',
          bottom: '24px',
          left: '24px',
          zIndex: 9985,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '2px',
          minHeight: '44px',
          background: 'rgba(15, 23, 42, 0.94)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          border: isPlaying
            ? '1px solid rgba(212, 175, 55, 0.65)'
            : '1px solid rgba(255, 255, 255, 0.16)',
          boxShadow: isPlaying
            ? '0 10px 30px -5px rgba(0, 0, 0, 0.6), 0 0 20px rgba(212, 175, 55, 0.35)'
            : '0 8px 20px -4px rgba(0, 0, 0, 0.45)',
          borderRadius: '9999px',
          padding: '2px 4px 2px 6px',
          color: '#ffffff',
          transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          userSelect: 'none',
          fontFamily: 'inherit',
          fontSize: '0.82rem',
        }}
      >
        <button
          type="button"
          className="bg-music-btn bg-music-btn--main"
          onClick={togglePlay}
          aria-label={
            isPlaying
              ? 'Pause Anthem — Foresight Theme Song'
              : 'Play Anthem — Foresight Theme Song'
          }
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            minHeight: '44px',
            minWidth: '44px',
            padding: '4px 8px 4px 4px',
            background: 'transparent',
            border: 'none',
            borderRadius: '9999px',
            color: 'inherit',
            cursor: 'pointer',
            textAlign: 'left',
            fontFamily: 'inherit',
            fontSize: 'inherit',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: isPlaying
                ? 'linear-gradient(135deg, #d4af37, #f3e5ab)'
                : 'rgba(255, 255, 255, 0.12)',
              color: isPlaying ? '#0f172a' : '#cbd5e1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              transition: 'background 0.2s ease',
            }}
          >
            {isPlaying ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '2px', height: '12px' }}>
                <span className="eq-bar eq-bar-1" />
                <span className="eq-bar eq-bar-2" />
                <span className="eq-bar eq-bar-3" />
              </span>
            ) : (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: '1px' }}>
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </span>

          <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15, paddingRight: '2px' }}>
            <span style={{ fontWeight: 700, fontSize: '0.8rem', color: isPlaying ? '#f8fafc' : '#cbd5e1' }}>
              {isPlaying ? 'Pause Anthem' : 'Play Anthem'}
            </span>
            <span style={{ fontSize: '0.67rem', color: isPlaying ? 'var(--color-gold, #d4af37)' : '#94a3b8' }}>
              {isPlaying
                ? 'Foresight Theme Song'
                : waitingForGesture
                  ? 'Starts on tap · Click to play'
                  : 'Hindsight Is Expensive'}
            </span>
          </span>
        </button>

        {isPlaying && (
          <button
            type="button"
            className="bg-music-btn"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute anthem audio' : 'Mute anthem audio'}
            style={{
              background: 'transparent',
              border: 'none',
              color: isMuted ? '#ef4444' : '#cbd5e1',
              width: '44px',
              height: '44px',
              minWidth: '44px',
              minHeight: '44px',
              padding: 0,
              borderRadius: '50%',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0.9,
              transition: 'opacity 0.2s ease',
            }}
          >
            {isMuted ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
              </svg>
            )}
          </button>
        )}

        <button
          type="button"
          className="bg-music-btn"
          onClick={handleDismiss}
          aria-label="Dismiss music player"
          style={{
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            width: '44px',
            height: '44px',
            minWidth: '44px',
            minHeight: '44px',
            padding: 0,
            borderRadius: '50%',
            cursor: 'pointer',
            fontSize: '1.1rem',
            lineHeight: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: 0.85,
            transition: 'color 0.2s ease',
          }}
        >
          <span aria-hidden="true">&times;</span>
        </button>
      </aside>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            .bg-music-btn:focus-visible {
              outline: 3px solid #d4af37;
              outline-offset: 2px;
            }
            @keyframes eq-jump-1 {
              0%, 100% { height: 3px; }
              50% { height: 11px; }
            }
            @keyframes eq-jump-2 {
              0%, 100% { height: 10px; }
              50% { height: 4px; }
            }
            @keyframes eq-jump-3 {
              0%, 100% { height: 5px; }
              50% { height: 12px; }
            }
            .eq-bar {
              width: 2px;
              background: #0f172a;
              border-radius: 1px;
              display: inline-block;
            }
            .eq-bar-1 { animation: eq-jump-1 0.8s ease-in-out infinite; }
            .eq-bar-2 { animation: eq-jump-2 0.7s ease-in-out infinite; }
            .eq-bar-3 { animation: eq-jump-3 0.9s ease-in-out infinite; }

            @media (prefers-reduced-motion: reduce) {
              .eq-bar { animation: none !important; }
            }

            @media (max-width: 768px) {
              .foresight-bg-music-pill {
                bottom: calc(98px + env(safe-area-inset-bottom, 0px)) !important;
                left: 12px !important;
                min-height: 44px !important;
                padding: 2px 4px 2px 6px !important;
                font-size: 0.75rem !important;
                max-width: calc(100vw - 24px) !important;
              }
              .foresight-bg-music-pill span {
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
              }
            }
          `,
        }}
      />
    </>
  );
}
