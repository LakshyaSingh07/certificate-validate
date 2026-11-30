import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

const url = process.env.TEST_SUPABASE_URL; const key = process.env.TEST_SUPABASE_ANON_KEY;
describe.skipIf(!url || !key)("connected Supabase verification", () => {
  const client = () => createClient(url!, key!, { auth: { persistSession: false } });
  it("verifies the seeded active record through the public RPC", async () => { const { data, error } = await client().rpc("verify_certificate_by_id", { lookup_id: "BT-DEMO-2026-8K4M-7X2P-9R5D" }).single(); expect(error).toBeNull(); expect(data).toMatchObject({ status: "active", certificate_id: "BT-DEMO-2026-8K4M-7X2P-9R5D" }); expect(data).not.toHaveProperty("candidate_email"); });
  it("does not expose a draft through the public RPC", async () => { const { data, error } = await client().rpc("verify_certificate_by_id", { lookup_id: "BT-DEMO-2026-5M3H-8R6W-2D7K" }); expect(error).toBeNull(); expect(data).toEqual([]); });
  it("denies anonymous direct table reads", async () => { const { data, error } = await client().from("certificates").select("candidate_email").limit(1); expect(error ?? data).toBeTruthy(); expect(data ?? []).toEqual([]); });
});
