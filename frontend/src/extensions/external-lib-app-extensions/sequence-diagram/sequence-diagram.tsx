/*
 * SPDX-FileCopyrightText: 2022 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import React from 'react'

import type { CodeProps } from '../../../components/markdown-renderer/replace-components/code-block-component-replacer'
import { MermaidChart } from '../mermaid/mermaid-chart'

/**
 * Renders a sequence diagram with a deprecation notice.
 *
 * @param code The sequence diagram code.
 */
export const SequenceDiagram: React.FC<CodeProps> = ({ code }) => {
  return <MermaidChart code={'sequenceDiagram\n' + code} />
}
