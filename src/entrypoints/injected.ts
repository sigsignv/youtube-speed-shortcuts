import { defineUnlistedScript } from "#imports";
import { onNavigateToWatchPage } from "~/utils/event";
import { createPlaybackRateController } from "~/utils/player";

export default defineUnlistedScript(() => {
  onNavigateToWatchPage(() => {
    const listener = (event: KeyboardEvent) => {
      if (event.isComposing || event.repeat || isEditableTarget(event.target)) {
        return;
      }

      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }

      if (!/^Digit\d$/.test(event.code)) {
        return;
      }

      const controller = createPlaybackRateController();

      const rate = controller.getAvailableRateMap().get(event.code);
      if (rate === undefined) {
        return;
      }

      try {
        controller.setPlaybackRate(rate);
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
});

function isEditableTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}
