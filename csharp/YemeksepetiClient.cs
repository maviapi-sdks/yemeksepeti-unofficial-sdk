// Unofficial Yemeksepeti API client for .NET.
// Not affiliated with Yemeksepeti. Endpoint reference: https://maviapi.com/apis/yemeksepeti

using System.Globalization;
using System.Net.Http.Headers;
using System.Text.Json;

namespace YemeksepetiSdk;

/// <summary>An error status answered by the API.</summary>
public class ApiError : Exception
{
    public int Status { get; }
    public string Code { get; }

    public ApiError(int status, string code, string message) : base($"{status} {code}: {message}")
    {
        Status = status;
        Code = code;
    }
}

public class YemeksepetiClient
{
    public const string DemoKey = "mvk_test_playground_5f3c1a8d";

    private readonly string _apiKey;
    private readonly string _baseUrl;
    private readonly HttpClient _http;

    /// <summary>
    /// With no apiKey it uses the MAVIAPI_API_KEY environment variable, then the
    /// shared demo key.
    /// </summary>
    public YemeksepetiClient(string? apiKey = null, string? baseUrl = null, HttpClient? http = null)
    {
        _apiKey = First(apiKey, Environment.GetEnvironmentVariable("MAVIAPI_API_KEY"), DemoKey);
        var root = First(baseUrl, Environment.GetEnvironmentVariable("MAVIAPI_BASE_URL"), "https://api.maviapi.com");
        _baseUrl = root.TrimEnd('/') + "/v1/sites/yemeksepeti";
        _http = http ?? new HttpClient { Timeout = TimeSpan.FromSeconds(120) };
    }

    // The top 60 restaurants delivering to a location (same rows as /restaurants),
    // optionally with the full menu on the first results.
    //
    // The menu (categories and products with prices) is attached as `menu`. Also returns
    // the total count, location, applied cuisine filter and sort, and menu_enriched (how
    // many rows got a menu).
    //
    // Each successful request uses 5 credits.
    //
    // An answer is kept up to 6 hours and given again to the same request; `age` (or the
    // `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    // `max_age=0` to read the site now.
    //
    // Parameters:
    //   city (string): city to deliver to (centre of the city); ignored when lat and lng
    //     are given. One of: istanbul, ankara, izmir, bursa, antalya, adana, gaziantep,
    //     konya
    //   lat (string): latitude of the delivery point (overrides city, needs lng)
    //   lng (string): longitude of the delivery point (overrides city, needs lat)
    //   cuisine (string): cuisine filter, a numeric cuisine id or a name such as
    //     'Burger' or 'Pizza'
    //   sort (string): '' (site default), 'rating' (highest first), 'delivery_time',
    //     'distance' (nearest first) or 'minimum_order_amount' (lowest first). One of: ,
    //     rating, delivery_time, distance, minimum_order_amount
    //   menu (boolean): true to attach the full menu to the top results
    //   menuCount (integer): how many of the top results get their menu attached (1 to
    //     3)
    //   limit (integer): Rows in one page, 1 to 60 (default 30)
    //   offset (integer): Rows to skip before the page starts (default 0)
    //   fields (string): Row fields to keep in a list answer, comma separated (at most
    //     50). A dot reaches into an object, or into each object of an array (venue.city).
    //     A name no row has is a 400 that lists the fields a row has
    //   cursor (string): pagination.next_cursor of the previous page, sent with the same
    //     other params: the next page of the same stored copy of the list, so a walk never
    //     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    //     for other params is 400 invalid_cursor; a copy that is gone is 410
    //     cursor_expired (start again without cursor)
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> ExploreAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/explore", parameters, cancellationToken);

    // Full delivery menu of one restaurant: opening hours and every category with its
    // products and prices.
    //
    // Opening hours are in local Istanbul time. Prices are in TRY; the discounted price is
    // null unless a discount applies.
    //
    // Each successful request uses 5 credits.
    //
    // An answer is kept up to 6 hours and given again to the same request; `age` (or the
    // `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    // `max_age=0` to read the site now.
    //
    // Parameters:
    //   code (string, required): restaurant vendor code, the `code` field from
    //     /restaurants (e.g. 'frtm')
    //   limit (integer): Rows in one page, 1 to 200 (default 200)
    //   offset (integer): Rows to skip before the page starts (default 0)
    //   fields (string): Row fields to keep in a list answer, comma separated (at most
    //     50). A dot reaches into an object, or into each object of an array (venue.city).
    //     A name no row has is a 400 that lists the fields a row has
    //   cursor (string): pagination.next_cursor of the previous page, sent with the same
    //     other params: the next page of the same stored copy of the list, so a walk never
    //     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    //     for other params is 400 invalid_cursor; a copy that is gone is 410
    //     cursor_expired (start again without cursor)
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> RestaurantByCodeAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/restaurant/{code}", parameters, cancellationToken, "code");

