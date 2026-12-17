import { useCallback, useEffect, useRef, useState } from 'react';
import { ASSETS } from '../config/assets';

/**
 * Persistent Global Audio Manager:
 * - Starts only after YES on Page 1.
 * - Maintains single continuous playback position across all 10 pages.
 * - Smoothly lowers volume on emotional pages (Page 2 moon, Page 5 letter, Page 6 moon, Page 10).
 * - Smoothly ducks volume during Page 7 microphone blow detection.
 * - Pauses cleanly when the Page 10 personal video starts so original video audio plays cleanly.
 */
export function useAudioManager() {
  const audioRef = useRef(null);
  const fadeTimerRef = useRef(null);
  const synthCtxRef = useRef(null);
  const synthGainRef = useRef(null);
  const synthIntervalRef = useRef(null);
  const userPausedRef = useRef(false);
  const hasStartedRef = useRef(false);
  const targetVolumeRef = useRef(0.72);

  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const hasRealSong = ASSETS.audio.exists && Boolean(ASSETS.audio.url);

  const clearFade = () => {
    if (fadeTimerRef.current) {
      window.clearInterval(fadeTimerRef.current);
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!hasRealSong) return undefined;

    const audio = new Audio(ASSETS.audio.url);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = targetVolumeRef.current;
    audioRef.current = audio;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      clearFade();
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.pause();
      audioRef.current = null;
    };
  }, [hasRealSong]);

  useEffect(() => {
    return () => {
      if (synthIntervalRef.current) {
        window.clearInterval(synthIntervalRef.current);
      }
      if (synthCtxRef.current && synthCtxRef.current.state !== 'closed') {
        synthCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const getSynthGainForVolume = (vol) => Math.max(0.005, (vol / 0.72) * 0.08);

  const startAmbientSynth = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!synthCtxRef.current || synthCtxRef.current.state === 'closed') {
        const ctx = new AudioCtx();
        const masterGain = ctx.createGain();
        masterGain.gain.value = getSynthGainForVolume(targetVolumeRef.current);
        masterGain.connect(ctx.destination);
        synthCtxRef.current = ctx;
        synthGainRef.current = masterGain;

        const notes = [261.63, 329.63, 392.0, 493.88, 523.25, 392.0, 329.63, 293.66];
        let step = 0;

        const playChime = () => {
          if (!synthCtxRef.current || synthCtxRef.current.state !== 'running') return;
          const now = synthCtxRef.current.currentTime;
          const osc = synthCtxRef.current.createOscillator();
          const noteGain = synthCtxRef.current.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(notes[step % notes.length], now);
          step += 1;

          noteGain.gain.setValueAtTime(0.0001, now);
          noteGain.gain.exponentialRampToValueAtTime(0.35, now + 0.45);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

          osc.connect(noteGain);
          noteGain.connect(masterGain);

          osc.start(now);
          osc.stop(now + 2.9);
        };

        playChime();
        synthIntervalRef.current = window.setInterval(playChime, 2100);
      }

      if (synthCtxRef.current.state === 'suspended') {
        synthCtxRef.current.resume().catch(() => {});
      }
      if (synthGainRef.current && synthCtxRef.current) {
        synthGainRef.current.gain.setTargetAtTime(
          getSynthGainForVolume(targetVolumeRef.current),
          synthCtxRef.current.currentTime,
          0.35
        );
      }
      setIsPlaying(true);
      setAutoplayBlocked(false);
    } catch {
      setIsPlaying(false);
    }
  }, []);

  const pauseAmbientSynth = useCallback(() => {
    if (synthCtxRef.current && synthCtxRef.current.state === 'running') {
      synthCtxRef.current.suspend().catch(() => {});
    }
    setIsPlaying(false);
  }, []);

  const setVolumeProfile = useCallback(
    (level = 'normal', durationMs = 700) => {
      const nextTarget =
        level === 'ducked' ? 0.1 : level === 'gentle' ? 0.3 : 0.72;
      targetVolumeRef.current = nextTarget;

      if (hasRealSong && audioRef.current) {
        const audio = audioRef.current;
        const startVol = audio.volume;
        if (Math.abs(startVol - nextTarget) < 0.02) {
          audio.volume = nextTarget;
          return;
        }
        clearFade();
        const steps = 14;
        const interval = Math.max(25, Math.round(durationMs / steps));
        let step = 0;
        fadeTimerRef.current = window.setInterval(() => {
          step += 1;
          const progress = step / steps;
          audio.volume = Math.max(
            0,
            Math.min(1, startVol + (nextTarget - startVol) * progress)
          );
          if (step >= steps) {
            clearFade();
            audio.volume = nextTarget;
          }
        }, interval);
      } else if (synthGainRef.current && synthCtxRef.current) {
        synthGainRef.current.gain.setTargetAtTime(
          getSynthGainForVolume(nextTarget),
          synthCtxRef.current.currentTime,
          0.3
        );
      }
    },
    [hasRealSong]
  );

  const startMusic = useCallback(async () => {
    hasStartedRef.current = true;
    userPausedRef.current = false;
    clearFade();

    if (hasRealSong && audioRef.current) {
      if (!audioRef.current.paused) {
        setAutoplayBlocked(false);
        setIsPlaying(true);
        return;
      }
      try {
        audioRef.current.volume = targetVolumeRef.current;
        await audioRef.current.play();
        setAutoplayBlocked(false);
        setIsPlaying(true);
      } catch {
        setAutoplayBlocked(true);
        setIsPlaying(false);
      }
    } else {
      startAmbientSynth();
    }
  }, [hasRealSong, startAmbientSynth]);

  const toggleMusic = useCallback(async () => {
    clearFade();
    if (isPlaying) {
      userPausedRef.current = true;
      if (hasRealSong && audioRef.current) {
        audioRef.current.pause();
      } else {
        pauseAmbientSynth();
      }
      setIsPlaying(false);
    } else {
      userPausedRef.current = false;
      hasStartedRef.current = true;
      if (hasRealSong && audioRef.current) {
        try {
          audioRef.current.volume = targetVolumeRef.current;
          await audioRef.current.play();
          setAutoplayBlocked(false);
          setIsPlaying(true);
        } catch {
          setAutoplayBlocked(true);
        }
      } else {
        startAmbientSynth();
      }
    }
  }, [hasRealSong, isPlaying, pauseAmbientSynth, startAmbientSynth]);

  const fadeOutForVideo = useCallback(
    (durationMs = 0) => {
      clearFade();

      if (hasRealSong && audioRef.current) {
        const audio = audioRef.current;
        if (audio.paused && !isPlaying) return;

        if (durationMs <= 50) {
          audio.pause();
          audio.volume = targetVolumeRef.current;
          setIsPlaying(false);
          return;
        }

        const startVol = audio.volume;
        const steps = 10;
        const stepTime = Math.max(15, Math.round(durationMs / steps));
        let currentStep = 0;

        fadeTimerRef.current = window.setInterval(() => {
          currentStep += 1;
          audio.volume = Math.max(0, startVol * (1 - currentStep / steps));
          if (currentStep >= steps) {
            clearFade();
            audio.pause();
            audio.volume = targetVolumeRef.current;
            setIsPlaying(false);
          }
        }, stepTime);
      } else if (synthGainRef.current && synthCtxRef.current) {
        if (durationMs <= 50) {
          pauseAmbientSynth();
          return;
        }
        synthGainRef.current.gain.setTargetAtTime(0.0001, synthCtxRef.current.currentTime, 0.12);
        fadeTimerRef.current = window.setTimeout(() => {
          pauseAmbientSynth();
        }, durationMs);
      }
    },
    [hasRealSong, isPlaying, pauseAmbientSynth]
  );

  const resumeAfterVideo = useCallback(async () => {
    if (!hasStartedRef.current || userPausedRef.current) return;
    clearFade();

    if (hasRealSong && audioRef.current) {
      const audio = audioRef.current;
      try {
        audio.volume = 0.04;
        await audio.play();
        setIsPlaying(true);
        const target = targetVolumeRef.current;
        let currentStep = 0;
        const steps = 14;
        fadeTimerRef.current = window.setInterval(() => {
          currentStep += 1;
          audio.volume = Math.min(target, 0.04 + ((target - 0.04) * currentStep) / steps);
          if (currentStep >= steps) clearFade();
        }, 50);
      } catch {
        setAutoplayBlocked(true);
      }
    } else {
      startAmbientSynth();
    }
  }, [hasRealSong, startAmbientSynth]);

  return {
    isPlaying,
    autoplayBlocked,
    hasRealSong,
    startMusic,
    toggleMusic,
    setVolumeProfile,
    fadeOutForVideo,
    resumeAfterVideo,
  };
}
