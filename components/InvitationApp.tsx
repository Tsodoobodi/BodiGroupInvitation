'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PublicGuest } from '@/lib/db';
import { OPEN_MS } from '@/lib/event';
import Envelope from './Envelope';
import Gate from './Gate';
import Invite from './Invite';
import ScrollHint from './ScrollHint';
import StarSky from './StarSky';

type Phase = 'gate' | 'opening' | 'invite';

// Хоосон string өгвөл хөгжмийг бүр унтраана
const MUSIC_URL = process.env.NEXT_PUBLIC_MUSIC_URL ?? '/music.mp3';
const MUSIC_TITLE = process.env.NEXT_PUBLIC_MUSIC_TITLE || 'BODI Night · Saxophone';

export default function InvitationApp({ initialGuest }: { initialGuest: PublicGuest | null }) {
  const [guest, setGuest] = useState<PublicGuest | null>(initialGuest);
  // Өмнө нь нэвтэрсэн зочин шууд урилгаа харна
  const [phase, setPhase] = useState<Phase>(initialGuest ? 'invite' : 'gate');
  const [musicOn, setMusicOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      audioRef.current?.pause();
    },
    [],
  );

  /** Admin дээр ширээ, хариу өөрчлөгдсөн бол урилга дээр шууд тусгана */
  const refreshGuest = useCallback(async () => {
    try {
      const res = await fetch('/api/me', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { guest?: PublicGuest };
      if (data.guest) setGuest(data.guest);
    } catch {
      /* сүлжээний алдааг үл тооно: хуучин мэдээлэл харагдсаар байна */
    }
  }, []);

  // Урилга нээгдэх бүрт, мөн хэрэглэгч tab/app руу буцаж ирэхэд шинэчилнэ
  useEffect(() => {
    if (phase !== 'invite') return;
    refreshGuest();
    const onVisible = () => {
      if (document.visibilityState === 'visible') refreshGuest();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [phase, refreshGuest]);

  /** Товч дарах (user gesture) мөчид дуудна — утсан дээр дуутай тоглох нөхцөл */
  const playMusic = useCallback((fromStart: boolean) => {
    if (!MUSIC_URL) return;
    if (!audioRef.current) {
      const a = new Audio(MUSIC_URL);
      a.loop = true;
      a.volume = 0.6;
      audioRef.current = a;
    }
    if (fromStart) audioRef.current.currentTime = 0;
    audioRef.current
      .play()
      .then(() => setMusicOn(true))
      .catch(() => setMusicOn(false));
  }, []);

  const pauseMusic = useCallback(() => {
    audioRef.current?.pause();
    setMusicOn(false);
  }, []);

  const startOpening = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    window.scrollTo(0, 0);
    setPhase('opening');
    timerRef.current = setTimeout(() => setPhase('invite'), OPEN_MS);
  }, []);

  function handleUnlocked(g: PublicGuest) {
    setGuest(g);
    playMusic(true);
    startOpening();
  }

  function handleReplay() {
    playMusic(true);
    startOpening();
  }

  async function handleLogout() {
    await fetch('/api/logout', { method: 'POST' }).catch(() => {});
    pauseMusic();
    if (timerRef.current) clearTimeout(timerRef.current);
    setGuest(null);
    setPhase('gate');
  }

  return (
    <>
      {phase !== 'invite' && <StarSky />}

      {phase === 'gate' && <Gate onUnlocked={handleUnlocked} />}

      {phase === 'opening' && guest && <Envelope name={guest.name} />}

      {phase === 'invite' && guest && <ScrollHint />}

      {phase === 'invite' && guest && (
        <Invite
          guest={guest}
          onGuestChange={setGuest}
          onReplay={handleReplay}
          onLogout={handleLogout}
          onVideoSound={(on) => {
            // Видеоны дуу асахад хөгжмийг түр зогсооно
            if (on) pauseMusic();
          }}
        />
      )}

      {MUSIC_URL && phase !== 'gate' && (
        <button
          type="button"
          className="music-pill"
          onClick={() => (musicOn ? pauseMusic() : playMusic(false))}
          aria-label={musicOn ? 'Хөгжим унтраах' : 'Хөгжим асаах'}
        >
          <span className={`eqbars ${musicOn ? 'on' : ''}`} aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
          <span>{musicOn ? MUSIC_TITLE : '♪ Хөгжим асаах'}</span>
        </button>
      )}
    </>
  );
}