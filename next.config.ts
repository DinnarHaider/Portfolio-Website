import type {NextConfig} from "next"
const config:NextConfig={serverExternalPackages:["@shikijs/rehype","@mdx-js/mdx","remark-math","remark-gfm","rehype-slug","rehype-katex"],devIndicators:false, poweredByHeader:false,experimental:{cpus:3}}
export default config
