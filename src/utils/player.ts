import * as v from "valibot";

const isFunction = (value: unknown) => typeof value === "function";

const YouTubePlayerSchema = v.object({
  handleGlobalKeyDown:
    v.custom<(keyCode: number, shiftKey?: boolean) => void>(isFunction),
  getAvailablePlaybackRates: v.custom<() => number[]>(isFunction),
  getPlaybackRate: v.custom<() => number>(isFunction),
  setPlaybackRate: v.custom<(rate: number) => void>(isFunction),
});

const PlaybackRateSchema = v.pipe(v.number(), v.finite(), v.gtValue(0));

export function createPlaybackRateController() {
  const player = document.getElementById("movie_player");
  if (!v.is(YouTubePlayerSchema, player)) {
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

  const increaseRateTo = (rate: number): void => {
    player.setPlaybackRate(rate - 0.25);
    // Simulate pressing the ">" key to increase the playback rate
    player.handleGlobalKeyDown(190, true);
  };

  const decreaseRateTo = (rate: number): void => {
    player.setPlaybackRate(rate + 0.25);
    // Simulate pressing the "<" key to decrease the playback rate
    player.handleGlobalKeyDown(188, true);
  };

  const getPlaybackRate = (): number => {
    return v.parse(PlaybackRateSchema, player.getPlaybackRate());
  };

  const setPlaybackRate = (rate: number): void => {
    const currentRate = getPlaybackRate();

    if (currentRate <= rate) {
      increaseRateTo(rate);
    } else {
      decreaseRateTo(rate);
      if (rate !== getPlaybackRate()) {
        increaseRateTo(rate);
      }
    }
  };

  return {
    getAvailableRateMap,
    getPlaybackRate,
    setPlaybackRate,
  };
}
