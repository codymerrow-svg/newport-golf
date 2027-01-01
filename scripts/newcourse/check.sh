# bash scripts/newcourse/check.sh id : everything that must pass before a new course ships. Run from the repo root. Takes about 15 minutes.
set -e
npx tsc --noEmit -p .
npx tsc -p tsconfig.test.json; echo '{"type":"commonjs"}' > build-test/package.json
ONLY=$1 node test/away.mjs | grep -v '^island'
node test/course-cards.mjs
rm -rf dist; npx vite build > /tmp/vite.log 2>&1 || { tail -20 /tmp/vite.log; exit 1; }
NC_ID=$1 node scripts/newcourse/shots.mjs
for t in map-ui offline-ui away-ui; do timeout 560 node test/$t.mjs > /tmp/$t.log 2>&1 && echo "PASS $t" || { echo "FAIL $t"; head -20 /tmp/$t.log; exit 1; }; done
echo ALL GOOD
