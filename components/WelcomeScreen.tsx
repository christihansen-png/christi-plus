"use client";

import Link from "next/link";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

type Phase = "flying" | "landed" | "done";
type Star = { top: number; left: number; size: number; delay: number; duration: number };

// The logo is drawn right here in one SVG so the butterfly knows exactly
// where the "C" and the "+" are.
const VIEW_W = 800;
const VIEW_H = 420;
const BASELINE = 250;
const WORD_SIZE = 110;
const PLUS_SIZE = 120;
const GAP = 12;
const FLIGHT_MS = 5500;

function easeInOutSine(t: number) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

export default function WelcomeScreen() {
  const wordRef = useRef<SVGTextElement>(null);
  const plusRef = useRef<SVGTextElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const flyerRef = useRef<SVGGElement>(null);
  const frameRef = useRef<number | null>(null);
  const logoRef = useRef<SVGSVGElement>(null);
  const signUpRef = useRef<HTMLDivElement>(null);
  const signInRef = useRef<HTMLDivElement>(null);
  const rocketRef = useRef<HTMLDivElement>(null);

  const [wordX, setWordX] = useState(0);
  const [plusX, setPlusX] = useState(0);
  const [measured, setMeasured] = useState(false);
  const [flightPath, setFlightPath] = useState("");
  const [phase, setPhase] = useState<Phase>("flying");
  const [stars, setStars] = useState<Star[]>([]);
  const [launch, setLaunch] = useState<{ signUp: ShipVars; signIn: ShipVars; rocket: ShipVars } | null>(null);

  // 1. Sprinkle stars across the sky (made after load so server and browser match)
  useEffect(() => {
    setStars(
      Array.from({ length: 90 }, () => ({
        top: Math.random() * 100,
        left: Math.random() * 100,
        size: Math.random() * 2 + 1,
        delay: Math.random() * 4,
        duration: Math.random() * 3 + 2,
      }))
    );
  }, []);

  // 2. Measure "Christi" and "+" so the logo sits in the middle
  useLayoutEffect(() => {
    const word = wordRef.current;
    const plus = plusRef.current;
    if (!word || !plus) return;
    const wordWidth = word.getComputedTextLength();
    const plusWidth = plus.getComputedTextLength();
    const start = (VIEW_W - (wordWidth + GAP + plusWidth)) / 2;
    setWordX(start);
    setPlusX(start + wordWidth + GAP);
    setMeasured(true);
  }, []);

  // 3. Draw the flight path: up from the bottom, a full circle around the "C",
  //    then up and over to land on top of the "+"
  useLayoutEffect(() => {
    if (!measured || !wordRef.current || !plusRef.current) return;
    const c = wordRef.current.getExtentOfChar(0);
    const cx = c.x + c.width / 2;
    const cy = BASELINE - WORD_SIZE * 0.36;
    const r = WORD_SIZE * 0.62;
    const px = plusX + plusRef.current.getComputedTextLength() / 2;
    const landY = BASELINE - PLUS_SIZE * 0.62 - 14;

    setFlightPath(
      [
        `M ${cx - 30} ${VIEW_H + 50}`,
        `C ${cx - 170} ${VIEW_H - 40}, ${cx - r - 70} ${cy + 90}, ${cx - r} ${cy}`,
        `A ${r} ${r} 0 1 1 ${cx + r} ${cy}`,
        `A ${r} ${r} 0 1 1 ${cx - r} ${cy}`,
        `C ${cx - r - 30} ${cy - 180}, ${px - 60} ${cy - 220}, ${px} ${landY}`,
      ].join(" ")
    );
  }, [measured, plusX]);

  // 4. Fly the butterfly along the path
  useEffect(() => {
    const path = pathRef.current;
    const flyer = flyerRef.current;
    if (!flightPath || !path || !flyer) return;

    const length = path.getTotalLength();
    const end = path.getPointAtLength(length);

    function land() {
      flyer!.setAttribute("transform", `translate(${end.x} ${end.y})`);
      setPhase("landed");
      setTimeout(() => setPhase("done"), 1400);
    }

    // People who turn off motion skip straight to the end
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      flyer.setAttribute("transform", `translate(${end.x} ${end.y})`);
      setPhase("done");
      return;
    }

    let startTime: number | null = null;
    let lastX = path.getPointAtLength(0).x;

    function step(now: number) {
      if (startTime === null) startTime = now;
      const progress = Math.min((now - startTime) / FLIGHT_MS, 1);
      const point = path!.getPointAtLength(easeInOutSine(progress) * length);
      const tilt = Math.max(-20, Math.min(20, (point.x - lastX) * 4));
      lastX = point.x;
      flyer!.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${tilt})`);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step);
      } else {
        land();
      }
    }

    frameRef.current = requestAnimationFrame(step);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [flightPath]);

  // 5. When the butterfly is done, measure where each ship parks and
  //    launch it from behind the middle of the logo
  useLayoutEffect(() => {
    if (phase !== "done" || !logoRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const logo = logoRef.current.getBoundingClientRect();
    const logoX = logo.left + logo.width / 2;
    const logoY = logo.top + logo.height * 0.5;

    function varsFor(el: HTMLDivElement | null, outward: number): ShipVars {
      if (!el) return {};
      const box = el.getBoundingClientRect();
      const fromX = logoX - (box.left + box.width / 2);
      const fromY = logoY - (box.top + box.height / 2);
      return shipPath(fromX, fromY, outward);
    }

    setLaunch({
      signUp: varsFor(signUpRef.current, -220),
      signIn: varsFor(signInRef.current, 220),
      rocket: varsFor(rocketRef.current, 0),
    });
  }, [phase]);

  function skipIntro() {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    const path = pathRef.current;
    const flyer = flyerRef.current;
    if (path && flyer) {
      const end = path.getPointAtLength(path.getTotalLength());
      flyer.setAttribute("transform", `translate(${end.x} ${end.y})`);
    }
    setPhase("done");
  }

  const twinkling = phase !== "flying";

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-glam-space px-4">
      {/* Twinkling stars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {stars.map((star, i) => (
          <span
            key={i}
            className="star"
            style={{
              top: `${star.top}%`,
              left: `${star.left}%`,
              width: star.size,
              height: star.size,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`,
            }}
          />
        ))}
      </div>

      {/* Skip button while the butterfly is flying */}
      {phase === "flying" && (
        <button
          onClick={skipIntro}
          className="absolute right-5 top-5 z-10 rounded-full border border-glam-gold/50 px-4 py-1.5 text-sm text-glam-gold transition hover:bg-glam-gold/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glam-gold"
        >
          Skip intro
        </button>
      )}

      <h1 className="sr-only">Welcome to Christi+</h1>

      {/* Logo + butterfly */}
      <svg
        ref={logoRef}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="relative z-10 w-full max-w-3xl overflow-visible"
        role="img"
        aria-label="Christi+ logo with a butterfly landing on the plus sign"
      >
        <defs>
          <filter id="plus-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <text
          ref={wordRef}
          x={wordX}
          y={BASELINE}
          fontFamily="Georgia, serif"
          fontStyle="italic"
          fontSize={WORD_SIZE}
          fill="#F48FB1"
          opacity={measured ? 1 : 0}
        >
          Christi
        </text>
        <text
          ref={plusRef}
          x={plusX}
          y={BASELINE}
          fontFamily="Georgia, serif"
          fontWeight="bold"
          fontSize={PLUS_SIZE}
          fill="#F2C94C"
          opacity={measured ? 1 : 0}
          className={twinkling ? "plus-twinkle" : ""}
          filter={twinkling ? "url(#plus-glow)" : undefined}
        >
          +
        </text>

        {/* Sparkles that pop when the butterfly lands */}
        {twinkling && plusRef.current && (
          <g aria-hidden="true">
            {[
              [-34, -70],
              [44, -58],
              [-40, 10],
              [50, 6],
            ].map(([dx, dy], i) => {
              const px = plusX + plusRef.current!.getComputedTextLength() / 2;
              const py = BASELINE - PLUS_SIZE * 0.35;
              return (
                <path
                  key={i}
                  className="sparkle"
                  style={{ animationDelay: `${i * 0.12}s` }}
                  transform={`translate(${px + dx} ${py + dy})`}
                  d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5 Z"
                  fill="#F2C94C"
                />
              );
            })}
          </g>
        )}

        {/* The invisible road the butterfly follows */}
        <path ref={pathRef} d={flightPath} fill="none" stroke="none" />

        {/* The butterfly (same as public/butterfly.svg) */}
        <g ref={flyerRef} transform={`translate(-200 -200)`}>
          <g transform="scale(1.3) translate(-20 -22)">
            <g className={phase === "flying" ? "wings-flap" : "wings-rest"}>
              <path d="M20 20 C 10 4, 0 8, 5 19 C 0 30, 11 36, 20 22 Z" fill="#9DCD96" />
              <path d="M20 20 C 30 4, 40 8, 35 19 C 40 30, 29 36, 20 22 Z" fill="#EEA0BC" />
            </g>
            <rect x="19" y="12" width="2.4" height="16" rx="1.2" fill="#F2C94C" />
            <path d="M20 13 Q 17 7, 14 6 M21 13 Q 24 7, 27 6" stroke="#F2C94C" strokeWidth="1" fill="none" />
          </g>
        </g>
      </svg>

      {/* Spaceship buttons fly out from behind the logo after the landing */}
      <nav
        aria-label="Get started"
        className={`relative z-0 mt-2 flex flex-col items-center gap-4 ${phase === "done" ? "visible" : "invisible"}`}
      >
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
          <div ref={signUpRef} className={launch ? "ship-curve" : ""} style={launch?.signUp as React.CSSProperties}>
            <SaucerLink href="/signup" label="Sign up" color="#EEA0BC" />
          </div>
          <div
            ref={signInRef}
            className={launch ? "ship-curve" : ""}
            style={{ ...launch?.signIn, animationDelay: "0.2s" } as React.CSSProperties}
          >
            <SaucerLink href="/signin" label="Sign in" color="#9DCD96" />
          </div>
        </div>
        <div
          ref={rocketRef}
          className={launch ? "ship-straight" : ""}
          style={{ ...launch?.rocket, animationDelay: "0.6s" } as React.CSSProperties}
        >
          <RocketLink href="/browse" label="Guest" />
        </div>
      </nav>
    </main>
  );
}

