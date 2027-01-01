#!/usr/bin/env bash
# Builds the Go library for one platform: build-go.sh android|ios
set -euo pipefail
module="$(cd "$(dirname "$0")/.." && pwd)"
tools="$(mktemp -d)"
trap 'rm -rf "$tools"' EXIT

cd "$module/go"
go build -o "$tools/" golang.org/x/mobile/cmd/gomobile golang.org/x/mobile/cmd/gobind
export PATH="$tools:$PATH"
flags=(-trimpath -ldflags="-s -w")

case "${1:-}" in
  android)
    # arm64 for phones, amd64 for the emulator
    mkdir -p "$module/android/libs"
    gomobile bind -target=android/arm64,android/amd64 -androidapi 24 \
      -javapkg expo.modules.pitailnet "${flags[@]}" -o "$module/android/libs/tailnet.aar" .
    ;;
  ios)
    gomobile bind -target=ios -iosversion 16.4 "${flags[@]}" -o "$module/ios/Tailnet.xcframework" .
    ;;
  *)
    echo "usage: build-go.sh android|ios" >&2
    exit 1
    ;;
esac
