// Drop-in replacement for app/components/Loading.jsx:
// every page that does `import Loading from "@/app/components/Loading"` now shows the FINTS loader.
export { WorkspaceLoader as default } from "@/components/fints";