type ShipVars = Record<string, string>;

// Picks 5 points along a curve that starts behind the logo (from),
// swings out sideways (outward), and ends at the ship's parking spot (0, 0)
function shipPath(fromX: number, fromY: number, outward: number): ShipVars {
  const controlX = fromX * 0.5 + outward;
  const controlY = fromY * 0.35;
  const vars: ShipVars = {};
  [0, 0.25, 0.5, 0.75, 1].forEach((t, i) => {
    const eased = -(Math.cos(Math.PI * t) - 1) / 2;
    const a = (1 - eased) * (1 - eased);
    const b = 2 * (1 - eased) * eased;
    vars[`--x${i}`] = `${a * fromX + b * controlX}px`;
    vars[`--y${i}`] = `${a * fromY + b * controlY}px`;
  });
  return vars;
}

const shipLinkClass =
  "group rounded-2xl transition-transform duration-300 hover:-translate-y-1.5 focus-visible:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glam-gold focus-visible:ring-offset-4 focus-visible:ring-offset-glam-space";

function SaucerLink({ href, label, color }: { href: string; label: string; color: string }) {
  return (
    <Link href={href} className={shipLinkClass} aria-label={label}>
      <svg viewBox="0 0 220 80" className="h-auto w-48 sm:w-52" aria-hidden="true">
        <path
          d="M80 62 L140 62 L158 80 L62 80 Z"
          fill="#F2C94C"
          className="opacity-0 transition-opacity duration-300 group-hover:opacity-40 group-focus-visible:opacity-40"
        />
        <path d="M78 36 A32 26 0 0 1 142 36 Z" fill="#2a2152" stroke={color} strokeWidth="2" />
        <ellipse cx="110" cy="46" rx="102" ry="17" fill="#2a2152" stroke={color} strokeWidth="2.5" />
        <g fill="#F2C94C">
          <circle cx="30" cy="49" r="3" />
          <circle cx="190" cy="49" r="3" />
          <circle cx="52" cy="56" r="3" />
          <circle cx="168" cy="56" r="3" />
        </g>
        <text x="110" y="52" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="17" fill={color}>
          {label}
        </text>
      </svg>
    </Link>
  );
}

function RocketLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className={shipLinkClass} aria-label="Explore as a guest">
      <svg viewBox="0 0 220 80" className="h-auto w-40 sm:w-44" aria-hidden="true">
        <path
          d="M30 31 L6 40 L30 49 Z"
          fill="#EEA0BC"
          className="opacity-60 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
        />
        <path d="M40 22 L20 5 L62 22 Z M40 58 L20 75 L62 58 Z" fill="#2a2152" stroke="#F2C94C" strokeWidth="2" />
        <path d="M30 22 H158 Q198 22 212 40 Q198 58 158 58 H30 Z" fill="#2a2152" stroke="#F2C94C" strokeWidth="2.5" />
        <circle cx="178" cy="40" r="8" fill="#9DCD96" />
        <text x="98" y="46" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="16" fill="#F2C94C">
          {label}
        </text>
      </svg>
    </Link>
  );
}
