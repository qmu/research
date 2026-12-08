---
title: Agent CLI cross-invocation and terms
description: A reference survey in LLMs Research. How each vendor's terms, documentation, and official tooling treat headless invocation of Google Antigravity CLI, OpenAI Codex CLI, and Anthropic Claude Code from another vendor's agent — from primary sources.
---

# Agent CLI cross-invocation and terms

This reference survey records how the terms of use, official documentation, and official tooling of three vendors treat **headless (non-interactive) invocation of a coding-agent CLI from another vendor's agent**: Google Antigravity CLI (`agy`), OpenAI Codex CLI (`codex`), and Anthropic Claude Code (`claude`). The scope is subscription (OAuth sign-in) use.

- Accessed: 2026-12-08. Terms change without notice; check the originals before relying on them.
- This is **not legal advice**. It sets the documents' wording and the facts of official tooling side by side.
- Points the documents do not state are labelled **not stated**; points public information cannot settle are labelled **needs verification**.

This English page and the Japanese canonical article [エージェントCLIの相互呼び出しと利用規約](../llm-foundation/agent-cli-headless-terms) are both hand-authored.

## 1. Research Purpose

Setups that combine coding agents from several vendors, calling one agent from another as a tool or subagent, are spreading. This survey builds material for checking, from primary sources, how each vendor's terms treat calling its CLI from another vendor's agent on a subscription before adopting such a setup.

## 2. Measurement Targets

### Target Models

| Subject | Invocation | Primary sources checked |
| --- | --- | --- |
| Google Antigravity CLI | `agy -p` | FAQ, Additional Terms of Service |
| OpenAI Codex CLI | `codex exec`, official Claude Code plugin | Terms of Use, Service Terms, Codex docs, openai/codex-plugin-cc |
| Anthropic Claude Code | `claude -p` | Legal and compliance, Consumer Terms, Authentication, Agent SDK overview |

### Target Metrics

Each subject is classified with one provenance label (not a measured value):

- **Explicitly permitted**: the terms or FAQ name and permit this use.
- **Officially provided**: the terms are silent, but the vendor itself distributes a means for this use.
- **Not stated**: neither permission nor prohibition is named; only related general clauses exist.

## 3. Scope and Constraints

- Not legal advice.
- Covers subscription (OAuth sign-in) use only; API-key use is out of scope.
- Accessed 2026-12-08.
- Some pages were read through a fetch tool's summary; those passages are marked needs verification.
- No live API calls or measurements were made.

## 4. Verification Results

| Invoked CLI | Headless invocation from another vendor's agent | Kind of evidence |
| --- | --- | --- |
| Google Antigravity CLI | **Explicitly permitted** (unmodified CLI, supported interfaces) | Additional Terms Section 6 and FAQ |
| OpenAI Codex CLI | **Officially provided**: OpenAI ships an official Claude Code plugin that works with a ChatGPT account | Official tooling; no explicit clause either way in the terms |
| Anthropic Claude Code | **Not stated**. An end user signing in to the unmodified binary with their own subscription is an explicit exception; third parties routing requests through a user's subscription credentials is prohibited | Legal and compliance, Consumer Terms |

Common to all three as prohibited or discouraged:

- using credentials (OAuth tokens) outside the official runtime
- modifying the CLI or repurposing it as a raw model proxy
- sharing, pooling, or reselling accounts or entitlements

Per-vendor evidence (verbatim quotes and URLs) is in section 7.

## 5. Analysis

The three vendors ground their position differently: an explicit clause, official tooling, and an exception clause. Common to all three as prohibited or discouraged are using credentials outside the official runtime, modifying or proxying the CLI, and sharing accounts or entitlements. An end user calling the unmodified official CLI on their own machine is the safest pattern for all three.

- Official pages were fetched on 2026-12-08, and the relevant wording was extracted.
- A Qiita article (2026-12-01) was treated as a secondary source. Only its claims about Google were checked against the primary sources; it does not discuss OpenAI or Anthropic terms.
- The first draft classified OpenAI as "not stated". It was corrected to "officially provided" after the official plugin was confirmed.

## 6. Reproduction

### Reproduction Steps

```sh
# Check the public pages. No API key is required.
open https://antigravity.google/docs/faq/
open https://antigravity.google/terms
open https://raw.githubusercontent.com/openai/codex-plugin-cc/HEAD/README.md
open https://openai.com/policies/terms-of-use
open https://code.claude.com/docs/en/legal-and-compliance
open https://www.anthropic.com/legal/consumer-terms
```

### Reproduction Cost (Estimate)

$0. Reading public pages only; no API calls.

### Cleanup

None required.

## 7. Verification Data

**Google Antigravity CLI**

