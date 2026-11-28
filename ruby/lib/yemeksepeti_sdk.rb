# frozen_string_literal: true

# Unofficial Yemeksepeti API client for Ruby.
# Not affiliated with Yemeksepeti. Endpoint reference: https://maviapi.com/apis/yemeksepeti

require "json"
require "net/http"
require "uri"

module YemeksepetiSdk
  VERSION = "0.1.0"
  DEMO_KEY = "mvk_test_playground_5f3c1a8d"

  # An error status answered by the API.
  class ApiError < StandardError
    attr_reader :status, :code

    def initialize(status, code, message)
      super("#{status} #{code}: #{message}")
      @status = status
      @code = code
    end
  end

  class Client
    # With no api_key it uses the MAVIAPI_API_KEY environment variable, then the
    # shared demo key.
    def initialize(api_key: nil, base_url: nil, timeout: 120)
      given = ->(*values) { values.find { |value| value && !value.empty? } }
      @api_key = given.call(api_key, ENV["MAVIAPI_API_KEY"], DEMO_KEY)
      root = given.call(base_url, ENV["MAVIAPI_BASE_URL"], "https://api.maviapi.com")
      @base_url = root.sub(%r{/+\z}, "") + "/v1/sites/yemeksepeti"
      @timeout = timeout
    end

    # The top 60 restaurants (in the chosen sort) delivering to a location (same rows as
    # /restaurants), optionally with the full menu (categories and products with prices)
    # attached as `menu` to the first results; also returns the total count, location,
    # applied cuisine filter and sort, and how many rows got a menu (menu_enriched).
    #
    # Each successful request uses 5 credits.
    #
    # Parameters:
    #   city (string): city to deliver to (centre of the city); ignored when lat and lng
    #     are given. One of: istanbul, ankara, izmir, bursa, antalya, adana, gaziantep,
    #     konya
    #   lat (string): latitude of the delivery point (overrides city, needs lng)
    #   lng (string): longitude of the delivery point (overrides city, needs lat)
    #   cuisine (string): cuisine filter, a numeric cuisine id or a name such as
    #     'Burger' or 'Pizza'
    #   sort (string): '' (site default), 'rating' (highest first), 'delivery_time',
    #     'distance' (nearest first) or 'minimum_order_amount' (lowest first). One of: ,
    #     rating, delivery_time, distance, minimum_order_amount
    #   menu (boolean): true to attach the full menu to the top results
    #   menuCount (integer): how many of the top results get their menu attached (1 to
    #     3)
    #   limit (integer): Rows in one page, 1 to 60 (default 30)
    #   offset (integer): Rows to skip before the page starts (default 0)
    #   undefined (string)
    #   undefined (string)
    #   undefined (string)
    def explore(**params)
      get("/explore", params, %w[])
    end

    # Full delivery menu of one restaurant: its name, menu name, daily opening hours
    # (local Istanbul time), and every category with its products (id, name, description,
    # image, price in TRY, discounted price when a discount applies, otherwise null, and
    # sold-out flag).
    #
    # Each successful request uses 5 credits.
    #
    # Parameters:
    #   code (string, required): restaurant vendor code, the `code` field from
    #     /restaurants (e.g. 'frtm')
    #   limit (integer): Rows in one page, 1 to 200 (default 200)
    #   offset (integer): Rows to skip before the page starts (default 0)
    #   undefined (string)
    #   undefined (string)
    #   undefined (string)
    def restaurant_by_code(**params)
      get("/restaurant/{code}", params, %w[code])
    end

    # The top 60 restaurants (in the chosen sort) delivering to a location, with rating,
    # cuisines, address, coordinates, distance, minimum order, delivery fee/time,
    # availability flags and images; plus the total count, the applied cuisine filter and
    # sort, and the cuisines available there as a list available_cuisines of {id, name,
    # count} objects (count = restaurants of that cuisine at the location).
    #
    # Each successful request uses 5 credits.
    #
    # Parameters:
    #   city (string): city to deliver to (centre of the city); ignored when lat and lng
    #     are given. One of: istanbul, ankara, izmir, bursa, antalya, adana, gaziantep,
    #     konya
    #   lat (string): latitude of the delivery point (overrides city, needs lng)
    #   lng (string): longitude of the delivery point (overrides city, needs lat)
    #   cuisine (string): cuisine filter, a numeric cuisine id or a name such as
    #     'Burger' or 'Pizza' (see the id / name of available_cuisines)
    #   sort (string): '' (site default), 'rating' (highest first), 'delivery_time',
    #     'distance' (nearest first) or 'minimum_order_amount' (lowest first). One of: ,
    #     rating, delivery_time, distance, minimum_order_amount
    #   limit (integer): Rows in one page, 1 to 60 (default 30)
    #   offset (integer): Rows to skip before the page starts (default 0)
    #   undefined (string)
    #   undefined (string)
    #   undefined (string)
    def restaurants(**params)
      get("/restaurants", params, %w[])
    end

    private

    def get(path, params, required)
      params = params.transform_keys(&:to_s)
      missing = required.find { |name| params[name].nil? }
      raise ArgumentError, "missing required parameter: #{missing}" if missing

      query = {}
      params.each do |name, value|
        next if value.nil?

        token = "{#{name}}"
        if path.include?(token)
          path = path.sub(token, URI.encode_www_form_component(value.to_s).gsub("+", "%20"))
        else
          query[name] = value.to_s
        end
      end
      uri = URI(@base_url + path)
      uri.query = URI.encode_www_form(query) unless query.empty?
      request = Net::HTTP::Get.new(uri)
      request["Authorization"] = "Bearer #{@api_key}"
      request["Accept"] = "application/json"
      request["User-Agent"] = "yemeksepeti-unofficial-sdk/0.1.0 (ruby)"
      response = Net::HTTP.start(uri.hostname, uri.port, use_ssl: uri.scheme == "https", read_timeout: @timeout) do |http|
        http.request(request)
      end
      data = begin
        JSON.parse(response.body.to_s)
      rescue JSON::ParserError
        nil
      end
      return data if response.is_a?(Net::HTTPSuccess)

      detail = data.is_a?(Hash) ? data : {}
      raise ApiError.new(response.code.to_i, detail["error"] || "http_error", detail["message"] || response.body.to_s[0, 200])
    end
  end
end
