"use client";

import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
};

const CHARSET = " .`-_:,;^=+/|)\\!?0oOQ#%@";
const FONT_SIZE = 13;
const LINE_HEIGHT = 14;
const PARTICLE_COUNT = 70;

export function AsciiShaderBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }
    const cnv = canvas;
    const ctx = context;

    const pointer = { x: -Infinity, y: -Infinity };
    const events: { mousemove: MouseEvent | null; blur: boolean } = {
      mousemove: null,
      blur: false
    };

    const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: 0,
      y: 0,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6
    }));

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let rafId = 0;

    function resize() {
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      width = window.innerWidth;
      height = window.innerHeight;
      cnv.width = Math.floor(width * dpr);
      cnv.height = Math.floor(height * dpr);
      cnv.style.width = `${width}px`;
      cnv.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${FONT_SIZE}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      cols = Math.max(48, Math.floor(width / (FONT_SIZE * 0.82)));
      rows = Math.max(24, Math.floor(height / LINE_HEIGHT));

      for (let i = 0; i < particles.length; i++) {
        particles[i]!.x = Math.random() * width;
        particles[i]!.y = Math.random() * height;
      }
    }

    function fieldStrength(x: number, y: number) {
      let strength = 0;

      const attractor1X = width * 0.5 + Math.cos(performance.now() * 0.00042) * width * 0.18;
      const attractor1Y = height * 0.5 + Math.sin(performance.now() * 0.00036) * height * 0.2;
      const attractor2X = width * 0.5 + Math.cos(performance.now() * 0.00031 + Math.PI) * width * 0.15;
      const attractor2Y = height * 0.5 + Math.sin(performance.now() * 0.00039 + Math.PI) * height * 0.17;

      const a1dx = x - attractor1X;
      const a1dy = y - attractor1Y;
      const a2dx = x - attractor2X;
      const a2dy = y - attractor2Y;
      strength += Math.exp(-(a1dx * a1dx + a1dy * a1dy) / 38000) * 0.85;
      strength += Math.exp(-(a2dx * a2dx + a2dy * a2dy) / 26000) * 0.7;

      if (Number.isFinite(pointer.x) && Number.isFinite(pointer.y)) {
        const mdx = x - pointer.x;
        const mdy = y - pointer.y;
        strength += Math.exp(-(mdx * mdx + mdy * mdy) / 21000) * 1.25;
      }

      for (let i = 0; i < particles.length; i++) {
        const particle = particles[i]!;
        const dx = x - particle.x;
        const dy = y - particle.y;
        strength += Math.exp(-(dx * dx + dy * dy) / 7800) * 0.17;
      }

      return Math.min(1, strength);
    }

    function stepParticles(now: number) {
      const a1x = width * 0.5 + Math.cos(now * 0.00042) * width * 0.18;
      const a1y = height * 0.5 + Math.sin(now * 0.00036) * height * 0.2;
      const a2x = width * 0.5 + Math.cos(now * 0.00031 + Math.PI) * width * 0.15;
      const a2y = height * 0.5 + Math.sin(now * 0.00039 + Math.PI) * height * 0.17;

      for (let i = 0; i < particles.length; i++) {
        const particle = particles[i]!;

        const d1x = a1x - particle.x;
        const d1y = a1y - particle.y;
        const d2x = a2x - particle.x;
        const d2y = a2y - particle.y;

        const dist1 = Math.hypot(d1x, d1y) + 1;
        const dist2 = Math.hypot(d2x, d2y) + 1;

        particle.vx += (d1x / dist1) * 0.038 + (d2x / dist2) * 0.021;
        particle.vy += (d1y / dist1) * 0.038 + (d2y / dist2) * 0.021;

        if (Number.isFinite(pointer.x) && Number.isFinite(pointer.y)) {
          const mdx = pointer.x - particle.x;
          const mdy = pointer.y - particle.y;
          const mdist = Math.hypot(mdx, mdy) + 1;
          particle.vx += (mdx / mdist) * 0.12;
          particle.vy += (mdy / mdist) * 0.12;
        }

        particle.vx += (Math.random() - 0.5) * 0.12;
        particle.vy += (Math.random() - 0.5) * 0.12;
        particle.vx *= 0.95;
        particle.vy *= 0.95;
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < -20) particle.x = width + 20;
        if (particle.x > width + 20) particle.x = -20;
        if (particle.y < -20) particle.y = height + 20;
        if (particle.y > height + 20) particle.y = -20;
      }
    }

    function render(now: number) {
      // Adapted from pretext event staging pattern:
      // update event buffer on DOM events, then commit pointer state per frame.
      if (events.mousemove !== null) {
        pointer.x = events.mousemove.clientX;
        pointer.y = events.mousemove.clientY;
      }
      if (events.blur) {
        pointer.x = -Infinity;
        pointer.y = -Infinity;
      }
      events.mousemove = null;
      events.blur = false;

      stepParticles(now);

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "rgba(0, 0, 0, 0.14)";

      const stepX = width / cols;
      const stepY = height / rows;
      for (let row = 0; row < rows; row++) {
        const y = row * stepY;
        let line = "";
        for (let col = 0; col < cols; col++) {
          const x = col * stepX;
          const strength = fieldStrength(x, y);
          const index = Math.min(CHARSET.length - 1, Math.floor(strength * (CHARSET.length - 1)));
          line += CHARSET[index];
        }
        ctx.fillText(line, 0, y);
      }

      rafId = window.requestAnimationFrame(render);
    }

    function onMouseMove(event: MouseEvent) {
      events.mousemove = event;
    }

    function onBlur() {
      events.blur = true;
    }

    resize();
    rafId = window.requestAnimationFrame(render);
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("blur", onBlur);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  return (
    <canvas
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      ref={canvasRef}
    />
  );
}