    // The top 60 restaurants (in the chosen sort) delivering to a location, with rating,
    // cuisines, fees and delivery time.
    //
    // Also returns the total count, the applied cuisine filter and sort, and
    // available_cuisines, a list of {id, name, count} (count = restaurants of that cuisine
    // at the location).
    //
    // Each successful request uses 5 credits.
    //
    // An answer is kept up to 6 hours and given again to the same request; `age` (or the
    // `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    // `max_age=0` to read the site now.
    //
    // Parameters:
    //   city (string): city to deliver to (centre of the city); ignored when lat and lng
    //     are given. One of: istanbul, ankara, izmir, bursa, antalya, adana, gaziantep,
    //     konya
    //   lat (string): latitude of the delivery point (overrides city, needs lng)
    //   lng (string): longitude of the delivery point (overrides city, needs lat)
    //   cuisine (string): cuisine filter, a numeric cuisine id or a name such as
    //     'Burger' or 'Pizza' (see the id / name of available_cuisines)
    //   sort (string): '' (site default), 'rating' (highest first), 'delivery_time',
    //     'distance' (nearest first) or 'minimum_order_amount' (lowest first). One of: ,
    //     rating, delivery_time, distance, minimum_order_amount
    //   limit (integer): Rows in one page, 1 to 60 (default 30)
    //   offset (integer): Rows to skip before the page starts (default 0)
    //   fields (string): Row fields to keep in a list answer, comma separated (at most
    //     50). A dot reaches into an object, or into each object of an array (venue.city).
    //     A name no row has is a 400 that lists the fields a row has
    //   cursor (string): pagination.next_cursor of the previous page, sent with the same
    //     other params: the next page of the same stored copy of the list, so a walk never
    //     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    //     for other params is 400 invalid_cursor; a copy that is gone is 410
    //     cursor_expired (start again without cursor)
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> RestaurantsAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/restaurants", parameters, cancellationToken);

    private static string First(params string?[] values) => values.First(value => !string.IsNullOrEmpty(value))!;

    private async Task<JsonElement> GetAsync(string path, IDictionary<string, object?> parameters, CancellationToken cancellationToken, params string[] required)
    {
        foreach (var name in required)
        {
            if (!parameters.TryGetValue(name, out var given) || given is null)
            {
                throw new ArgumentException($"Missing required parameter: {name}");
            }
        }
        var query = new List<string>();
        foreach (var (name, value) in parameters)
        {
            if (value is null)
            {
                continue;
            }
            var text = value switch
            {
                bool flag => flag ? "true" : "false",
                IFormattable number => number.ToString(null, CultureInfo.InvariantCulture),
                _ => value.ToString() ?? "",
            };
            var token = "{" + name + "}";
            if (path.Contains(token))
            {
                path = path.Replace(token, Uri.EscapeDataString(text));
            }
            else
            {
                query.Add(Uri.EscapeDataString(name) + "=" + Uri.EscapeDataString(text));
            }
        }
        var url = _baseUrl + path + (query.Count > 0 ? "?" + string.Join("&", query) : "");
        using var request = new HttpRequestMessage(HttpMethod.Get, url);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _apiKey);
        request.Headers.Accept.ParseAdd("application/json");
        request.Headers.UserAgent.ParseAdd("yemeksepeti-unofficial-sdk/0.1.0 (csharp)");
        using var response = await _http.SendAsync(request, cancellationToken);
        var body = await response.Content.ReadAsStringAsync(cancellationToken);
        JsonElement? data = null;
        try
        {
            using var document = JsonDocument.Parse(body);
            data = document.RootElement.Clone();
        }
        catch (JsonException)
        {
        }
        if (response.IsSuccessStatusCode && data is JsonElement result)
        {
            return result;
        }
        string Field(string name, string fallback) =>
            data is { ValueKind: JsonValueKind.Object } detail && detail.TryGetProperty(name, out var field) && field.ValueKind == JsonValueKind.String
                ? field.GetString()!
                : fallback;
        throw new ApiError((int)response.StatusCode, Field("error", "http_error"), Field("message", body.Length > 200 ? body[..200] : body));
    }
}
