import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { resetPilihan } from "@/lib/interaksi-store";

afterEach(() => {
  cleanup();
  resetPilihan();
});
