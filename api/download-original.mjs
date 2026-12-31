// Standalone Vercel Node.js Web Handler; each request uses current server env.
import { createSupabaseDownloadHandler } from '../server/downloads/supabase-provider.mjs';
export default {
 async fetch(request) {
  return createSupabaseDownloadHandler({env:process.env})(request);
 }
};
