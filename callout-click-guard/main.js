const { Plugin } = require("obsidian");

const EVENT_TYPES = ["pointerdown", "mousedown", "click", "dblclick"];

const LIVE_PREVIEW_SELECTOR = ".markdown-source-view.mod-cm6.is-live-preview";

const INTERACTIVE_SELECTOR = [
  "a",
  "button",
  "input",
  "textarea",
  "select",
  "summary",
  "[role='button']",
  ".checkbox-container",
  ".task-list-item-checkbox",
  ".collapse-indicator",
  ".callout-fold",
  ".callout-title",
  ".callout-title-inner",
  ".callout-icon",
  ".edit-block-button",
  ".markdown-rendered-code-button",
  ".callout-code-button",
  ".clickable-icon"
].join(",");

const CALLOUT_SOURCE_LINE_SELECTOR = [
  ".cm-line.HyperMD-callout",
  ".cm-line.HyperMD-quote.HyperMD-callout",
  ".HyperMD-callout"
].join(",");

const CODE_BUTTON_SELECTOR = [
  ".edit-block-button",
  ".markdown-rendered-code-button",
  ".callout-code-button",
  "[aria-label*='code' i]",
  "[aria-label*='source' i]",
  "[aria-label*='edit' i]",
  "[aria-label*='код' i]",
  "[aria-label*='исход' i]",
  "[title*='code' i]",
  "[title*='source' i]",
  "[title*='edit' i]",
  "[title*='код' i]",
  "[title*='исход' i]"
].join(",");

module.exports = class CalloutClickGuardPlugin extends Plugin {
  allowSourceEditUntil = 0;

  onload() {
    for (const type of EVENT_TYPES) {
      const handler = event => this.guardCalloutClick(event);
      document.addEventListener(type, handler, true);
      this.register(() => document.removeEventListener(type, handler, true));
    }
  }

  guardCalloutClick(event) {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const livePreview = target.closest(LIVE_PREVIEW_SELECTOR);
    if (!livePreview) return;

    if (target.closest(CODE_BUTTON_SELECTOR)) {
      this.allowSourceEditUntil = Date.now() + 15000;
      return;
    }

    const sourceLine = target.closest(CALLOUT_SOURCE_LINE_SELECTOR);
    if (sourceLine) {
      if (Date.now() < this.allowSourceEditUntil || sourceLine.classList.contains("cm-active")) return;
      this.blockEvent(event);
      return;
    }

    const callout = target.closest(".callout");
    if (!callout) return;

    if (target.closest(INTERACTIVE_SELECTOR)) return;

    this.blockEvent(event);
  }

  blockEvent(event) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") {
      event.stopImmediatePropagation();
    }
  }
};
