/*
 * SPDX-FileCopyrightText: 2022 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { AuthProviderType, MIN_PASSWORD_LENGTH } from '@hedgedoc/commons'
import type { FormEvent } from 'react'
import React, { useCallback, useMemo, useRef, useState, Fragment } from 'react'
import { Alert, Button, Form } from 'react-bootstrap'
import { Trans, useTranslation } from 'react-i18next'
import { useAsyncFn } from 'react-use'

import { doLocalPasswordChange } from '../../../api/auth/local'
import { ErrorToI18nKeyMapper } from '../../../api/common/error-to-i18n-key-mapper'
import { useApplicationState } from '../../../hooks/common/use-application-state'
import { useOnInputChange } from '../../../hooks/common/use-on-input-change'
import { CurrentPasswordField } from '../../common/fields/current-password-field'
import { NewPasswordField } from '../../common/fields/new-password-field'
import { PasswordAgainField } from '../../common/fields/password-again-field'

/** Preferences section for changing the password when using internal login. */
export const ChangePasswordSection: React.FC = () => {
  useTranslation()
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newPasswordAgain, setNewPasswordAgain] = useState('')

  const isLocalLogin = useApplicationState((state) => state.user?.authProvider === AuthProviderType.LOCAL)

  const formRef = useRef<HTMLFormElement>(null)

  const onChangeOldPassword = useOnInputChange(setOldPassword)
  const onChangeNewPassword = useOnInputChange(setNewPassword)
  const onChangeNewPasswordAgain = useOnInputChange(setNewPasswordAgain)

  const [{ error, loading, value: changeSucceeded }, doRequest] = useAsyncFn(async (): Promise<boolean> => {
    try {
      await doLocalPasswordChange(oldPassword, newPassword)
      return true
    } catch (error) {
      const foundI18nKey = new ErrorToI18nKeyMapper(error as Error, 'preferences.account.changePassword.error')
        .withHttpCode(401, 'wrongPassword')
        .withBackendErrorName('PasswordTooWeakError', 'login.register.error.passwordTooWeak', true)
        .orFallbackI18nKey('other')
      // oxlint-disable-next-line typescript/return-await
      return Promise.reject(new Error(foundI18nKey))
    } finally {
      if (formRef.current) {
        formRef.current.reset()
      }
      setOldPassword('')
      setNewPassword('')
      setNewPasswordAgain('')
    }
  }, [oldPassword, newPassword])

  const onSubmitPasswordChange = useCallback(
    (event: FormEvent) => {
      event.preventDefault()
      void doRequest()
    },
    [doRequest],
  )

  const ready = useMemo(() => {
    return (
      !loading && oldPassword !== '' && newPassword.length >= MIN_PASSWORD_LENGTH && newPassword === newPasswordAgain
    )
  }, [loading, oldPassword, newPassword, newPasswordAgain])

  if (!isLocalLogin) {
    return (
      <p>
        <Trans i18nKey={'preferences.account.changePassword.localLoginRequired'} />
      </p>
    )
  }

  return (
    <Fragment>
      <h2 className={'mb-3 h4'}>
        <Trans i18nKey='preferences.account.changePassword.title' />
      </h2>
      <Form onSubmit={onSubmitPasswordChange} className='text-left' ref={formRef}>
        <CurrentPasswordField onChange={onChangeOldPassword} value={oldPassword} />
        <NewPasswordField onChange={onChangeNewPassword} value={newPassword} />
        <PasswordAgainField password={newPassword} onChange={onChangeNewPasswordAgain} value={newPasswordAgain} />
        <Alert className='small my-3' show={!!error && !loading} variant={'danger'}>
          <Trans i18nKey={error?.message} />
        </Alert>
        <Alert className='small my-3' show={!error && !loading && Boolean(changeSucceeded)} variant={'success'}>
          <Trans i18nKey={'preferences.account.changePassword.successText'} />
        </Alert>
        <Button type='submit' variant='primary' disabled={!ready} className={'mt-3'}>
          <Trans i18nKey='common.save' />
        </Button>
      </Form>
    </Fragment>
  )
}
