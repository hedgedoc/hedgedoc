/*
 * SPDX-FileCopyrightText: 2026 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import React, { useCallback, useMemo, useState } from 'react'
import { Button, FormCheck, FormControl, FormGroup, FormLabel, FormText, Modal } from 'react-bootstrap'
import { Github } from 'react-bootstrap-icons'
import { Trans, useTranslation } from 'react-i18next'

import { useNoteFilename } from '../../../../../../../hooks/common/use-note-filename'
import { useNoteMarkdownContent } from '../../../../../../../hooks/common/use-note-markdown-content'
import { useOnInputChange } from '../../../../../../../hooks/common/use-on-input-change'
import { useTranslatedText } from '../../../../../../../hooks/common/use-translated-text'
import { ExternalLink } from '../../../../../../common/links/external-link'
import type { ModalVisibilityProps } from '../../../../../../common/modals/common-modal'
import { CommonModal } from '../../../../../../common/modals/common-modal'
import { useUiNotifications } from '../../../../../../notifications/ui-notification-boundary'
import { createGist } from './create-gist'
import { validateToken } from './validate-token'

/**
 * Renders the modal for exporting the note content to a GitHub Gist.
 *
 * @param show True to show the modal, false otherwise.
 * @param onHide Callback that is fired when the modal is about to be closed.
 */
export const ExportGistModal: React.FC<ModalVisibilityProps> = ({ show, onHide }) => {
  useTranslation()

  const noteContent = useNoteMarkdownContent()
  const noteFilename = useNoteFilename()

  const { dispatchUiNotification, showErrorNotificationBuilder } = useUiNotifications()

  const textService = useTranslatedText('editor.importExport.service.gist.name')
  const textShortName = useTranslatedText('editor.importExport.service.gist.shortName')
  const textModalTitle = useTranslatedText('editor.importExport.export.title', { replace: { service: textService } })
  const textCreateButton = useTranslatedText('editor.importExport.export.createButton', {
    replace: { shortName: textShortName },
  })
  const textNotificationButton = useTranslatedText('editor.importExport.export.notificationSuccessButton', {
    replace: {
      shortName: textShortName,
    },
  })
  const textFieldPublic = useTranslatedText('editor.importExport.service.gist.makePublic')
  const textTokenLink = useTranslatedText('editor.importExport.service.gist.tokenLink')

  const [ghToken, setGhToken] = useState('')
  const [gistDescription, setGistDescription] = useState('')
  const [gistPublic, setGistPublic] = useState(false)

  const onGistDescriptionChange = useOnInputChange(setGistDescription)
  const onGhTokenChange = useOnInputChange(setGhToken)
  const onGistPublicChange = useCallback(() => setGistPublic((prev) => !prev), [])

  const ghTokenFormatValid = useMemo(() => validateToken(ghToken), [ghToken])

  const onCreateGist = useCallback(() => {
    createGist(ghToken, noteContent, gistDescription, noteFilename, gistPublic)
      .then((gistUrl) => {
        dispatchUiNotification(
          'editor.importExport.export.notificationSuccessTitle',
          'editor.importExport.export.notificationSuccessMessage',
          {
            durationInSecond: 30,
            icon: Github,
            buttons: [{ label: textNotificationButton, onClick: () => window.open(gistUrl, '_blank') }],
            titleI18nOptions: {
              replace: { shortName: textShortName },
            },
            contentI18nOptions: {
              replace: { service: textService },
            },
          },
        )
        onHide?.()
      })
      .catch(
        showErrorNotificationBuilder(
          'editor.importExport.export.notificationErrorTitle',
          { replace: { shortName: textShortName } },
          true,
        ),
      )
  }, [
    ghToken,
    noteContent,
    noteFilename,
    gistDescription,
    gistPublic,
    showErrorNotificationBuilder,
    textShortName,
    dispatchUiNotification,
    textNotificationButton,
    textService,
    onHide,
  ])

  return (
    <CommonModal show={show} onHide={onHide} title={textModalTitle} showCloseButton={true} titleIcon={Github}>
      <Modal.Body>
        <h5 className={'mb-2'}>
          <Trans i18nKey={'editor.importExport.common.authentication'} />
        </h5>
        <FormGroup className={'my-2'}>
          <FormLabel>
            <Trans i18nKey={'editor.importExport.common.accessToken'} />
          </FormLabel>
          <FormControl value={ghToken} onChange={onGhTokenChange} type={'password'} isInvalid={!ghTokenFormatValid} />
          <FormText muted={true}>
            <Trans i18nKey={'editor.importExport.service.gist.infoToken'} />{' '}
            <ExternalLink text={textTokenLink} href={'https://github.com/settings/personal-access-tokens/new'} />
          </FormText>
        </FormGroup>
        <h5 className={'mb-2 mt-4'}>
          <Trans i18nKey={'editor.importExport.export.settings'} />
        </h5>
        <FormGroup className={'my-2'}>
          <FormLabel>
            <Trans i18nKey={'editor.importExport.common.description'} />
          </FormLabel>
          <FormControl value={gistDescription} onChange={onGistDescriptionChange} type={'text'} />
        </FormGroup>
        <FormGroup className={'mt-2'}>
          <FormCheck checked={gistPublic} onChange={onGistPublicChange} type={'checkbox'} label={textFieldPublic} />
        </FormGroup>
      </Modal.Body>
      <Modal.Footer>
        <Button variant={'success'} onClick={onCreateGist} disabled={!ghTokenFormatValid}>
          {textCreateButton}
        </Button>
      </Modal.Footer>
    </CommonModal>
  )
}
