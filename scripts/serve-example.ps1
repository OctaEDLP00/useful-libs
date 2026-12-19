#!/usr/bin/env pwsh

param(
  [string]$Name,
  [string]$Script
)

function Write-Color {
  <#
  .SYNOPSIS
  Write-Color is a wrapper around Write-Host delivering a lot of additional features for easier color options.
  #>
  [alias('Write-Colour')]
  [CmdletBinding()]
  param (
    [alias ('T')] [String[]]$Text,
    [alias ('C', 'ForegroundColor', 'FGC')] [ConsoleColor[]]$Color = [ConsoleColor]::White,
    [alias ('B', 'BGC')] [ConsoleColor[]]$BackGroundColor = $null,
    [alias ('Indent')][int] $StartTab = 0,
    [int] $LinesBefore = 0,
    [int] $LinesAfter = 0,
    [int] $StartSpaces = 0,
    [alias ('L')] [string] $LogFile = '',
    [Alias('DateFormat', 'TimeFormat')][string] $DateTimeFormat = 'yyyy-MM-dd HH:mm:ss',
    [alias ('LogTimeStamp')][bool] $LogTime = $true,
    [int] $LogRetry = 2,
    [ValidateSet('unknown', 'string', 'unicode', 'bigendianunicode', 'utf8', 'utf7', 'utf32', 'ascii', 'default', 'oem')][string]$Encoding = 'Unicode',
    [switch] $ShowTime,
    [switch] $NoNewLine,
    [switch] $HorizontalCenter,
    [alias('HideConsole')][switch] $NoConsoleOutput
  )
  if (-not $NoConsoleOutput) {
    $DefaultColor = $Color[0]
    if ($null -ne $BackGroundColor -and $BackGroundColor.Count -ne $Color.Count) {
      Write-Error "Colors, BackGroundColors parameters count doesn't match. Terminated."
      return
    }
    if ($LinesBefore -ne 0) {
      for ($i = 0; $i -lt $LinesBefore; $i++) {
        Write-Host -Object "`n" -NoNewline
      }
    }
    if ($HorizontalCenter) {
      $MessageLength = 0
      foreach ($Value in $Text) {
        $MessageLength += $Value.Length
      }

      $WindowWidth = $Host.UI.RawUI.BufferSize.Width
      $CenterPosition = [Math]::Max(0, $WindowWidth / 2 - [Math]::Floor($MessageLength / 2))

      if ($WindowWidth -ge $MessageLength) {
        Write-Host ("{0}" -f (' ' * $CenterPosition)) -NoNewline
      }
    }
    if ($StartTab -ne 0) {
      for ($i = 0; $i -lt $StartTab; $i++) {
        Write-Host -Object "`t" -NoNewline
      }
    }
    if ($StartSpaces -ne 0) {
      for ($i = 0; $i -lt $StartSpaces; $i++) {
        Write-Host -Object ' ' -NoNewline
      }
    }
    if ($ShowTime) {
      Write-Host -Object "[$([datetime]::Now.ToString($DateTimeFormat))] " -NoNewline
    }
    if ($Text.Count -ne 0) {
      if ($Color.Count -ge $Text.Count) {
        if ($null -eq $BackGroundColor) {
          for ($i = 0; $i -lt $Text.Length; $i++) {
            Write-Host -Object $Text[$i] -ForegroundColor $Color[$i] -NoNewline
          }
        }
        else {
          for ($i = 0; $i -lt $Text.Length; $i++) {
            Write-Host -Object $Text[$i] -ForegroundColor $Color[$i] -BackgroundColor $BackGroundColor[$i] -NoNewline
          }
        }
      }
      else {
        if ($null -eq $BackGroundColor) {
          for ($i = 0; $i -lt $Color.Length ; $i++) {
            Write-Host -Object $Text[$i] -ForegroundColor $Color[$i] -NoNewline
          }
          for ($i = $Color.Length; $i -lt $Text.Length; $i++) {
            Write-Host -Object $Text[$i] -ForegroundColor $DefaultColor -NoNewline
          }
        }
        else {
          for ($i = 0; $i -lt $Color.Length ; $i++) {
            Write-Host -Object $Text[$i] -ForegroundColor $Color[$i] -BackgroundColor $BackGroundColor[$i] -NoNewline
          }
          for ($i = $Color.Length; $i -lt $Text.Length; $i++) {
            Write-Host -Object $Text[$i] -ForegroundColor $DefaultColor -BackgroundColor $BackGroundColor[0] -NoNewline
          }
        }
      }
    }
    if ($NoNewLine -eq $true) {
      Write-Host -NoNewline
    }
    else {
      Write-Host
    }
    if ($LinesAfter -ne 0) {
      for ($i = 0; $i -lt $LinesAfter; $i++) {
        Write-Host -Object "`n" -NoNewline
      }
    }
  }
  if ($Text.Count -and $LogFile) {
    $TextToFile = ""
    for ($i = 0; $i -lt $Text.Length; $i++) {
      $TextToFile += $Text[$i]
    }
    $Saved = $false
    $Retry = 0
    do {
      $Retry++
      try {
        if ($LogTime) {
          "[$([datetime]::Now.ToString($DateTimeFormat))] $TextToFile" | Out-File -FilePath $LogFile -Encoding $Encoding -Append -ErrorAction Stop -WhatIf:$false
        }
        else {
          "$TextToFile" | Out-File -FilePath $LogFile -Encoding $Encoding -Append -ErrorAction Stop -WhatIf:$false
        }
        $Saved = $true
      }
      catch {
        if ($Saved -eq $false -and $Retry -eq $LogRetry) {
          Write-Warning "Write-Color - Couldn't write to log file $($_.Exception.Message). Tried ($Retry/$LogRetry))"
        }
        else {
          Write-Warning "Write-Color - Couldn't write to log file $($_.Exception.Message). Retrying... ($Retry/$LogRetry)"
        }
      }
    } until ($Saved -eq $true -or $Retry -ge $LogRetry)
  }
}

