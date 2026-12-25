import createMDX from "@next/mdx";
import { wgslTurbopackRule } from "@vgpu/wgsl/next";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { rules: { "*.wgsl": wgslTurbopackRule() } },
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
};

const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-gfm"],
    rehypePlugins: [
      ["rehype-pretty-code", { theme: "github-dark", keepBackground: false }],
    ],
  },
});

export default withMDX(nextConfig);
