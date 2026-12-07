#!/usr/bin/env bash
# deploy.sh - how infiniteppf.com is deployed (Hostinger shared hosting, not GitHub Pages).
#
# The site is served from Hostinger:
#   account  u635401890
#   website  infiniteppf.com  (doc root /home/u635401890/domains/infiniteppf.com/public_html)
#
# Step 1 (local, this script): rebuild _deploy/site.zip from the site files, then commit + push.
#   ./deploy.sh && git add -A && git commit -m "..." && git push
#
# Step 2 (Hostinger API, 2 calls - run by Claude via the Hostinger connector, or in hPanel):
#   a) hosting_git_deploy-website-repository
#        username=u635401890 domain=infiniteppf.com
#        repository_url=https://github.com/arsh2134/infiniteppf-site branch=main directory=_repo
#      (clones into public_html/_repo, or pulls if _repo already holds this repo/branch.
#       If _repo was wiped by the archive deploy, this simply re-clones.)
#   b) hosting_websites_deploy-static-site-archive
#        username=u635401890 domain=infiniteppf.com archive_path=_repo/_deploy/site.zip
#      (extracts site.zip over public_html - overwrites the live site.)
#
# Then check https://infiniteppf.com/ and https://infiniteppf.com/fr/.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p _deploy
rm -f _deploy/site.zip
zip -r -X -q _deploy/site.zip \
  index.html quote.html thanks.html privacy.html price.html config.js consent.js app.js packages.js ppf-prices.js vehicles.js calculator.js chat.js tintpicker.js style.css assets fr teintage tint noel ppf \
  -x '*.DS_Store'
echo "Built _deploy/site.zip:"
unzip -l _deploy/site.zip | tail -n 1
