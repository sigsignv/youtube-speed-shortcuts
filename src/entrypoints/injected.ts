import { defineUnlistedScript } from "#imports";
import { onNavigateToWatchPage } from "~/utils/event";
import {
  decreaseRateTo,
  findYouTubePlayer,
  getPlaybackRateMap,
  increaseRateTo,
  type YouTubePlayer,
} from "~/utils/player";

export default defineUnlistedScript(() => {
  onNavigateToWatchPage(() => {
    const listener = (event: KeyboardEvent) => {
      if (event.isComposing || event.repeat || isEditableTarget(event.target)) {
        return;
      }

      if (
        !event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        !/^Digit\d$/.test(event.code)
      ) {
        return;
      }

      const player = findYouTubePlayer();
      if (!player) {
        console.debug("Could not find YouTube player on watch page");
        return;
      }

      const playbackRateMap = getPlaybackRateMap(player);
      const targetRate = playbackRateMap.get(event.code);
      if (targetRate === undefined) {
        return;
      }

      applyPlaybackRate(player, targetRate);
      event.preventDefault();
    };
    document.addEventListener("keydown", listener);

    return () => {
      document.removeEventListener("keydown", listener);
    };
  });
});

function getPlaybackRate(player: YouTubePlayer): number | null {
  try {
    return player.getPlaybackRate();
  } catch (error) {
    console.error("Failed to get current playback rate:", error);
    return null;
  }
}

function applyPlaybackRate(player: YouTubePlayer, targetRate: number): void {
  const currentRate = getPlaybackRate(player);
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

  const actualRate = getPlaybackRate(player);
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

function isEditableTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}
