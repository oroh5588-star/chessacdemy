#!/bin/bash
# Google Cloud Shell: creates the Hebrew recordings, builds the site and puts it online.
# The sign-in stays in Cloud Shell. If recordings fail, the site still goes online without them.
P=ches-academy
stop() { echo; echo "STOPPED: $1"; echo "Send Claude a photo of this window."; exit 1; }
echo "1/5 Signing in (if a window opens, press Authorize)"
gcloud projects describe "$P" >/dev/null 2>/tmp/chess-err || { tail -3 /tmp/chess-err; stop "This Google account cannot open the project $P. Use the account that opened the Firebase project."; }
echo "2/5 Downloading the site"
rm -rf "$HOME/chess-academy-build"
git clone -q --depth 1 -b claude/chess-academy-upgrade https://github.com/oroh5588-star/chessacdemy "$HOME/chess-academy-build" || stop "The download failed."
cd "$HOME/chess-academy-build" || exit 1
npm ci --silent --no-audit --no-fund || stop "Installing the build tools failed."
echo "3/5 Creating the recordings (a few minutes)"
export GOOGLE_PROJECT="$P" GOOGLE_TOKEN
GOOGLE_TOKEN=$(gcloud auth print-access-token) || stop "Google did not confirm the sign-in."
VOICE_OK=yes
gcloud services enable texttospeech.googleapis.com --project "$P" --quiet 2>&1 | tail -2
node scripts/make-voice.mjs --go || VOICE_OK=no
echo "Turning on games with a friend"
FRIEND_OK=yes
gcloud services enable firestore.googleapis.com firebaserules.googleapis.com --project "$P" --quiet 2>&1 | tail -2
node scripts/friend-db.mjs || FRIEND_OK=no
echo "4/5 Building"
npm run build --silent >/tmp/chess-build.log 2>&1 || { tail -5 /tmp/chess-build.log; stop "The build failed."; }
echo "5/5 Putting the site online"
GOOGLE_TOKEN=$(gcloud auth print-access-token)
node scripts/publish.mjs || stop "The upload failed. The old site is still online."
echo
[ $VOICE_OK = yes ] && echo "DONE. The new site is live, with recordings: https://$P.web.app" || echo "DONE. The new site is live WITHOUT recordings: https://$P.web.app  (send Claude a photo, the reason is above)"
[ $FRIEND_OK = yes ] && echo "Games with a friend: ON" || echo "Games with a friend: OFF  (send Claude a photo, the reason is above)"
