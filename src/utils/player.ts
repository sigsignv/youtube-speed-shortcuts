import * as v from "valibot";

const isFunction = (value: unknown) => typeof value === "function";

const YouTubePlayerSchema = v.object({
  handleGlobalKeyDown:
    v.custom<(keyCode: number, shiftKey?: boolean) => void>(isFunction),
  getAvailablePlaybackRates: v.custom<() => number[]>(isFunction),
  getPlaybackRate: v.custom<() => number>(isFunction),
  setPlaybackRate: v.custom<(rate: number) => void>(isFunction),
});

export type YouTubePlayer = v.InferInput<typeof YouTubePlayerSchema>;

export function findYouTubePlayer(): YouTubePlayer | null {
  const element = document.getElementById("movie_player");
  return v.is(YouTubePlayerSchema, element) ? element : null;
}
