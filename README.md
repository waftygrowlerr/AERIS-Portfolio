# AERIS | Equipment Accountability Portfolio Demo

An independent browser-based prototype that illustrates a centralized equipment accountability workflow. This deliberately simplified, clean-room demonstration is separate from the existing private AERIS application. It is not an official Air Force system and does not contain source code, records, configuration or commit history from that repository.


## Demonstrated capabilities

- Responsive overview dashboard with live inventory metrics.
- Searchable synthetic equipment records with availability checks.
- Issue and return transactions with retained history.
- Illustrative event log and local persistence.
- Resettable fictional sample data.

## Technology

HTML, CSS and JavaScript. No dependencies, backend, analytics, network requests or credentials. State persists locally in the browser. This sample is not the full React/TypeScript AERIS application; it illustrates the core workflow in a small, inspectable implementation.

## Run locally

Open `index.html` in a browser, or serve the directory with `python -m http.server 8000` and visit `http://localhost:8000`.

To try the workflow, open Inventory, issue an available item, then open Transactions and return it. Dashboard counts and Activity update automatically. Reset demo restores the initial synthetic records.

## Limitations and sharing

No authentication, access control, encrypted persistence or tamper-resistant audit history. Not suitable for operational or personal information. Never enter real records. Review the project and obtain any applicable organizational/public-release approval before publishing. The original private repository should remain private.

This portfolio sample was prepared with AI assistance. Review, understand and test the code before presenting it as part of a technical portfolio.
