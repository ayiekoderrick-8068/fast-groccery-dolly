import { useEffect, useState } from "react";
import { api } from "../api";

// Fetches products for a params object. `loading` is derived (the stored result
// belongs to a different query than the current one) rather than set inside the
// effect, and a stale response from a superseded query is ignored. On a failed
// request the previously shown list is kept, as before.
export function useProductList(params) {
  const key = JSON.stringify(params);
  const [result, setResult] = useState({ key: null, list: [] });

  useEffect(() => {
    let cancelled = false;
    api.products(JSON.parse(key))
      .then((list) => { if (!cancelled) setResult({ key, list }); })
      .catch(() => { if (!cancelled) setResult((r) => ({ key, list: r.list })); });
    return () => { cancelled = true; };
  }, [key]);

  return { list: result.list, loading: result.key !== key };
}
