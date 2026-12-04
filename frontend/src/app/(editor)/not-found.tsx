/*
 * SPDX-FileCopyrightText: 2022 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { NextPage } from 'next'

import { CommonErrorPage } from '../../components/error-pages/common-error-page'

/** Renders a hedgedoc themed 404 page. */
const NotFound: NextPage = () => {
  return <CommonErrorPage titleI18nKey={'errors.notFound.title'} descriptionI18nKey={'errors.notFound.description'} />
}

export default NotFound
