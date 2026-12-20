# Changelog

*Significant changes only, this has to be readable*

## 1.21 2025-12-26
* Character header links back to the character sheet on dndbeyond.
## 1.27 2026-01-26
* When you roll initiative it's added to the oficial tracker if the token-text and character-name are an exact match.
## 1.32 2026-02-11
* Listen to whisper settings in beyond20. Whispered messages get a Ⓦ
## 1.34 2026-03-01
* Sanitize external HTML from Beyond20 with DOMPurify.
## 1.36 2026-03-22
* Read Beyond20 settings and warn about ones that cause problems (digital dice, whispers, Discord).
## 1.43 2026-04-26
* Replace Simple Analytics with Friendly Mimic tracking.
## 1.44 2026-05-09
* Broadcast rolls to Mimic Chat (`com.friendlymimic.mimic-chat/html`).
## 1.50 2026-11-04
* Format embedded stat blocks (2014 and 2024) and spell text paragraphs.
* Character sheet link opens in a new window.
## 1.51 2026-11-08
* Connection info panel is shown below the restored roll history after a reload.
## 1.53 2026-11-09
* Removed writing initiative to the official tracker: every roll overwrote it, and advantage/disadvantage was ignored.
## 1.54 2026-12-15
* Beyond20 "Hide monster and attack name" rolls are shown to all players instead of whispered to the GM, without leaking the monster's name or link.
## 1.60 2026-12-20
* Warn when Beyond20 "Add Quick Rolls areas to main page" is disabled: clicks outside the Beyond20 roll icons don't reach Owlbear.
