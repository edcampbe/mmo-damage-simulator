# MMO Damage

[Open the simulator](https://edcampbe.github.io/mmo-damage-ui/) · [Classic calculator](https://edcampbe.github.io/mmo-damage-ui/classic.html)

Build a matchup, apply item stat changes and order skills. Builds are saved to localStorage on the current browser. The example uses the [combo API fixture](https://github.com/edcampbe/mmo-damage-api/blob/main/docs/v2/combo.json). Keep the specialization list aligned with the API when new classes arrive.

Run `npx esbuild@0.28.2 app.jsx --outfile=docs/app.js` after editing the simulator. Use classic.jsx and docs/classic.js for the original calculator. Commit generated JavaScript with the source. Serve docs via HTTP to preview. GitHub Pages publishes main /docs. React loads from esm.sh and damage modules load from the API's Pages site. No build data is sent to a server.
