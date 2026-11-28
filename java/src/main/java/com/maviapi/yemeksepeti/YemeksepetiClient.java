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
    public String explore(Map<String, Object> params) {
        return get("/explore", params);
    }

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
    public String restaurantByCode(Map<String, Object> params) {
        return get("/restaurant/{code}", params, "code");
    }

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
