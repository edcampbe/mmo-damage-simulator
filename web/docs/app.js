import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { calculateCombo } from "https://edcampbe.github.io/mmo-damage-api/v2/combo.js";
const initial = {
  attacker: {
    spec: "warrior:succession",
    main_ap: 330,
    awakening_ap: 340,
    gray_main_ap: 700,
    gray_awakening_ap: 710,
    accuracy: 850,
    crit_pct: 30,
    extra_crit_pct: 10
  },
  defender: {
    spec: "ranger:awakening",
    dr: 500,
    evasion: 850,
    dr_pct: 20,
    hp: 12500
  },
  war: "node2",
  modifiers: [
    {
      source: "gear",
      name: "Weapon upgrade",
      stat: "gray_main_ap",
      amount: 15
    },
    {
      source: "crystal",
      name: "Critical damage",
      stat: "extra_crit_pct",
      amount: 10
    },
    {
      source: "crystal",
      name: "HP bonus",
      stat: "hp",
      amount: 150,
      exempt: true
    }
  ],
  skills: [
    {
      name: "Opener",
      mode: "succession",
      state: "front_sa",
      skill_crit_pct: 10,
      rows: [{ damage_pct: 1800, hits: 4, pvp_pct: 40 }]
    },
    {
      name: "Follow-up",
      mode: "awakening",
      state: "down",
      rows: [
        { damage_pct: 1800, hits: 4, pvp_pct: 40 },
        { damage_pct: 2400, hits: 3, pvp_pct: 55 }
      ]
    },
    {
      name: "Finisher",
      mode: "awakening",
      state: "back",
      skill_crit_pct: 70,
      rows: [{ damage_pct: 1800, hits: 4, pvp_pct: 40 }]
    }
  ]
};
const specs = [
  "agent:succession",
  "archer:ascension",
  "berserker:awakening",
  "berserker:succession",
  "corsair:awakening",
  "corsair:succession",
  "dark-knight:awakening",
  "dark-knight:succession",
  "deadeye:ascension",
  "dosa:awakening",
  "dosa:succession",
  "drakania:awakening",
  "drakania:succession",
  "guardian:awakening",
  "guardian:succession",
  "hashashin:awakening",
  "hashashin:succession",
  "kunoichi:awakening",
  "kunoichi:succession",
  "lahn:awakening",
  "lahn:succession",
  "maegu:awakening",
  "maegu:succession",
  "maehwa:awakening",
  "maehwa:succession",
  "musa:awakening",
  "musa:succession",
  "mystic:awakening",
  "mystic:succession",
  "ninja:awakening",
  "ninja:succession",
  "nova:awakening",
  "nova:succession",
  "ranger:awakening",
  "ranger:succession",
  "sage:awakening",
  "sage:succession",
  "scholar:ascension",
  "seraph:ascension",
  "shai:talent",
  "sorceress:awakening",
  "sorceress:succession",
  "striker:awakening",
  "striker:succession",
  "tamer:awakening",
  "tamer:succession",
  "valkyrie:awakening",
  "valkyrie:succession",
  "warrior:awakening",
  "warrior:succession",
  "witch:awakening",
  "witch:succession",
  "wizard:awakening",
  "wizard:succession",
  "woosa:awakening",
  "woosa:succession",
  "wukong:ascension"
];
const wars = {
  none: "Unrestricted",
  node1: "Node War 1",
  node2: "Node War 2",
  conquest1: "Siege 1",
  conquest2: "Siege 2"
};
const fields = {
  main_ap: "Main AP",
  awakening_ap: "Awakening AP",
  gray_main_ap: "Gray main PvP AP",
  gray_awakening_ap: "Gray awakening PvP AP",
  accuracy: "Accuracy",
  crit_pct: "Crit chance %",
  extra_crit_pct: "Extra crit %",
  extra_back_pct: "Extra back %",
  extra_down_pct: "Extra down %",
  extra_air_pct: "Extra air %",
  hp: "Max HP",
  dr: "Damage reduction",
  dr_pct: "DR rate %",
  evasion: "Evasion"
};
const states = {
  front: "Front",
  back: "Back",
  front_sa: "Front \xB7 Super Armor",
  back_sa: "Back \xB7 Super Armor",
  down: "Down",
  air: "Air"
};
const modes = {
  mainhand: "Main hand",
  succession: "Succession",
  awakening: "Awakening",
  ascension: "Ascension"
};
const tabs = ["Characters", "Gear & crystals", "Combo"];
const title = (s) => s.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());
const options = Object.fromEntries(
  specs.map((s) => [s, s.split(":").map(title).join(" \xB7 ")])
);
const fmt = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
const storage = "mmo.damage.builds.v2";
function read() {
  try {
    return JSON.parse(localStorage.getItem(storage)) || [];
  } catch {
    return [];
  }
}
function Select({ label, value, opts, set }) {
  return /* @__PURE__ */ React.createElement("label", null, label, /* @__PURE__ */ React.createElement("select", { value, onChange: (e) => set(e.target.value) }, Object.entries(opts).map(([v, t]) => /* @__PURE__ */ React.createElement("option", { key: v, value: v }, t))));
}
function Num({ label, obj, k, update, min = 0, max = 1e6 }) {
  return /* @__PURE__ */ React.createElement("label", null, label, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "number",
      step: k === "hits" ? 1 : "any",
      min,
      max,
      value: obj[k] ?? 0,
      onChange: (e) => {
        let n = e.target.valueAsNumber;
        update(k, Number.isFinite(n) ? n : "");
      }
    }
  ));
}
function Name({ label, value, set }) {
  return /* @__PURE__ */ React.createElement("label", null, label, /* @__PURE__ */ React.createElement(
    "input",
    {
      maxLength: 100,
      value,
      onChange: (e) => set(e.target.value)
    }
  ));
}
function Panel({ data, edit, tab }) {
  const items = data.modifiers;
  const skills = data.skills;
  const number = (path, obj, k, label = fields[k], min = 0, max = 1e6) => /* @__PURE__ */ React.createElement(
    Num,
    {
      key: k,
      label,
      obj,
      k,
      min,
      max,
      update: (key, n) => edit([...path, key], n)
    }
  );
  const remove = (path, list, i) => edit(
    path,
    list.filter((_, j) => j !== i)
  );
  if (tab === 0)
    return /* @__PURE__ */ React.createElement(React.Fragment, null, ["attacker", "defender"].map((side, i) => /* @__PURE__ */ React.createElement("section", { key: side }, /* @__PURE__ */ React.createElement("h2", null, /* @__PURE__ */ React.createElement("i", null, i ? "\u25C7" : "\u2694"), " ", i ? "Defender" : "Attacker"), /* @__PURE__ */ React.createElement(
      Select,
      {
        label: "Class and stance",
        value: data[side].spec,
        opts: options,
        set: (v) => edit([side, "spec"], v)
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "grid" }, Object.keys(fields).slice(i ? 10 : 0, i ? 14 : 6).map(
      (k) => number(
        [side],
        data[side],
        k,
        fields[k],
        k === "hp" ? 1 : 0,
        ["dr_pct", "crit_pct"].includes(k) ? 100 : 1e6
      )
    )), !i && /* @__PURE__ */ React.createElement("details", null, /* @__PURE__ */ React.createElement("summary", null, "Special damage bonuses"), /* @__PURE__ */ React.createElement("div", { className: "grid" }, Object.keys(fields).slice(6, 10).map((k) => number([side], data[side], k)))))));
  if (tab === 1)
    return /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("h2", null, "Gear & crystals"), /* @__PURE__ */ React.createElement("p", null, "Enter stat changes from items excluded from your base stats. Use one row per effect. HP, DR and evasion affect the defender."), items.map((m, i) => {
      const path = ["modifiers", i], set = (k, v) => edit([...path, k], v);
      return /* @__PURE__ */ React.createElement("article", { key: i }, /* @__PURE__ */ React.createElement("div", { className: "bar" }, /* @__PURE__ */ React.createElement("b", null, "Effect ", i + 1), /* @__PURE__ */ React.createElement("button", { onClick: () => remove(["modifiers"], items, i) }, "Remove")), /* @__PURE__ */ React.createElement("div", { className: "grid" }, /* @__PURE__ */ React.createElement(
        Name,
        {
          label: "Item name",
          value: m.name,
          set: (v) => set("name", v)
        }
      ), /* @__PURE__ */ React.createElement(
        Select,
        {
          label: "Type",
          value: m.source,
          opts: { gear: "Gear", crystal: "Crystal" },
          set: (v) => set("source", v)
        }
      ), /* @__PURE__ */ React.createElement(
        Select,
        {
          label: "Stat",
          value: m.stat,
          opts: fields,
          set: (v) => edit(path, { ...m, stat: v, exempt: false })
        }
      ), number(path, m, "amount", "Change", -1e6)), /^(hp|crit_pct|extra_.*)$/.test(m.stat) && /* @__PURE__ */ React.createElement("label", { className: "check" }, /* @__PURE__ */ React.createElement(
        "input",
        {
          type: "checkbox",
          checked: !!m.exempt,
          onChange: (e) => set("exempt", e.target.checked)
        }
      ), "Apply after cap (exempt bonus)"));
    }), /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "add",
        disabled: items.length >= 200,
        onClick: () => edit(
          ["modifiers"],
          [
            ...items,
            {
              name: "New item",
              source: "gear",
              stat: "accuracy",
              amount: 0
            }
          ]
        )
      },
      "\uFF0B Add effect"
    ));
  return /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("h2", null, "Combo sequence"), /* @__PURE__ */ React.createElement("p", null, "Use the percentage applied in PvP after reductions. Set the target state for each skill."), skills.map((s, i) => {
    const path = ["skills", i], set = (k, v) => edit([...path, k], v);
    function move(j) {
      let next = skills.slice();
      [next[i], next[j]] = [next[j], next[i]];
      edit(["skills"], next);
    }
    return /* @__PURE__ */ React.createElement("article", { key: i }, /* @__PURE__ */ React.createElement("div", { className: "bar" }, /* @__PURE__ */ React.createElement("b", null, "Skill ", i + 1), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(
      "button",
      {
        "aria-label": "Move skill " + (i + 1) + " up",
        disabled: !i,
        onClick: () => move(i - 1)
      },
      "\u2191"
    ), " ", /* @__PURE__ */ React.createElement(
      "button",
      {
        "aria-label": "Move skill " + (i + 1) + " down",
        disabled: i === skills.length - 1,
        onClick: () => move(i + 1)
      },
      "\u2193"
    ), " ", /* @__PURE__ */ React.createElement(
      "button",
      {
        disabled: skills.length === 1,
        onClick: () => remove(["skills"], skills, i)
      },
      "Remove"
    ))), /* @__PURE__ */ React.createElement("div", { className: "grid" }, /* @__PURE__ */ React.createElement(
      Name,
      {
        label: "Skill name",
        value: s.name,
        set: (v) => set("name", v)
      }
    ), /* @__PURE__ */ React.createElement(
      Select,
      {
        label: "Weapon mode",
        opts: modes,
        value: s.mode,
        set: (v) => set("mode", v)
      }
    ), /* @__PURE__ */ React.createElement(
      Select,
      {
        label: "Target state",
        value: s.state,
        opts: states,
        set: (v) => set("state", v)
      }
    ), number(path, s, "skill_crit_pct", "Extra crit chance %", 0, 100)), s.rows.map((row, j) => /* @__PURE__ */ React.createElement("div", { key: j, className: "hits" }, ["damage_pct", "hits", "pvp_pct"].map(
      (k, n) => number(
        [...path, "rows", j],
        row,
        k,
        ["Damage %", "Hits", "PvP %"][n],
        n === 1 ? 1 : 0,
        [1e6, 1e3, 100][n]
      )
    ), /* @__PURE__ */ React.createElement(
      "button",
      {
        "aria-label": "Remove hit row " + (j + 1),
        disabled: s.rows.length === 1,
        onClick: () => remove([...path, "rows"], s.rows, j)
      },
      "\xD7"
    ))), /* @__PURE__ */ React.createElement(
      "button",
      {
        disabled: s.rows.length >= 100,
        onClick: () => set("rows", [
          ...s.rows,
          { damage_pct: 100, hits: 1, pvp_pct: 100 }
        ])
      },
      "\uFF0B Hit row"
    ));
  }), /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "add",
      disabled: skills.length >= 100,
      onClick: () => edit(
        ["skills"],
        [
          ...skills,
          {
            name: "Skill " + (skills.length + 1),
            mode: "mainhand",
            state: "front",
            rows: [{ damage_pct: 100, hits: 1, pvp_pct: 100 }]
          }
        ]
      )
    },
    "\uFF0B Add skill"
  ));
}
function Report({ r, error }) {
  if (!r) return /* @__PURE__ */ React.createElement("section", { role: "alert" }, error);
  return /* @__PURE__ */ React.createElement("section", { className: "report" }, /* @__PURE__ */ React.createElement("div", { className: "scene" }, /* @__PURE__ */ React.createElement("small", null, "EXPECTED COMBO DAMAGE"), /* @__PURE__ */ React.createElement("output", null, fmt(r.expected)), /* @__PURE__ */ React.createElement("span", null, fmt(r.damage_pct_hp), "% of target HP")), /* @__PURE__ */ React.createElement("div", { className: "body" }, /* @__PURE__ */ React.createElement("div", { className: "bar" }, /* @__PURE__ */ React.createElement("b", null, "Remaining HP"), /* @__PURE__ */ React.createElement("strong", null, fmt(r.remaining_hp), " / ", fmt(r.stats.hp))), /* @__PURE__ */ React.createElement("div", { className: "track" }, /* @__PURE__ */ React.createElement("div", { style: { width: r.remaining_pct + "%" } })), /* @__PURE__ */ React.createElement("div", { className: "bar note" }, /* @__PURE__ */ React.createElement("span", null, fmt(r.remaining_pct), "% left"), /* @__PURE__ */ React.createElement("span", null, r.lethal_step ? "Lethal at skill " + r.lethal_step + " \xB7 " + fmt(r.overkill) + " overkill" : "Survives combo")), /* @__PURE__ */ React.createElement("h3", null, "Damage by skill"), r.steps.map((s, i) => /* @__PURE__ */ React.createElement("details", { key: i }, /* @__PURE__ */ React.createElement("summary", null, /* @__PURE__ */ React.createElement("span", { className: "index" }, String(i + 1).padStart(2, "0")), /* @__PURE__ */ React.createElement("span", { className: "grow" }, s.name, /* @__PURE__ */ React.createElement("em", null, states[s.state])), /* @__PURE__ */ React.createElement("strong", null, fmt(s.expected), /* @__PURE__ */ React.createElement("em", null, fmt(s.damage_pct_hp), "% HP"))), /* @__PURE__ */ React.createElement("p", null, "AP ", s.effective_ap.map(fmt).join(" / "), " \xB7 Hit ", fmt(s.hit_pct), "% \xB7 Crit ", fmt(s.crit_pct), "%", /* @__PURE__ */ React.createElement("br", null), fmt(s.cumulative), " cumulative damage \xB7 ", fmt(s.remaining_hp), " HP left"))), /* @__PURE__ */ React.createElement("details", null, /* @__PURE__ */ React.createElement("summary", null, "Applied stats & war limits"), /* @__PURE__ */ React.createElement("p", null, "Weapon AP is capped after weighting for each skill. Other stats include active effects."), Object.entries(r.stats).map(([k, v]) => /* @__PURE__ */ React.createElement("div", { key: k, className: "bar note" }, fields[k], /* @__PURE__ */ React.createElement("span", null, fmt(v), r.caps[k] != null ? " \xB7 cap " + fmt(r.caps[k]) : ""))), r.caps.ap && /* @__PURE__ */ React.createElement("p", null, "Weighted AP cap ", r.caps.ap))));
}
function App() {
  const [data, set] = useState(initial), [tab, go] = useState(0), [builds, save] = useState(read), [name, rename] = useState(""), [msg, tell] = useState("");
  function edit(path, v) {
    let next = structuredClone(data);
    let key = path.pop();
    path.reduce((x, k) => x[k], next)[key] = v;
    set(next);
    tell("");
  }
  let r, error;
  try {
    r = calculateCombo(data);
  } catch (e) {
    error = e.message;
  }
  function store() {
    if (!name.trim()) return tell("Enter a build name first.");
    const next = [
      { name: name.trim(), data },
      ...builds.filter((b) => b.name !== name.trim())
    ];
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      save(next);
      tell("Saved in this browser.");
    } catch {
      tell("Browser storage unavailable.");
    }
  }
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("header", null, /* @__PURE__ */ React.createElement("div", { className: "wrap bar" }, /* @__PURE__ */ React.createElement("b", null, "\u2694\u3000MMO ", /* @__PURE__ */ React.createElement("i", null, "Damage")), /* @__PURE__ */ React.createElement("nav", null, /* @__PURE__ */ React.createElement("a", { href: "classic.html" }, "Classic"), /* @__PURE__ */ React.createElement("a", { href: "https://edcampbe.github.io/mmo-damage-api/swagger/" }, "API docs \u2197")))), /* @__PURE__ */ React.createElement("main", { className: "wrap" }, /* @__PURE__ */ React.createElement("div", { className: "hero bar" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("small", null, "BLACK DESERT ONLINE\u3000 /\u3000 PvP"), /* @__PURE__ */ React.createElement("h1", null, "Combo simulator")), /* @__PURE__ */ React.createElement(
    Select,
    {
      label: "War mode",
      opts: wars,
      value: data.war,
      set: (v) => edit(["war"], v)
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "layout" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "tabs" }, tabs.map((t, i) => /* @__PURE__ */ React.createElement("button", { key: t, "aria-pressed": i === tab, onClick: () => go(i) }, t))), /* @__PURE__ */ React.createElement(Panel, { ...{ data, edit, tab } }), /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("h2", null, "Saved builds"), /* @__PURE__ */ React.createElement("p", null, "Stored on this browser. Saving with the same name updates a build."), /* @__PURE__ */ React.createElement("div", { className: "grid" }, /* @__PURE__ */ React.createElement(Name, { label: "Build name", value: name, set: rename }), /* @__PURE__ */ React.createElement("button", { className: "add", disabled: !r, onClick: store }, "Save build")), /* @__PURE__ */ React.createElement("div", { role: "status" }, msg), builds.map((b) => /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "saved",
      key: b.name,
      onClick: () => {
        set(b.data);
        rename(b.name);
        tell("Loaded " + b.name);
      }
    },
    "Load \xB7 ",
    b.name
  )), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => {
        set(initial);
        rename("");
        tell("Example restored.");
      }
    },
    "Reset to example"
  ))), /* @__PURE__ */ React.createElement("aside", { id: "results" }, /* @__PURE__ */ React.createElement(Report, { r, error }), /* @__PURE__ */ React.createElement("p", null, "Community estimate \xB7 All planned skills count toward damage. No healing or timed effects."))), /* @__PURE__ */ React.createElement("a", { className: "mobile", href: "#results" }, r ? fmt(r.expected) + " damage\u3000\xB7\u3000" + fmt(r.remaining_pct) + "% HP left" : "Check inputs", " ", "\u2193")));
}
createRoot(document.getElementById("root")).render(/* @__PURE__ */ React.createElement(App, null));
