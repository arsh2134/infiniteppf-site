# infiniteppf.com

The landing page for Infinite Auto Care's XPEL paint protection film ads, in English and French at `/fr/`.

It's a static site hosted on Hostinger (not GitHub Pages). To publish an edit: run `./deploy.sh` to rebuild `_deploy/site.zip`, commit and push, then run the two Hostinger API calls listed in `deploy.sh`.

All site settings live in `config.js`:
- offer on/off and its end date
- the film name for each package
- the Meta Pixel ID
