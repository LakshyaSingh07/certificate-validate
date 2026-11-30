import { z } from "zod";

const schema = z.object({ NEXT_PUBLIC_APP_URL: z.url(), NEXT_PUBLIC_SUPABASE_URL: z.url(), NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(20), AUTHORIZED_ADMIN_EMAIL: z.email(), EMAIL_ENABLED: z.enum(["true", "false"]).default("false") });
const parsed = schema.safeParse(process.env);
if (!parsed.success) { console.error(z.prettifyError(parsed.error)); process.exit(1); }
if (parsed.data.EMAIL_ENABLED === "true" && (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM)) { console.error("EMAIL_ENABLED=true requires RESEND_API_KEY and EMAIL_FROM."); process.exit(1); }
console.log("Environment configuration is valid.");
