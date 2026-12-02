/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { PermissionLevel } from '@hedgedoc/commons'
import React from 'react'
import { Card } from 'react-bootstrap'
import { Trans, useTranslation } from 'react-i18next'

import { useFrontendConfig } from '../../common/frontend-config-context/use-frontend-config'
import { NewNoteButton } from '../../common/new-note-button/new-note-button'
import { ExploreButton } from './explore-button'

/** Renders the card with the options for not logged-in users. */
export const GuestCard: React.FC = () => {
  const guestAccessLevel = useFrontendConfig().guestAccess

  useTranslation()

  if (guestAccessLevel === PermissionLevel.DENY) {
    return null
  }

  return (
    <Card>
      <Card.Body>
        <Card.Title>
          <Trans i18nKey={'login.guest.title'}></Trans>
        </Card.Title>
        <div className={'d-flex flex-row gap-2'}>
          <NewNoteButton />
          <ExploreButton />
        </div>
        {guestAccessLevel !== PermissionLevel.FULL && (
          <div className={'text-muted mt-2 small'}>
            <Trans i18nKey={'login.guest.noteCreationDisabled'} />
          </div>
        )}
      </Card.Body>
    </Card>
  )
}
