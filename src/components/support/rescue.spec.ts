import { describe, expect, it } from "vitest";
import { rescueLine, titleFromSlug } from "./rescue";

describe("rescue card wording", () => {
  it("uses the name and programme when known", () => {
    expect(rescueLine({ firstName: "Kunle", programme: "Cyber Security" })).toBe("Hi Kunle, looks like you didn't finish starting Cyber Security. Anything I can help with?");
    expect(rescueLine({ firstName: null, programme: null })).toBe("Hi there, looks like you didn't finish starting your programme. Anything I can help with?");
  });

  it("turns a slug into a title", () => {
    expect(titleFromSlug("cyber-security")).toBe("Cyber Security");
    expect(titleFromSlug("")).toBeNull();
  });
});
