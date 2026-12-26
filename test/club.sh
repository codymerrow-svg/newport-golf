#!/bin/sh
set -eu
mkdir -p build-test
node_modules/.bin/esbuild test/clubCareer.test.ts --platform=node --bundle --outfile=build-test/club.cjs
node build-test/club.cjs
