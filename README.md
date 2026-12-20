<p align="center"><img src="docs/assets/banner.png" alt="eel-systemd: A desktop app that shows the status of systemd services on Linux" width="880"></p>

<p align="center"><strong>A desktop app that shows the status of systemd services on Linux</strong></p>

<p align="center"><a href="https://github.com/conao3/python-eel-systemd/stargazers"><img src="https://img.shields.io/github/stars/conao3/python-eel-systemd?style=flat" alt="GitHub stars"></a></p>

<p align="center"><a href="#features">Features</a> | <a href="#installation">Installation</a> | <a href="#usage">Usage</a> | <a href="#license">License</a></p>

<h1>eel-systemd</h1>

A desktop GUI application for viewing systemd service status, built with Python Eel and React.

## Overview

eelsystemd provides a modern web-based interface for monitoring systemd services on Linux systems. The application combines a Python backend that queries systemctl with a React frontend using Adobe's React Spectrum design system.

## Features

<img src="images/light.png" width="836" alt="Systemd unit table in the light theme">

Light theme, shown with fake systemd units.

- View and sort the loaded units that systemd normally lists, including non-service units such as sockets and timers.
- Search the snapshot by unit name, state, or description.
- Refresh on demand. If a refresh fails, the last successful snapshot stays visible.
- Switch between dark and light themes.

## Requirements

- Python 3.11 or higher and Poetry 2.x
- Node.js and Yarn for building the frontend
- Linux with systemd and an Eel-supported browser

## Installation

From the repository root:

```bash
poetry install
cd src/eelsystemd/web
yarn install --frozen-lockfile
yarn build
```

Build the frontend before running the app or building a wheel. A wheel built with
the frontend in place includes the static assets.

## Usage

From the repository root, run:

```bash
poetry run eelsystemd
```

The GUI opens a local window on port 8088 and reads a snapshot from the system
manager. Click a column header to sort it, enter a search to narrow the table, or
click **Refresh** to read a new snapshot. Search and sort stay in place on
refresh. The app does not start, stop or modify units.

<img src="images/dark.png" width="836" alt="Systemd unit table in the dark theme">

Default dark theme, shown with fake systemd units.

## Project Structure

```
eelsystemd/
├── src/
│   └── eelsystemd/
│       ├── main.py              # Python backend with Eel
│       └── web/
│           └── src/
│               ├── App.tsx      # React application root
│               └── components/
│                   └── Main.tsx # Service table component
├── pyproject.toml               # Poetry configuration
└── README.md
```

## Tech Stack

**Backend:**
- Python 3.11+
- Eel for Python/JavaScript bridge
- Read-only systemctl queries with a bounded wait

**Frontend:**
- React 19
- TypeScript
- Adobe React Spectrum
- Parcel bundler

## Development checks

From the repository root, using installed dependencies:

```bash
poetry check --lock
poetry run python -m unittest discover -s tests
cd src/eelsystemd/web
yarn typecheck
yarn test
yarn build
```

Frontend tests use Node.js 22.18 or newer. The tests use fixture data and do not
query a live systemd manager.

## License

[Apache-2.0](LICENSE)
