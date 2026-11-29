'use client';
import { asset, type Music } from '../hooks/useMusic';
import { useEffect, useRef } from 'react';
import { lyrics } from '../lib/lyrics';
import { config } from '../lib/config';
export function Icon({ name, brand = false }: {
    name: string;
    brand?: boolean;
}) { return <i className={`${brand ? 'fa-brands' : 'fa-solid'} fa-${name}`} aria-hidden="true"/>; }
export function Picture({ src, alt = '', className, style }: {
    src?: string;
    alt?: string;
    className?: string;
    style?: React.CSSProperties;
}) { return <img src={asset(src || 'assets/icon.svg')} alt={alt} className={className} style={style} onError={e => { if (!e.currentTarget.src.endsWith('/assets/icon.svg'))
    e.currentTarget.src = '/assets/icon.svg'; }}/>; }
const fmt = (n: number) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
export function MusicPlayer({ music: m, open, setOpen }: {
    music: Music;
    open: boolean;
    setOpen: (v: boolean) => void;
}) { return <><audio ref={m.audio} id="audio" preload="none" onPlay={m.sync} onPause={m.sync} onTimeUpdate={m.sync} onDurationChange={m.sync} onLoadedMetadata={m.sync} onEnded={m.ended} onError={m.error}/>{config.MUSIC_ENABLE && config.MUSIC_WIDGET && <><button className="now-playing" id="nowPlaying" aria-expanded={open} aria-controls="musicWidget" aria-label="Open music player" onClick={() => setOpen(!open)}><span className="now-disc"><Icon name="music"/></span><span id="nowPlayingTitle">{m.track?.title || 'A little music, a little peace.'}</span><span className="equalizer" aria-hidden="true"><i /><i /><i /><i /></span></button><div className="float-music-wrapper" id="musicWidget" aria-hidden={!open} inert={!open}><div className="float-music-panel"><div className="fm-cover-wrap"><Picture src={m.track?.cover} className="fm-cover" alt="Album cover"/></div><div className="fm-title">{m.track?.title || 'No track'}</div><div className="fm-artist">{m.track?.artist}</div><p className="music-status" role="status">{m.message}</p><div className="fm-progress"><div className="fm-time">{fmt(m.time)}</div><input type="range" className="fm-bar" min={0} max={m.duration || 1} step={.1} value={m.time} disabled={!m.duration} aria-label="Seek" onChange={e => m.seek(+e.target.value)}/><div className="fm-time">{m.duration ? fmt(m.duration) : '–:––'}</div></div><div className="fm-controls"><button aria-label="Previous track" onClick={m.prev}><Icon name="backward-step"/></button><button className="fm-play" aria-label={m.playing ? 'Pause' : 'Play'} onClick={m.toggle}><Icon name={m.playing ? 'pause' : 'play'}/></button><button aria-label="Next track" onClick={m.next}><Icon name="forward-step"/></button></div><div className="fm-volume"><button aria-label={m.muted ? 'Unmute' : 'Mute'} onClick={m.toggleMute}><Icon name={m.muted ? 'volume-xmark' : 'volume-low'}/></button><input type="range" className="fm-vol-bar" min={0} max={100} value={m.volume} onChange={e => m.changeVolume(+e.target.value)} aria-label="Volume"/></div><label className="music-upload"><Icon name="folder-open"/> Choose local audio<input type="file" accept="audio/*" multiple onChange={e => { m.upload(e.target.files); e.target.value = ''; }}/></label></div></div></>}</>; }
export function Lyrics({ music: m }: {
    music: Music;
}) { const container = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null); const filename = m.track?.lyricsKey || m.track?.src.split('/').pop(); const known = filename === config.MUSIC_DEFAULT_SRC.split('/').pop(); let active = -1; for (let i = 0; i < lyrics.length; i++) {
    if (lyrics[i].time <= m.time + .55)
        active = i;
    else
        break;
} const visible = known && m.duration > 0; useEffect(() => { if (!visible)
    return; const c = container.current, t = track.current; if (!c || !t)
    return; const update = () => { const el = t.children[active + 1] as HTMLElement | undefined; if (el)
    t.style.transform = `translate3d(0,${c.clientHeight / 2 - el.offsetTop - el.offsetHeight / 2}px,0)`; }; update(); const observer = new ResizeObserver(update); observer.observe(c); observer.observe(t); return () => observer.disconnect(); }, [active, visible]); if (!visible)
    return null; return <div className="lyrics_container" ref={container}><div className="lyrics_track" ref={track}>{[{ time: -1, text: '' }, ...lyrics].map((line, i) => <div key={i} className={`lyric_item ${i === 0 ? 'lyric_intro' : ''} ${i - 1 === active ? 'active' : Math.abs(i - 1 - active) === 1 ? '' : 'far'}`}>{i === 0 ? <Icon name="music"/> : line.text}</div>)}</div></div>; }
