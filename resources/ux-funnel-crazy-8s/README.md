# UX Funnel & Crazy 8s · v1.0

Enormous Brain / Jesse Barrueta · December 2026

A portable, instruction-only AI collaboration workflow. The main `SKILL.md` is self-contained; references add a worked example and decision-record template. No scripts, network permissions, credentials, or dependencies are required.

## Installation

- **ChatGPT:** On eligible surfaces with Skills, use Plugins > Skills > Add > Upload from your computer (or Create with editor), following your workspace's settings. Select this skill package if the upload accepts it; otherwise use the editor and paste `SKILL.md`, adding references if supported. In any normal chat, attach or paste the main file and explicitly request its use. [Official guide](https://help.openai.com/en/articles/20001066-skills-in-chatgpt).
- **Codex:** Extract the `ux-funnel-crazy-8s` directory into `.agents/skills/` in a repository or `~/.agents/skills/` for personal use. [Official guide](https://learn.chatgpt.com/docs/build-skills).
- **Claude:** Upload the ZIP through Plugins > Add > Upload plugin or Customize > Skills > Create skill > Upload a skill, depending on interface. Enable file/code execution if required by the host. [Official guide](https://support.claude.com/en/articles/12512180-use-skills-in-claude).
- **Claude Code:** Extract the skill directory into `.claude/skills/` in the repository. [Official guide](https://support.claude.com/en/articles/14554922-claude-code-user-faq).
- **Gemini CLI:** Extract the directory into `.gemini/skills/` or `.agents/skills/` in a trusted workspace, or use the corresponding user-level directory. `/skills list` verifies discovery. [Official guide](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/using-agent-skills.md).
- **Gemini web/app:** If your account offers Skills or Gems, create a reusable instruction set from `SKILL.md`. Google's Gems-to-Skills transition means the interface may differ by account; attaching or pasting the file into a regular conversation also works as a manual instruction. [Official guide](https://support.google.com/gemini/answer/15146780?hl=en).
- **Other assistants:** Attach the Markdown file or paste the body into your chat/project instructions. For a compatible Agent Skills host, place the folder in the host's documented skill directory. Explicitly request its use if automatic activation is not available.

## Try it

“Use the UX Funnel & Crazy 8s skill. Let's design an experience for a musician who wants to make and audition expressive robot voices. Start with the whole session and don't implement yet.”

“Run a Crazy 8s round for editing word-level expression curves. Use our existing decisions and the same scenario for all concepts.”

“Use the selected direction and implement it directly. Verify the agreed acceptance task.”

## Compatibility and scope

Conforms to the structural requirements of the [Agent Skills specification](https://agentskills.io/specification). Host-specific upload support, activation, visual generation, and file persistence vary. The package has not been installed and behaviorally tested on every host. It does not modify a model's weights or grant tool access.

This is a generalized public edition of the original Enormous Brain design guide, not an export of the private installed skill. No redistribution license has been selected yet.
