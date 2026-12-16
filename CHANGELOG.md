# Changelog

All notable changes to this project are listed here. Versions follow [Semantic Versioning](https://semver.org).

## [Unreleased]

- Renamed from ITBA Process Viewer to Process Viewer. The repository is now `NAIT-ITBA/process-viewer` and the plugin folder is `process-viewer`. When upgrading, delete the old `itba-process-viewer` plugin folder (`npm run install-local` does this for you)
- Live demo on GitHub Pages, with a showcase diagram that uses every feature and a documentation editor
- Builds now include THIRD-PARTY-LICENSES.txt with the licence of every bundled package (in the release zip under dist/, and on the demo site)

## 0.1.0

First version, ported from the standalone ITBA BPMN documentation viewer.

- Documentation icons on every documented element; hover to open a note
- Notes: drag by the header (double-click to snap back), resize from the bottom edge, close with ×
- Notes keep a constant on-screen size at any zoom, with a leader line back to the element
- Step through the notes one at a time with ‹ › or ← → (when nothing is selected)
- Highlight menu: activities, subprocesses, loops, hand-offs, events, collaboration, data objects
- Overview mode: below 60% zoom, notes close and icons hide
- Icons, notes and highlight counts update as the diagram is edited
