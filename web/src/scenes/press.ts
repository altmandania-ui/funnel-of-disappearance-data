import type { Scene } from "../engine/scene";

interface Slide { image: HTMLImageElement; ready: boolean; headline: boolean; title: string }

/**
 * 06 — What the press shows. Vertical strips cut from the images news outlets chose for the
 * last 24 hours of coverage, hard-contrast monochrome. Articles that actually name the subject
 * in their headline are tinted in the alert color.
 *
 * The picture changes twice a second at most, well under photosensitivity guidance (3 flashes/s).
 */
export function createPressScene(): Scene {
  const STRIPS = 24, BEATS_PER_SECOND = 2;
  let slides: Slide[] = [], lastBeat = -1, caption = "", loadedFor: unknown = null;

  return {
    id: "press",
    duration: 14,
    enabled: (d) => d.articles.some((a) => a.image),

    enter({ data }) {
      lastBeat = -1;
      if (loadedFor === data.articles) return; // keep images across loops; reload only on new data
      loadedFor = data.articles;
      slides = [];
      for (const a of data.articles.slice(0, 60)) {
        if (!a.image || !/^https?:\/\//i.test(a.image)) continue;
        const image = new Image();
        image.referrerPolicy = "no-referrer";
        const slide: Slide = { image, ready: false, headline: a.relevance === "title", title: a.title };
        image.onload = () => (slide.ready = true);
        image.src = a.image; // hot-linked from the outlet, never stored
        slides.push(slide);
      }
    },

    draw({ ctx, width, height, data, audio, palette, dict, readout }, { t }) {
      const ready = slides.filter((s) => s.ready && s.image.naturalWidth > 0);
      const beat = Math.floor(t * BEATS_PER_SECOND);
      if (beat !== lastBeat && ready.length) {
        lastBeat = beat;
        ctx.fillStyle = palette.css("void", 0.6);
        ctx.fillRect(0, 0, width, height);
        const stripW = Math.ceil(width / STRIPS);
        for (let s = 0; s < STRIPS; s++) {
          if (Math.random() < 0.4) continue;
          const slide = ready[(beat * 7 + s * 13) % ready.length]!;
          const iw = slide.image.naturalWidth, ih = slide.image.naturalHeight;
          ctx.filter = "grayscale(1) contrast(3)";
          ctx.drawImage(slide.image, Math.floor((s / STRIPS) * iw), 0, Math.max(1, Math.floor(iw / STRIPS)), ih, s * stripW, 0, stripW, height);
          ctx.filter = "none";
          if (slide.headline) {
            ctx.globalCompositeOperation = "multiply";
            ctx.fillStyle = palette.css("alert");
            ctx.fillRect(s * stripW, 0, stripW, height);
            ctx.globalCompositeOperation = "source-over";
          }
        }
        ctx.fillStyle = palette.css("void", 0.4);
        for (let y = 0; y < height; y += 3) ctx.fillRect(0, y, width, 1); // scanlines
        caption = ready[beat % ready.length]!.title;
        audio.impact(0.55);
        audio.burst(0.12, 0.5, 800);
      }
      audio.sub(0.4, 40);
      audio.tone(0.025, 12000);
      readout(dict.hud.press({ articles: data.articles.length, headline: data.headlineArticles, caption: caption.slice(0, 56) }));
    },

    explain: ({ data, dict }) => dict.scenes.press(data),
  };
}
