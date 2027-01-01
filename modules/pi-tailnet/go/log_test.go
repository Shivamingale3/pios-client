package tailnet

import (
	"bytes"
	"log"
	"os"
	"strings"
	"testing"
)

func TestLogLevels(t *testing.T) {
	var output bytes.Buffer
	log.SetOutput(&output)
	defer log.SetOutput(os.Stderr)
	for level, wantLines := range map[string]int{"debug": 3, "info": 2, "error": 1, "": 1} {
		output.Reset()
		SetLogLevel(level)
		logError("a")
		logInfo("b")
		logDebug("c")
		if got := strings.Count(output.String(), logTag); got != wantLines {
			t.Errorf("%q: %d lines, want %d", level, got, wantLines)
		}
	}
}
