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
    extra_crit_pct: 10,
  },
  defender: {
    spec: "ranger:awakening",
    dr: 500,
    evasion: 850,
    dr_pct: 20,
    hp: 12500,
  },
  war: "node2",
  modifiers: [
    {
      source: "gear",
      name: "Weapon upgrade",
      stat: "gray_main_ap",
      amount: 15,
    },
    {
      source: "crystal",
      name: "Critical damage",
      stat: "extra_crit_pct",
      amount: 10,
    },
    {
      source: "crystal",
      name: "HP bonus",
      stat: "hp",
      amount: 150,
      exempt: true,
    },
  ],
  skills: [
    {
      name: "Opener",
      mode: "succession",
      state: "front_sa",
      skill_crit_pct: 10,
      rows: [{ damage_pct: 1800, hits: 4, pvp_pct: 40 }],
    },
    {
      name: "Follow-up",
      mode: "awakening",
      state: "down",
      rows: [
        { damage_pct: 1800, hits: 4, pvp_pct: 40 },
        { damage_pct: 2400, hits: 3, pvp_pct: 55 },
      ],
    },
    {
      name: "Finisher",
      mode: "awakening",
      state: "back",
      skill_crit_pct: 70,
      rows: [{ damage_pct: 1800, hits: 4, pvp_pct: 40 }],
    },
  ],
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
  "wukong:ascension",
];
const wars = {
  none: "Unrestricted",
  node1: "Node War 1",
  node2: "Node War 2",
  conquest1: "Siege 1",
  conquest2: "Siege 2",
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
  evasion: "Evasion",
};
const states = {
  front: "Front",
  back: "Back",
  front_sa: "Front · Super Armor",
  back_sa: "Back · Super Armor",
  down: "Down",
  air: "Air",
};
const modes = {
  mainhand: "Main hand",
  succession: "Succession",
  awakening: "Awakening",
  ascension: "Ascension",
};
const tabs = ["Characters", "Gear & crystals", "Combo"];
const title = (s) =>
  s.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());
const options = Object.fromEntries(
  specs.map((s) => [s, s.split(":").map(title).join(" · ")]),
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
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => set(e.target.value)}>
        {Object.entries(opts).map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}
