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

export function createPlaybackRateController() {
  const player = document.getElementById("movie_player");
  if (!player || !v.is(YouTubePlayerSchema, player)) {
    throw new Error("could not find YouTube player");
  }

  const getAvailableRateMap = (): Map<string, number> => {
    const map = new Map([["Digit0", 1.0]]);

    try {
      const rates = player.getAvailablePlaybackRates();
      const availableRates = rates.filter((rate) => rate > 1.0);
      availableRates.forEach((rate, index) => {
        map.set(`Digit${index + 1}`, rate);
      });
    } catch (error) {
      console.error("Failed to get available playback rates:", error);
    }

    return map;
  };

  return {
    getAvailableRateMap,
  };
}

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

export function applyPlaybackRate(
  player: YouTubePlayer,
  targetRate: number,
): void {
  const currentRate = player.getPlaybackRate();
  if (currentRate === null) {
    return;
  }

  try {
    if (currentRate <= targetRate) {
      increaseRateTo(player, targetRate);
    } else {
      decreaseRateTo(player, targetRate);
    }
  } catch (error) {
    console.error("Failed to set playback rate:", error);
  }

  const actualRate = player.getPlaybackRate();
  if (actualRate !== targetRate) {
    console.warn(
      `Playback rate not set correctly. Expected: ${targetRate}, Actual: ${actualRate}`,
    );
    try {
      player.setPlaybackRate(targetRate);
    } catch (error) {
      console.error("Failed to set playback rate directly:", error);
    }
  }
}
