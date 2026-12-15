import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import "./browser.css";

// Every test starts with an empty page.
afterEach(cleanup);
