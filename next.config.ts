import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_SUPABASE_URL: "https://cmtbdohagcpfajlvmhvk.supabase.co",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "TEMPEL_KUNCI_PANJANG_SB_PUBLISHABLE_KAMU_DISINI"
  }
};

export default nextConfig;