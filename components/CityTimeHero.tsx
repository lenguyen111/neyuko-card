'use client';
import { useCallback, useEffect, useRef } from 'react';

export default function CityTimeHero({ paused }: { paused: boolean }) {
    const frame = useRef<HTMLIFrameElement>(null);
    const syncMotion = useCallback(() => frame.current?.contentWindow?.postMessage(
        { type: 'neyuko-city-motion', paused }, window.location.origin
    ), [paused]);
    useEffect(() => { syncMotion(); }, [syncMotion]);
    return <div className="city-time-hero">
        <iframe ref={frame} src="/city-time.html" title="Interactive Daikanyama cityscape — choose time of day" onLoad={syncMotion}/>
    </div>;
}
