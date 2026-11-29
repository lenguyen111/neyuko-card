'use client';
import { useEffect, useRef } from 'react';
import { config } from '../lib/config';
import { createLightRays } from '../lib/light-rays';
export default function Ambient({ paused }: {
    paused: boolean;
}) {
    const scene = useRef<HTMLDivElement>(null), rays = useRef<HTMLCanvasElement>(null), dust = useRef<HTMLCanvasElement>(null), trail = useRef<HTMLCanvasElement>(null);
    const stop = useRef(paused);
    stop.current = paused;
    useEffect(() => { const surface = rays.current, box = scene.current, canvas = dust.current; if (!surface || !box || !canvas)
        return; const renderer = createLightRays(surface, box), ctx = canvas.getContext('2d'); let frame = 0, last = 0, t = 8, w = innerWidth, h = innerHeight; const particles = Array.from({ length: w < 700 ? 20 : 42 }, () => ({ x: Math.random(), y: Math.random(), radius: .35 + Math.random() * .7, speed: .0015 + Math.random() * .004, phase: Math.random() * Math.PI * 2 })); function resize() { w = innerWidth; h = innerHeight; const d = Math.min(devicePixelRatio, 1.5); canvas!.width = w * d; canvas!.height = h * d; ctx?.setTransform(d, 0, 0, d, 0, 0); renderer?.resize(); renderer?.draw(t); } function draw(now: number) { if (!stop.current && !document.hidden && now - last >= 32) {
        const delta = last ? Math.min((now - last) / 1000, .1) : .032;
        last = now;
        t += delta;
        renderer?.draw(t);
        if (ctx) {
            ctx.clearRect(0, 0, w, h);
            for (const p of particles) {
                p.y -= p.speed * delta;
                if (p.y < 0)
                    p.y = 1;
                const x = p.x * w + Math.sin(now / 7000 + p.phase) * 15;
                ctx.fillStyle = `rgba(205,221,255,${.08 + Math.max(0, 1 - Math.abs(x / w - .5) * 2) * .35})`;
                ctx.beginPath();
                ctx.arc(x, p.y * h, p.radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    } frame = requestAnimationFrame(draw); } resize(); frame = requestAnimationFrame(draw); window.addEventListener('resize', resize); return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); renderer?.dispose(); }; }, []);
    useEffect(() => { const c = trail.current; if (!c || config.LAYOUT.cursorEffect === 'none' || !matchMedia('(pointer:fine)').matches)
        return; const ctx = c.getContext('2d'); if (!ctx)
        return; const points: {
        x: number;
        y: number;
        life: number;
    }[] = []; let frame = 0, targetX = 0, targetY = 0, cursorX = 0, cursorY = 0, hasPointer = false; function resize() { const d = Math.min(devicePixelRatio, 2); c!.width = innerWidth * d; c!.height = innerHeight * d; c!.style.width = innerWidth + 'px'; c!.style.height = innerHeight + 'px'; ctx!.setTransform(d, 0, 0, d, 0, 0); } function move(e: PointerEvent) { if (!stop.current) {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!hasPointer) {
            cursorX = targetX;
            cursorY = targetY;
            hasPointer = true;
        }
        if (!frame)
            frame = requestAnimationFrame(draw);
    } } function draw() { frame = 0; ctx!.clearRect(0, 0, innerWidth, innerHeight); if (stop.current) {
        points.length = 0;
        return;
    } const dx = targetX - cursorX, dy = targetY - cursorY;
    cursorX += dx * .28;
    cursorY += dy * .28;
    if (hasPointer && (Math.abs(dx) > .15 || Math.abs(dy) > .15)) {
        points.unshift({ x: cursorX, y: cursorY, life: 1 });
        if (points.length > 46)
            points.pop();
    }
    for (const p of points)
        p.life *= .93; while (points.length && points[points.length - 1].life < .03)
        points.pop(); ctx!.lineCap = 'round'; ctx!.strokeStyle = config.GENERAL.cursorEffectColor; ctx!.shadowColor = config.GENERAL.cursorEffectColor; for (let i = 1; i < points.length; i++) {
        const p = points[i], n = points[i - 1];
        ctx!.globalAlpha = p.life * .72;
        ctx!.lineWidth = 3.8 * p.life;
        ctx!.shadowBlur = 17;
        ctx!.beginPath();
        ctx!.moveTo(p.x, p.y);
        ctx!.lineTo(n.x, n.y);
        ctx!.stroke();
    } ctx!.globalAlpha = 1; if (points.length || Math.abs(dx) > .15 || Math.abs(dy) > .15)
        frame = requestAnimationFrame(draw); } resize(); window.addEventListener('resize', resize); window.addEventListener('pointermove', move, { passive: true }); return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); window.removeEventListener('pointermove', move); }; }, []);
    const bg = config.BACKGROUND;
    return <><div className="background" id="background" style={{ background: '#050505', position: 'fixed', inset: 0, zIndex: -1 }}/><div ref={scene} className="ambient-scene" aria-hidden="true" style={bg.type === 'image' && bg.imageUrl ? { backgroundImage: `linear-gradient(rgba(0,0,0,${bg.overlayOpacity}),rgba(0,0,0,${bg.overlayOpacity})),url("${bg.imageUrl}")`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}><div className="ambient-halo"/><div className="ambient-beams">{Array.from({ length: 5 }, (_, i) => <span key={i}/>)}</div><canvas ref={rays} id="ambientRays"/><canvas ref={dust} id="ambientDust"/><div className="ambient-vignette"/></div><canvas ref={trail} className="cursor-trail" aria-hidden="true"/></>;
}
