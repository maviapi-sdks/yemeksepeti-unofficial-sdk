# Yemeksepeti Unofficial SDK

Unofficial **Yemeksepeti API** client for Python, JavaScript/TypeScript, Go, PHP, Ruby, Java and C#. Discover restaurants, browse menus and prices on Yemeksepeti — Turkey's Delivery Hero food-delivery platform.

- **3 endpoints**, each returning JSON, with one method per endpoint in every language.
- **Works with no setup.** With no key, a client uses a shared demo key (30 requests a minute and 300 a day per network).
- **Your own key lifts the limit.** [Create a free key](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-yemeksepeti): a 7-day trial with 5,000 credits, no card.
- **Kept working.** The API is hosted by [maviapi](https://maviapi.com/apis/yemeksepeti?utm_source=github&utm_medium=readme&utm_campaign=sdk-yemeksepeti), which monitors it and repairs it when the website changes.

> This project is not affiliated with, endorsed by or sponsored by Yemeksepeti (yemeksepeti.com). All trademarks belong to their owners.

## Quick start

### Python

```bash
pip install "git+https://github.com/maviapi-sdks/yemeksepeti-unofficial-sdk#subdirectory=python"
```

```python
from yemeksepeti_sdk import YemeksepetiClient

client = YemeksepetiClient()  # or YemeksepetiClient("mvk_live_...")
result = client.restaurants(city="istanbul", cuisine="Burger")
print(result)
```

### JavaScript / TypeScript

```bash
npm install github:maviapi-sdks/yemeksepeti-unofficial-sdk
```

```javascript
import { YemeksepetiClient } from "yemeksepeti-unofficial-sdk";

const client = new YemeksepetiClient(); // or new YemeksepetiClient({ apiKey: "mvk_live_..." })
const result = await client.restaurants({ city: "istanbul", cuisine: "Burger" });
console.log(result);
```

### Go

```bash
go get github.com/maviapi-sdks/yemeksepeti-unofficial-sdk
```

```go
package main

import (
	"context"
	"fmt"
	"log"

	yemeksepeti "github.com/maviapi-sdks/yemeksepeti-unofficial-sdk"
)

func main() {
	client := yemeksepeti.New("") // or yemeksepeti.New("mvk_live_...")
	result, err := client.Restaurants(context.Background(), yemeksepeti.Params{"city": "istanbul", "cuisine": "Burger"})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(string(result))
}
```

### PHP

```bash
composer config repositories.yemeksepeti-unofficial-sdk vcs https://github.com/maviapi-sdks/yemeksepeti-unofficial-sdk
composer require maviapi-sdks/yemeksepeti-unofficial-sdk:dev-main
```

```php
<?php

require 'vendor/autoload.php';

use YemeksepetiSdk\YemeksepetiClient;

$client = new YemeksepetiClient(); // or new YemeksepetiClient('mvk_live_...')
$result = $client->restaurants(city: 'istanbul', cuisine: 'Burger');
print_r($result);
```

### Ruby

```ruby
# Gemfile
gem "yemeksepeti_sdk", git: "https://github.com/maviapi-sdks/yemeksepeti-unofficial-sdk", branch: "main"
```

```ruby
require "yemeksepeti_sdk"

client = YemeksepetiSdk::Client.new # or YemeksepetiSdk::Client.new(api_key: "mvk_live_...")
result = client.restaurants(city: "istanbul", cuisine: "Burger")
puts result
```

### Java

```xml
<!-- pom.xml: the JitPack repository, then the dependency -->
<repository>
  <id>jitpack.io</id>
  <url>https://jitpack.io</url>
</repository>

<dependency>
  <groupId>com.github.maviapi-sdks</groupId>
  <artifactId>yemeksepeti-unofficial-sdk</artifactId>
  <version>main-SNAPSHOT</version>
</dependency>
```

The client is one file with no dependencies, so you can also copy [`YemeksepetiClient.java`](java/src/main/java/com/maviapi/yemeksepeti/YemeksepetiClient.java) into your project.

```java
import com.maviapi.yemeksepeti.YemeksepetiClient;
import java.util.Map;

public class Example {
    public static void main(String[] args) {
        YemeksepetiClient client = new YemeksepetiClient(); // or new YemeksepetiClient("mvk_live_...")
        String json = client.restaurants(Map.of("city", "istanbul", "cuisine", "Burger"));
        System.out.println(json);
    }
}
```

### C#

```bash
git clone https://github.com/maviapi-sdks/yemeksepeti-unofficial-sdk
dotnet add reference yemeksepeti-unofficial-sdk/csharp/YemeksepetiSdk.csproj
```

The client is one file with no dependencies, so you can also copy [`YemeksepetiClient.cs`](csharp/YemeksepetiClient.cs) into your project.

```csharp
using YemeksepetiSdk;

var client = new YemeksepetiClient(); // or new YemeksepetiClient("mvk_live_...")
var result = await client.RestaurantsAsync(new Dictionary<string, object?> { ["city"] = "istanbul", ["cuisine"] = "Burger" });
Console.WriteLine(result);
```

## Endpoints

| Endpoint | What it returns | Credits per call |
|---|---|---|
| [`GET /explore`](#get-explore) | The top 60 restaurants delivering to a location (same rows as /restaurants), optionally with the full menu on the first results. | 5 |
| [`GET /restaurant/{code}`](#get-restaurantcode) | Full delivery menu of one restaurant: opening hours and every category with its products and prices. | 5 |
| [`GET /restaurants`](#get-restaurants) | The top 60 restaurants (in the chosen sort) delivering to a location, with rating, cuisines, fees and delivery time. | 5 |

Try each one in the browser on the [Yemeksepeti API page](https://maviapi.com/apis/yemeksepeti?utm_source=github&utm_medium=readme&utm_campaign=sdk-yemeksepeti).

## Authentication

A client takes the key you give it. With none, it reads the `MAVIAPI_API_KEY` environment variable, and then uses the shared demo key (30 requests a minute and 300 a day per network). To get your own, [sign up](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-yemeksepeti) and create a key on the [keys page](https://maviapi.com/dashboard/keys). A successful request uses the credits its endpoint lists; a failed request is free. Plans are on the [pricing page](https://maviapi.com/pricing?utm_source=github&utm_medium=readme&utm_campaign=sdk-yemeksepeti).

## Errors

A request the API answers with an error status raises an `ApiError` (in Go, returns an `*Error`) with the HTTP status, a machine-readable code and a message. In Java it carries the status and the response body.

| Status | Code | Meaning |
|---|---|---|
| 400 | `bad_request` | A parameter is missing or cannot be used (`bad_request`), or, with the `x-maviapi-strict: 1` request header, a query param the operation does not take was sent (`unknown_param`, with the names in `params`). |
| 401 | `missing_api_key` | No API key was sent, or the key is invalid or revoked (`missing_api_key`, `invalid_api_key`). |
| 402 | `credit_limit_reached` | The plan's credits for this period are used up. |
| 403 | `account_banned` | The account that owns the key is suspended. |
| 410 | `cursor_expired` | The stored copy of the list this cursor walks is gone. Start the list again without cursor. |
| 429 | `rate_limited` | Too many requests for this key (`rate_limited`), or too many at once for its plan (`concurrency_limited`). Wait the number of seconds in `Retry-After`. |
| 502 | `scrape_failed` | The source site could not be read this time. Retrying later usually works. |

## Endpoint reference

Base URL: `https://api.maviapi.com/v1/sites/yemeksepeti`. API version 2026-12-02. The same contract is in [`openapi.json`](openapi.json).

### `GET /explore`

The top 60 restaurants delivering to a location (same rows as /restaurants), optionally with the full menu on the first results.

The menu (categories and products with prices) is attached as `menu`. Also returns the total count, location, applied cuisine filter and sort, and menu_enriched (how many rows got a menu).

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `explore` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Explore` (Go) · `ExploreAsync` (C#)

Parameters:

- `city` (string, optional): city to deliver to (centre of the city); ignored when lat and lng are given. One of: `istanbul`, `ankara`, `izmir`, `bursa`, `antalya`, `adana`, `gaziantep`, `konya`. Example: `istanbul`.
- `lat` (string, optional): latitude of the delivery point (overrides city, needs lng).
- `lng` (string, optional): longitude of the delivery point (overrides city, needs lat).
- `cuisine` (string, optional): cuisine filter, a numeric cuisine id or a name such as 'Burger' or 'Pizza'.
- `sort` (string, optional): '' (site default), 'rating' (highest first), 'delivery_time', 'distance' (nearest first) or 'minimum_order_amount' (lowest first). One of: ``, `rating`, `delivery_time`, `distance`, `minimum_order_amount`.
- `menu` (boolean, optional): true to attach the full menu to the top results. Example: `false`.
- `menuCount` (integer, optional): how many of the top results get their menu attached (1 to 3). Example: `2`.
- `limit` (integer, optional): Rows in one page, 1 to 60 (default 30).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "restaurants": [
      {
        "code": "v26v",
        "id": 76416,
        "name": "Üçler Urfa Kebap",
        "rating": 4.1,
        "review_count": 23876,
        "cuisines": [
          "Kebap & Türk Mutfağı"
        ],
        "primary_cuisine": "Kebap & Türk Mutfağı",
        "budget": 2,
        "address": "Başvekil Cad.No:52",
        "city": "Istanbul",
        "latitude": 41.012714,
        "longitude": 28.931572,
        "distance_km": 3.961,
        "minimum_order_amount": 1750,
        "delivery_fee": 0,
        "delivery_time_minutes": null,
        "currency": "TRY",
        "is_delivery_available": true,
        "is_pickup_available": true,
        "is_open": true,
        "has_online_payment": false,
        "has_discount": false,
        "logo": null,
        "hero_image": "https://images.deliveryhero.io/image/fd-tr/LH/v26v-listing.jpg",
        "url": "https://www.yemeksepeti.com/restaurant/v26v/ucler-urfa-kebap"
      }
    ],
    "total": 60,
    "count": 60,
    "location": {
      "latitude": 41.0082,
      "longitude": 28.9784,
      "city": "istanbul"
    },
    "cuisine_filter": null,
    "sort": null,
    "menu_enriched": 0,
    "pagination": {
      "count": 60,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-11-27T17:43:42.585Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /restaurant/{code}`

Full delivery menu of one restaurant: opening hours and every category with its products and prices.

Opening hours are in local Istanbul time. Prices are in TRY; the discounted price is null unless a discount applies.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `restaurant_by_code` (Python, Ruby) · `restaurantByCode` (JavaScript/TypeScript, PHP, Java) · `RestaurantByCode` (Go) · `RestaurantByCodeAsync` (C#)

Parameters:

- `code` (string, required, in the path): restaurant vendor code, the `code` field from /restaurants (e.g. 'frtm'). Example: `frtm`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 200).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "code": "frtm",
    "name": "Helvacı Ali",
    "menu_name": "Ana Menü",
    "hours": {
      "start": "10:30:00",
      "end": "23:30:00"
    },
    "currency": "TRY",
    "category_count": 6,
    "product_count": 43,
    "categories": [
      {
        "id": "6033167",
        "name": "Ambalajlı Ürünler",
        "description": null,
        "product_count": 3,
        "products": [
          {
            "id": "73934913",
            "name": "Kestane Şekeri (500 gr.)",
            "description": "500 gr. olarak servis edilir.",
            "image": "https://yemeksepeti.dhmedia.io/image/fd-tr/Products/73934913.jpg",
            "price": 740,
            "discounted_price": null,
            "is_sold_out": false
          }
        ]
      }
    ],
    "pagination": {
      "count": 6,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-11-27T17:43:41.737Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /restaurants`

The top 60 restaurants (in the chosen sort) delivering to a location, with rating, cuisines, fees and delivery time.

Also returns the total count, the applied cuisine filter and sort, and available_cuisines, a list of {id, name, count} (count = restaurants of that cuisine at the location).

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `restaurants` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Restaurants` (Go) · `RestaurantsAsync` (C#)

Parameters:

- `city` (string, optional): city to deliver to (centre of the city); ignored when lat and lng are given. One of: `istanbul`, `ankara`, `izmir`, `bursa`, `antalya`, `adana`, `gaziantep`, `konya`. Example: `istanbul`.
- `lat` (string, optional): latitude of the delivery point (overrides city, needs lng).
- `lng` (string, optional): longitude of the delivery point (overrides city, needs lat).
- `cuisine` (string, optional): cuisine filter, a numeric cuisine id or a name such as 'Burger' or 'Pizza' (see the id / name of available_cuisines).
- `sort` (string, optional): '' (site default), 'rating' (highest first), 'delivery_time', 'distance' (nearest first) or 'minimum_order_amount' (lowest first). One of: ``, `rating`, `delivery_time`, `distance`, `minimum_order_amount`.
- `limit` (integer, optional): Rows in one page, 1 to 60 (default 30).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "restaurants": [
      {
        "code": "awhi",
        "id": 125626,
        "name": "Eyüp Sultan Sofrası",
        "rating": 4.5,
        "review_count": 9621,
        "cuisines": [
          "Pide & Lahmacun"
        ],
        "primary_cuisine": "Kebap & Türk Mutfağı",
        "budget": 2,
        "address": "İmrahor İlyasbey Cd. No:68,  Yedikule mah",
        "city": "Istanbul",
        "latitude": 40.9969589,
        "longitude": 28.928087,
        "distance_km": 4.403,
        "minimum_order_amount": 490,
        "delivery_fee": 0,
        "delivery_time_minutes": null,
        "currency": "TRY",
        "is_delivery_available": true,
        "is_pickup_available": false,
        "is_open": true,
        "has_online_payment": false,
        "has_discount": false,
        "logo": null,
        "hero_image": "https://images.deliveryhero.io/image/fd-tr/LH/awhi-listing.jpg",
        "url": "https://www.yemeksepeti.com/restaurant/awhi/eyup-sultan-sofrasi-awhi"
      }
    ],
    "total": 60,
    "count": 60,
    "location": {
      "latitude": 41.0082,
      "longitude": 28.9784,
      "city": "istanbul"
    },
    "cuisine_filter": null,
    "sort": null,
    "available_cuisines": [
      {
        "id": 1057,
        "name": "Balık ve Deniz Ürünleri",
        "count": 12
      }
    ],
    "fetched_at": "2026-11-27T17:43:41.431Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

## More

- [Yemeksepeti API page](https://maviapi.com/apis/yemeksepeti?utm_source=github&utm_medium=readme&utm_campaign=sdk-yemeksepeti): live examples and the changelog.
- [OpenAPI document](https://api.maviapi.com/v1/apis/yemeksepeti/openapi.json) and [Postman collection](https://api.maviapi.com/v1/apis/yemeksepeti/postman.json).
- [maviapi MCP server](https://maviapi.com/docs#mcp): the same API as tools for Claude, Cursor and other AI agents.
- [All maviapi APIs](https://maviapi.com/apis?utm_source=github&utm_medium=readme&utm_campaign=sdk-yemeksepeti). Need a website that is not there? [Ask for it](https://maviapi.com/?utm_source=github&utm_medium=readme&utm_campaign=sdk-yemeksepeti) and get an API for it.

Other unofficial SDKs: [A101](https://github.com/maviapi-sdks/a101-unofficial-sdk) · [Airbnb](https://github.com/maviapi-sdks/airbnb-unofficial-sdk) · [Amazon Türkiye](https://github.com/maviapi-sdks/amazon-tr-unofficial-sdk) · [Booking.com](https://github.com/maviapi-sdks/booking-unofficial-sdk) · [Brave Search](https://github.com/maviapi-sdks/search-brave-unofficial-sdk) · [Bubilet](https://github.com/maviapi-sdks/bubilet-unofficial-sdk) · [FlightList](https://github.com/maviapi-sdks/flightlist-unofficial-sdk) · [GetYourGuide](https://github.com/maviapi-sdks/getyourguide-unofficial-sdk) · [Google Maps](https://github.com/maviapi-sdks/google-maps-unofficial-sdk) · [Google Search](https://github.com/maviapi-sdks/google-search-unofficial-sdk) · [Hepsiburada](https://github.com/maviapi-sdks/hepsiburada-unofficial-sdk) · [Instagram](https://github.com/maviapi-sdks/instagram-unofficial-sdk) · [Kiwi.com](https://github.com/maviapi-sdks/kiwi-unofficial-sdk) · [Madrid Cultural Agenda](https://github.com/maviapi-sdks/madrid-cultural-agenda-unofficial-sdk) · [MarineTraffic](https://github.com/maviapi-sdks/marinetraffic-unofficial-sdk) · [Speedtest](https://github.com/maviapi-sdks/speedtest-unofficial-sdk) · [Trainline](https://github.com/maviapi-sdks/trainline-unofficial-sdk) · [Trendyol](https://github.com/maviapi-sdks/trendyol-unofficial-sdk) · [Tripadvisor](https://github.com/maviapi-sdks/tripadvisor-unofficial-sdk) · [YouTube](https://github.com/maviapi-sdks/youtube-unofficial-sdk)

## License

MIT. See [LICENSE](LICENSE).
