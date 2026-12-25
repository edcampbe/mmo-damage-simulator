import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { calculateDamage } from "https://edcampbe.github.io/mmo-damage-api/v1/damage.js";
const stats = ["Attack power", "Accuracy", "Defense power", "Evasion"];
const initial = [300, 400, 200, 400];
const paths = [
  "M3 3l5 1 12 13-3 3L4 8z M13 20l7-7 M19 19l3 3 M15 7l4-4h2v3l-4 4 M3 21l6-6 M4 14l6 6",
  "M12 2L3 6v5q0 7 9 11 9-4 9-11V6z M12 6v12"
];
function Icon({ n }) {
  return /* @__PURE__ */ React.createElement("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.6", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: paths[n] }));
}
function Calculator() {
  const [values, set] = useState(initial);
  const [ap, acc, dp, ev] = values.map(Number);
  const valid = values.every((v) => v !== "" && Number(v) >= 0 && Number(v) <= 999999);
  const base = Math.max(0, ap - dp);
  const chance = Math.min(100, Math.max(10, 67 + (acc - ev) / 4));
  const effective = 100 * (1 - (1 - chance / 100) ** 2);
  const damage = valid && calculateDamage({ attack_power: ap, accuracy: acc, target_dp: dp, target_evasion: ev }).final_damage;
  function change(i, v) {
    set(values.map((x, j) => i === j ? v : x));
  }
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("header", null, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Icon, { n: 0 }), " MMO ", /* @__PURE__ */ React.createElement("span", null, "Damage")), /* @__PURE__ */ React.createElement("a", { href: "https://edcampbe.github.io/mmo-damage-api/swagger/" }, "API docs \u2197")), /* @__PURE__ */ React.createElement("main", null, /* @__PURE__ */ React.createElement("div", { className: "intro" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("small", null, "\u25C6\u3000BLACK DESERT ONLINE\u3000 /\u3000 V1"), /* @__PURE__ */ React.createElement("h1", null, "Damage calculator")), /* @__PURE__ */ React.createElement("button", { className: "reset", onClick: () => set(initial) }, "\u21BA\u3000Reset stats")), /* @__PURE__ */ React.createElement("div", { className: "layout" }, /* @__PURE__ */ React.createElement("div", { className: "inputs" }, ["Attacker", "Target"].map((title, n) => /* @__PURE__ */ React.createElement("section", { key: title }, /* @__PURE__ */ React.createElement("h2", null, /* @__PURE__ */ React.createElement(Icon, { n }), title), [2 * n, 2 * n + 1].map((i) => /* @__PURE__ */ React.createElement("div", { className: "row", key: i }, /* @__PURE__ */ React.createElement("label", { htmlFor: "s" + i }, stats[i]), /* @__PURE__ */ React.createElement("div", { className: "step" }, /* @__PURE__ */ React.createElement("button", { "aria-label": "Decrease " + stats[i], onClick: () => change(i, Math.max(0, Number(values[i]) - 1)) }, "\u2212"), /* @__PURE__ */ React.createElement("input", { type: "number", min: "0", max: "999999", step: "any", id: "s" + i, value: values[i], onChange: (e) => change(i, e.target.value) }), /* @__PURE__ */ React.createElement("button", { "aria-label": "Increase " + stats[i], onClick: () => change(i, Math.min(999999, Number(values[i]) + 1)) }, "+")))))), !valid && /* @__PURE__ */ React.createElement("p", { role: "alert" }, "Enter four numbers from 0 to 999,999.")), /* @__PURE__ */ React.createElement("section", { className: "results" }, /* @__PURE__ */ React.createElement("div", { className: "scene" }, /* @__PURE__ */ React.createElement("small", null, "EXPECTED DAMAGE"), /* @__PURE__ */ React.createElement("output", { "aria-live": "polite" }, valid ? damage.toFixed(2) : "\u2014")), /* @__PURE__ */ React.createElement("div", { className: "metrics" }, /* @__PURE__ */ React.createElement("div", { className: "row" }, "Base damage", /* @__PURE__ */ React.createElement("strong", null, valid ? Number(base.toFixed(2)) : "\u2014")), [chance, effective].map((v, i) => /* @__PURE__ */ React.createElement("div", { key: i }, /* @__PURE__ */ React.createElement("div", { className: "row" }, i ? "Effective hit chance" : "Single hit chance", /* @__PURE__ */ React.createElement("strong", null, valid ? Number(v.toFixed(2)) + "%" : "\u2014")), /* @__PURE__ */ React.createElement("div", { className: "track" }, /* @__PURE__ */ React.createElement("div", { style: { width: (valid ? v : 0) + "%" } }))))))), /* @__PURE__ */ React.createElement("details", null, /* @__PURE__ */ React.createElement("summary", null, "How is damage calculated?"), /* @__PURE__ */ React.createElement("p", null, "Subtract defense from attack power, with a minimum of zero. Hit chance starts at 67% and changes by one percentage point per four points of accuracy minus evasion, capped between 10% and 100%."), /* @__PURE__ */ React.createElement("p", null, "Expected damage equals base damage \xD7 the chance of landing at least one of two independent hits. This simplified BDO v1 model excludes other game modifiers."))));
}
createRoot(document.getElementById("root")).render(/* @__PURE__ */ React.createElement(Calculator, null));
