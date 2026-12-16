# Web Design Skill for Claude Code

**A design system that an AI agent can follow and verify.** It gives Claude Code the components, rules and automated checks to build web pages that look consistent and are tested for accessibility.

![Dashboard generated from the skill's template](docs/images/dashboard-desktop.png)

> Screenshots use fictional sample data. The instructions, templates and interface copy are in Spanish (Argentina).

## The problem

When an AI agent builds web pages, each one can come out with different styles, uneven accessibility and no clear definition of "done". Repeating the same instructions in every prompt does not scale.

This skill turns those expectations into a repeatable workflow:

1. **Ask once.** A short questionnaire defines the name, brand color, pages and audience, and saves them in `design.json`.
2. **Generate.** A script creates each page from a tested template.
3. **Adapt.** The agent replaces the sample content, following written design and copy guidelines.
4. **Verify.** An automated audit has to finish without errors before delivery.

## What is included

- **6 templates:** dashboard, multi-step form, landing page, login, style guide and email.
- **Design tokens and components** in plain HTML, CSS and JavaScript, with no framework.
- **Light and dark mode**, with a visible switch.
- **Guidelines** for layout, interface copy and final review.
- **Scripts** to create pages, check the brand color, audit and take screenshots.

<img src="docs/images/dashboard-mobile-dark.png" alt="The same dashboard on mobile, in dark mode" width="300">

## What gets checked

The audit opens each page in Chrome, on mobile and desktop, in light and dark mode. It checks:

- WCAG 2.2 A and AA rules that [axe-core](https://github.com/dequelabs/axe-core) can test automatically
- Touch target size
- Horizontal overflow
- JavaScript errors

The five web page templates pass with no errors. Automated checks do not cover all of WCAG, so the skill also includes a [manual checklist](references/checklist.md).

The brand color is checked too. If it lacks contrast, the script suggests the closest shade that passes:

```console
$ node scripts/check-brand.mjs "#facc15"
✘ White text on brand button: 1.53:1
✘ Brand as text or link on light background: 1.4:1
Closest shade that passes: #936700
```

<sub>Output shortened and translated from Spanish.</sub>

## Installation

You need [Claude Code](https://claude.com/claude-code), Node.js and Google Chrome.

```bash
git clone https://github.com/carlaborghi/web-design-skill.git ~/.claude/skills/web-design
npm install --prefix ~/.claude/skills/web-design/scripts
```

Then ask Claude Code for a page, for example: *"Create a login page for my app."* The skill loads when the request involves a web page.

## Project structure

| Path | Purpose |
|---|---|
| [`SKILL.md`](SKILL.md) | Workflow and rules the agent follows |
| [`references/`](references) | Design guidelines, questionnaire, copy guide and checklist |
| [`templates/`](templates) | Starting point for each page type |
| [`assets/`](assets) | Tokens, components, icons and interface behavior |
| [`scripts/`](scripts) | Page creation, brand check, audit and screenshots |

See the [changelog](CHANGELOG.md) for version history.

## Author

**Carla Borghi**, Product Owner · [GitHub](https://github.com/carlaborghi)

## License

Released under the [MIT License](LICENSE).