$ViteExamples = @(
  "csvx-example",
  "date-example",
  "dom-example",
  "intl-example",
  "keyboard-example",
  "magnifying-glass-example",
  "permissions-example",
  "storage-example",
  "uri-example",
  "utils-example",
  "vanilla-i18n-example"
)

$CliExamples = @(
  "assert-example",
  "async-pool-example",
  "b2-example",
  "cache-example",
  "case-convert-example",
  "codec-example",
  "color-example",
  "commands-example",
  "compose-example",
  "cookie-example",
  "deep-merge-example",
  "diff-example",
  "emitter-example",
  "falsify-example",
  "fetch-retry-example",
  "geo-example",
  "graph-example",
  "hash-example",
  "http-status-example",
  "id-example",
  "logger-example",
  "logic-example",
  "mime-example",
  "morph-example",
  "mutex-example",
  "neocolors-example",
  "option-example",
  "patch-example",
  "promise-example",
  "query-cast-example",
  "queue-example",
  "regex-builder-example",
  "repeat-example",
  "result-example",
  "retry-example",
  "rl-example",
  "seedrandom-example",
  "semaphore-example",
  "slugify-example",
  "state-machine-example",
  "tree-example",
  "trie-example",
  "truncate-example",
  "types-example"
)

$AllExamples = $ViteExamples + $CliExamples

function Show-Examples {
  foreach ($ex in $AllExamples) {
    Write-Color "-  $ex" -ForegroundColor DarkGray
  }
}

function Write-Enter {
  param(
    [int]$Count = 1
  )
  1..$Count | ForEach-Object { Write-Host "" }
}

