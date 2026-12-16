import "@testing-library/jest-dom";
import { toast } from "@medusajs/ui";
import { TextDecoder, TextEncoder } from "util";

// sonner 2 keeps toasts in a module-level store and replays the active ones to every Toaster that
// mounts, so a toast from one test would show up in the next; dismissing marks them all inactive.
afterEach(() => {
  toast.dismiss();
});

// jsdom lacks TextEncoder/TextDecoder, which react-router needs when the data router is loaded.
if (typeof globalThis.TextEncoder === "undefined") {
  Object.assign(globalThis, { TextEncoder, TextDecoder });
}

// jsdom lacks ResizeObserver, which Radix primitives behind @medusajs/ui call on mount.
if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// Radix Select uses pointer capture and scrollIntoView, which jsdom does not implement.
if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.releasePointerCapture = () => undefined;
}
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => undefined;
}
