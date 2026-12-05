// Package yemeksepeti is an unofficial Yemeksepeti API client.
//
// Discover restaurants, browse menus and prices on Yemeksepeti — Turkey's Delivery
// Hero food-delivery platform.
//
// Not affiliated with Yemeksepeti. Endpoint reference: https://maviapi.com/apis/yemeksepeti
package yemeksepeti

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

const (
	Version = "0.1.0"
	// DemoKey is the shared demo key a client uses when it is given no key.
	DemoKey = "mvk_test_playground_5f3c1a8d"
)

// Params are an endpoint's parameters by name. Those named in the endpoint's
// path go there, the rest in the query string.
type Params map[string]any

// Error is an error status answered by the API.
type Error struct {
	Status  int
	Code    string
	Message string
}

func (e *Error) Error() string { return fmt.Sprintf("%d %s: %s", e.Status, e.Code, e.Message) }

// Client calls the Yemeksepeti API. Its fields may be changed after New.
type Client struct {
	APIKey     string
	BaseURL    string
	HTTPClient *http.Client
}

// New returns a client. With an empty apiKey it uses the MAVIAPI_API_KEY
// environment variable, then the shared demo key.
func New(apiKey string) *Client {
	if apiKey == "" {
		apiKey = os.Getenv("MAVIAPI_API_KEY")
	}
	if apiKey == "" {
		apiKey = DemoKey
	}
	root := os.Getenv("MAVIAPI_BASE_URL")
	if root == "" {
		root = "https://api.maviapi.com"
	}
	return &Client{
		APIKey:     apiKey,
		BaseURL:    strings.TrimRight(root, "/") + "/v1/sites/yemeksepeti",
		HTTPClient: &http.Client{Timeout: 120 * time.Second},
	}
}

// Explore: The top 60 restaurants delivering to a location (same rows as /restaurants),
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
//
//   - city (string): city to deliver to (centre of the city); ignored when lat and lng
//     are given. One of: istanbul, ankara, izmir, bursa, antalya, adana, gaziantep,
//     konya
//   - lat (string): latitude of the delivery point (overrides city, needs lng)
//   - lng (string): longitude of the delivery point (overrides city, needs lat)
//   - cuisine (string): cuisine filter, a numeric cuisine id or a name such as
//     'Burger' or 'Pizza'
//   - sort (string): '' (site default), 'rating' (highest first), 'delivery_time',
//     'distance' (nearest first) or 'minimum_order_amount' (lowest first). One of: ,
//     rating, delivery_time, distance, minimum_order_amount
//   - menu (boolean): true to attach the full menu to the top results
//   - menuCount (integer): how many of the top results get their menu attached (1 to
//     3)
//   - limit (integer): Rows in one page, 1 to 60 (default 30)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - fields (string): Row fields to keep in a list answer, comma separated (at most
//     50). A dot reaches into an object, or into each object of an array (venue.city).
//     A name no row has is a 400 that lists the fields a row has
//   - cursor (string): pagination.next_cursor of the previous page, sent with the same
//     other params: the next page of the same stored copy of the list, so a walk never
//     skips or repeats a row when the cache refreshes or the site reorders. A cursor
//     for other params is 400 invalid_cursor; a copy that is gone is 410
//     cursor_expired (start again without cursor)
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) Explore(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/explore", params)
}

// RestaurantByCode: Full delivery menu of one restaurant: opening hours and every category with its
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
//
//   - code (string, required): restaurant vendor code, the `code` field from
//     /restaurants (e.g. 'frtm')
//   - limit (integer): Rows in one page, 1 to 200 (default 200)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - fields (string): Row fields to keep in a list answer, comma separated (at most
//     50). A dot reaches into an object, or into each object of an array (venue.city).
//     A name no row has is a 400 that lists the fields a row has
//   - cursor (string): pagination.next_cursor of the previous page, sent with the same
//     other params: the next page of the same stored copy of the list, so a walk never
//     skips or repeats a row when the cache refreshes or the site reorders. A cursor
//     for other params is 400 invalid_cursor; a copy that is gone is 410
//     cursor_expired (start again without cursor)
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) RestaurantByCode(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/restaurant/{code}", params, "code")
}

// Restaurants: The top 60 restaurants (in the chosen sort) delivering to a location, with rating,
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
//
//   - city (string): city to deliver to (centre of the city); ignored when lat and lng
//     are given. One of: istanbul, ankara, izmir, bursa, antalya, adana, gaziantep,
//     konya
//   - lat (string): latitude of the delivery point (overrides city, needs lng)
//   - lng (string): longitude of the delivery point (overrides city, needs lat)
//   - cuisine (string): cuisine filter, a numeric cuisine id or a name such as
//     'Burger' or 'Pizza' (see the id / name of available_cuisines)
//   - sort (string): '' (site default), 'rating' (highest first), 'delivery_time',
//     'distance' (nearest first) or 'minimum_order_amount' (lowest first). One of: ,
//     rating, delivery_time, distance, minimum_order_amount
//   - limit (integer): Rows in one page, 1 to 60 (default 30)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - fields (string): Row fields to keep in a list answer, comma separated (at most
//     50). A dot reaches into an object, or into each object of an array (venue.city).
//     A name no row has is a 400 that lists the fields a row has
//   - cursor (string): pagination.next_cursor of the previous page, sent with the same
//     other params: the next page of the same stored copy of the list, so a walk never
//     skips or repeats a row when the cache refreshes or the site reorders. A cursor
//     for other params is 400 invalid_cursor; a copy that is gone is 410
//     cursor_expired (start again without cursor)
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) Restaurants(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/restaurants", params)
}

func (c *Client) get(ctx context.Context, path string, params Params, required ...string) (json.RawMessage, error) {
	for _, name := range required {
		if params[name] == nil {
			return nil, fmt.Errorf("missing required parameter: %s", name)
		}
	}
	query := url.Values{}
	for name, value := range params {
		if value == nil {
			continue
		}
		text := fmt.Sprint(value)
		if token := "{" + name + "}"; strings.Contains(path, token) {
			path = strings.ReplaceAll(path, token, url.PathEscape(text))
		} else {
			query.Set(name, text)
		}
	}
	target := c.BaseURL + path
	if len(query) > 0 {
		target += "?" + query.Encode()
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+c.APIKey)
	req.Header.Set("Accept", "application/json")
	req.Header.Set("User-Agent", "yemeksepeti-unofficial-sdk/0.1.0 (go)")
	res, err := c.HTTPClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	body, err := io.ReadAll(res.Body)
	if err != nil {
		return nil, err
	}
	if res.StatusCode >= 400 {
		failure := &Error{Status: res.StatusCode, Code: "http_error", Message: string(body)}
		var detail struct{ Error, Message string }
		if json.Unmarshal(body, &detail) == nil && detail.Error != "" {
			failure.Code, failure.Message = detail.Error, detail.Message
		}
		return nil, failure
	}
	return body, nil
}
