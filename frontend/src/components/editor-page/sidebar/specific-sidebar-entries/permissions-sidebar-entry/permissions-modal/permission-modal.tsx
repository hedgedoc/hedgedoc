/*
 * SPDX-FileCopyrightText: 2023 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import React from 'react'
import { Modal } from 'react-bootstrap'

import { useIsOwner } from '../../../../../../hooks/common/use-is-owner'
import { cypressId } from '../../../../../../utils/cypress-attribute'
import type { ModalVisibilityProps } from '../../../../../common/modals/common-modal'
import { CommonModal } from '../../../../../common/modals/common-modal'
import { PermissionSectionOwner } from './permission-section-owner'
import { PermissionSectionSpecialGroups } from './permission-section-special-groups'
import { PermissionSectionUsers } from './permission-section-users'
import { PermissionSectionVisibility } from './permission-section-visibility'

/**
 * Modal for viewing and managing the permissions of the note.
 *
 * @param show True to show the modal, false otherwise.
 * @param onHide Callback that is fired when the modal is about to be closed.
 */
export const PermissionModal: React.FC<ModalVisibilityProps> = ({ show, onHide }) => {
  const isOwner = useIsOwner()
  return (
    <CommonModal
      show={show}
      onHide={onHide}
      showCloseButton={true}
      titleI18nKey={'editor.modal.permissions.title'}
      {...cypressId('permission-modal')}>
      <Modal.Body>
        <PermissionSectionOwner disabled={!isOwner} />
        <PermissionSectionUsers disabled={!isOwner} />
        <PermissionSectionSpecialGroups disabled={!isOwner} />
        <PermissionSectionVisibility disabled={!isOwner} />
      </Modal.Body>
    </CommonModal>
  )
}
