declare module '@/resources/builtin_sources.json' {
  interface BuiltinSource {
    id: string
    name: string
    description: string
    author: string
    homepage: string
    version: string
    allowShowUpdateAlert: boolean
    script: string
  }
  const sources: BuiltinSource[]
  export default sources
}
