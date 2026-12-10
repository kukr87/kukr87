from aiogram import Router, F
from aiogram.types import Message, WebAppInfo, InlineKeyboardMarkup, InlineKeyboardButton
from aiogram.filters import CommandStart

from bot.config import settings

router = Router()


@router.message(CommandStart())
async def cmd_start(message: Message):
    keyboard = InlineKeyboardMarkup(
        inline_keyboard=[
            [
                InlineKeyboardButton(
                    text="⚽ Открыть Favourite",
                    web_app=WebAppInfo(url=settings.webapp_url)
                )
            ]
        ]
    )

    await message.answer(
        "<b>🏆 Favourite</b>\n\n"
        "Футбольный менеджер нового поколения.\n"
        "Управляй клубом, строй состав, выигрывай трофеи.\n\n"
        "Нажми кнопку ниже, чтобы открыть приложение:",
        reply_markup=keyboard,
        parse_mode="HTML"
    )