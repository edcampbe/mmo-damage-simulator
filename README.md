# MMO Damage Simulator

[Open the simulator](https://edcampbe.github.io/mmo-damage-simulator/) · [Classic calculator](https://edcampbe.github.io/mmo-damage-simulator/classic.html) · [Swagger demo](https://edcampbe.github.io/mmo-damage-simulator/swagger/)

Compare gear, order skills and see how war caps change expected damage in Black Desert Online. The models are community estimates. Saved builds stay in this browser.

The React app and Swagger demo calculate locally. FastAPI exposes the same rules over HTTP for other clients. The test suite compares Python results with the browser modules before publishing the site.

## Run locally

From the repository root, use Python 3.12 in a virtual environment and Node 22.18 or newer.

~~~sh
python -m pip install -e ".[test]"
npm ci
npm run build
python -m http.server 8080 --bind 127.0.0.1 --directory dist
~~~

Open [the simulator](http://127.0.0.1:8080/). For the HTTP API, run the following in another terminal with the virtual environment active.

~~~sh
python -m uvicorn app.main:app --reload
~~~

[Local Swagger UI](http://127.0.0.1:8000/docs) sends real HTTP requests.

## Check a change

~~~sh
python -m pytest -q
npm test
python -m tests.parity
python -m tests.combo_parity
npm run build
~~~

## Repository guide

- [api](api/) contains the FastAPI routes, Python rules and class data.
- [web](web/) contains React, styles and the static site build.
- [shared](shared/) contains the JavaScript rules, example requests and OpenAPI contract used by the browser demos and tests.
- [tests](tests/) covers the API, browser calculations and cross-language comparisons.
- Read the [classic model](docs/calculator.md), [PvP rules](docs/pvp.md) and [combo model](docs/combos.md).

The original API and UI main branches are preserved in the merge history. Make changes here.
