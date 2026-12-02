/*
 * SPDX-FileCopyrightText: 2023 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import React from 'react'

import { useApplicationState } from '../../../hooks/common/use-application-state'
import { setEditorIndentWithTabs } from '../../../redux/editor-config/methods'
import { OnOffButtonGroup } from '../utils/on-off-button-group'

/** Allows to change whether spellchecking is enabled or not in the editor. */
export const IndentWithTabsSettingButtonGroup: React.FC = () => {
  const enabled = useApplicationState((state) => state.editorConfig.indentWithTabs)
  return (
    <OnOffButtonGroup
      value={enabled}
      name={'settings-indent-with-tabs'}
      onSelect={setEditorIndentWithTabs}
      overrideButtonOnI18nKey={'preferences.editor.indentWithTabs.tabs'}
      overrideButtonOffI18nKey={'preferences.editor.indentWithTabs.spaces'}
    />
  )
}
