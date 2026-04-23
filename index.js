const {
    Client,
    GatewayIntentBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    Events
} = require("discord.js");

require("dotenv").config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers
    ]
});

// CONFIG (CHANGE THESE)
const STAFF_CHANNEL_ID = "STAFF_CHANNEL_ID";
const ROLE_ID = "ROLE_ID";

/* ---------------- BOT READY ---------------- */
client.once("ready", async () => {
    console.log(`Logged in as ${client.user.tag}`);

    const channel = client.channels.cache.get(STAFF_CHANNEL_ID);

    if (!channel) return console.log("Staff channel not found");

    const panel = new EmbedBuilder()
        .setTitle("🛂 SA-MP VISA SYSTEM")
        .setDescription("Click the button below to apply for your visa.")
        .setColor("Blue");

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId("apply_visa")
            .setLabel("Apply for Visa")
            .setStyle(ButtonStyle.Primary)
    );

    channel.send({ embeds: [panel], components: [row] });
});

/* ---------------- INTERACTIONS ---------------- */
client.on(Events.InteractionCreate, async (interaction) => {

    /* ---------------- APPLY BUTTON ---------------- */
    if (interaction.isButton() && interaction.customId === "apply_visa") {

        const modal = new ModalBuilder()
            .setCustomId("visa_form")
            .setTitle("SA-MP Visa Application");

        const name = new TextInputBuilder()
            .setCustomId("name")
            .setLabel("Full Name (RP)")
            .setStyle(TextInputStyle.Short);

        const age = new TextInputBuilder()
            .setCustomId("age")
            .setLabel("Age")
            .setStyle(TextInputStyle.Short);

        const country = new TextInputBuilder()
            .setCustomId("country")
            .setLabel("Country")
            .setStyle(TextInputStyle.Short);

        const experience = new TextInputBuilder()
            .setCustomId("experience")
            .setLabel("SA-MP Experience")
            .setStyle(TextInputStyle.Paragraph);

        const reason = new TextInputBuilder()
            .setCustomId("reason")
            .setLabel("Why join server?")
            .setStyle(TextInputStyle.Paragraph);

        modal.addComponents(
            new ActionRowBuilder().addComponents(name),
            new ActionRowBuilder().addComponents(age),
            new ActionRowBuilder().addComponents(country),
            new ActionRowBuilder().addComponents(experience),
            new ActionRowBuilder().addComponents(reason)
        );

        await interaction.showModal(modal);
    }

    /* ---------------- FORM SUBMIT ---------------- */
    if (interaction.isModalSubmit() && interaction.customId === "visa_form") {

        const name = interaction.fields.getTextInputValue("name");
        const age = interaction.fields.getTextInputValue("age");
        const country = interaction.fields.getTextInputValue("country");
        const experience = interaction.fields.getTextInputValue("experience");
        const reason = interaction.fields.getTextInputValue("reason");

        const embed = new EmbedBuilder()
            .setTitle("🛂 New Visa Application")
            .addFields(
                { name: "Name", value: name },
                { name: "Age", value: age },
                { name: "Country", value: country },
                { name: "Experience", value: experience },
                { name: "Reason", value: reason }
            )
            .setColor("Yellow")
            .setFooter({ text: `User: ${interaction.user.tag}` });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`approve_${interaction.user.id}`)
                .setLabel("Approve")
                .setStyle(ButtonStyle.Success),

            new ButtonBuilder()
                .setCustomId(`reject_${interaction.user.id}`)
                .setLabel("Reject")
                .setStyle(ButtonStyle.Danger)
        );

        const channel = interaction.guild.channels.cache.get(STAFF_CHANNEL_ID);

        if (channel) {
            channel.send({ embeds: [embed], components: [row] });
        }

        await interaction.reply({
            content: "✅ Your visa application has been submitted!",
            ephemeral: true
        });
    }

    /* ---------------- APPROVE / REJECT ---------------- */
    if (interaction.isButton()) {

        const [action, userId] = interaction.customId.split("_");
        if (!["approve", "reject"].includes(action)) return;

        const member = await interaction.guild.members.fetch(userId).catch(() => null);
        if (!member) return interaction.reply({ content: "User not found", ephemeral: true });

        if (action === "approve") {

            const role = interaction.guild.roles.cache.get(ROLE_ID);
            if (role) await member.roles.add(role);

            await interaction.update({
                content: "✅ Application APPROVED",
                components: []
            });

            member.send("🎉 Your visa has been APPROVED! Welcome to the server.");
        }

        if (action === "reject") {

            await interaction.update({
                content: "❌ Application REJECTED",
                components: []
            });

            member.send("❌ Your visa was REJECTED. You may reapply later.");
        }
    }
});

client.login(process.env.TOKEN);
