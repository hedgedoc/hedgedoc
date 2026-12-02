'use strict'

module.exports = {
  up: async function (queryInterface, Sequelize) {
    await queryInterface.createTable('Histories', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      userId: {
        type: Sequelize.UUID,
        allowNull: false
      },
      noteId: {
        type: Sequelize.UUID,
        allowNull: false
      },
      viewedAt: {
        type: Sequelize.BIGINT,
        allowNull: false
      },
      pinned: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    })
    await queryInterface.addIndex('Histories', ['userId', 'noteId'], {
      name: 'histories_user_note',
      unique: true
    })
    await queryInterface.addIndex('Histories', ['userId', 'viewedAt'], {
      name: 'histories_user_viewed_at'
    })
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

  down: async function (queryInterface, Sequelize) {
    await queryInterface.dropTable('Histories')
    await queryInterface.addColumn('Users', 'history', {
      type: Sequelize.TEXT
    })
  }
}
