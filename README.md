<p align="center"><img src="docs/assets/banner.png" alt="eel-systemd: A desktop app that shows the status of systemd services on Linux" width="880"></p>
<p align="center"><strong>A desktop app that shows the status of systemd services on Linux</strong></p>
<p align="center"><a href="LICENSE"><img src="https://img.shields.io/github/license/conao3/python-eel-systemd" alt="License"></a> <a href="https://github.com/conao3/python-eel-systemd/stargazers"><img src="https://img.shields.io/github/stars/conao3/python-eel-systemd?style=flat" alt="GitHub stars"></a></p>
<p align="center"><a href="#features">Features</a> | <a href="#installation">Installation</a> | <a href="#usage">Usage</a> | <a href="#license">License</a></p>

Checking the state of dozens of `systemd` units in a terminal requires repeating `systemctl` flags and scrolling through dense text output. `eel-systemd` provides a read-only Linux desktop interface that lists `systemd` unit statuses in a clean, searchable UI. It pairs a Python Eel backend serving on port `8088` with a React 19, TypeScript, and React Spectrum frontend.

<p align="center">
  <img src="images/light.png" alt="eel-systemd light theme" width="420">
  <img src="images/dark.png" alt="eel-systemd dark theme" width="420">
</p>

## Features

- Read-only inspection of Linux `systemd` service statuses without mutating system state.
- Python Eel backend bound to local port `8088` bridging `systemctl` queries to the desktop window.
- React 19 and TypeScript frontend styled with Adobe React Spectrum components.
- Built-in light and dark visual themes matching desktop preferences.

## Installation

Clone the repository, install Python dependencies with Poetry, and build the frontend bundle with Yarn:

```bash
git clone https://github.com/conao3/python-eel-systemd.git
cd python-eel-systemd
poetry install
cd src/eelsystemd/web
yarn install --frozen-lockfile
yarn build
cd ../../..
```

## Usage

Start the desktop application from the repository root:

```bash
poetry run eelsystemd
```

The Eel server starts on `http://localhost:8088` and opens the desktop window displaying your current `systemd` units.

## License

Licensed under the [Apache License 2.0](LICENSE). Copyright (c) conao3.
