package tailnet

import (
	"log"
	"sync/atomic"
)

// Every line carries this tag, so the feature is easy to find in the phone's logs.
const logTag = "[TAILNET-GO] "

const (
	levelError = iota
	levelInfo
	levelDebug
)

var logLevel atomic.Int32

// SetLogLevel takes the app's LOG_LEVEL. Anything unknown shows errors only.
func SetLogLevel(name string) {
	switch name {
	case "debug":
		logLevel.Store(levelDebug)
	case "info":
		logLevel.Store(levelInfo)
	default:
		logLevel.Store(levelError)
	}
}

func logAt(level int32, format string, args ...any) {
	if logLevel.Load() >= level {
		log.Printf(logTag+format, args...)
	}
}

func logError(format string, args ...any) { logAt(levelError, format, args...) }
func logInfo(format string, args ...any)  { logAt(levelInfo, format, args...) }
func logDebug(format string, args ...any) { logAt(levelDebug, format, args...) }
