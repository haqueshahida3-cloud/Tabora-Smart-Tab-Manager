import { describe, expect, it } from "vitest";
import { escapeHtml } from "../src/core/utils.js";

describe("escapeHtml", () => {
  it("escapes all HTML-significant characters", () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;",
    );
  });

  it("escapes ampersands before other entities (no double-escaping bugs)", () => {
    expect(escapeHtml("a & b")).toBe("a &amp; b");
    expect(escapeHtml("&lt;")).toBe("&amp;lt;");
  });

  it("escapes single quotes so attribute values cannot break out", () => {
    expect(escapeHtml("it's")).toBe("it&#39;s");
  });

  it("neutralises a hostile tab title used inside a double-quoted attribute", () => {
    const hostile = '" onmouseover="alert(1)';
    const escaped = escapeHtml(hostile);
    expect(escaped).not.toContain('"');
    expect(escaped).toContain("&quot;");
  });

  it("leaves ordinary text untouched", () => {
    expect(escapeHtml("Example — Tab 1")).toBe("Example — Tab 1");
    expect(escapeHtml("বাংলা")).toBe("বাংলা");
  });
});
