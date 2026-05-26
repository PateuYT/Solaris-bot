const { SlashCommandBuilder } = require('discord.js');
const Subscription = require('../models/Subscription');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('status')
    .setDescription('Check your subscription status'),

  async execute(interaction) {
    const sub = await Subscription.findOne({ userId: interaction.user.id });

    if (!sub || sub.status !== 'active') {
      return interaction.reply({ content: '❌ You don\'t have an active subscription.', ephemeral: true });
    }

    const expiresAt = new Date(sub.expiresAt);
    const timeLeft = Math.ceil((expiresAt - Date.now()) / (1000 * 60 * 60 * 24));

    await interaction.reply({
      content: `**🌞 Solaris Status**\n\n` +
               `**Plan:** ${sub.planType.toUpperCase()}\n` +
               `**Expires:** <t:${Math.floor(expiresAt.getTime()/1000)}:R> (${timeLeft} days left)`,
      ephemeral: true
    });
  }
};
