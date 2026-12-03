/*
 * SPDX-FileCopyrightText: 2026 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

// Next.js hoists jest.mock calls only when jest is an unimported global.
declare const jest: typeof import('@jest/globals').jest
