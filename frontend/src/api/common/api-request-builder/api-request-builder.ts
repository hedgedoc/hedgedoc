/*
 * SPDX-FileCopyrightText: 2023 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import deepmerge from 'deepmerge'

import { getCsrfToken } from '../../../redux/csrf-token/methods'
import { baseUrlFromEnvExtractor } from '../../../utils/base-url-from-env-extractor'
import { ApiError, RateLimitError } from '../api-error'
import type { ApiErrorResponse } from '../api-error-response'
import { ApiResponse } from '../api-response'
import { defaultConfig, defaultHeaders } from '../default-config'

/**
 * Builder to construct and execute a call to the HTTP API.
 *
 * @param ResponseType The type of the response if applicable.
 */
export abstract class ApiRequestBuilder<ResponseType> {
  private readonly targetUrl: string
  private customRequestOptions = defaultConfig
  private customRequestHeaders = new Headers(defaultHeaders)
  protected requestBody: BodyInit | undefined

  /**
   * Initializes a new API call with the default request options.
   *
   * @param endpoint The target endpoint without a leading slash.
   * @param baseUrl An optional base URL that is used for the endpoint.
   */
  constructor(endpoint: string, baseUrl?: string) {
    const actualBaseUrl = this.determineBaseUrl(baseUrl)

    this.targetUrl = `${actualBaseUrl}api/private/${endpoint}`
  }

  /**
   * Determines the API base URL by checking if the request is made on the server or client.
   *
   * @returns The base url
   */
  private determineBaseUrl(baseUrl?: string) {
    if (this.isSSR()) {
      const internalApiUrl = baseUrlFromEnvExtractor.extractBaseUrls().internalApiUrl
      const actualBaseUrl = internalApiUrl ?? baseUrl
      if (actualBaseUrl === undefined) {
        throw new Error("Can't make request without forced base url and without internal api url")
      }
      return actualBaseUrl
    } else {
      return baseUrl ?? '/'
    }
  }

  private isSSR() {
    return typeof window === 'undefined'
  }

  protected async sendRequestAndVerifyResponse(httpMethod: RequestInit['method']): Promise<ApiResponse<ResponseType>> {
    // Add CSRF token for requests except GET, HEAD, OPTIONS (only in browser context)
    if (typeof window !== 'undefined' && httpMethod && !['GET', 'HEAD', 'OPTIONS'].includes(httpMethod.toUpperCase())) {
      const csrfToken = await getCsrfToken()
      this.customRequestHeaders.set('csrf-token', csrfToken)
    }

    const response = await fetch(this.targetUrl, {
      ...this.customRequestOptions,
      method: httpMethod,
      headers: this.customRequestHeaders,
      body: this.requestBody,
    })

    if (response.status === 429) {
      // Default to 5 minutes if no header response received
      const rateLimitResetSeconds = Number.parseInt(response.headers.get('RateLimit-Reset') ?? '300')
      throw new RateLimitError(rateLimitResetSeconds)
    }

    if (response.status >= 400) {
      const backendError = await this.readApiErrorResponseFromBody(response)
      throw new ApiError(response.status, backendError?.name, backendError?.message)
    }

    return new ApiResponse(response)
  }

  private async readApiErrorResponseFromBody(response: Response): Promise<ApiErrorResponse | undefined> {
    return await (response.json().catch(() => undefined) as Promise<ApiErrorResponse | undefined>)
  }

  /**
   * Adds an HTTP header to the API request. Previous headers with the same name will get overridden on subsequent calls
   * with the same name.
   *
   * @param name The name of the HTTP header to add. Example: 'Content-Type'
   * @param value The value of the HTTP header to add. Example: 'text/markdown'
   *
   * @returns The API request instance itself for chaining.
   */
  withHeader(name: string, value: string): this {
    this.customRequestHeaders.set(name, value)
    return this
  }

  /**
   * Adds custom request options for the underlying fetch request by merging them with the existing options.
   *
   * @param options The options to set for the fetch request.
   *
   * @returns The API request instance itself for chaining.
   */
  withCustomOptions(options: Partial<Omit<RequestInit, 'method' | 'headers' | 'body'>>): this {
    this.customRequestOptions = deepmerge(this.customRequestOptions, options)
    return this
  }

  /**
   * Send the prepared API call as a GET request. A default status code of 200 is expected.
   *
   * @returns The API response.
   *
   * @throws {Error} When the status code does not match the expected one or is defined as in the custom status code
   *   error mapping.
   */
  abstract sendRequest(): Promise<ApiResponse<ResponseType>>
}
