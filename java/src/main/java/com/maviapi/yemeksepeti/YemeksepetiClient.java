// Unofficial Yemeksepeti API client for Java 11+.
// Not affiliated with Yemeksepeti. Endpoint reference: https://maviapi.com/apis/yemeksepeti

package com.maviapi.yemeksepeti;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;

/** Yemeksepeti API client. Every method returns the response body: a JSON document. */
public class YemeksepetiClient {
    public static final String DEMO_KEY = "mvk_test_playground_5f3c1a8d";

    /** An error status answered by the API. Its body is a JSON object with "error" and "message". */
    public static class ApiError extends RuntimeException {
        private final int status;
        private final String body;

        public ApiError(int status, String body) {
            super(status + ": " + body);
            this.status = status;
            this.body = body;
        }

        public int getStatus() {
            return status;
        }

        public String getBody() {
            return body;
        }
    }

    private final String apiKey;
    private final String baseUrl;
    private final HttpClient http = HttpClient.newHttpClient();

    /** Uses the MAVIAPI_API_KEY environment variable, then the shared demo key. */
    public YemeksepetiClient() {
        this(null, null);
    }

    public YemeksepetiClient(String apiKey) {
        this(apiKey, null);
    }

    public YemeksepetiClient(String apiKey, String baseUrl) {
        this.apiKey = first(apiKey, System.getenv("MAVIAPI_API_KEY"), DEMO_KEY);
        String root = first(baseUrl, System.getenv("MAVIAPI_BASE_URL"), "https://api.maviapi.com");
        while (root.endsWith("/")) {
            root = root.substring(0, root.length() - 1);
        }
        this.baseUrl = root + "/v1/sites/yemeksepeti";
    }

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
    public String explore(Map<String, Object> params) {
        return get("/explore", params);
    }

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
    public String restaurantByCode(Map<String, Object> params) {
        return get("/restaurant/{code}", params, "code");
    }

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
    public String restaurants(Map<String, Object> params) {
        return get("/restaurants", params);
    }

    private static String first(String... values) {
        for (String value : values) {
            if (value != null && !value.isEmpty()) {
                return value;
            }
        }
        return "";
    }

    private String get(String path, Map<String, Object> params, String... required) {
        for (String name : required) {
            if (params.get(name) == null) {
                throw new IllegalArgumentException("Missing required parameter: " + name);
            }
        }
        StringBuilder query = new StringBuilder();
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            if (entry.getValue() == null) {
                continue;
            }
            String token = "{" + entry.getKey() + "}";
            String text = URLEncoder.encode(String.valueOf(entry.getValue()), StandardCharsets.UTF_8);
            if (path.contains(token)) {
                path = path.replace(token, text.replace("+", "%20"));
            } else {
                query.append(query.length() == 0 ? "?" : "&")
                    .append(URLEncoder.encode(entry.getKey(), StandardCharsets.UTF_8))
                    .append("=")
                    .append(text);
            }
        }
        HttpRequest request = HttpRequest.newBuilder(URI.create(baseUrl + path + query))
            .timeout(Duration.ofSeconds(120))
            .header("Authorization", "Bearer " + apiKey)
            .header("Accept", "application/json")
            .header("User-Agent", "yemeksepeti-unofficial-sdk/0.1.0 (java)")
            .GET()
            .build();
        try {
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400) {
                throw new ApiError(response.statusCode(), response.body());
            }
            return response.body();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }
}
