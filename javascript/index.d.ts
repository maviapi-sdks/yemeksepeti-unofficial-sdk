export declare const DEMO_KEY: string;

export interface ClientOptions {
  /** Your maviapi API key. Default: the MAVIAPI_API_KEY environment variable, then the shared demo key. */
  apiKey?: string;
  baseUrl?: string;
  /** Milliseconds. Default 120000. */
  timeout?: number;
  fetch?: typeof fetch;
}

/** An error status answered by the API. */
export declare class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string);
}

export interface ExploreParams {
  /**
   * city to deliver to (centre of the city); ignored when lat and lng are given. One of:
   * istanbul, ankara, izmir, bursa, antalya, adana, gaziantep, konya
   */
  "city"?: string;
  /**
   * latitude of the delivery point (overrides city, needs lng)
   */
  "lat"?: string;
  /**
   * longitude of the delivery point (overrides city, needs lat)
   */
  "lng"?: string;
  /**
   * cuisine filter, a numeric cuisine id or a name such as 'Burger' or 'Pizza'
   */
  "cuisine"?: string;
  /**
   * '' (site default), 'rating' (highest first), 'delivery_time', 'distance' (nearest
   * first) or 'minimum_order_amount' (lowest first). One of: , rating, delivery_time,
   * distance, minimum_order_amount
   */
  "sort"?: string;
  /**
   * true to attach the full menu to the top results
   */
  "menu"?: boolean;
  /**
   * how many of the top results get their menu attached (1 to 3)
   */
  "menuCount"?: number;
  /**
   * Rows in one page, 1 to 60 (default 30)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export interface RestaurantByCodeParams {
  /**
   * restaurant vendor code, the `code` field from /restaurants (e.g. 'frtm')
   */
  "code": string;
  /**
   * Rows in one page, 1 to 200 (default 200)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export interface RestaurantsParams {
  /**
   * city to deliver to (centre of the city); ignored when lat and lng are given. One of:
   * istanbul, ankara, izmir, bursa, antalya, adana, gaziantep, konya
   */
  "city"?: string;
  /**
   * latitude of the delivery point (overrides city, needs lng)
   */
  "lat"?: string;
  /**
   * longitude of the delivery point (overrides city, needs lat)
   */
  "lng"?: string;
  /**
   * cuisine filter, a numeric cuisine id or a name such as 'Burger' or 'Pizza' (see the
   * id / name of available_cuisines)
   */
  "cuisine"?: string;
  /**
   * '' (site default), 'rating' (highest first), 'delivery_time', 'distance' (nearest
   * first) or 'minimum_order_amount' (lowest first). One of: , rating, delivery_time,
   * distance, minimum_order_amount
   */
  "sort"?: string;
  /**
   * Rows in one page, 1 to 60 (default 30)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export declare class YemeksepetiClient {
  constructor(options?: ClientOptions);
  request(path: string, params?: Record<string, unknown>, required?: string[]): Promise<Record<string, any>>;
  /**
   * The top 60 restaurants (in the chosen sort) delivering to a location (same rows as
   * /restaurants), optionally with the full menu (categories and products with prices)
   * attached as `menu` to the first results; also returns the total count, location,
   * applied cuisine filter and sort, and how many rows got a menu (menu_enriched).
   *
   * Each successful request uses 5 credits.
   *
   * Parameters:
   *   city (string): city to deliver to (centre of the city); ignored when lat and lng
   *     are given. One of: istanbul, ankara, izmir, bursa, antalya, adana, gaziantep,
   *     konya
   *   lat (string): latitude of the delivery point (overrides city, needs lng)
   *   lng (string): longitude of the delivery point (overrides city, needs lat)
   *   cuisine (string): cuisine filter, a numeric cuisine id or a name such as
   *     'Burger' or 'Pizza'
   *   sort (string): '' (site default), 'rating' (highest first), 'delivery_time',
   *     'distance' (nearest first) or 'minimum_order_amount' (lowest first). One of: ,
   *     rating, delivery_time, distance, minimum_order_amount
   *   menu (boolean): true to attach the full menu to the top results
   *   menuCount (integer): how many of the top results get their menu attached (1 to
   *     3)
   *   limit (integer): Rows in one page, 1 to 60 (default 30)
   *   offset (integer): Rows to skip before the page starts (default 0)
   *   undefined (string)
   *   undefined (string)
   *   undefined (string)
   */
  explore(params?: ExploreParams): Promise<Record<string, any>>;
  /**
   * Full delivery menu of one restaurant: its name, menu name, daily opening hours
   * (local Istanbul time), and every category with its products (id, name, description,
   * image, price in TRY, discounted price when a discount applies, otherwise null, and
   * sold-out flag).
   *
   * Each successful request uses 5 credits.
   *
   * Parameters:
   *   code (string, required): restaurant vendor code, the `code` field from
   *     /restaurants (e.g. 'frtm')
   *   limit (integer): Rows in one page, 1 to 200 (default 200)
   *   offset (integer): Rows to skip before the page starts (default 0)
   *   undefined (string)
   *   undefined (string)
   *   undefined (string)
   */
  restaurantByCode(params: RestaurantByCodeParams): Promise<Record<string, any>>;
  /**
   * The top 60 restaurants (in the chosen sort) delivering to a location, with rating,
   * cuisines, address, coordinates, distance, minimum order, delivery fee/time,
   * availability flags and images; plus the total count, the applied cuisine filter and
   * sort, and the cuisines available there as a list available_cuisines of {id, name,
   * count} objects (count = restaurants of that cuisine at the location).
   *
   * Each successful request uses 5 credits.
   *
   * Parameters:
   *   city (string): city to deliver to (centre of the city); ignored when lat and lng
   *     are given. One of: istanbul, ankara, izmir, bursa, antalya, adana, gaziantep,
   *     konya
   *   lat (string): latitude of the delivery point (overrides city, needs lng)
   *   lng (string): longitude of the delivery point (overrides city, needs lat)
   *   cuisine (string): cuisine filter, a numeric cuisine id or a name such as
   *     'Burger' or 'Pizza' (see the id / name of available_cuisines)
   *   sort (string): '' (site default), 'rating' (highest first), 'delivery_time',
   *     'distance' (nearest first) or 'minimum_order_amount' (lowest first). One of: ,
   *     rating, delivery_time, distance, minimum_order_amount
   *   limit (integer): Rows in one page, 1 to 60 (default 30)
   *   offset (integer): Rows to skip before the page starts (default 0)
   *   undefined (string)
   *   undefined (string)
   *   undefined (string)
   */
  restaurants(params?: RestaurantsParams): Promise<Record<string, any>>;
}