function Num({ label, obj, k, update, min = 0, max = 1000000 }) {
  return (
    <label>
      {label}
      <input
        type="number"
        step={k === "hits" ? 1 : "any"}
        min={min}
        max={max}
        value={obj[k] ?? 0}
        onChange={(e) => {
          let n = e.target.valueAsNumber;
          update(k, Number.isFinite(n) ? n : "");
        }}
      />
    </label>
  );
}
function Name({ label, value, set }) {
  return (
    <label>
      {label}
      <input
        maxLength={100}
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
function Panel({ data, edit, tab }) {
  const items = data.modifiers;
  const skills = data.skills;
  const number = (path, obj, k, label = fields[k], min = 0, max = 1000000) => (
    <Num
      key={k}
      label={label}
      obj={obj}
      k={k}
      min={min}
      max={max}
      update={(key, n) => edit([...path, key], n)}
    />
  );
  const remove = (path, list, i) =>
    edit(
      path,
      list.filter((_, j) => j !== i),
    );
  if (tab === 0)
    return (
      <>
        {["attacker", "defender"].map((side, i) => (
          <section key={side}>
            <h2>
              <i>{i ? "◇" : "⚔"}</i> {i ? "Defender" : "Attacker"}
            </h2>
            <Select
              label="Class and stance"
              value={data[side].spec}
              opts={options}
              set={(v) => edit([side, "spec"], v)}
            />
            <div className="grid">
              {Object.keys(fields)
                .slice(i ? 10 : 0, i ? 14 : 6)
                .map((k) =>
                  number(
                    [side],
                    data[side],
                    k,
                    fields[k],
                    k === "hp" ? 1 : 0,
                    ["dr_pct", "crit_pct"].includes(k) ? 100 : 1000000,
                  ),
                )}
            </div>
            {!i && (
              <details>
                <summary>Special damage bonuses</summary>
                <div className="grid">
                  {Object.keys(fields)
                    .slice(6, 10)
                    .map((k) => number([side], data[side], k))}
                </div>
              </details>
            )}
          </section>
        ))}
      </>
    );
  if (tab === 1)
    return (
      <section>
        <h2>Gear & crystals</h2>
        <p>
          Enter stat changes from items excluded from your base stats. Use one
          row per effect. HP, DR and evasion affect the defender.
        </p>
        {items.map((m, i) => {
          const path = ["modifiers", i],
            set = (k, v) => edit([...path, k], v);
          return (
            <article key={i}>
              <div className="bar">
                <b>Effect {i + 1}</b>
                <button onClick={() => remove(["modifiers"], items, i)}>
                  Remove
                </button>
              </div>
              <div className="grid">
                <Name
                  label="Item name"
                  value={m.name}
                  set={(v) => set("name", v)}
                />
                <Select
                  label="Type"
                  value={m.source}
                  opts={{ gear: "Gear", crystal: "Crystal" }}
                  set={(v) => set("source", v)}
                />
                <Select
                  label="Stat"
                  value={m.stat}
                  opts={fields}
                  set={(v) => edit(path, { ...m, stat: v, exempt: false })}
                />
                {number(path, m, "amount", "Change", -1000000)}
              </div>
              {/^(hp|crit_pct|extra_.*)$/.test(m.stat) && (
                <label className="check">
                  <input
                    type="checkbox"
                    checked={!!m.exempt}
                    onChange={(e) => set("exempt", e.target.checked)}
                  />
                  Apply after cap (exempt bonus)
                </label>
              )}
            </article>
          );
        })}
        <button
          className="add"
          disabled={items.length >= 200}
          onClick={() =>
            edit(
              ["modifiers"],
              [
                ...items,
                {
                  name: "New item",
                  source: "gear",
                  stat: "accuracy",
                  amount: 0,
                },
              ],
            )
          }
        >
          ＋ Add effect
        </button>
      </section>
    );
  return (
    <section>
      <h2>Combo sequence</h2>
      <p>
        Use the percentage applied in PvP after reductions. Set the target state
        for each skill.
      </p>
      {skills.map((s, i) => {
        const path = ["skills", i],
          set = (k, v) => edit([...path, k], v);
        function move(j) {
          let next = skills.slice();
          [next[i], next[j]] = [next[j], next[i]];
          edit(["skills"], next);
        }
        return (
          <article key={i}>
            <div className="bar">
              <b>Skill {i + 1}</b>
              <div>
                <button
                  aria-label={"Move skill " + (i + 1) + " up"}
                  disabled={!i}
                  onClick={() => move(i - 1)}
                >
                  ↑
                </button>{" "}
                <button
                  aria-label={"Move skill " + (i + 1) + " down"}
                  disabled={i === skills.length - 1}
                  onClick={() => move(i + 1)}
                >
                  ↓
                </button>{" "}
                <button
                  disabled={skills.length === 1}
                  onClick={() => remove(["skills"], skills, i)}
                >
                  Remove
                </button>
              </div>
            </div>
            <div className="grid">
              <Name
                label="Skill name"
                value={s.name}
                set={(v) => set("name", v)}
              />
              <Select
                label="Weapon mode"
                opts={modes}
                value={s.mode}
                set={(v) => set("mode", v)}
              />
              <Select
                label="Target state"
                value={s.state}
                opts={states}
                set={(v) => set("state", v)}
              />
              {number(path, s, "skill_crit_pct", "Extra crit chance %", 0, 100)}
            </div>
            {s.rows.map((row, j) => (
              <div key={j} className="hits">
                {["damage_pct", "hits", "pvp_pct"].map((k, n) =>
                  number(
                    [...path, "rows", j],
                    row,
                    k,
                    ["Damage %", "Hits", "PvP %"][n],
                    n === 1 ? 1 : 0,
                    [1e6, 1000, 100][n],
                  ),
                )}
                <button
                  aria-label={"Remove hit row " + (j + 1)}
                  disabled={s.rows.length === 1}
                  onClick={() => remove([...path, "rows"], s.rows, j)}
                >
                  ×
                </button>
              </div>
            ))}
            <button
              disabled={s.rows.length >= 100}
              onClick={() =>
                set("rows", [
                  ...s.rows,
                  { damage_pct: 100, hits: 1, pvp_pct: 100 },
                ])
              }
            >
              ＋ Hit row
            </button>
          </article>
        );
      })}
      <button
        className="add"
        disabled={skills.length >= 100}
        onClick={() =>
          edit(
            ["skills"],
            [
              ...skills,
              {
                name: "Skill " + (skills.length + 1),
                mode: "mainhand",
                state: "front",
                rows: [{ damage_pct: 100, hits: 1, pvp_pct: 100 }],
              },
            ],
          )
        }
      >
        ＋ Add skill
      </button>
    </section>
  );
}
function Report({ r, error }) {
  if (!r) return <section role="alert">{error}</section>;
  return (
    <section className="report">
      <div className="scene">
        <small>EXPECTED COMBO DAMAGE</small>
        <output>{fmt(r.expected)}</output>
        <span>{fmt(r.damage_pct_hp)}% of target HP</span>
      </div>
      <div className="body">
        <div className="bar">
          <b>Remaining HP</b>
          <strong>
            {fmt(r.remaining_hp)} / {fmt(r.stats.hp)}
          </strong>
        </div>
        <div className="track">
          <div style={{ width: r.remaining_pct + "%" }} />
        </div>
        <div className="bar note">
          <span>{fmt(r.remaining_pct)}% left</span>
          <span>
            {r.lethal_step
              ? "Lethal at skill " +
                r.lethal_step +
                " · " +
                fmt(r.overkill) +
                " overkill"
              : "Survives combo"}
          </span>
        </div>
        <h3>Damage by skill</h3>
        {r.steps.map((s, i) => (
          <details key={i}>
            <summary>
              <span className="index">{String(i + 1).padStart(2, "0")}</span>
              <span className="grow">
                {s.name}
                <em>{states[s.state]}</em>
              </span>
              <strong>
                {fmt(s.expected)}
                <em>{fmt(s.damage_pct_hp)}% HP</em>
              </strong>
            </summary>
            <p>
              AP {s.effective_ap.map(fmt).join(" / ")} · Hit {fmt(s.hit_pct)}% ·
              Crit {fmt(s.crit_pct)}%<br />
              {fmt(s.cumulative)} cumulative damage · {fmt(s.remaining_hp)} HP
              left
            </p>
          </details>
        ))}
        <details>
          <summary>Applied stats & war limits</summary>
          <p>
            Weapon AP is capped after weighting for each skill. Other stats
            include active effects.
          </p>
          {Object.entries(r.stats).map(([k, v]) => (
            <div key={k} className="bar note">
              {fields[k]}
              <span>
                {fmt(v)}
                {r.caps[k] != null ? " · cap " + fmt(r.caps[k]) : ""}
              </span>
            </div>
          ))}
          {r.caps.ap && <p>Weighted AP cap {r.caps.ap}</p>}
        </details>
      </div>
    </section>
  );
}
function App() {
  const [data, set] = useState(initial),
    [tab, go] = useState(0),
    [builds, save] = useState(read),
    [name, rename] = useState(""),
    [msg, tell] = useState("");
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
      ...builds.filter((b) => b.name !== name.trim()),
    ];
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      save(next);
      tell("Saved in this browser.");
    } catch {
      tell("Browser storage unavailable.");
    }
  }
  return (
    <>
      <header>
        <div className="wrap bar">
          <b>
            ⚔　MMO <i>Damage</i>
          </b>
          <nav>
            <a href="classic.html">Classic</a>
            <a href="https://edcampbe.github.io/mmo-damage-api/swagger/">
              API docs ↗
            </a>
          </nav>
        </div>
      </header>
      <main className="wrap">
        <div className="hero bar">
          <div>
            <small>BLACK DESERT ONLINE　 /　 PvP</small>
            <h1>Combo simulator</h1>
          </div>
          <Select
            label="War mode"
            opts={wars}
            value={data.war}
            set={(v) => edit(["war"], v)}
          />
        </div>
        <div className="layout">
          <div>
            <div className="tabs">
              {tabs.map((t, i) => (
                <button key={t} aria-pressed={i === tab} onClick={() => go(i)}>
                  {t}
                </button>
              ))}
            </div>
            <Panel {...{ data, edit, tab }} />
            <section>
              <h2>Saved builds</h2>
              <p>
                Stored on this browser. Saving with the same name updates a
                build.
              </p>
              <div className="grid">
                <Name label="Build name" value={name} set={rename} />
                <button className="add" disabled={!r} onClick={store}>
                  Save build
                </button>
              </div>
              <div role="status">{msg}</div>
              {builds.map((b) => (
                <button
                  className="saved"
                  key={b.name}
                  onClick={() => {
                    set(b.data);
                    rename(b.name);
                    tell("Loaded " + b.name);
                  }}
                >
                  Load · {b.name}
                </button>
              ))}
              <button
                onClick={() => {
                  set(initial);
                  rename("");
                  tell("Example restored.");
                }}
              >
                Reset to example
              </button>
            </section>
          </div>
          <aside id="results">
            <Report r={r} error={error} />
            <p>
              Community estimate · All planned skills count toward damage. No
              healing or timed effects.
            </p>
          </aside>
        </div>
        <a className="mobile" href="#results">
          {r
            ? fmt(r.expected) +
              " damage　·　" +
              fmt(r.remaining_pct) +
              "% HP left"
            : "Check inputs"}{" "}
          ↓
        </a>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
