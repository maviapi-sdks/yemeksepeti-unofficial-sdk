<?php

// Unofficial Yemeksepeti API client for PHP.
// Not affiliated with Yemeksepeti. Endpoint reference: https://maviapi.com/apis/yemeksepeti

declare(strict_types=1);

namespace YemeksepetiSdk;

/** An error status answered by the API. */
class ApiError extends \RuntimeException
{
    public function __construct(
        public readonly int $status,
        public readonly string $errorCode,
        string $message,
    ) {
        parent::__construct("$status $errorCode: $message", $status);
    }
}

class YemeksepetiClient
{
    public const DEMO_KEY = 'mvk_test_playground_5f3c1a8d';

    private string $apiKey;
    private string $baseUrl;

    /**
     * With no $apiKey it uses the MAVIAPI_API_KEY environment variable, then the
     * shared demo key.
     */
    public function __construct(?string $apiKey = null, ?string $baseUrl = null, private int $timeout = 120)
    {
        $this->apiKey = $apiKey ?: (getenv('MAVIAPI_API_KEY') ?: self::DEMO_KEY);
        $root = $baseUrl ?: (getenv('MAVIAPI_BASE_URL') ?: 'https://api.maviapi.com');
        $this->baseUrl = rtrim($root, '/') . '/v1/sites/yemeksepeti';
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
     *   $city (string): city to deliver to (centre of the city); ignored when lat and
     *     lng are given. One of: istanbul, ankara, izmir, bursa, antalya, adana,
     *     gaziantep, konya
     *   $lat (string): latitude of the delivery point (overrides city, needs lng)
     *   $lng (string): longitude of the delivery point (overrides city, needs lat)
     *   $cuisine (string): cuisine filter, a numeric cuisine id or a name such as
     *     'Burger' or 'Pizza'
     *   $sort (string): '' (site default), 'rating' (highest first), 'delivery_time',
     *     'distance' (nearest first) or 'minimum_order_amount' (lowest first). One of: ,
     *     rating, delivery_time, distance, minimum_order_amount
     *   $menu (boolean): true to attach the full menu to the top results
     *   $menuCount (integer): how many of the top results get their menu attached (1 to
     *     3)
     *   $limit (integer): Rows in one page, 1 to 60 (default 30)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function explore(?string $city = null, ?string $lat = null, ?string $lng = null, ?string $cuisine = null, ?string $sort = null, ?bool $menu = null, ?int $menuCount = null, ?int $limit = null, ?int $offset = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/explore', ['city' => $city, 'lat' => $lat, 'lng' => $lng, 'cuisine' => $cuisine, 'sort' => $sort, 'menu' => $menu, 'menuCount' => $menuCount, 'limit' => $limit, 'offset' => $offset, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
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
     *   $code (string, required): restaurant vendor code, the `code` field from
     *     /restaurants (e.g. 'frtm')
     *   $limit (integer): Rows in one page, 1 to 200 (default 200)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function restaurantByCode(string $code, ?int $limit = null, ?int $offset = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/restaurant/{code}', ['code' => $code, 'limit' => $limit, 'offset' => $offset, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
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
     *   $city (string): city to deliver to (centre of the city); ignored when lat and
     *     lng are given. One of: istanbul, ankara, izmir, bursa, antalya, adana,
     *     gaziantep, konya
     *   $lat (string): latitude of the delivery point (overrides city, needs lng)
     *   $lng (string): longitude of the delivery point (overrides city, needs lat)
     *   $cuisine (string): cuisine filter, a numeric cuisine id or a name such as
     *     'Burger' or 'Pizza' (see the id / name of available_cuisines)
     *   $sort (string): '' (site default), 'rating' (highest first), 'delivery_time',
     *     'distance' (nearest first) or 'minimum_order_amount' (lowest first). One of: ,
     *     rating, delivery_time, distance, minimum_order_amount
     *   $limit (integer): Rows in one page, 1 to 60 (default 30)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function restaurants(?string $city = null, ?string $lat = null, ?string $lng = null, ?string $cuisine = null, ?string $sort = null, ?int $limit = null, ?int $offset = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/restaurants', ['city' => $city, 'lat' => $lat, 'lng' => $lng, 'cuisine' => $cuisine, 'sort' => $sort, 'limit' => $limit, 'offset' => $offset, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * @param array<string, scalar|null> $params
     * @return array<string, mixed>
     */
    private function get(string $path, array $params): array
    {
        $query = [];
        foreach ($params as $name => $value) {
            if ($value === null) {
                continue;
            }
            $text = is_bool($value) ? ($value ? 'true' : 'false') : (string) $value;
            $token = '{' . $name . '}';
            if (str_contains($path, $token)) {
                $path = str_replace($token, rawurlencode($text), $path);
            } else {
                $query[$name] = $text;
            }
        }
        $curl = curl_init($this->baseUrl . $path . ($query ? '?' . http_build_query($query) : ''));
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => $this->timeout,
            CURLOPT_USERAGENT => 'yemeksepeti-unofficial-sdk/0.1.0 (php)',
            CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $this->apiKey, 'Accept: application/json'],
        ]);
        $body = curl_exec($curl);
        if ($body === false) {
            throw new ApiError(0, 'network_error', curl_error($curl));
        }
        $status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        $data = json_decode($body, true);
        if ($status >= 400) {
            $detail = is_array($data) ? $data : [];
            throw new ApiError(
                $status,
                (string) ($detail['error'] ?? 'http_error'),
                (string) ($detail['message'] ?? substr($body, 0, 200)),
            );
        }
        return is_array($data) ? $data : [];
    }
}
