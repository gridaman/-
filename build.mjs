// npm run build  — bundles main.js into dist/app.js. Uses ../work/node_modules when town/node_modules is absent.
import {existsSync} from 'fs'
const local=new URL('./node_modules/',import.meta.url).pathname,shared=new URL('../work/node_modules/',import.meta.url).pathname
const root=existsSync(local+'esbuild')?local:shared
const esbuild=await import(root+'esbuild/lib/main.js')
await esbuild.build({entryPoints:['main.js'],bundle:true,minify:true,format:'esm',outfile:'dist/app.js',nodePaths:[root],logLevel:'info'})
