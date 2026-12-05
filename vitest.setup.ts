import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// jsdom не реалізує нативний <dialog>.showModal()/close() — мінімальний поліфіл для тестів.
if (typeof HTMLDialogElement !== "undefined") {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
    };
  }
}

afterEach(cleanup);