#!/usr/bin/env pwsh
$ErrorActionPreference = 'Stop'

Set-Location (Join-Path $PSScriptRoot '..')
pnpm exec tsx scripts/serve-example-rl.ts @args
exit $LASTEXITCODE
