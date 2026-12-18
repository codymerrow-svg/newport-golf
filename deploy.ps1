# Publish to https://codymerrow-svg.github.io/newport-golf/  (free GitHub Pages, gh-pages branch)
# Usage: .\deploy.ps1 -Course path\to\course3.json
param([Parameter(Mandatory = $true)][string]$Course)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
if (!(Test-Path $Course)) { throw "Course file not found: $Course" }
$c = Get-Content $Course -Raw | ConvertFrom-Json
if (!$c.H -or $c.H.Count -lt 1) { throw "That file isn't a course (no holes)." }
npm run build
if ($LASTEXITCODE) { throw "build failed" }
Copy-Item $Course dist\course.json -Force
New-Item dist\.nojekyll -ItemType File -Force | Out-Null
Push-Location dist
if (Test-Path .git) { Remove-Item .git -Recurse -Force }
git init -q -b gh-pages
git add -A
git -c user.name="Cody Merrow" -c user.email="codymerrow-svg@users.noreply.github.com" commit -qm "Deploy $(Get-Date -Format s)"
git push -f https://github.com/codymerrow-svg/newport-golf.git gh-pages
Pop-Location
Write-Host "Live in ~1 minute: https://codymerrow-svg.github.io/newport-golf/"
