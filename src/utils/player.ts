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

export function increaseRateTo(player: YouTubePlayer, rate: number): void {
  player.setPlaybackRate(rate - 0.25);
  // Simulate pressing the ">" key to increase the playback rate
  player.handleGlobalKeyDown(190, true);
}

export function decreaseRateTo(player: YouTubePlayer, rate: number): void {
  player.setPlaybackRate(rate + 0.25);
  // Simulate pressing the "<" key to decrease the playback rate
  player.handleGlobalKeyDown(188, true);
}

export function getPlaybackRateMap(player: YouTubePlayer): Map<string, number> {
  const map = new Map<string, number>([["Digit0", 1.0]]);

  try {
    const availableRates = player.getAvailablePlaybackRates();
    const targetRates = availableRates.filter((rate) => rate > 1.0);
    targetRates.forEach((rate, index) => {
      map.set(`Digit${index + 1}`, rate);
    });
  } catch (error) {
    console.error("Failed to get available playback rates:", error);
  }

  return map;
}
