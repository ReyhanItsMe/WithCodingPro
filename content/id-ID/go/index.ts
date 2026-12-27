import { readLessons } from "../js/kit";

const S = (label: string, url: string) => ({ label, url });
const tour = (label: string, page: string) => S(`A Tour of Go: ${label}`, `https://go.dev/tour/${page}`);
const pkg = (label: string, page: string) => S(`Go: ${label}`, `https://pkg.go.dev/${page}`);
const godev = (label: string, page: string) => S(`Go: ${label}`, `https://go.dev/${page}`);

const SOURCES = {
  "go-tour-basics": tour("Basics", "basics/1"),
  "go-tour-flow": tour("Flow control statements", "flowcontrol/1"),
  "go-tour-moretypes": tour("More types", "moretypes/1"),
  "go-tour-methods": tour("Methods and interfaces", "methods/1"),
  "go-tour-concurrency": tour("Concurrency", "concurrency/1"),
  "go-fmt": pkg("fmt", "fmt"),
  "go-strconv": pkg("strconv", "strconv"),
  "go-strings": pkg("strings", "strings"),
  "go-slices": pkg("slices", "slices"),
  "go-maps": pkg("maps", "maps"),
  "go-cmp": pkg("cmp", "cmp"),
  "go-errors": pkg("errors", "errors"),
  "go-sync": pkg("sync", "sync"),
  "go-context": pkg("context", "context"),
  "go-time": pkg("time", "time"),
  "go-http": pkg("net/http", "net/http"),
  "go-httptest": pkg("net/http/httptest", "net/http/httptest"),
  "go-json": pkg("encoding/json", "encoding/json"),
  "go-os": pkg("os", "os"),
  "go-filepath": pkg("path/filepath", "path/filepath"),
  "go-testing": pkg("testing", "testing"),
  "go-flag": pkg("flag", "flag"),
  "go-effective": godev("Effective Go", "doc/effective_go"),
  "go-spec": godev("Spesifikasi bahasa Go", "ref/spec"),
  "go-routing": godev("Routing enhancements for Go 1.22", "blog/routing-enhancements"),
  "go-race": godev("Data race detector", "doc/articles/race_detector"),
  "go-getting-started": godev("Tutorial: getting started", "doc/tutorial/getting-started"),
  "go-add-test": godev("Tutorial: add a test", "doc/tutorial/add-a-test"),
};

const files = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
export const goLessons = Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "systems", lang: "go", level: "beginner", category: "go" }, SOURCES));