function Show-Usage {
  $scriptName = if ($PSCommandName) { $PSCommandName } else { "serve-example.ps1" }
  Write-Color "Usage: $scriptName <example-name> [script]" -ForegroundColor Cyan
  Write-Enter
  Show-Examples
  Write-Enter
  Write-Color "For CLI examples, specify a script suffix:" -ForegroundColor Yellow
  Write-Color "- $scriptName rl-example basic           # runs example:basic" -ForegroundColor Gray
  Write-Color "- $scriptName rl-example installer       # runs example:installer" -ForegroundColor Gray
  Write-Color "- $scriptName rl-example autoskills-cli  # runs example:autoskills-cli" -ForegroundColor Gray
  Write-Color "- $scriptName neocolors-example example  # runs example" -ForegroundColor Gray
  Write-Enter
  Write-Color "For Vite examples, optional script (dev|build|preview):" -ForegroundColor Yellow
  Write-Color "- $scriptName date-example dev           # runs dev (default)" -ForegroundColor Gray
}

# Si no se pasó ningún parámetro, mostrar el uso e interrumpir
if ([string]::IsNullOrWhiteSpace($Name)) {
  Show-Usage
  exit 1
}

if (-not ($AllExamples -contains $Name)) {
  Write-Color "Error: unknown example '$Name'" -ForegroundColor Red
  Show-Usage
  exit 1
}

$exampleDir = "examples/$Name"

if (-not (Test-Path $exampleDir)) {
  Write-Color "Error: directory '$exampleDir' not found" -ForegroundColor Red
  exit 1
}

# Read scripts from package.json
$pkgPath = "$exampleDir/package.json"
$pkg = Get-Content $pkgPath -Raw | ConvertFrom-Json

if (Test-Path "$exampleDir/index.html") {
  # Vite project
  if ($Script) {
    Write-Color "Starting Vite server for $Name using script '$Script'..." -ForegroundColor Green
    pnpm --filter $Name $Script
  } else {
    Write-Color "Starting Vite dev server for $Name..." -ForegroundColor Green
    pnpm --filter $Name dev
  }
} else {
  # CLI project
  $exampleScripts = $pkg.scripts.PSObject.Properties.Name | Where-Object { $_ -like 'example*' }

  if ($exampleScripts.Count -eq 0) {
    Write-Color "No example scripts found in $pkgPath." -ForegroundColor Yellow
    Write-Color "Available scripts:" -ForegroundColor Cyan
    $pkg.scripts.PSObject.Properties.Name | ForEach-Object { Write-Color "  pnpm --filter $Name $_" -ForegroundColor Gray }
    exit 1
  }

  if ($Script) {
    $targetScript = if ($Script -like "example*") { $Script } else { "example:$Script" }

    $match = $exampleScripts | Where-Object { $_ -eq $targetScript -or $_ -eq $Script } | Select-Object -First 1
    if (-not $match) {
      $match = $exampleScripts | Where-Object { $_ -like "*$Script*" } | Select-Object -First 1
    }

    if ($match) {
      Write-Color "Running '$match' for $Name..." -ForegroundColor Green
      pnpm --filter $Name $match
    } else {
      Write-Color "Error: script '$targetScript' not found in $pkgPath" -ForegroundColor Red
      Write-Color "Available scripts:" -ForegroundColor Cyan
      foreach ($s in $exampleScripts) { Write-Color "  $s" -ForegroundColor Gray }
      exit 1
    }
  } else {
    if ($exampleScripts.Count -gt 1) {
      Write-Color "Multiple example scripts available. Specify which one:" -ForegroundColor Cyan
      foreach ($s in $exampleScripts) { Write-Color "  $s" -ForegroundColor Gray }
      Write-Enter
      Write-Color "Usage: serve-example.ps1 $Name <suffix>" -ForegroundColor Yellow
      Write-Color "Example: serve-example.ps1 $Name basic" -ForegroundColor Gray
      exit 1
    } else {
      $fullScript = $exampleScripts[0]
      Write-Color "Running '$fullScript' for $Name..." -ForegroundColor Green
      pnpm --filter $Name $fullScript
    }
  }
}
