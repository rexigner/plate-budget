"""
Plate & Budget Bot — receives shopping lists from Telegram Mini App
Token: 9180528987:AAFPOq3spND5s4K3QEB6lDTnZSYbTsWmW0o (Moscow bot token)
"""

import logging
import os
from datetime import datetime

from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import Application, CommandHandler, MessageHandler, filters, ContextTypes

# Enable logging
logging.basicConfig(
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s", level=logging.INFO
)
logger = logging.getLogger(__name__)

BOT_TOKEN = "9180528987:AAFPOq3spND5s4K3QEB6lDTnZSYbTsWmW0o"

# In-memory order store (use database in production)
orders = {}


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle /start command"""
    user = update.effective_user
    await update.message.reply_text(
        f"👋 Hello {user.first_name}!\n\n"
        f"Welcome to Plate & Budget Bot.\n\n"
        f"Use /menu to open the meal planner mini app.\n"
        f"Use /orders to see your recent shopping lists.\n"
        f"Use /help for more info.",
        parse_mode="HTML"
    )


async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle /help command"""
    await update.message.reply_text(
        "🛒 <b>Plate & Budget Bot</b>\n\n"
        "Commands:\n"
        "/start - Start the bot\n"
        "/menu - Open the Plate & Budget mini app\n"
        "/orders - View your recent shopping lists\n"
        "/help - Show this help\n\n"
        "The mini app helps you plan meals by budget and dietary restrictions.",
        parse_mode="HTML"
    )


async def menu(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle /menu command - open mini app"""
    keyboard = [
        [InlineKeyboardButton("🍽️ Open Plate & Budget", web_app={"url": "https://your-github-pages-url.github.io/startupRexus/index.html"})]
    ]
    reply_markup = InlineKeyboardMarkup(keyboard)
    await update.message.reply_text(
        "Click the button below to open the meal planner mini app:",
        reply_markup=reply_markup
    )


async def handle_web_app_data(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle data sent from the mini app via tg.sendData()"""
    user = update.effective_user
    data = update.effective_message.web_app_data.data

    logger.info(f"Received web_app_data from {user.id}: {data}")

    # Store order
    order_id = len(orders) + 1
    orders[order_id] = {
        "user_id": user.id,
        "username": user.username or user.first_name,
        "data": data,
        "timestamp": datetime.now().isoformat()
    }

    # Parse and format response
    response = (
        f"✅ <b>Order Received!</b>\n\n"
        f"Order #{order_id}\n"
        f"From: {user.first_name} (@{user.username or 'no username'})\n"
        f"Time: {datetime.now().strftime('%Y-%m-%d %H:%M')}\n\n"
        f"<b>Shopping List:</b>\n{data}\n\n"
        f"Your shopper will contact you shortly."
    )

    await update.message.reply_text(response, parse_mode="HTML")


async def orders(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle /command - show recent orders"""
    user_orders = [(oid, o) for oid, o in orders.items() if o["user_id"] == update.effective_user.id]
    
    if not user_orders:
        await update.message.reply_text("You don't have any recent orders.")
        return

    msg = "📋 <b>Your Recent Orders:</b>\n\n"
    for oid, o in sorted(user_orders, reverse=True)[:5]:
        msg += f"Order #{oid} - {o['timestamp'][:16]}\n"
    
    await update.message.reply_text(msg, parse_mode="HTML")


def main():
    """Start the bot"""
    application = Application.builder().token(BOT_TOKEN).build()

    # Command handlers
    application.add_handler(CommandHandler("start", start))
    application.add_handler(CommandHandler("help", help_command))
    application.add_handler(CommandHandler("menu", menu))
    application.add_handler(CommandHandler("orders", orders))

    # Web app data handler
    application.add_handler(MessageHandler(filters.StatusUpdate.WEB_APP_DATA, handle_web_app_data))

    # Run the bot
    logger.info("Starting Plate & Budget Bot...")
    application.run_polling(allowed_updates=Update.ALL_TYPES)


if __name__ == "__main__":
    main()
