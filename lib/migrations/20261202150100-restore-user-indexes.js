'use strict'

module.exports = {
  up: async function (queryInterface) {
    const sequelize = queryInterface.sequelize
    await sequelize.query(`CREATE TABLE \`Users_new\` (
      \`id\` UUID PRIMARY KEY,
      \`profileid\` VARCHAR(255),
      \`profile\` TEXT,
      \`createdAt\` DATETIME,
      \`updatedAt\` DATETIME,
      \`accessToken\` TEXT,
      \`refreshToken\` TEXT,
      \`email\` TEXT,
      \`password\` TEXT,
      \`deleteToken\` UUID,
      \`profileProvider\` TEXT
    )`)
    await sequelize.query('INSERT INTO `Users_new` (`id`, `profileid`, `profile`, `createdAt`, `updatedAt`, `accessToken`, `refreshToken`, `email`, `password`, `deleteToken`, `profileProvider`) SELECT `id`, `profileid`, `profile`, `createdAt`, `updatedAt`, `accessToken`, `refreshToken`, `email`, `password`, `deleteToken`, `profileProvider` FROM `Users`')
    await sequelize.query('DROP TABLE `Users`')
    await sequelize.query('ALTER TABLE `Users_new` RENAME TO `Users`')
    await sequelize.query('CREATE INDEX `user_profile_provider_index` ON `Users` (`profileProvider`)')
    await sequelize.query('CREATE UNIQUE INDEX `user_profile_id_profile_provider_index` ON `Users` (`profileid`, `profileProvider`)')
    await sequelize.query('CREATE UNIQUE INDEX `users_email` ON `Users` (`email`)')
  },

  down: async function () {}
}
