#!/usr/bin/env bash
# Checks a packaged iPhone app: iOS closes an app that uses one of these without its text.
# Usage: check-ipa.sh <app.ipa>
set -euo pipefail

ipa=$1
unzip -tq "$ipa"
unzip -p "$ipa" 'Payload/*.app/main.jsbundle' | wc -c | awk '$1 < 100000 { print "The app has no code in it"; exit 1 }'
unzip -p "$ipa" 'Payload/*.app/Info.plist' | python3 -I -c '
import plistlib, sys
info = plistlib.loads(sys.stdin.buffer.read())
missing = [key for key in sys.argv[1:] if not info.get(key)]
sys.exit(f"Missing permission texts: {missing}" if missing else 0)
' NSCameraUsageDescription NSFaceIDUsageDescription NSLocalNetworkUsageDescription
