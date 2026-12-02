/*
 * SPDX-FileCopyrightText: 2022 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import React from 'react'
import { ArrowRepeat as IconArrowRepeat } from 'react-bootstrap-icons'

import { UiIcon } from '../icons/ui-icon'

export interface WaitSpinnerProps {
  size?: string | number
}

/** Renders a indefinitely spinning spinner. */
export const WaitSpinner: React.FC<WaitSpinnerProps> = ({ size }) => {
  return (
    <div className={'m-3 d-flex align-items-center justify-content-center'}>
      <UiIcon icon={IconArrowRepeat} spin={true} size={size} />
    </div>
  )
}
