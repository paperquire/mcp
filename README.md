# PaperQuire MCP server

Let Claude, Cursor, GitHub Copilot and other MCP clients turn the Markdown they write into a
polished, branded PDF. Pick one of 10 professional templates (Executive Report, Technical
Design, Business Requirements, Project Plan and more), with cover page, table of contents,
Mermaid diagrams, callouts and your brand color.

<!-- mcp-name: com.paperquire/mcp -->

This package is a small launcher for the MCP server built into the
[PaperQuire desktop app](https://paperquire.com). It finds the installed app and starts
`paperquire mcp-server` over stdio. Rendering runs locally on your machine; documents aren't
uploaded anywhere.

## Requirements

- The PaperQuire app, installed from [paperquire.com/downloads](https://paperquire.com/downloads.html)
  or with Homebrew:

  ```bash
  brew install --cask paperquire/paperquire/paperquire
  ```

- Node.js 18 or later (for `npx`).

Supported today: macOS on Apple Silicon. On Windows and Linux the launcher looks in the
default install locations; if your install is elsewhere, set `PAPERQUIRE_BIN` to the path
of the `paperquire` command.

## Setup

**Claude Code**

```bash
claude mcp add paperquire -- npx -y @paperquire/mcp
```

**Claude Desktop** (`~/Library/Application Support/Claude/claude_desktop_config.json`),
**Cursor** (`~/.cursor/mcp.json`) and other clients that use `mcpServers`:

```json
{
  "mcpServers": {
    "paperquire": {
      "command": "npx",
      "args": ["-y", "@paperquire/mcp"]
    }
  }
}
```

**VS Code / GitHub Copilot** (`.vscode/mcp.json`):

```json
{
  "servers": {
    "paperquire": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@paperquire/mcp"]
    }
  }
}
```

## Tools

| Tool | What it does | Tier |
| --- | --- | --- |
| `render` | Convert Markdown to PDF (or HTML). Options: template, title, subtitle, author, date, company, cover, toc, pageSize, primaryColor, watermark, format. Returns the output path and size. | Free (3/day) |
| `list_templates` | List all document templates with IDs, names and descriptions. | Free |
| `show_template` | Show a template's details: tokens, cover style, page config. | Free |
| `batch_render` | Render several Markdown documents to PDF in one call. | Pro |

Resource: `paperquire://config`, the merged `.paperquire.yml` configuration for the working
directory.

## Try it

> Write a one-page technical design for adding rate limiting to our checkout API, with a
> Mermaid sequence diagram, and render it with PaperQuire using the technical-design
> template and a table of contents.

## Links

- [MCP docs](https://paperquire.com/docs/mcp.html)
- [3-minute product tour](https://youtu.be/ZbcEf1FrUJo)
- [Pricing](https://paperquire.com/pricing.html): free for personal use; Pro removes the daily limit
- Support: [paperquire@gmail.com](mailto:paperquire@gmail.com)

The launcher in this repository is MIT licensed. The PaperQuire app is proprietary software,
free for personal use.
