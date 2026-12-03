"""Unofficial Yemeksepeti API client for Python.

Discover restaurants, browse menus and prices on Yemeksepeti — Turkey's Delivery Hero food-delivery platform.

Not affiliated with Yemeksepeti. Endpoint reference: https://maviapi.com/apis/yemeksepeti
"""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, Optional

__version__ = "0.1.0"
__all__ = ["YemeksepetiClient", "ApiError", "DEMO_KEY"]

DEMO_KEY = "mvk_test_playground_5f3c1a8d"


class ApiError(Exception):
    """An error status answered by the API."""

    def __init__(self, status: int, code: str, message: str) -> None:
        super().__init__(f"{status} {code}: {message}")
        self.status = status
        self.code = code
        self.message = message


class YemeksepetiClient:
    """Yemeksepeti API client.

    With no api_key it uses the MAVIAPI_API_KEY environment variable, then the
    shared demo key.
    """

    def __init__(
        self,
        api_key: Optional[str] = None,
        *,
        base_url: Optional[str] = None,
        timeout: float = 120.0,
    ) -> None:
        self.api_key = api_key or os.environ.get("MAVIAPI_API_KEY") or DEMO_KEY
        root = base_url or os.environ.get("MAVIAPI_BASE_URL") or "https://api.maviapi.com"
        self.base_url = root.rstrip("/") + "/v1/sites/yemeksepeti"
        self.timeout = timeout

    def explore(self, *, city: Optional[str] = None, lat: Optional[str] = None, lng: Optional[str] = None, cuisine: Optional[str] = None, sort: Optional[str] = None, menu: Optional[bool] = None, menuCount: Optional[int] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        The top 60 restaurants delivering to a location (same rows as /restaurants),
        optionally with the full menu on the first results.

        The menu (categories and products with prices) is attached as `menu`. Also returns
        the total count, location, applied cuisine filter and sort, and menu_enriched (how
        many rows got a menu).

        Each successful request uses 5 credits.

        Parameters:
          city (string): city to deliver to (centre of the city); ignored when lat and lng
            are given. One of: istanbul, ankara, izmir, bursa, antalya, adana, gaziantep,
            konya
          lat (string): latitude of the delivery point (overrides city, needs lng)
          lng (string): longitude of the delivery point (overrides city, needs lat)
          cuisine (string): cuisine filter, a numeric cuisine id or a name such as
            'Burger' or 'Pizza'
          sort (string): '' (site default), 'rating' (highest first), 'delivery_time',
            'distance' (nearest first) or 'minimum_order_amount' (lowest first). One of: ,
            rating, delivery_time, distance, minimum_order_amount
          menu (boolean): true to attach the full menu to the top results
          menuCount (integer): how many of the top results get their menu attached (1 to
            3)
          limit (integer): Rows in one page, 1 to 60 (default 30)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/explore", {"city": city, "lat": lat, "lng": lng, "cuisine": cuisine, "sort": sort, "menu": menu, "menuCount": menuCount, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def restaurant_by_code(self, *, code: str, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Full delivery menu of one restaurant: opening hours and every category with its
        products and prices.

        Opening hours are in local Istanbul time. Prices are in TRY; the discounted price is
        null unless a discount applies.

        Each successful request uses 5 credits.

        Parameters:
          code (string, required): restaurant vendor code, the `code` field from
            /restaurants (e.g. 'frtm')
          limit (integer): Rows in one page, 1 to 200 (default 200)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/restaurant/{code}", {"code": code, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def restaurants(self, *, city: Optional[str] = None, lat: Optional[str] = None, lng: Optional[str] = None, cuisine: Optional[str] = None, sort: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        The top 60 restaurants (in the chosen sort) delivering to a location, with rating,
        cuisines, fees and delivery time.

        Also returns the total count, the applied cuisine filter and sort, and
        available_cuisines, a list of {id, name, count} (count = restaurants of that cuisine
        at the location).

        Each successful request uses 5 credits.

        Parameters:
          city (string): city to deliver to (centre of the city); ignored when lat and lng
            are given. One of: istanbul, ankara, izmir, bursa, antalya, adana, gaziantep,
            konya
          lat (string): latitude of the delivery point (overrides city, needs lng)
          lng (string): longitude of the delivery point (overrides city, needs lat)
          cuisine (string): cuisine filter, a numeric cuisine id or a name such as
            'Burger' or 'Pizza' (see the id / name of available_cuisines)
          sort (string): '' (site default), 'rating' (highest first), 'delivery_time',
            'distance' (nearest first) or 'minimum_order_amount' (lowest first). One of: ,
            rating, delivery_time, distance, minimum_order_amount
          limit (integer): Rows in one page, 1 to 60 (default 30)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/restaurants", {"city": city, "lat": lat, "lng": lng, "cuisine": cuisine, "sort": sort, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def _get(self, path: str, params: Dict[str, Any]) -> Dict[str, Any]:
        query = {}
        for name, value in params.items():
            if value is None:
                continue
            text = str(value).lower() if isinstance(value, bool) else str(value)
            token = "{" + name + "}"
            if token in path:
                path = path.replace(token, urllib.parse.quote(text, safe=""))
            else:
                query[name] = text
        url = self.base_url + path + ("?" + urllib.parse.urlencode(query) if query else "")
        request = urllib.request.Request(
            url,
            headers={
                "Authorization": "Bearer " + self.api_key,
                "Accept": "application/json",
                "User-Agent": "yemeksepeti-unofficial-sdk/0.1.0 (python)",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                return json.loads(response.read())
        except urllib.error.HTTPError as error:
            body = error.read().decode("utf-8", "replace")
            try:
                detail = json.loads(body)
            except ValueError:
                detail = None
            if not isinstance(detail, dict):
                detail = {}
            raise ApiError(
                error.code,
                str(detail.get("error", "http_error")),
                str(detail.get("message", body[:200])),
            ) from None
