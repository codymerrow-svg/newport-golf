# bash scripts/newcourse/setup.sh : what a fresh computer needs to build, test and draw a course. Run from the repo root.
set -e
export PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
npm ci --no-audit --no-fund --silent
npm i --no-save --no-audit --no-fund --silent playwright-core esbuild
python3 -c "import numpy,scipy,cv2,tifffile,laspy,lazrs,shapely,PIL" 2>/dev/null || pip install --break-system-packages -q numpy scipy opencv-python-headless tifffile imagecodecs laspy lazrs shapely pillow
[ -f public/course.json ] || { [ -f test/fake_course.py ] && python3 test/fake_course.py; git show origin/gh-pages:course.json > public/course.json 2>/dev/null || curl -fsS https://codymerrow-svg.github.io/newport-golf/course.json -o public/course.json || cp test/fake_course.json public/course.json; }
(command -v google-chrome || command -v chromium || ls /opt/google/chrome/chrome || ls ~/.cache/ms-playwright /opt/pw-browsers) 2>/dev/null | head -2 || echo 'NO CHROME: npx playwright-core install chromium'
echo ready; ls -la public/course.json
