import { Context, Telegraf } from "telegraf";
import { SessionManager } from "./sessionManager";
import { broadcastGameState } from "./broadcastGameState";
import { sendPrivateHand } from "./sendPrivateHand";
import { formatGameState } from "./formatGameState";
import { handlePlayerMove } from "./handlePlayerMove";
import * as dotenv from "dotenv";

dotenv.config();
if (!process.env.BOT_TOKEN) {
  console.error("Bot token not found");
  process.exit(1);
}

const bot = new Telegraf(process.env.BOT_TOKEN);
const sessionManager = new SessionManager();

bot.start(async (ctx: Context) => {
  await ctx.reply("Welcome to the Uno Lite bot!");
});

bot.command("new_game", async (ctx) => {
  const userId = ctx.from.id;
  const chatId = ctx.chat.id;

  if (!userId || !chatId) return;

  try {
    const gameCode = sessionManager.createGame(userId, chatId);
    await ctx.reply(`Game created with code: <code>${gameCode}</code>`, {
      parse_mode: "HTML",
    });
  } catch (err) {
    console.error(err);
    await ctx.reply(`Error while creating a new game`);
  }
});

bot.command("join", async (ctx) => {
  const userId = ctx.from.id;
  const chatId = ctx.chat.id;
  const args = ctx.message?.text.split(" ");

  if (!userId || !chatId) return;

  const gameCode = args[1].toUpperCase();

  try {
    const game = sessionManager.getGame(gameCode);

    if (!game) {
      await ctx.reply(`Game with code ${gameCode} not found`);
      return;
    }

    sessionManager.joinGame(userId, gameCode);

    await ctx.reply(`You joined the game with code: <code>${gameCode}</code>`, {
      parse_mode: "HTML",
    });

    await bot.telegram.sendMessage(
      game.chatId,
      `Player ${userId} joined the game`,
    );
  } catch (err) {
    console.error(err);
    await ctx.reply(`Error while joining the game`);
  }
});

bot.command("start_game", async (ctx) => {
  const userId = ctx.from.id;
  const game = sessionManager.findGameByPlayerId(userId);

  if (!game) {
    await ctx.reply(`You are not in a game`);
    return;
  }

  try {
    sessionManager.startGame(game.code);
    const gameState = sessionManager.getGameState(game.code);

    if (!gameState) {
      await ctx.reply(`Game not found`);
      return;
    }
    await broadcastGameState(bot, game, gameState);

    await sendPrivateHand(bot, game.player1);
    await sendPrivateHand(bot, game.player2!);
  } catch (err) {
    console.error(err);
    await ctx.reply(`Error while starting the game`);
  }
});

bot.command("hand", async (ctx) => {
  const userId = ctx.from.id;
  const game = sessionManager.findGameByPlayerId(userId);
  if (!game) {
    await ctx.reply("You are not in a game");
    return;
  }

  const player = game.player1.id === userId ? game.player1 : game.player2;
  if (!player) {
    await ctx.reply("You are not in a game");
    return;
  }
  await sendPrivateHand(bot, player);
});

bot.command("status", async (ctx) => {
  const userId = ctx.from.id;
  const game = sessionManager.findGameByPlayerId(userId);

  if (!game || !game.isStarted) {
    await ctx.reply("No active game found");
    return;
  }

  const gameState = sessionManager.getGameState(game.code);
  await ctx.reply(formatGameState(gameState!), { parse_mode: "HTML" });
});

bot.action(/^play_card_(.+)$/, async (ctx) => {
  const userId = ctx.from.id;
  const cardIndex = parseInt(ctx.match[1]);
  await handlePlayerMove(ctx, userId, sessionManager, {
    type: "play",
    cardIndex,
  });
});

bot.action("draw_card", async (ctx) => {
  const userId = ctx.from.id;
  await handlePlayerMove(ctx, userId, sessionManager, {
    type: "skip",
  });
});

bot.action("skip_turn", async (ctx) => {
  const userId = ctx.from.id;
  await handlePlayerMove(ctx, userId, sessionManager, {
    type: "skip",
  });
});

bot.launch().then(() => {
  console.log("Bot started");
});