Primary sources: [Antigravity FAQ](https://antigravity.google/docs/faq/) and [Additional Terms of Service](https://antigravity.google/terms) Section 6 (no dates shown on either page).

FAQ (verbatim):

> Yes, running the unmodified Antigravity CLI in headless mode (`agy -p`) — including calling it as a tool or subagent from another harness — is permitted under our Terms of Service.

Section 6 prohibits:

- using "entitlements or credentials (such as OAuth tokens) provided by the Antigravity service" in third-party software outside the official runtime
- "modifying or bypassing the Antigravity runtime"
- "repurposing the Antigravity harness to act as a raw model proxy for an external agent loop or inference backend"
- "sharing, pooling, or reselling individual entitlements across multiple users"

Enforcement (verbatim):

> Violations may result in suspension of your Antigravity access with an appeal path for re-enablement. This will have no impact on your broader Google account.

Notes:

- Secondary reporting ([The New Stack](https://thenewstack.io/google-antigravity-orchestration-terms/), a Qiita article) dates the revision to 2026-12-01. The revision date is not confirmed in the primary sources (needs verification).
- For Gemini models inside a third-party agent, the FAQ points to a Gemini API key.
- The Universal Google Terms referenced by Section 1 were not read.

**OpenAI Codex CLI**

**Official tooling**

On 2026-03-30, OpenAI published [openai/codex-plugin-cc](https://github.com/openai/codex-plugin-cc), an official Claude Code plugin (some reports say 03-31). Its [README](https://raw.githubusercontent.com/openai/codex-plugin-cc/HEAD/README.md) states:

- It delegates reviews and tasks from Claude Code to Codex (`/codex:review`, `/codex:rescue`, and others).
- It works with either a ChatGPT account or an API key (`codex login`).
- "usage will contribute to your Codex usage limits", so it draws on the subscription's Codex quota.
- OpenAI describes it as Codex invoked from inside Claude Code, not a separate runtime.

Because OpenAI itself distributes a way to call subscription Codex from another vendor's agent, this survey classifies the use as **officially provided**.

**Terms and documentation**

- [Terms of Use](https://openai.com/policies/terms-of-use) (Effective: January 1, 2026)
  - It prohibits "Automatically or programmatically extract data or Output".
  - It states "You may not share your account credentials or make your account available to anyone else".
  - Invocation from other tools: **not stated**.
- [Service Terms](https://openai.com/policies/service-terms) (Updated: November 13, 2026): **not stated**.
- [Codex authentication](https://learn.chatgpt.com/docs/auth), [Non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode)
  - `codex exec` reuses saved credentials by default.
  - API keys are the recommended default for automation (CI/CD).
  - `~/.codex/auth.json` is to be treated like a password.
  - These two pages were read through a fetch tool's summary, so their wording needs verification.

**Anthropic Claude Code**

Primary sources:

- [Legal and compliance](https://code.claude.com/docs/en/legal-and-compliance)
- [Consumer Terms](https://www.anthropic.com/legal/consumer-terms) (Effective Oct 8, 2025)
- [Authentication](https://code.claude.com/docs/en/authentication)
- [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview)

Legal and compliance (verbatim):

- Prohibited: "Anthropic does not permit third-party developers to offer Claude.ai login into their own applications, or to route requests through Free, Pro, Max, or Ultra plan credentials on behalf of their users."
- Prohibited: "developers may not collect, store, or intermediate Claude.ai credentials or session tokens"
- Exception: "Nor does it prevent an end user from signing in to the unmodified Claude Code binary with their own Claude subscription"
- Usage limits: "Advertised usage limits for Pro, Max, and Ultra plans assume ordinary, individual usage of Claude Code and the Agent SDK."

Consumer Terms Section 3 prohibits access "through automated or non-human means, whether through a bot, script, or otherwise". The exceptions are an API key or "where we otherwise explicitly permit it".

Officially documented uses:

- The Agent SDK overview tells callers in other languages to "run the CLI as a subprocess with the `-p` flag".
- Authentication documents `claude setup-token` (a subscription OAuth token) for CI and scripts.
- When `ANTHROPIC_API_KEY` is set, `-p` always uses it, which is billed through the API.

Reading:

- An end user calling their own unmodified, subscription-signed-in `claude -p` from another agent on their own machine reads as falling within the exception. An explicit permission naming this pattern is **not stated**.
- A third party embedding it in a service and calling it with users' subscription credentials is prohibited.
- No Anthropic-official plugin for calling Claude Code from another vendor's agent (Codex, Antigravity, Gemini CLI, and others) was found. The [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official) README says "This repository only hosts Anthropic's own plugins", and its external plugins are channels (Discord, Telegram, and others). Only 10 of the 120 public repositories under github.com/anthropics were checked.
- The closest official means is [`claude mcp serve`](https://code.claude.com/docs/en/mcp): "You can use Claude Code itself as an MCP server that other applications can connect to", but "This MCP server only exposes Claude Code's tools to your MCP client". It exposes the tools, not the whole agent. The documented client example is Claude Desktop only, and per-tool-call confirmation is left to the connecting client.
- A change moving `claude -p` to a separate allowance from 2026-06-15 was announced in May 2026 and reportedly paused. Neither step is confirmed in the primary sources (needs verification).
