export interface Track {
    title: string;
    artist?: string;
    src: string;
    cover?: string;
    lyricsKey?: string;
}
export interface Social {
    label: string;
    icon: string;
    url: string;
    isCopy?: boolean;
}
export interface Weather {
    current: {
        temperature_2m: number;
        weather_code: number;
        wind_speed_10m: number;
        precipitation: number;
    };
    daily: {
        temperature_2m_min: number[];
        temperature_2m_max: number[];
    };
}
export interface Activity {
    name: string;
    type: number;
    details?: string;
    state?: string;
    application_id?: string;
    assets?: {
        large_image?: string;
    };
    timestamps?: {
        start?: number;
        end?: number;
    };
}
export interface Presence {
    discord_status: string;
    discord_user: {
        id: string;
        username: string;
        avatar?: string;
        avatar_decoration_data?: {
            asset: string;
        };
    };
    activities?: Activity[];
}
export interface Invite {
    guild?: {
        id: string;
        name: string;
        icon?: string;
        description?: string;
    };
    approximate_presence_count?: number;
    approximate_member_count?: number;
}
export type Scene = 'profile' | 'card' | 'social';
