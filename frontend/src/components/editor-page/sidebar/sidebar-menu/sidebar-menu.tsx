/*
 * SPDX-FileCopyrightText: 2022 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { PropsWithChildren } from 'react'
import React from 'react'

import { concatCssClasses } from '../../../../utils/concat-css-classes'

import styles from './sidebar-menu.module.scss'

export interface SidebarMenuProps {
  expand?: boolean
  topLevel?: boolean
}

/**
 * Renders a sidebar menu.
 *
 * @param children The children in the menu.
 * @param expand If the menu is extended (and the children are shown) or not.
 * @param topLevel If the menu is a top level menu and not a submenu.
 */
export const SidebarMenu: React.FC<PropsWithChildren<SidebarMenuProps>> = ({ children, expand, topLevel = true }) => {
  return (
    <div className={concatCssClasses(styles.menu, { [styles['show']]: expand, [styles['topLevel']]: topLevel })}>
      <div className={`d-flex flex-column`}>{children}</div>
    </div>
  )
}
