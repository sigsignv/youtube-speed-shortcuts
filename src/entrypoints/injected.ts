import { defineUnlistedScript } from "#imports";
import { onNavigateToWatchPage } from "~/utils/event";
import {
  applyPlaybackRate,
  createPlaybackRateController,
  findYouTubePlayer,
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

      const controller = createPlaybackRateController();
      const rateMap = controller.getAvailableRateMap();
      const targetRate = rateMap.get(event.code);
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

function isEditableTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}
