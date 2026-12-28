const REPO_URL = "https://github.com/nikhilthakur8/nextleet-extension";

export const ZIP_URL = `${REPO_URL}/archive/refs/heads/main.zip`;

export const SETUPS = [
	{
		value: "agent",
		label: "AI agent",
		help: "Paste this into Claude Code, Codex, Cursor or any agent that can run commands.",
		text: `Set up the NextLeet Sync extension for me.

1. Clone ${REPO_URL} into my home folder. If it is already there, run git pull in it.
2. Read manifest.json and background.js, and tell me in two lines what the extension can access.
3. Copy the full path of the folder to my clipboard.
4. Tell me to open chrome://extensions, turn on Developer mode, click Load unpacked and choose that folder. Wait until I say it is done.
5. Open https://nextleet.com/docs/leetcode-sync in my browser and tell me to click "Import from LeetCode".

Never ask me for a password, and don't change any browser settings yourself.`,
	},
	{
		value: "terminal",
		label: "Terminal",
		help: "Run this in your terminal.",
		text: `git clone ${REPO_URL}.git`,
	},
];
