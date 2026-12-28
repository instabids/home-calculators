# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.1.0] - Unreleased

- Add 36 calculator definitions and enable 64 existing definitions for embedding.
- Add the Open Home Quote Standard bid-sheet builder as the eighth reference widget.
- Keep the original ordering as a prefix. Derive list limits from the included calculator catalog.
- Keep the five read-only stdio tools and the separate dataset query limit of 100.
- Require signed provenance on manual npm publication and check version parity.

## [1.0.2] - 2026-12-26

### Changed

- Switch Official MCP Registry namespace (`mcpName` / `server.json` `name`) to `ai.instabids/home-calculators` under `ai.instabids/*` DNS ownership.
- Update package guides and discovery files to reflect live npmjs.com availability (`npm install @instabids/home-calculators` and `npx -y -p @instabids/home-calculators instabids-home-calculators-mcp`) while keeping HTML-first quick starts and Context7 rules within the 255-character limit.

## [1.0.1] - 2026-12-26

### Added

- Read-only stdio MCP CLI bin `instabids-home-calculators-mcp` for Node >=18 using built-ins only, zero API keys and zero network calls.
- Five tools: `list_calculators`, `get_calculator`, `list_datasets`, `get_dataset`, and `build_embed_snippet`.
- Four live calculator embeds: `basement-finishing-materials`, `custom-closet-shelving-sizing`, `plantation-shutter-sizing`, and `window-blinds-curtain-sizing`, increasing the live catalog from 104 to 108 (101 calculators + 7 static widgets).

### Changed

- Remove `remotes` from `server.json`; the npm package provides stdio transport.
- Match package, registry and CLI versions before release validation and builds.
- Preserve FRIDAY #659484 HTML-first quick starts and pending npm publication guidance.

- Lead quick starts with no-npm HTML embeds using `paint` and `btu-hvac-sizing`.
- Remove state-specific props from default quick-start examples and keep URLs national.
- Add an explicit pending npm publication notice directing users to working HTML embeds or cloning and building the GitHub repository locally (`npm install && npm run build`).

## [1.0.0] - 2026-12-26

### Added

- MIT React and vanilla JavaScript SDK with 165 calculator specs and 104 live embeds.
- Catalogs for 26 open-data hubs and 38 CC BY 4.0 datasets.
- Primary authority source URLs, a 2026-12-26 snapshot, and a 30-day refresh cadence.
- MCP Registry metadata, Context7 configuration, coding-agent guides, and catalog reference.
- Monthly npm release workflow using OIDC and provenance.
- Discovery slug, packaging, source provenance, and copy boundary guards.

### Fixed

- Replaced stale README embed examples with exact live catalog slugs.
