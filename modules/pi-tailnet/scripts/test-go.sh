#!/usr/bin/env bash
# Checks and tests the Go library, and fails below 100% coverage
set -euo pipefail
cd "$(dirname "$0")/../go"
report="$(mktemp)"
trap 'rm -f "$report"' EXIT

test -z "$(gofmt -l . | tee /dev/stderr)"
go vet ./...
go test -coverprofile="$report" ./...
go tool cover -func="$report" | tee /dev/stderr | grep -q '^total:.*100.0%'
