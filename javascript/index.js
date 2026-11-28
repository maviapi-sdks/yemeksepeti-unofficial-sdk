// Unofficial Yemeksepeti API client for JavaScript and TypeScript.
// Not affiliated with Yemeksepeti. Endpoint reference: https://maviapi.com/apis/yemeksepeti

export const DEMO_KEY = "mvk_test_playground_5f3c1a8d";

/** An error status answered by the API. */
export class ApiError extends Error {
  constructor(status, code, message) {
    super(`${status} ${code}: ${message}`);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export class YemeksepetiClient {
  /**
   * With no apiKey it uses the MAVIAPI_API_KEY environment variable, then the
   * shared demo key.
   */
  constructor({ apiKey, baseUrl, timeout = 120_000, fetch: fetcher } = {}) {
    const env = globalThis.process?.env ?? {};
    this.apiKey = apiKey || env.MAVIAPI_API_KEY || DEMO_KEY;
    let root = baseUrl || env.MAVIAPI_BASE_URL || "https://api.maviapi.com";
    while (root.endsWith("/")) root = root.slice(0, -1);
    this.baseUrl = root + "/v1/sites/yemeksepeti";
    this.timeout = timeout;
    this.fetch = fetcher ?? ((...args) => globalThis.fetch(...args));
  }

  /**
   * The top 60 restaurants (in the chosen sort) delivering to a location (same rows as
   * /restaurants), optionally with the full menu (categories and products with prices)
   * attached as `menu` to the first results; also returns the total count, location,
   * applied cuisine filter and sort, and how many rows got a menu (menu_enriched).
   *
   * Each successful request uses 5 credits.
   */
  explore(params = {}) {
    return this.request("/explore", params, []);
  }

  /**
   * Full delivery menu of one restaurant: its name, menu name, daily opening hours
   * (local Istanbul time), and every category with its products (id, name, description,
   * image, price in TRY, discounted price when a discount applies, otherwise null, and
   * sold-out flag).
   *
   * Each successful request uses 5 credits.
   */
  restaurantByCode(params) {
    return this.request("/restaurant/{code}", params, ["code"]);
  }

  /**
   * The top 60 restaurants (in the chosen sort) delivering to a location, with rating,
   * cuisines, address, coordinates, distance, minimum order, delivery fee/time,
   * availability flags and images; plus the total count, the applied cuisine filter and
   * sort, and the cuisines available there as a list available_cuisines of {id, name,
   * count} objects (count = restaurants of that cuisine at the location).
   *
   * Each successful request uses 5 credits.
   */
  restaurants(params = {}) {
    return this.request("/restaurants", params, []);
  }

  /** GET one endpoint path. Parameters named in the path go there, the rest in the query. */
  async request(path, params = {}, required = []) {
    for (const name of required) {
      if (params[name] == null) throw new TypeError(`Missing required parameter: ${name}`);
    }
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(params)) {
      if (value == null) continue;
      const token = `{${name}}`;
      if (path.includes(token)) path = path.replace(token, encodeURIComponent(String(value)));
      else query.set(name, String(value));
    }
    const search = query.toString();
    const response = await this.fetch(this.baseUrl + path + (search ? `?${search}` : ""), {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        Accept: "application/json",
        "User-Agent": "yemeksepeti-unofficial-sdk/0.1.0 (javascript)",
      },
      signal: AbortSignal.timeout(this.timeout),
    });
    const text = await response.text();
    let body = null;
    try {
      body = JSON.parse(text);
    } catch {}
    if (!response.ok) {
      throw new ApiError(response.status, body?.error ?? "http_error", body?.message ?? text.slice(0, 200));
    }
    return body;
  }
}
