# 4D KMS Claude Code Starter - Install

## What is included
- `CLAUDE.md`
- `.claude/agents/*.md` project-level subagents
- `.claude/skills/*/SKILL.md` project-level skills
- `.mcp.json.example` sample MCP configuration

## Recommended placement
Place every file at the project root of your 4D KMS repository.

Example:
```text
your-project/
├── CLAUDE.md
├── .mcp.json              # copied from .mcp.json.example after editing
└── .claude/
    ├── agents/
    └── skills/
```

## Steps
1. Copy this bundle into your repository root.
2. Rename `.mcp.json.example` to `.mcp.json` if you want project-scoped MCP.
3. Remove any MCP entry you do not actually use.
4. Set required environment variables, especially `GITHUB_PERSONAL_ACCESS_TOKEN` if you enable GitHub MCP.
5. Start Claude Code in this repository.
6. Run `/agents` once to confirm the project agents appear.
7. Try `/saved-view-audit` or `/state-transition-check` to confirm skills load.

## Notes
- Project memory lives in `./CLAUDE.md`.
- Project subagents live in `.claude/agents/`.
- Project skills live in `.claude/skills/<skill-name>/SKILL.md`.
- Project-scoped MCP configuration lives in `.mcp.json`.

## Safety defaults
- Keep filesystem scope restricted to the repository root.
- Do not enable GitHub MCP without a token.
- Remove MCP servers you do not need.
- Review and approve project-scoped MCP entries when Claude Code prompts.
