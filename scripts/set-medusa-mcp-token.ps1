<#
.SYNOPSIS
  Sets MEDUSA_MCP_TOKEN, the Medusa docs MCP token, as a Windows user environment variable.
.DESCRIPTION
  The MCP configs (.mcp.json, .vscode/mcp.json, .codex/config.toml) read the token from this
  variable; they are generated from ai/mcp.json and never hold the value. Restart VS Code (all
  windows) afterwards so the assistants see it.
.EXAMPLE
  .\scripts\set-medusa-mcp-token.ps1
  Prompts for the token without echoing it.
#>
param(
  [string]$Token
)

if (-not $Token) {
  $secure = Read-Host -Prompt 'Medusa MCP token (from Medusa Cloud)' -AsSecureString
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { $Token = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
}

$Token = $Token.Trim()
if ($Token -match '^Bearer\s+') { $Token = $Token -replace '^Bearer\s+', '' }
if (-not $Token) {
  Write-Error 'No token given; nothing set.'
  exit 1
}

[Environment]::SetEnvironmentVariable('MEDUSA_MCP_TOKEN', $Token, 'User')
$env:MEDUSA_MCP_TOKEN = $Token
Write-Host "MEDUSA_MCP_TOKEN set for user $env:USERNAME. Restart VS Code (all windows) to pick it up."
