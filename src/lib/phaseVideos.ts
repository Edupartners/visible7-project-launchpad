/**
 * Úvodní videa fází (Vimeo). Doplňte `vimeoId` (číslo z odkazu vimeo.com/123456789),
 * případně `hash` u neveřejných videí (vimeo.com/123456789/abcdef1234) a délku v minutách.
 * Volitelně `cover` = adresa vlastního náhledového obrázku; jinak se použije grafický náhled.
 */
export interface PhaseVideo {
  vimeoId?: string;
  hash?: string;
  minutes?: number;
  cover?: string;
}

export const PHASE_VIDEOS: Record<number, PhaseVideo> = {
  1: { vimeoId: "1252478892", minutes: 3, cover: "/video-covers/brana-1.webp" },
  2: { vimeoId: "1252493101", minutes: 2, cover: "/video-covers/brana-2.webp" },
  3: { vimeoId: "1253035782", minutes: 6, cover: "/video-covers/brana-3.webp?v=2" },
  4: { vimeoId: "1253398825", minutes: 4, cover: "/video-covers/brana-4.webp" },
  5: {},
  6: {},
  7: {},
};

export const hasVideo = (phase: number) => !!PHASE_VIDEOS[phase]?.vimeoId;

export const vimeoEmbedUrl = (v: PhaseVideo) =>
  `https://player.vimeo.com/video/${v.vimeoId}?autoplay=1&dnt=1${v.hash ? `&h=${v.hash}` : ""}`;
