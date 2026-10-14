/*
 * SPDX-FileCopyrightText: 2026 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
export enum ImportMenuSelection {
  NONE = '',
  GIST = 'gist',
  SNIPPET = 'gitlab',
}

export interface ImportMenuProps {
  onClick: (menuId: ImportMenuSelection) => void
  selectedMenuId: ImportMenuSelection
  menuId: ImportMenuSelection
}
