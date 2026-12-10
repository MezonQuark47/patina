import type { Thru } from "@thru/sdk/client";

type Account = Awaited<ReturnType<Thru["accounts"]["get"]>>;

/**
 * An account read from the browser, which reaches the node without an API key
 * and shares its per-address limit with every other tab. A failed read is tried
 * again a few times; only "not found" comes back as null, anything else throws.
 */
export async function readAccount(thru: Thru, address: string, attempts = 4): Promise<Account | null> {
  for (let i = 0; ; i++) {
    try {
      return await thru.accounts.get(address);
    } catch (err) {
      if (/not.found/i.test(String(err))) return null;
      if (i + 1 >= attempts) throw err;
      await new Promise((r) => setTimeout(r, 800 * (i + 1)));
    }
  }
}
