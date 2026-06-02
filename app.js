import 'dotenv/config';
import express from 'express';
import {
  ButtonStyleTypes,
  InteractionResponseFlags,
  InteractionResponseType,
  InteractionType,
  MessageComponentTypes,
  verifyKeyMiddleware,
} from 'discord-interactions';
import { getRandomEmoji, DiscordRequest } from './utils.js';
import { getShuffledOptions, getResult } from './game.js';
import dayjs from 'dayjs';

import axios from 'axios'
// Create an express app
const app = express();
// Get port, or default to 3000
const PORT = process.env.PORT || 9096;
// To keep track of our active games
const activeGames = {};

/**
 * Interactions endpoint URL where Discord will send HTTP requests
 * Parse request body and verifies incoming requests using discord-interactions package
 */
app.post('/interactions', verifyKeyMiddleware(process.env.PUBLIC_KEY), async function (req, res) {
  // Interaction id, type and data
  const { id, type, data } = req.body;

  /**
   * Handle verification requests
   */
  if (type === InteractionType.PING) {
    return res.send({ type: InteractionResponseType.PONG });
  }

  /**
   * Handle slash command requests
   * See https://discord.com/developers/docs/interactions/application-commands#slash-commands
   */
  if (type === InteractionType.APPLICATION_COMMAND) {
    const { name } = data;

    // "test" command
    if (name === 'test') {
      // Send a message into the channel where command was triggered from

      return res.send({
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          flags: InteractionResponseFlags.IS_COMPONENTS_V2,
          components: [
            {
              type: MessageComponentTypes.TEXT_DISPLAY,
              // Fetches a random emoji to send from a helper function
              content: `hello world ${getRandomEmoji()}`
            }
          ]
        },
      });
    }

    // "get reservations" command
    if (name === 'getreservation') {
      const reservations = [
        {"endTime":"2026-06-02T07:00:00Z",
          "id":69,
          "room":{
            "building":{"address":"Heidelberglaan 15","id":2,"label":"HL15"},
            "favorited":false,
            "id":174,
            "label":"6.026"},
          "startTime":"2026-06-02T06:00:00Z"},
        {"endTime":"2026-06-10T10:00:00Z",
          "id":77,
          "room":{
            "building":{"address":"Bolognalaan 101","id":1,"label":"BOL101"},
            "favorited":false,
            "id":37,
            "label":"2.074"},
          "startTime":"2026-06-10T09:00:00Z"
        }]
      
      // const blueprint = await getBlueprint()
      const map = "https://images-ext-1.discordapp.net/external/B2fgxVf70SbYuI3pHIXXczK7xo74CHQBLUyCmS2JHnA/https/images4.alphacoders.com/865/thumb-1920-86546.jpg?format=webp&width=1348&height=843"

      // Send a message into the channel where command was triggered from
      return res.send({
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          flags: InteractionResponseFlags.IS_COMPONENTS_V2,
          components: [
            {
              type: MessageComponentTypes.TEXT_DISPLAY,
              content: 
              // `## Jouw eerstvolgende reservatie is op de volgende locatie:\n`
              `## Hier is jouw eerstvolgende reservering:\n`
            },
            {
              type:14,
              divider: true
            },
            {
              type:10,
              content: `Van: <t:${dayjs(reservations[0].startTime).unix()}:f> - <t:${dayjs(reservations[0].endTime).unix()}:t>\n`+
              `Op: ${reservations[0].room.building.address}, ${reservations[0].room.label}`
            },
            {
              type:10,
              content: `Van: ${dayjs(reservations[0].startTime).format("MMM DD")}, ${dayjs(reservations[0].startTime).format("HH:mm")} tot ${dayjs(reservations[0].endTime).format("HH:mm")}\n`+
              `Op: ${reservations[0].room.building.address}, ${reservations[0].room.label}`
            },
            {
              type: 12,
              items: [{
                media: {url: map},
                description: "a cute little kitty cat"
              }]
            }      
          ]
        },
      });
    }
  }
    console.error('unknown interaction type', type);
  return res.status(400).json({ error: 'unknown interaction type' });
});

app.listen(PORT, () => {
  console.log('Listening on port', PORT);
});

