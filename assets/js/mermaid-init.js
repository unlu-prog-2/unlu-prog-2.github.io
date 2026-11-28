import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.esm.min.mjs";

function normalizeMermaidBlocks() {
  const codeBlocks = document.querySelectorAll("pre > code.language-mermaid");

  codeBlocks.forEach((code) => {
    const pre = code.parentElement;
    if (!pre || !pre.parentElement) return;

    const container = document.createElement("pre");
    container.className = "mermaid";
    container.textContent = (code.textContent || "").replace(/\\n/g, "<br/>");
    pre.replaceWith(container);
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  normalizeMermaidBlocks();
  mermaid.initialize({
    startOnLoad: false,
    look: "handDrawn",
    handDrawnSeed: 7,
    theme: "base",
    themeVariables: {
      fontFamily: "Kalam, cursive",
      fontSize: "17px",
      primaryColor: "#ffffff",
      primaryBorderColor: "#1d1d1f",
      primaryTextColor: "#1d1d1f",
      lineColor: "#1d1d1f",
      secondaryColor: "#ffd23f",
      tertiaryColor: "#f1ece1",
      background: "#fbf7ef",
    },
  });
  await document.fonts.load("17px Kalam");
  await mermaid.run({ querySelector: "pre.mermaid" });
});
