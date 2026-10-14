/*
 * SPDX-FileCopyrightText: 2026 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import React, { useCallback, useState } from 'react'
import { FormControl, InputGroup } from 'react-bootstrap'
import { PlusLg as IconPlus } from 'react-bootstrap-icons'

import { ErrorToI18nKeyMapper } from '../../../../../../api/common/error-to-i18n-key-mapper'
import { setUserPermission } from '../../../../../../api/permissions'
import { useApplicationState } from '../../../../../../hooks/common/use-application-state'
import { useOnInputChange } from '../../../../../../hooks/common/use-on-input-change'
import { useTranslatedText } from '../../../../../../hooks/common/use-translated-text'
import { setNotePermissionsFromServer } from '../../../../../../redux/note-details/methods'
import { IconButton } from '../../../../../common/icon-button/icon-button'
import { useUiNotifications } from '../../../../../notifications/ui-notification-boundary'
import type { PermissionDisabledProps } from './permission-disabled.prop'

export interface PermissionAddEntryFieldProps {
  i18nKey: string
}

/**
 * Permission entry row containing a field for adding new user permission entries.
 *
 * @param i18nKey The localization key for the submit button.
 * @param disabled If the user is not the owner, functionality is disabled.
 */
export const PermissionAddEntryField: React.FC<PermissionAddEntryFieldProps & PermissionDisabledProps> = ({
  i18nKey,
  disabled,
}) => {
  const [newEntryIdentifier, setNewEntryIdentifier] = useState('')
  const onChange = useOnInputChange(setNewEntryIdentifier)
  const noteAlias = useApplicationState((state) => state.noteDetails?.primaryAlias)
  const { showErrorNotificationBuilder } = useUiNotifications()

  const onAddEntry = useCallback(() => {
    if (!noteAlias) {
      return
    }
    setUserPermission(noteAlias, newEntryIdentifier, false)
      .then((updatedPermissions) => {
        setNotePermissionsFromServer(updatedPermissions)
        setNewEntryIdentifier('')
      })
      .catch((error) => {
        const errorI18nKey = new ErrorToI18nKeyMapper(error, 'editor.permissions.error')
          .withHttpCode(404, 'missingUser')
          .withHttpCode(403, 'missingPermissions')
          .orFallbackI18nKey('other')
        showErrorNotificationBuilder(errorI18nKey)(error)
      })
  }, [noteAlias, newEntryIdentifier, showErrorNotificationBuilder])

  const placeholderText = useTranslatedText(i18nKey)

  return (
    <InputGroup className={'mb-1'}>
      <FormControl
        value={newEntryIdentifier}
        placeholder={placeholderText}
        onChange={onChange}
        disabled={disabled}
        required={true}
      />
      <IconButton
        variant='primary'
        className={'text-ms-2 p-1'}
        title={placeholderText}
        onClick={onAddEntry}
        disabled={disabled}
        icon={IconPlus}
      />
    </InputGroup>
  )
}
