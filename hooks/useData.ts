'use client';
import { useEffect, useState } from 'react';
export function usePolling<T>(url: string | null, ms: number) {
    const [data, setData] = useState<T | null>(null);
    useEffect(() => {
        if (!url)
            return;
        let live = true;
        let active: AbortController | null = null;
        let timer: ReturnType<typeof setInterval> | undefined;
        async function refresh() { active?.abort(); const controller = new AbortController(); active = controller; const timeout = setTimeout(() => controller.abort(), 10000); try {
            const res = await fetch(url!, { signal: controller.signal });
            if (!res.ok)
                throw Error(String(res.status));
            const value: T = await res.json();
            if (live && !controller.signal.aborted)
                setData(value);
        }
        catch { /* keep last successful result */ }
        finally {
            clearTimeout(timeout);
        } }
        void refresh();
        if (ms > 0)
            timer = setInterval(refresh, ms);
        return () => { live = false; active?.abort(); clearInterval(timer); };
    }, [url, ms]);
    return data;
}
export function useClock() { const [date, setDate] = useState<Date | null>(null); useEffect(() => { setDate(new Date()); const id = setInterval(() => setDate(new Date()), 1000); return () => clearInterval(id); }, []); return date; }
export function useBio(bios: string[], paused: boolean) { const [text, setText] = useState(bios[0] || ''); useEffect(() => { if (!bios.length)
    return; if (paused) {
    setText(bios[0]);
    return;
} let index = 0, pos = 0, back = false; let timer: ReturnType<typeof setTimeout>; function tick() { const word = bios[index]; pos += back ? -1 : 1; setText(word.slice(0, pos)); let delay = back ? 30 : 65; if (!back && pos >= word.length) {
    back = true;
    delay = 2300;
}
else if (back && pos <= 0) {
    back = false;
    index = (index + 1) % bios.length;
    delay = 400;
} timer = setTimeout(tick, delay); } tick(); return () => clearTimeout(timer); }, [bios, paused]); return text; }
