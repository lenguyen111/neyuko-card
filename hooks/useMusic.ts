'use client';
import { useEffect, useRef, useState } from 'react';
import { config } from '../lib/config';
import type { Track } from '../lib/types';
export const asset = (path: string) => /^(https?:|blob:|data:|\/)/.test(path) ? path : '/' + path;
export function useMusic() {
    const audio = useRef<HTMLAudioElement>(null);
    const local = useRef<string[]>([]);
    const [tracks, setTracks] = useState<Track[]>(config.CUSTOM_MUSIC);
    const [index, setIndex] = useState(Math.max(0, config.CUSTOM_MUSIC.findIndex(t => t.src === config.MUSIC_DEFAULT_SRC)));
    const [playing, setPlaying] = useState(false);
    const [time, setTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(50);
    const [muted, setMuted] = useState(false);
    const [message, setMessage] = useState('');
    const track = tracks[index];
    const loaded = useRef('');
    const current = useRef<Track | undefined>(track);
    current.current = track;
    useEffect(() => { const a = audio.current; if (a)
        a.volume = .5; return () => { a?.pause(); local.current.forEach(u => URL.revokeObjectURL(u)); local.current = []; }; }, []);
    useEffect(() => { if (config.MUSIC_RANDOM && config.CUSTOM_MUSIC.length > 0 && !config.MUSIC_DEFAULT_SRC)
        setIndex(Math.floor(Math.random() * config.CUSTOM_MUSIC.length)); }, []);
    async function start(t = current.current) { const a = audio.current; if (!a || !config.MUSIC_ENABLE)
        return; if (!t) {
        setMessage('Choose an audio file first.');
        return;
    } if (loaded.current !== t.src) {
        a.src = asset(t.src);
        loaded.current = t.src;
    } try {
        await a.play();
        setMessage('');
    }
    catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError')
            return;
        setMessage(e instanceof DOMException && e.name === 'NotAllowedError' ? 'Press play to start audio.' : 'Audio unavailable. Add MP3 to public/music/ or choose local audio.');
    } }
    function select(i: number, list = tracks, autoplay = playing) { const a = audio.current; if (!a || !list.length)
        return; const next = (i + list.length) % list.length; a.pause(); a.removeAttribute('src'); a.load(); loaded.current = ''; setIndex(next); setTime(0); setDuration(0); setMessage(''); if (autoplay)
        void start(list[next]); }
    function sync() { const a = audio.current; if (a) {
        setPlaying(!a.paused && !a.ended);
        setTime(a.currentTime);
        setDuration(Number.isFinite(a.duration) ? a.duration : 0);
    } }
    function upload(files: FileList | null) { if (!files?.length)
        return; const added = Array.from(files).map(file => { const url = URL.createObjectURL(file); local.current.push(url); const match = config.CUSTOM_MUSIC.find(t => t.src.split('/').pop() === file.name); return { ...match, title: match?.title || file.name.replace(/\.[^.]+$/, ''), src: url, lyricsKey: file.name }; }); const list = [...tracks, ...added]; setTracks(list); select(tracks.length, list, true); }
    return { audio, track, playing, time, duration, volume, muted, message, start, sync, upload, toggle: () => audio.current?.paused ? void start() : audio.current?.pause(), prev: () => select(index - 1), next: () => select(index + 1), ended: () => { if (tracks.length > 1)
            select(index + 1, tracks, true);
        else if (audio.current) {
            audio.current.currentTime = 0;
            sync();
        } }, error: () => { if (loaded.current)
            setMessage('Audio unavailable. Add MP3 to public/music/ or choose local audio.'); sync(); }, seek: (value: number) => { if (audio.current && duration > 0) {
            audio.current.currentTime = value;
            sync();
        } }, changeVolume: (value: number) => { if (audio.current) {
            audio.current.volume = value / 100;
            audio.current.muted = false;
        } setVolume(value); setMuted(false); }, toggleMute: () => { if (audio.current) {
            audio.current.muted = !audio.current.muted;
            setMuted(audio.current.muted);
        } } };
}
export type Music = ReturnType<typeof useMusic>;
