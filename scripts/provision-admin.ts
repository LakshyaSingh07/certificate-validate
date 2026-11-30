import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.AUTHORIZED_ADMIN_EMAIL?.trim().toLowerCase();
if (!url || !serviceKey || !email) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and AUTHORIZED_ADMIN_EMAIL.");

const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
const { data, error } = await supabase.auth.admin.listUsers({ perPage: 1000 });
if (error) throw error;
const user = data.users.find((candidate) => candidate.email?.toLowerCase() === email);
if (!user) throw new Error("Create the administrator in Supabase Authentication first; public registration must remain disabled.");
const { error: profileError } = await supabase.from("admin_profiles").upsert({ user_id: user.id });
if (profileError) throw profileError;
console.log(`Authorized administrator profile provisioned for ${email}.`);
