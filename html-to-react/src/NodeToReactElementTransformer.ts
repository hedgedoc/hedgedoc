/*
 * SPDX-FileCopyrightText: 2020 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { Node } from 'domhandler'
import type { ReactElement } from 'react'

export interface NodeToReactElementTransformer {
  (node: Node, index: number | string, transform?: NodeToReactElementTransformer): ReactElement | void | null | string
}
