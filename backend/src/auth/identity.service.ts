/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { AuthProviderType } from '@hedgedoc/commons'
import type { Identity } from '@hedgedoc/database'
import { FieldNameIdentity, TableIdentity } from '@hedgedoc/database'
import { Inject, Injectable } from '@nestjs/common'
import type { Knex } from 'knex'
import { InjectConnection } from 'nest-knexjs'

import type { AuthConfig } from '../config/auth.config'
import AuthConfiguration from '../config/auth.config'
import type { PendingUserConfirmationDto } from '../dtos/pending-user-confirmation.dto'
import type { PendingUserInfoDto } from '../dtos/pending-user-info.dto'
import { GenericDBError, NotInDBError } from '../errors/errors'
import type { ConsoleLoggerService } from '../logger/console-logger.service'
import type { UsersService } from '../users/users.service'
import { dateTimeToDB, getCurrentDateTime } from '../utils/datetime'

@Injectable()
export class IdentityService {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private usersService: UsersService,

    @Inject(AuthConfiguration.KEY)
    private authConfig: AuthConfig,

    @InjectConnection()
    private readonly knex: Knex,
  ) {
    this.logger.setContext(IdentityService.name)
  }

  /**
   * Determines if the identity should be updated.
   *
   * @param authProviderIdentifier The identifier of the auth source.
   *
   * @returns True if the authProviderIdentifier is the sync source, false otherwise
   */
  mayUpdateIdentity(authProviderIdentifier: string): boolean {
    return this.authConfig.syncSource === authProviderIdentifier
  }

  /**
   * Retrieve an identity from the information received from an auth provider.
   *
   * @param authProviderUserId The userId of the wanted identity.
   * @param authProviderType The providerType of the wanted identity.
   * @param authProviderIdentifier Optional name of the provider if multiple exist.
   *
   * @returns The found identity
   *
   * @throws NotInDBError if the identity is not found
   */
  async getIdentityFromUserIdAndProviderType(
    authProviderUserId: string,
    authProviderType: AuthProviderType,
    authProviderIdentifier: string | null,
  ): Promise<Identity> {
    let queryBuilder = this.knex(TableIdentity).select()
    if (authProviderType === AuthProviderType.LOCAL) {
      // @ts-ignore
      queryBuilder = queryBuilder.whereEqualLowercase(FieldNameIdentity.providerUserId, authProviderUserId)
    } else {
      queryBuilder = queryBuilder.where(FieldNameIdentity.providerUserId, authProviderUserId)
    }
    const identity = await queryBuilder
      .andWhere(FieldNameIdentity.providerType, authProviderType)
      .andWhere(FieldNameIdentity.providerIdentifier, authProviderIdentifier)
      .first()
    if (identity === undefined) {
      throw new NotInDBError(
        `Identity for user with authProviderUserId '${authProviderUserId}' in provider ${authProviderType} ${authProviderIdentifier} not found`,
      )
    }
    return identity
  }

  /**
   * Creates a new generic identity.
   *
   * @param userId The user the identity should be added to.
   * @param authProviderType The providerType of the identity.
   * @param authProviderIdentifier The providerIdentifier of the identity.
   * @param authProviderUserId The userId the identity should have.
   * @param passwordHash The password hash if the identity uses that.
   * @param transaction The database transaction to use if any.
   */
  async createIdentity(
    userId: number,
    authProviderType: AuthProviderType,
    authProviderIdentifier: string | null,
    authProviderUserId: string,
    passwordHash?: string,
    transaction?: Knex,
  ): Promise<void> {
    const dbActor = transaction ?? this.knex
    try {
      await dbActor(TableIdentity).insert({
        [FieldNameIdentity.userId]: userId,
        [FieldNameIdentity.providerType]: authProviderType,
        [FieldNameIdentity.providerIdentifier]: authProviderIdentifier,
        [FieldNameIdentity.providerUserId]: authProviderUserId,
        [FieldNameIdentity.passwordHash]: passwordHash ?? null,
        [FieldNameIdentity.createdAt]: dateTimeToDB(getCurrentDateTime()),
        [FieldNameIdentity.updatedAt]: dateTimeToDB(getCurrentDateTime()),
      })
    } catch (error) {
      this.logger.error(error)
      throw new GenericDBError(
        `Failed to create identity for user id '${userId}', no identity was created.`,
        this.logger.getContext(),
        'createIdentity',
      )
    }
  }

  /**
   * Creates a new user with the given user data.
   *
   * @param authProviderType The type of the auth provider.
   * @param authProviderIdentifier The identifier of the auth provider.
   * @param authProviderUserId The id of the user in the auth system.
   * @param username The new username.
   * @param displayName The display name of the new user.
   * @param email The email address of the new user.
   * @param photoUrl The URL to the new user's profile picture.
   * @param passwordHash The optional password hash, only required for local identities.
   *
   * @returns The id of the newly created user
   */
  async createUserWithIdentity(
    authProviderType: AuthProviderType,
    authProviderIdentifier: string | null,
    authProviderUserId: string,
    username: string,
    displayName: string,
    email: string | null,
    photoUrl: string | null,
    passwordHash?: string,
  ): Promise<number> {
    return await this.knex.transaction(async (transaction) => {
      const userId = await this.usersService.createUser(username, displayName, email, photoUrl, transaction)
      await this.createIdentity(
        userId,
        authProviderType,
        authProviderIdentifier,
        authProviderUserId,
        passwordHash,
        transaction,
      )
      return userId
    })
  }

  /**
   * Create a user with identity from pending user confirmation data.
   *
   * @param sessionUserData The data we got from the authProvider itself.
   * @param pendingUserConfirmationData The data the user entered while confirming their account.
   * @param authProviderType The type of the auth provider.
   * @param authProviderIdentifier The identifier of the auth provider.
   * @param authProviderUserId The id of the user in the auth system.
   *
   * @returns The id of the newly created user
   */
  async createUserWithIdentityFromPendingUserConfirmation(
    sessionUserData: PendingUserInfoDto,
    pendingUserConfirmationData: PendingUserConfirmationDto,
    authProviderType: AuthProviderType,
    authProviderIdentifier: string,
    authProviderUserId: string,
  ): Promise<number> {
    const profileEditsAllowed = this.authConfig.allowProfileEdits
    const chooseUsernameAllowed = this.authConfig.allowChooseUsername

    const username = chooseUsernameAllowed ? pendingUserConfirmationData.username : sessionUserData.username

    const displayName = profileEditsAllowed ? pendingUserConfirmationData.displayName : sessionUserData.displayName

    const photoUrl = profileEditsAllowed ? pendingUserConfirmationData.profilePicture : sessionUserData.photoUrl

    return await this.createUserWithIdentity(
      authProviderType,
      authProviderIdentifier,
      authProviderUserId,
      username,
      displayName,
      sessionUserData.email,
      photoUrl,
    )
  }
}
