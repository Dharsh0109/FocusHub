# TODO

## Task: Redesign ONLY visual appearance of FocusHub frontend

- [ ] Gather repo context (frontend structure, styling system: Tailwind + custom component classes)
- [ ] Define design-system mapping to current Tailwind utilities (colors, typography, cards, buttons)
- [ ] Update `frontend/src/index.css` to match premium light theme while preserving existing classes (`btn-*`, `card`, `input`, etc.)
- [ ] Ensure responsiveness and dark-mode behavior stays intact (do not break ThemeContext)
- [ ] Update key layout styles in a minimal way (only CSS/classes) without changing JSX logic/routes
- [ ] Run frontend to verify it still compiles and all pages render
- [ ] Final check: verify no backend changes, no route/API changes, no text changes

