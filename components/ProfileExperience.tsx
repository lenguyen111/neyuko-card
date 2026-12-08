'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { config as c } from '../lib/config';
import type { Scene } from '../lib/types';
import { useClock } from '../hooks/useData';
import { useMusic } from '../hooks/useMusic';
import Ambient from './Ambient';
import CityTimeHero from './CityTimeHero';
import ProfileCard, { SocialLinks, zone } from './ProfileCard';
import { Icon, MusicPlayer } from './MusicPlayer';
const pages: Scene[] = ['profile', 'card', 'social'];
const icons = ['user', 'id-card', 'link'];
export default function ProfileExperience() {
    const [page, setPage] = useState<Scene>('profile'), [entered, setEntered] = useState(false), [overlayHidden, setOverlayHidden] = useState(false), [open, setOpen] = useState(false), [paused, setPaused] = useState(false), [fullscreen, setFullscreen] = useState(false), [fullscreenAllowed, setFullscreenAllowed] = useState(false), [notice, setNotice] = useState('');
    const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), nav = useRef<HTMLElement>(null), indicator = useRef<HTMLSpanElement>(null);
    const date = useClock(), music = useMusic();
    const scrollFrame = useRef(0);
    const toast = useCallback((s: string) => { setNotice(s); clearTimeout(noticeTimer.current); noticeTimer.current = setTimeout(() => setNotice(''), 2400); }, []);
    const go = useCallback((p: Scene, animate = true) => { cancelAnimationFrame(scrollFrame.current); setPage(p); const el = document.getElementById('panel-' + p); if (!el)
        return; history.replaceState(null, '', '#' + p); const from = window.scrollY; const target = () => Math.min(el.getBoundingClientRect().top + window.scrollY, Math.max(0, document.documentElement.scrollHeight - innerHeight)); if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.scrollTo(0, target());
        scrollFrame.current = 0;
        return;
    } const start = performance.now(); function step(now: number) { const progress = Math.min(1, (now - start) / 950); const eased = progress < .5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2; window.scrollTo(0, from + (target() - from) * eased); scrollFrame.current = progress < 1 ? requestAnimationFrame(step) : 0; } scrollFrame.current = requestAnimationFrame(step); }, []);
    useEffect(() => { const media = matchMedia('(prefers-reduced-motion: reduce)'); setPaused(media.matches); const motion = () => setPaused(media.matches); media.addEventListener('change', motion); setFullscreenAllowed(document.fullscreenEnabled); const full = () => setFullscreen(!!document.fullscreenElement); document.addEventListener('fullscreenchange', full); const hash = () => { const p = location.hash.slice(1) as Scene; if (pages.includes(p))
        go(p, false); }; hash(); window.addEventListener('hashchange', hash); let raf = 0; const watch = () => { if (raf || scrollFrame.current)
        return; raf = requestAnimationFrame(() => { raf = 0; if (scrollFrame.current)
        return; const current = pages.find(p => { const r = document.getElementById('panel-' + p)?.getBoundingClientRect(); return r && r.top <= innerHeight / 2 && r.bottom > innerHeight / 2; }); if (current) {
        setPage(current);
        history.replaceState(null, '', '#' + current);
    } }); }; const stop = () => { cancelAnimationFrame(scrollFrame.current); scrollFrame.current = 0; watch(); }; window.addEventListener('scroll', watch, { passive: true }); window.addEventListener('wheel', stop, { passive: true }); window.addEventListener('touchstart', stop, { passive: true }); const close = (e: PointerEvent) => { if (e.target instanceof Element && !e.target.closest('#musicWidget,#nowPlaying'))
        setOpen(false); }; const key = (e: KeyboardEvent) => { if (e.key === 'Escape')
        setOpen(false); if (['PageDown', 'PageUp', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' '].includes(e.key))
        stop(); }; document.addEventListener('pointerdown', close); document.addEventListener('keydown', key); return () => { media.removeEventListener('change', motion); document.removeEventListener('fullscreenchange', full); window.removeEventListener('hashchange', hash); window.removeEventListener('scroll', watch); window.removeEventListener('wheel', stop); window.removeEventListener('touchstart', stop); document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', key); cancelAnimationFrame(raf); cancelAnimationFrame(scrollFrame.current); clearTimeout(noticeTimer.current); }; }, [go]);
    useEffect(() => { const place = () => { const tab = nav.current?.querySelector<HTMLElement>(`[data-page="${page}"]`); if (tab && indicator.current) {
        indicator.current.style.width = `${tab.offsetWidth}px`;
        indicator.current.style.transform = `translateX(${tab.offsetLeft - 5}px)`;
    } }; place(); window.addEventListener('resize', place); const observer = new ResizeObserver(place); if (nav.current)
        observer.observe(nav.current); return () => { observer.disconnect(); window.removeEventListener('resize', place); }; }, [page]);
    useEffect(() => { document.body.classList.toggle('music-open', open); document.body.classList.toggle('motion-paused', paused); document.body.classList.toggle('is-playing', music.playing); return () => { document.body.classList.remove('music-open', 'motion-paused', 'is-playing'); }; }, [open, paused, music.playing]);
    useEffect(() => { const g = c.GENERAL; const root = document.documentElement; root.style.setProperty('--nameColor', c.STYLE.nameColor); root.style.setProperty('--primary-glow', c.STYLE.nameColor); root.style.setProperty('--borderRadius', `${c.BORDER.radius}px`); root.style.setProperty('--glass-core', `rgba(10,13,19,${g.cardOpacity / 100})`); if (g.cursorUrl)
        document.body.style.cursor = `url("${g.cursorUrl}"),auto`; if (g.customFont === 'Custom' && g.customFontUrl) {
        let live = true;
        new FontFace('ProfileCustom', `url(${g.customFontUrl})`).load().then(font => { if (live) {
            document.fonts.add(font);
            root.style.setProperty('--f-sans', 'ProfileCustom,sans-serif');
        } }).catch(() => { });
        return () => { live = false; document.body.style.cursor = ''; };
    } }, []);
    useEffect(() => { if (!entered)
        return; const timer = setTimeout(() => setOverlayHidden(true), 450); return () => clearTimeout(timer); }, [entered]);
    const time = date ? new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date) : '00:00';
    const day = date ? new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'long', month: 'long', day: 'numeric' }).format(date) : '';
    return <><style>{c.CUSTOM_CSS}</style><Ambient paused={paused}/><div className="desktop-shell"><MusicPlayer music={music} open={open} setOpen={setOpen}/><main className="scene-main"><section className="scene-panel clock-scene" id="panel-profile" aria-labelledby="tab-profile"><CityTimeHero paused={paused}/><div className="scene-clock" onSelect={e => e.preventDefault()} onSelectCapture={e => e.preventDefault()}><p className="scene-date">{day}</p><div className="scene-time" aria-label={`Current time in ${c.LOCATION_TEXT}`}>{time}</div><p className="scene-signature">{c.NAME_OVERRIDE}<span>.</span></p></div></section><section className="scene-panel card-scene" id="panel-card" aria-labelledby="tab-card"><ProfileCard date={date} music={music} paused={paused} entered={entered} toast={toast}/></section><section className="scene-panel social-scene" id="panel-social" aria-labelledby="tab-social"><p className="social-caption">Find me elsewhere</p><SocialLinks dock toast={toast}/><p className="social-note">Let's keep in touch.</p></section></main><div className="scene-pagination" aria-label="Choose a page">{pages.map(p => <button key={p} className={p === page ? 'is-active' : ''} aria-label={p} aria-current={p === page ? 'page' : undefined} onClick={() => go(p)}/>)}</div><footer className="desktop-footer"><a className="desktop-brand" href="#profile" onClick={e => { e.preventDefault(); go('profile'); }} aria-label="Back to clock"><span className="brand-mark"><Icon name="desktop"/><strong>{c.NAME_OVERRIDE}</strong></span><span className="brand-divider"/><span className="brand-location"><Icon name="location-dot"/>{c.LOCATION_TEXT}, VN</span></a><nav className="desktop-nav" ref={nav} aria-label="Main navigation" onKeyDown={e => { const i = pages.indexOf(page); const next = e.key === 'ArrowRight' ? (i + 1) % 3 : e.key === 'ArrowLeft' ? (i + 2) % 3 : e.key === 'Home' ? 0 : e.key === 'End' ? 2 : -1; if (next < 0)
        return; e.preventDefault(); go(pages[next]); nav.current?.querySelector<HTMLButtonElement>(`[data-page="${pages[next]}"]`)?.focus(); }}><span ref={indicator} className="nav-indicator" aria-hidden="true"/>{pages.map((p, i) => <button key={p} id={'tab-' + p} data-page={p} className={p === page ? 'is-active' : ''} aria-current={p === page ? 'page' : undefined} aria-controls={'panel-' + p} onClick={() => go(p)}><Icon name={icons[i]}/><span>{p[0].toUpperCase() + p.slice(1)}</span></button>)}</nav><div className="desktop-tools"><button aria-label={paused ? 'Resume background animation' : 'Pause background animation'} aria-pressed={paused} onClick={() => setPaused(!paused)}><Icon name="wand-magic-sparkles"/></button><button hidden={!fullscreenAllowed} aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} onClick={async () => { try {
        if (document.fullscreenElement)
            await document.exitFullscreen();
        else
            await document.documentElement.requestFullscreen();
    }
    catch {
        toast('Fullscreen is unavailable in this browser.');
    } }}><Icon name={fullscreen ? 'compress' : 'expand'}/></button></div></footer><p className={`desktop-toast ${notice ? 'visible' : ''}`} role="status">{notice}</p></div>{!overlayHidden && <div className="overlay" style={entered ? { opacity: 0, pointerEvents: 'none' } : undefined} role="button" tabIndex={entered ? -1 : 0} aria-hidden={entered} aria-label="Enter site" onClick={() => { setEntered(true); void music.start(); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setEntered(true);
        void music.start();
    } }}><div className="ov-name">@ {c.NAME_OVERRIDE}</div><div className="ov-spinner-wrap"><div className="ov-spinner"/><div className="ov-spinner-2"/></div><p className="ov-hint">[ click to start ]</p></div>}</>;
}
