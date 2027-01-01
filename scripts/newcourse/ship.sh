# bash scripts/newcourse/ship.sh NN "message" OUTDIR : commits, then writes golf-updateNN.bundle and shipNN.ps1 to OUTDIR. The ps1 (run next to the v10-shell folder) pushes main and republishes the site.
set -e
N=$1; O=$3; mkdir -p "$O"; git add -u; git add scripts/newcourse public/away public/cards src; git reset -q public/course.json 2>/dev/null || true; git commit -qm "$2"
git fetch -q origin main; git merge-base --is-ancestor origin/main HEAD || { echo 'someone else pushed to main: rebase, test again, then ship'; exit 1; }
B=$(git rev-parse origin/main); H=$(git rev-parse --short=7 HEAD); git bundle create "$O/golf-update$N.bundle" $B..HEAD HEAD 2>&1 | tail -1
cat > "$O/ship$N.ps1" <<P
Set-Location (Join-Path \$PSScriptRoot 'v10-shell')
\$o='..\\ship-log.txt'
"start $N" | Out-File \$o -Encoding utf8
git fetch -q ..\\golf-update$N.bundle HEAD 2>&1 | Out-File \$o -Append -Encoding utf8
git merge --ff-only FETCH_HEAD 2>&1 | Out-File \$o -Append -Encoding utf8
\$h = git rev-parse --short HEAD; "head \$h" | Out-File \$o -Append -Encoding utf8
if (\$h -like '$H*') {
 git push -q origin HEAD:main 2>&1 | Out-File \$o -Append -Encoding utf8
 git branch -f main HEAD 2>&1 | Out-File \$o -Append -Encoding utf8
 powershell -ExecutionPolicy Bypass -File .\\deploy.ps1 -Course ..\\course3.json 2>&1 | Out-File \$o -Append -Encoding utf8
}
"FINISHED" | Out-File \$o -Append -Encoding utf8
P
echo "$B -> $H"; ls dist/assets/index-*.js
