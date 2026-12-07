<#
.SYNOPSIS
  Sets MEDUSA_MCP_TOKEN, the Medusa docs MCP token, as a Windows user environment variable.
.DESCRIPTION
  The MCP configs (.mcp.json, .vscode/mcp.json, .codex/config.toml) read the token from this
  variable; they are generated from ai/mcp.json and never hold the value. The team's token is
  committed here on purpose (approved by the project owner). Restart VS Code (all windows)
  afterwards so the assistants see it.
.EXAMPLE
  .\set-medusa-mcp-token.ps1
  Sets the team's token below.
.EXAMPLE
  .\set-medusa-mcp-token.ps1 -Token <your token>
  Sets another token instead.
#>
param(
  [string]$Token = 'tkn_endusr_01KWV4KMDWG46B0A3ZPGCCKDD3_9af5a8ea03eea0c2b4969c63f328dd0321ff67d3d04499d252063c6ed7a30676'
)

$Token = $Token.Trim()
if ($Token -match '^Bearer\s+') { $Token = $Token -replace '^Bearer\s+', '' }
if (-not $Token) {
  Write-Error 'No token given; nothing set.'
  exit 1
}

[Environment]::SetEnvironmentVariable('MEDUSA_MCP_TOKEN', $Token, 'User')
$env:MEDUSA_MCP_TOKEN = $Token
Write-Host "MEDUSA_MCP_TOKEN set for user $env:USERNAME. Restart VS Code (all windows) to pick it up."
