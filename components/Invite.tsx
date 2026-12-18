"use client";

import { useEffect, useRef, useState } from "react";
import type { PublicGuest, RsvpStatus } from "@/lib/db";
import { EVENT } from "@/lib/event";
import Countdown from "./Countdown";
import DressCouple from './DressCouple';
import Sparkle from "./Sparkle";

const SPARK_GLOW = { filter: "drop-shadow(0 0 4px #7FB2FF)" };

function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <div className="kicker">
      <Sparkle size={10} style={SPARK_GLOW} />
      <span>{children}</span>
      <Sparkle size={10} style={SPARK_GLOW} />
    </div>
  );
}

export default function Invite({
  guest,
  onGuestChange,
  onReplay,
  onLogout,
  onVideoSound,
}: {
  guest: PublicGuest;
  onGuestChange: (g: PublicGuest) => void;
  onReplay: () => void;
  onLogout: () => void;
  onVideoSound: (on: boolean) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoOk, setVideoOk] = useState(true);
  const [muted, setMuted] = useState(true);
  const [saving, setSaving] = useState<RsvpStatus | null>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  // Дуугүй autoplay бүх утсан дээр зөвшөөрөгдөнө
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {});
  }, []);

  function toggleSound() {
    const v = videoRef.current;
    if (!v) return;
    const next = !muted;
    v.muted = next;
    setMuted(next);
    onVideoSound(!next);
    if (!next) v.play().catch(() => {});
  }

  async function answer(status: RsvpStatus) {
    if (saving) return;
    setSaving(status);
    setRsvpError(null);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json()) as {
        guest?: PublicGuest;
        error?: string;
      };
      if (!res.ok || !data.guest)
        throw new Error(data.error ?? "Хадгалж чадсангүй");
      onGuestChange(data.guest);
    } catch (e) {
      setRsvpError(
        e instanceof Error
          ? e.message
          : "Хадгалж чадсангүй. Дахин оролдоно уу.",
      );
    } finally {
      setSaving(null);
    }
  }

  return (
    <main className="invite">
      <section className="hero">
        {videoOk ? (
          <video
            ref={videoRef}
            src="/intro.mp4"
            poster="/poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onError={() => setVideoOk(false)}
          />
        ) : (
          <img className="poster" src="/poster.jpg" alt="BODI Night тайз" />
        )}
        <div className="fade" />
        {videoOk && (
          <button
            type="button"
            className="icon-btn"
            style={{ right: 16, top: 16 }}
            onClick={toggleSound}
            aria-label={muted ? "Видеоны дуу асаах" : "Видеоны дуу унтраах"}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M4 9v6h4l5 4V5L8 9H4z" />
              {muted ? (
                <path d="M17 9l4 6M21 9l-4 6" />
              ) : (
                <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
              )}
            </svg>
          </button>
        )}
      </section>

      <section className="section center" style={{ paddingTop: 40 }}>
        <div className="eyebrow">BODI GROUP · HAPPY NEW YEAR 2027</div>
        <p className="greet f-serif">
          Эрхэм хүндэт <em>{guest.name}</em> танаа, {EVENT.greeting}
        </p>
        <p>Хүндэтгэсэн</p>
        <div className="host">{EVENT.host}</div>
      </section>

      <Countdown target={EVENT.startsAt} />

      <section className="section">
        <Kicker>ҮДЭШЛЭГИЙН МЭДЭЭЛЭЛ</Kicker>
                        <div className="info-row">
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#F3DDB0"
            strokeWidth="1.4"
          >
            <rect x="3" y="5" width="18" height="16" />
            <path d="M3 10h18M8 3v4M16 3v4" />
          </svg>
          <div>
            <div className="t">{EVENT.dateText}</div>
          </div>
        </div>

        <div className="info-row">
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#F3DDB0"
            strokeWidth="1.4"
            strokeLinecap="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3.5 2" />
          </svg>
          <div>
            <div className="t">{EVENT.timeText}</div>
          </div>
        </div>
        <div className="info-row">
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#F3DDB0"
            strokeWidth="1.4"
          >
            <path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
            <circle cx="12" cy="9" r="2.5" />
          </svg>
          <div>
            <div className="t">{EVENT.venue}</div>
            <div className="s">{EVENT.address}</div>
            <a href={EVENT.mapUrl} target="_blank" rel="noopener noreferrer">
              ГАЗРЫН ЗУРАГ НЭЭХ →
            </a>
          </div>
        </div>
      </section>
        <DressCouple />
      <section className="dress">
        <div className="tag">DRESS CODE</div>
        <div className="ttl f-deco">
          <Sparkle size={12} style={SPARK_GLOW} />
          <span>{EVENT.dressCode.title}</span>
          <Sparkle size={12} style={SPARK_GLOW} />
        </div>
        {EVENT.dressCode.colors && (
          <div className="c">{EVENT.dressCode.colors}</div>
        )}
      </section>

      {guest.tableNo && (
        <section className="section center">
          <Kicker>ТАНЫ СУУДАЛ</Kicker>
          <div className="seat-num f-deco">
            <span className="w">Ширээ</span>
            <span className="big">{guest.tableNo}</span>
          </div>
        </section>
      )}

      <section className="section" id="rsvp">
        <div className="rsvp-box">
          <div className="rsvp-q"><Kicker>ТА ҮДЭШЛЭГТ ИРЭХ ҮҮ?</Kicker></div>
          <div className="rsvp-btns">
            <button
              type="button"
              className={`rsvp-btn yes ${guest.rsvp === "yes" ? "active" : ""}`}
              onClick={() => answer("yes")}
              disabled={saving !== null}
              aria-pressed={guest.rsvp === "yes"}
            >
              {saving === "yes" ? "…" : "ТИЙМ"}
            </button>
            <button
              type="button"
              className={`rsvp-btn no ${guest.rsvp === "no" ? "active" : ""}`}
              onClick={() => answer("no")}
              disabled={saving !== null}
              aria-pressed={guest.rsvp === "no"}
            >
              {saving === "no" ? "…" : "ҮГҮЙ"}
            </button>
          </div>
          {rsvpError && (
            <div className="form-error" role="alert" style={{ marginTop: 12 }}>
              {rsvpError}
            </div>
          )}
          {!rsvpError && guest.rsvp === "yes" && (
            <div className="rsvp-done" role="status">
              Баярлалаа! Таныг BODI Night-д хүлээж байна ✦
            </div>
          )}
          {!rsvpError && guest.rsvp === "no" && (
            <div className="rsvp-done" role="status">
              Хариу өгсөнд баярлалаа.
            </div>
          )}
        </div>
      </section>

      <footer className="footer">
        <img
          src="/emblem.webp"
          alt=""
          width={44}
          height={43}
          style={{
            display: "block",
            margin: "0 auto 16px",
            filter: "drop-shadow(0 0 10px rgba(127,178,255,.5))",
          }}
        />
        <div className="kicker" style={{ color: "#8494BD" }}>
          <Sparkle size={8} />
          <span style={{ fontSize: 13, letterSpacing: ".3em" }}>
            BODI GROUP · 2027
          </span>
          <Sparkle size={8} />
        </div>
        {EVENT.contact && (
          <div className="small" style={{ marginTop: 14 }}>
            Асуух зүйл байвал: {EVENT.contact}
          </div>
        )}
        <div className="links">
          <button type="button" className="linkish" onClick={onReplay}>
            ↺ Урилгыг дахин нээх
          </button>
          <button type="button" className="linkish" onClick={onLogout}>
            Гарах
          </button>
        </div>
      </footer>
    </main>
  );
}
