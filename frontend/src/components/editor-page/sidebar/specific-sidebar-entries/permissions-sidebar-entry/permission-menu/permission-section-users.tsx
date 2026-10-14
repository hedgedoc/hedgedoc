/*
 * SPDX-FileCopyrightText: 2026 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import React, { useMemo } from 'react'
import { PersonFill as IconPersonFill } from 'react-bootstrap-icons'
import { useTranslation } from 'react-i18next'

import { useApplicationState } from '../../../../../../hooks/common/use-application-state'
import { SidebarMenuInfoEntry } from '../../../sidebar-menu-info-entry/sidebar-menu-info-entry'
import { PermissionAddEntryField } from './permission-add-entry-field'
import type { PermissionDisabledProps } from './permission-disabled.prop'
import { PermissionEntryUser } from './permission-entry-user'

/**
 * Section of the permission modal for managing user access to the note.
 *
 * @param disabled If the user is not the owner, functionality is disabled.
 */
export const PermissionSectionUsers: React.FC<PermissionDisabledProps> = ({ disabled }) => {
  useTranslation()
  const userPermissions = useApplicationState((state) => state.noteDetails?.permissions.sharedToUsers)

  const userEntries = useMemo(() => {
    if (!userPermissions) {
      return null
    }
    return userPermissions.map((entry) => (
      <PermissionEntryUser key={entry.username} entry={entry} disabled={disabled} />
    ))
  }, [userPermissions, disabled])

  return (
    <SidebarMenuInfoEntry className={'py-2'} titleI18nKey={'editor.permissions.sharedWithUsers'} icon={IconPersonFill}>
      <div className={'d-flex flex-column'}>
        {userEntries}
        <PermissionAddEntryField i18nKey={'editor.permissions.addUser'} disabled={disabled} />
      </div>
    </SidebarMenuInfoEntry>
  )
}
