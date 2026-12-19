import { defineUnlistedScript } from "#imports";
import { onNavigateToWatchPage } from "~/utils/event";
import { createYouTubePlayer } from "~/utils/player";

export default defineUnlistedScript(() => {
  const script = document.currentScript;
  if (!script) {
    return;
  }

  const unsubscribe = onNavigateToWatchPage(() => {
    const listener = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.repeat) {
        return;
      }

      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }

      if (!/^Digit\d$/.test(event.code)) {
        return;
      }

      if (event.composedPath().some(isEditableTarget)) {
        return;
      }

      const player = createYouTubePlayer();

      const rate = player.getAvailableRateMap().get(event.code);
      if (rate === undefined) {
        return;
      }

      try {
        player.setPlaybackRate(rate);
      } catch (error) {
        console.error("Failed to set playback rate:", error);
        return;
      }

      event.preventDefault();
    };
    document.addEventListener("keydown", listener);

    return () => {
      document.removeEventListener("keydown", listener);
    };
  });

  script.addEventListener("exit", unsubscribe, { once: true });
});

function isEditableTarget(target: EventTarget): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}
