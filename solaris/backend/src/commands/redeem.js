const { SlashCommandBuilder } = require('discord.js');
const Key = require('../models/Key');
const Subscription = require('../models/Subscription');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('redeem')
    .setDescription('Redeem a license key')
    .addStringOption(option => 
      option.setName('key')
        .setDescription('The key to redeem')
        .setRequired(true)),

  async execute(interaction) {
    const keyInput = interaction.options.getString('key');
    const discordId = interaction.user.id;

    const key = await Key.findOne({ key: keyInput, status: 'active' });

    if (!key) {
      return interaction.reply({ content: '❌ Invalid or already used key.', ephemeral: true });
    }

    // Mark key as used
    key.status = 'used';
    key.usedBy = discordId;
    key.usedAt = new Date();
    await key.save();

    // Create/Update Subscription
    const expiresAt = key.durationDays === 99999 
      ? new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 10) // 10 years for lifetime
      : new Date(Date.now() + 1000 * 60 * 60 * 24 * key.durationDays);

    await Subscription.findOneAndUpdate(
      { userId: discordId },
      { 
        userId: discordId,
        keyUsed: key.key,
        planType: key.type,
        expiresAt: expiresAt,
        status: 'active'
      },
      { upsert: true }
    );

    // Save user
    await User.findOneAndUpdate(
      { discordId },
      { discordId, username: interaction.user.username, lastLogin: new Date() },
      { upsert: true }
    );

    await interaction.reply({
      content: `✅ **Successfully redeemed!**\nPlan: **${key.type}**\nExpires: <t:${Math.floor(expiresAt.getTime()/1000)}:R>`,
      ephemeral: true
    });

    // TODO: Give premium role (add your role ID below)
    // const member = await interaction.guild.members.fetch(discordId);
    // await member.roles.add('PREMIUM_ROLE_ID');
  }
};
