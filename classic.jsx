import React, {useState} from "react";
import {createRoot} from "react-dom/client";
import {calculateDamage} from "https://edcampbe.github.io/mmo-damage-api/v1/damage.js";

const stats = ["Attack power", "Accuracy", "Defense power", "Evasion"];
const initial = [300,400,200,400];
const paths = [
  "M3 3l5 1 12 13-3 3L4 8z M13 20l7-7 M19 19l3 3 M15 7l4-4h2v3l-4 4 M3 21l6-6 M4 14l6 6",
  "M12 2L3 6v5q0 7 9 11 9-4 9-11V6z M12 6v12"
];
function Icon({n}) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d={paths[n]}/></svg>
}
function Calculator(){
  const [values,set] = useState(initial);
  const [ap,acc,dp,ev] = values.map(Number);
  const valid = values.every(v=>v!=="" && Number(v)>=0 && Number(v)<=999999);
  const base = Math.max(0,ap-dp);
  const chance = Math.min(100,Math.max(10,67+(acc-ev)/4));
  const effective = 100*(1-(1-chance/100)**2);
  const damage = valid && calculateDamage({attack_power:ap,accuracy:acc,target_dp:dp,target_evasion:ev}).final_damage;
  function change(i,v){set(values.map((x,j)=>i===j?v:x))}
  return <>
    <header><div><Icon n={0}/> MMO <span>Damage</span></div><a href="https://edcampbe.github.io/mmo-damage-api/swagger/">API docs ↗</a></header>
    <main>
      <div className="intro"><div><small>◆　BLACK DESERT ONLINE　 /　 V1</small>
      <h1>Damage calculator</h1></div>
      <button className="reset" onClick={()=>set(initial)}>↺　Reset stats</button></div>
      <div className="layout">
        <div className="inputs">{["Attacker","Target"].map((title,n)=>
          <section key={title}><h2><Icon n={n}/>{title}</h2>
          {[2*n,2*n+1].map(i=><div className="row" key={i}>
            <label htmlFor={"s"+i}>{stats[i]}</label>
            <div className="step"><button aria-label={"Decrease "+stats[i]} onClick={()=>change(i,Math.max(0,Number(values[i])-1))}>−</button>
            <input type="number" min="0" max="999999" step="any" id={"s"+i} value={values[i]} onChange={e=>change(i,e.target.value)}/>
            <button aria-label={"Increase "+stats[i]} onClick={()=>change(i,Math.min(999999,Number(values[i])+1))}>+</button></div>
          </div>)}</section>)}
          {!valid && <p role="alert">Enter four numbers from 0 to 999,999.</p>}
        </div>
        <section className="results">
          <div className="scene"><small>EXPECTED DAMAGE</small>
          <output aria-live="polite">{valid?damage.toFixed(2):"—"}</output></div>
          <div className="metrics">
          <div className="row">Base damage<strong>{valid?Number(base.toFixed(2)):"—"}</strong></div>
          {[chance,effective].map((v,i)=><div key={i}><div className="row">{i?"Effective hit chance":"Single hit chance"}<strong>{valid?Number(v.toFixed(2))+"%":"—"}</strong></div>
          <div className="track"><div style={{width:(valid?v:0)+"%"}}/></div></div>)}
          </div>
        </section>
      </div>
      <details><summary>How is damage calculated?</summary>
      <p>Subtract defense from attack power, with a minimum of zero. Hit chance starts at 67% and changes by one percentage point per four points of accuracy minus evasion, capped between 10% and 100%.</p>
      <p>Expected damage equals base damage × the chance of landing at least one of two independent hits. This simplified BDO v1 model excludes other game modifiers.</p></details>
    </main></>
}
createRoot(document.getElementById("root")).render(<Calculator/>);
