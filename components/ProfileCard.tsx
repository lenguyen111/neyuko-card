'use client';
import type { CSSProperties, PointerEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { config as c } from '../lib/config';
import { useBio, usePolling } from '../hooks/useData';
import type { Activity, Invite, Presence, Social, Weather } from '../lib/types';
import type { Music } from '../hooks/useMusic';
import { Icon, Picture, Lyrics } from './MusicPlayer';
const brands: Record<string, string> = { discord: '#5865f2', soundcloud: '#ee6d25', spotify: '#159b54', github: '#242a35', facebook: '#1877f2', youtube: '#ec3939', instagram: '#bc4886' };
export const zone = c.WIDGET_CLOCK.timezone || 'Asia/Ho_Chi_Minh';
export function SocialLinks({ dock = false, toast }: {
    dock?: boolean;
    toast: (s: string) => void;
}) { const socials: Social[] = c.CUSTOM_SOCIALS; return <div className={dock ? 'social-dock' : 'svg_container layout4-icons'} aria-label="Social links">{socials.filter(s => s.url && (s.isCopy || /^(https?:\/\/|mailto:)/i.test(s.url))).map(s => { const props = { className: dock ? undefined : 'svg_item', style: { '--brand': brands[s.icon] || '#425675', color: dock ? 'white' : c.STYLE.iconColor } as CSSProperties, 'aria-label': s.label, 'data-label': s.label, title: s.label }; const icon = <Icon name={/^[a-z0-9-]+$/.test(s.icon) ? s.icon : 'link'} brand/>; return s.isCopy ? <button key={s.label} {...props} onClick={async () => { try {
    await navigator.clipboard.writeText(s.url);
    toast(s.label + ' copied');
}
catch {
    toast(s.label + ': ' + s.url);
} }}>{icon}</button> : <a key={s.label} {...props} href={s.url} target="_blank" rel="noopener noreferrer">{icon}</a>; })}</div>; }
export function Clock({ date }: {
    date: Date | null;
}) { if (!c.WIDGET_CLOCK.enabled)
    return null; const time = date ? new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(date) : '00:00:00'; const [h, m, s] = time.split(':').map(Number); return <div className="clock-widget"><div className="analog-clock"><div className="clock-face">{[['hour', h * 30 + m * .5], ['minute', m * 6 + s * .1], ['second', s * 6]].map(([name, deg]) => <div key={name} className={`clock-hand clock-${name}`} style={{ transform: `translateX(-50%) rotate(${deg}deg)` }}/>)}<div className="clock-center"/></div></div><div className="clock-details"><span className="clock-location">{c.WIDGET_CLOCK.location}</span><span className="clock-time">{time}</span><span className="clock-date">{date ? new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short', month: 'short', day: 'numeric' }).format(date) : '—'}</span></div></div>; }
function WeatherWidget() { const w = c.WIDGET_WEATHER; const q = new URLSearchParams({ latitude: String(w.latitude), longitude: String(w.longitude), current: 'temperature_2m,weather_code,wind_speed_10m,precipitation', daily: 'temperature_2m_min,temperature_2m_max', timezone: zone, temperature_unit: w.useF ? 'fahrenheit' : 'celsius' }); const data = usePolling<Weather>(w.enabled ? 'https://api.open-meteo.com/v1/forecast?' + q : null, Math.max(5, w.refreshMinutes) * 60000); if (!w.enabled)
    return null; const x = data?.current, code = x?.weather_code ?? -1; const condition = code < 0 ? 'Unavailable' : code === 0 ? 'Clear' : code <= 3 ? 'Cloudy' : code <= 48 ? 'Fog' : code <= 67 ? 'Rain' : code <= 77 ? 'Snow' : code <= 82 ? 'Showers' : 'Thunderstorm'; return <div className="c-card c-guild weather-card" id="weather-widget"><Icon name={code === 0 ? 'sun' : code <= 3 ? 'cloud-sun' : code >= 51 ? 'cloud-rain' : 'cloud'}/><div className="c-guild-info weather-info"><div>{w.location}</div><div className="weather-main-line">{x ? Math.round(x.temperature_2m) : '–'}°{w.useF ? 'F' : 'C'} • {condition}</div>{data && w.showRange && <div><Icon name="temperature-half"/> {Math.round(data.daily.temperature_2m_min[0])} - {Math.round(data.daily.temperature_2m_max[0])}°{w.useF ? 'F' : 'C'} Today</div>}{x && w.showWind && <div><Icon name="wind"/> {x.wind_speed_10m} km/h</div>}{x && w.showRain && <div><Icon name="cloud-rain"/> {x.precipitation} mm</div>}</div></div>; }
function Badge({ badge }: {
    badge: {
        label: string;
        glyph: string;
        icon: string;
    };
}) { const [failed, setFailed] = useState(false); return <span title={badge.label} aria-label={badge.label}>{failed || !badge.icon ? badge.glyph : <img src={badge.icon} alt={badge.label} onError={() => setFailed(true)}/>}</span>; }
function ActivityCard({ a, date }: {
    a: Activity;
    date: Date | null;
}) { const asset = a.assets?.large_image; const url = asset?.startsWith('spotify:') ? 'https://i.scdn.co/image/' + asset.slice(8) : asset?.startsWith('mp:') ? 'https://media.discordapp.net/' + asset.slice(3) : asset && a.application_id ? `https://cdn.discordapp.com/app-assets/${a.application_id}/${asset}.png` : undefined; const start = a.timestamps?.start, end = a.timestamps?.end; return <div className="dc-activity-card"><i className="fa-brands fa-discord dc-activity-watermark"/><div className="dc-activity-art"><Picture src={url} className="dc-activity-img"/><span className="dc-activity-type-icon"><Icon name="gamepad"/></span></div><div className="dc-activity-meta"><div className="dc-activity-kind-row"><span className="dc-activity-live-dot"/>{a.type === 2 ? 'Listening' : 'Activity'}</div><div className="dc-activity-name">{a.name}</div>{a.details && <div className="dc-activity-details">{a.details}</div>}{a.state && <div className="dc-activity-state">{a.state}</div>}{start && end && end > start && <div className="dc-activity-progress-track"><div className="dc-activity-progress-fill" style={{ width: `${Math.max(0, Math.min(100, ((date?.getTime() ?? start) - start) / (end - start) * 100))}%`, background: '#a4bfff' }}/></div>}</div></div>; }
function GuildCard() { const guild = c.DISCORD_GUILD_CARD; const data = usePolling<Invite>(guild.enabled ? 'https://discord.com/api/v10/invites/' + encodeURIComponent(guild.inviteCode) + '?with_counts=true' : null, 120000); if (!guild.enabled)
    return null; const g = data?.guild; return <div className="dc-guild-card" id="discordGuildCard" onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`); }}><div className="dc-card-glow"/><div className="dc-guild-body"><div className="dc-guild-icon-wrap"><Picture src={g?.icon ? `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=128` : undefined} className="dc-guild-icon"/><span className="dc-guild-icon-status"/></div><div className="dc-guild-meta"><div className="dc-guild-name-row"><span className="dc-guild-name">{g?.name || 'Discord server'}</span><i className="fa-brands fa-discord dc-guild-verified"/></div>{g?.description && <div className="dc-guild-desc">{g.description}</div>}<div className="dc-guild-counts"><span className="dc-dot"/>{data?.approximate_presence_count ?? '–'} online • {data?.approximate_member_count ?? '–'} members</div></div><a className="dc-join-btn" href={/^https?:\/\//i.test(guild.inviteUrl) ? guild.inviteUrl : 'https://discord.gg/' + encodeURIComponent(guild.inviteCode)} target="_blank" rel="noopener noreferrer"><Icon name="discord" brand/> Tham gia</a></div></div>; }
export default function ProfileCard({ date, music, paused, entered, toast }: {
    date: Date | null;
    music: Music;
    paused: boolean;
    entered: boolean;
    toast: (s: string) => void;
}) {
    const dc = c.DISCORD_LANYARD;
    const data = usePolling<{
        success: boolean;
        data: Presence;
    }>(dc.enabled && dc.id ? 'https://api.lanyard.rest/v1/users/' + encodeURIComponent(dc.id) : null, dc.autoRefresh ? 45000 : 0);
    const lookup = usePolling<{
        user?: Presence['discord_user'];
        avatar_url?: string;
        avatar_url_gif?: string | null;
    }>(dc.enabled && dc.id ? 'https://discord-lookup.lookupbotdc.workers.dev/search/' + encodeURIComponent(dc.id) : null, 300000);
    const presence = data?.success ? data.data : undefined, u = presence?.discord_user || lookup?.user, a = presence?.activities?.find(x => x.type !== 4);
    const discordAvatar = lookup?.avatar_url_gif || lookup?.avatar_url || (u?.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${u.avatar.startsWith('a_') ? 'gif' : 'png'}?size=256` : undefined);
    const avatar = c.AVATAR_OVERRIDE || discordAvatar;
    const colors: Record<string, string> = { online: '#54ce8a', idle: '#e9b85b', dnd: '#ed6770', offline: '#929aa7' };
    const bio = useBio(c.CUSTOM_BIOS, paused);
    const inner = useRef<HTMLDivElement>(null);
    const shimmer = useRef<HTMLDivElement>(null);
    useEffect(() => { if (paused) {
        if (inner.current)
            inner.current.style.transform = '';
        return;
    } let frame = 0; function draw(now: number) { const el = shimmer.current, card = el?.parentElement; if (el && card && !document.hidden) {
        const w = card.clientWidth, h = card.clientHeight;
        let d = (now % 9000) / 9000 * (w + h) * 2;
        let x = 0, y = 0;
        if (d <= w)
            x = d;
        else if ((d -= w) <= h) {
            x = w;
            y = d;
        }
        else if ((d -= h) <= w) {
            x = w - d;
            y = h;
        }
        else {
            y = h - (d - w);
        }
        el.style.setProperty('--shimmer-x', `${x}px`);
        el.style.setProperty('--shimmer-y', `${y}px`);
    } frame = requestAnimationFrame(draw); } frame = requestAnimationFrame(draw); return () => cancelAnimationFrame(frame); }, [paused]);
    function tilt(e: PointerEvent<HTMLDivElement>) { if (!c.GENERAL.card3d || paused || e.pointerType === 'touch' || !inner.current)
        return; const r = e.currentTarget.getBoundingClientRect(); inner.current.style.transform = `rotateX(${-(e.clientY - r.top - r.height / 2) / r.height * 10}deg) rotateY(${(e.clientX - r.left - r.width / 2) / r.width * 10}deg)`; }
    return <div className="page-stack"><div className="bio-container" id="card3dWrapper" onPointerMove={tilt} onPointerLeave={() => { if (inner.current)
        inner.current.style.transform = ''; }}><div className="bio_content_container" ref={inner}><div className={`content-container css_content_container reveal ${entered ? 'active' : ''}`} id="card3d" style={{ borderStyle: c.BORDER.style, borderWidth: c.BORDER.width, borderColor: c.BORDER.color, backdropFilter: `blur(${c.GENERAL.cardBlur}px)` }}><div className="entry-sweep"/><div className="laser-matrix"/><div ref={shimmer} className="border_shimmer"/><div className="content"><div className="top"><div className="avatar-col"><div className="avatar-wrapper"><Picture src={avatar} className="avatar-img" alt="Avatar" style={{ borderColor: colors[presence?.discord_status || ''] || '#ffffff32' }}/>{u?.avatar_decoration_data?.asset && <Picture className="avatar-decoration" src={`https://cdn.discordapp.com/avatar-decoration-presets/${u.avatar_decoration_data.asset}.png`}/>}</div><span className="avatar-handle">@{u?.username || c.NAME_OVERRIDE}</span><Lyrics music={music}/></div><div className="info-wrapper"><div className="header-row"><div className="name-pronouns"><h1 id="userName" style={{ color: c.STYLE.nameColor, textShadow: c.STYLE.nameGlow ? `0 0 20px ${c.STYLE.nameColor}` : undefined }}>{c.NAME_OVERRIDE}</h1><div className="dc-badges">{dc.customBadges.map(b => <Badge key={b.label} badge={b}/>)}</div><p className="pronouns" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', margin: 0, color: c.STYLE.bioColor }}>{bio}</p></div><div className="header-widgets"><div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}><Clock date={date}/><WeatherWidget /></div></div></div><SocialLinks toast={toast}/><div className="bio_small_infomation"><div className="bio_infomation"><div className="stat-item"><Icon name="location-dot"/> {c.LOCATION_TEXT}</div></div></div></div></div></div></div></div></div>{dc.showActivityCard && a && <ActivityCard a={a} date={date}/>}<GuildCard /></div>;
}
