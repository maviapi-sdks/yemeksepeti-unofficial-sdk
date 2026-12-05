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
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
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
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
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
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export declare class YemeksepetiClient {
  constructor(options?: ClientOptions);
  request(path: string, params?: Record<string, unknown>, required?: string[]): Promise<Record<string, any>>;
  /**
   * The top 60 restaurants delivering to a location (same rows as /restaurants),
   * optionally with the full menu on the first results.
   *
   * The menu (categories and products with prices) is attached as `menu`. Also returns
   * the total count, location, applied cuisine filter and sort, and menu_enriched (how
   * many rows got a menu).
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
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
   *   fields (string): Row fields to keep in a list answer, comma separated (at most
   *     50). A dot reaches into an object, or into each object of an array (venue.city).
   *     A name no row has is a 400 that lists the fields a row has
   *   cursor (string): pagination.next_cursor of the previous page, sent with the same
   *     other params: the next page of the same stored copy of the list, so a walk never
   *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
   *     for other params is 400 invalid_cursor; a copy that is gone is 410
   *     cursor_expired (start again without cursor)
   *   max_age (integer): Serve a stored answer only when it was read at most this many
   *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
   *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
   *     refresh=true. Any other value is 400 invalid_max_age
   */
  explore(params?: ExploreParams): Promise<Record<string, any>>;
  /**
   * Full delivery menu of one restaurant: opening hours and every category with its
   * products and prices.
   *
   * Opening hours are in local Istanbul time. Prices are in TRY; the discounted price is
   * null unless a discount applies.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   *
   * Parameters:
   *   code (string, required): restaurant vendor code, the `code` field from
   *     /restaurants (e.g. 'frtm')
   *   limit (integer): Rows in one page, 1 to 200 (default 200)
   *   offset (integer): Rows to skip before the page starts (default 0)
   *   fields (string): Row fields to keep in a list answer, comma separated (at most
   *     50). A dot reaches into an object, or into each object of an array (venue.city).
   *     A name no row has is a 400 that lists the fields a row has
   *   cursor (string): pagination.next_cursor of the previous page, sent with the same
   *     other params: the next page of the same stored copy of the list, so a walk never
   *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
   *     for other params is 400 invalid_cursor; a copy that is gone is 410
   *     cursor_expired (start again without cursor)
   *   max_age (integer): Serve a stored answer only when it was read at most this many
   *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
   *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
   *     refresh=true. Any other value is 400 invalid_max_age
   */
  restaurantByCode(params: RestaurantByCodeParams): Promise<Record<string, any>>;
  /**
   * The top 60 restaurants (in the chosen sort) delivering to a location, with rating,
   * cuisines, fees and delivery time.
   *
   * Also returns the total count, the applied cuisine filter and sort, and
   * available_cuisines, a list of {id, name, count} (count = restaurants of that cuisine
   * at the location).
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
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
   *   fields (string): Row fields to keep in a list answer, comma separated (at most
   *     50). A dot reaches into an object, or into each object of an array (venue.city).
   *     A name no row has is a 400 that lists the fields a row has
   *   cursor (string): pagination.next_cursor of the previous page, sent with the same
   *     other params: the next page of the same stored copy of the list, so a walk never
   *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
   *     for other params is 400 invalid_cursor; a copy that is gone is 410
   *     cursor_expired (start again without cursor)
   *   max_age (integer): Serve a stored answer only when it was read at most this many
   *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
   *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
   *     refresh=true. Any other value is 400 invalid_max_age
   */
  restaurants(params?: RestaurantsParams): Promise<Record<string, any>>;
}
