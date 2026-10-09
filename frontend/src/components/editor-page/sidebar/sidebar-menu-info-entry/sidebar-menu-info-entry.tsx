/*
 * SPDX-FileCopyrightText: 2023 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { PropsWithChildren } from 'react'
import React, { Fragment, useMemo } from 'react'
import type { Icon } from 'react-bootstrap-icons'
import { Trans, useTranslation } from 'react-i18next'

import { UiIcon } from '../../../common/icons/ui-icon'

import sidebarMenuEntryStyle from './sidebar-menu-info-entry.module.css'

export interface SidebarMenuInfoEntryProps {
  titleI18nKey: string
  icon?: Icon
  prefixComponent?: React.ReactNode
  className?: string
  border?: boolean
}

/**
 * Renders an info entry for a sidebar menu.
 *
 * @param children The content of the entry.
 * @param titleI18nKey The i18n key for the title.
 * @param icon An optional icon as a prefix.
 * @param prefixComponent An optional prefix that takes precedence over the icon.
 * @param className Additional CSS classes for the outer div.
 * @param border Whether to show the border.
 */
export const SidebarMenuInfoEntry: React.FC<PropsWithChildren<SidebarMenuInfoEntryProps>> = ({
  children,
  titleI18nKey,
  icon,
  prefixComponent,
  className = '',
  border = true,
}) => {
  useTranslation()

  const iconComponent = useMemo(() => {
    if (icon === undefined && prefixComponent === undefined) {
      return <Fragment />
    }
    if (prefixComponent !== undefined) {
      return prefixComponent
    }
    return <UiIcon icon={icon} className={'mx-2'} size={1.25} />
  }, [icon, prefixComponent])

  return (
    <div
      className={`d-flex flex-row align-items-center p-1 ${className} ${border ? sidebarMenuEntryStyle['entry'] : null}`}>
      {iconComponent}
      <div className={`d-flex flex-column px-1 ${sidebarMenuEntryStyle['container']}`}>
        <span className={sidebarMenuEntryStyle['title']}>
          <Trans i18nKey={titleI18nKey} />
        </span>
        {children}
      </div>
    </div>
  )
}
