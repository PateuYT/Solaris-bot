const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const Key = require('../models/Key');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('genkey')
    .setDescription('Generate new license keys')
    .addIntegerOption(option => 
      option.setName('amount')
        .setDescription('How many keys to generate')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(50))
    .addStringOption(option => 
      option.setName('duration')
        .setDescription('Duration of the key')
        .setRequired(true)
        .addChoices(
          { name: '7 Days', value: '7days' },
          { name: '31 Days', value: '31days' },
          { name: '91 Days', value: '91days' },
          { name: 'Lifetime', value: 'lifetime' }
        ))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    const amount = interaction.options.getInteger('amount');
    const duration = interaction.options.getString('duration');

    const keys = [];
    const durationMap = { '7days': 7, '31days': 31, '91days': 91, 'lifetime': 99999 };

    for (let i = 0; i < amount; i++) {
      const keyStr = `SOL-${Math.random().toString(36).substring(2, 10).toUpperCase()}-${Date.now().toString().slice(-4)}`;
      
      const keyDoc = new Key({
        key: keyStr,
        type: duration,
        durationDays: durationMap[duration],
        status: 'active',
        generatedBy: interaction.user.id,
        createdAt: new Date()
      });

      await keyDoc.save();
      keys.push(keyStr);
    }

    await interaction.reply({
      content: `✅ **Generated ${amount} ${duration} keys!**\n\`\`\`\n${keys.join('\n')}\n\`\`\``,
      ephemeral: true
    });
  }
};
