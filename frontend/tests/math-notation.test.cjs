const test = require("node:test");
const assert = require("node:assert/strict");
const katex = require("katex");

test("Stokes theorem renders as display mathematics", () => {
  const formula = String.raw`\oint_{\partial \Sigma} \mathbf{F} \cdot d\mathbf{r} = \iint_{\Sigma} (\nabla \times \mathbf{F}) \cdot d\mathbf{S}`;
  const html = katex.renderToString(formula, { throwOnError: true, output: "htmlAndMathml", displayMode: true });
  assert.match(html, /katex-display/);
  assert.match(html, /∮/);
  const visibleHtml = html.replace(/<annotation[\s\S]*?<\/annotation>/, "");
  assert.doesNotMatch(visibleHtml, /\\oint/);
});

test("fractions are typeset instead of shown as raw LaTeX", () => {
  const html = katex.renderToString(String.raw`\frac{1 + \sqrt{5}}{2}`, { throwOnError: true, output: "htmlAndMathml" });
  assert.match(html, /mfrac/);
  const visibleHtml = html.replace(/<annotation[\s\S]*?<\/annotation>/, "");
  assert.doesNotMatch(visibleHtml, /\\frac/);
});
