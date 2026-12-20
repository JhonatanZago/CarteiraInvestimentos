# Tasks

## Diagnosis

- [x] Inspect the React route tree, AppShell, theme provider, legacy styles, and reference geometry.
- [x] Record the root cause and route inventory in local evidence.

## Theme and shared shell

- [x] Keep ThemeProvider as the single root theme authority.
- [x] Preserve the shared authenticated AppShell and circular theme transition.
- [x] Fix router-derived active rail styling.

## Shared components and pages

- [x] Add shared Sapphire page/table wrappers backed by existing effects.
- [x] Migrate resource page wrappers without changing API behavior.
- [ ] Review remaining route-specific visual drift and document unsupported backend capabilities.

## Tests and validation

- [ ] Run typecheck/build/unit tests.
- [ ] Capture dark/light screenshots and compare shared geometry.
- [ ] Exercise theme persistence, navigation, hover, modal/table behavior, and reduced-motion paths.
- [ ] Run strict OpenSpec validation.
- [ ] Record coverage and any pre-existing quality-gate limitation without altering gate configuration.
