---
title: エージェントCLIの相互呼び出しと利用規約
description: LLMs Research (Japanese) における参照調査。Google Antigravity CLI、OpenAI Codex CLI、Anthropic Claude Code を、他社のエージェントからヘッドレスで呼び出すことが各社の規約・公式提供物でどう扱われているかを、一次情報に基づいて整理する。
---

# エージェントCLIの相互呼び出しと利用規約

この参照調査は、コーディングエージェントのCLI（Google Antigravity CLI `agy`、OpenAI Codex CLI `codex`、Anthropic Claude Code `claude`）を、**他社のエージェントからヘッドレス（非対話）で呼び出すこと**が、各社の利用規約・公式ドキュメント・公式提供物でどう扱われているかを整理する。対象は、サブスクリプション（OAuthログイン）で使う場合である。

- 閲覧日: 2026-12-08。規約は予告なく変わるため、利用前に原文を確認すること。
- これは**法的判断ではない**。各社の文書の文言と公式提供物の事実を並べるだけである。
- 文書に書かれていないことは **明記なし**、公開情報だけでは確定できないことは **要確認** と書く。

この日本語ページと英語ページ [Agent CLI cross-invocation and terms](../research-reports/agent-cli-headless-terms) は、どちらも手書きで保守する。

## 1. 調査の目的

複数社のコーディングエージェントを組み合わせる構成（あるエージェントから別のエージェントを道具やサブエージェントとして呼ぶ構成）が広がっている。この調査は、その構成を採る前に、各社のサブスクリプションの利用枠で他社エージェントから呼ぶことが規約上どう扱われているかを、一次情報で確認できる資料を作ることを目的とする。

## 2. 測定対象

### 対象モデル

| 対象 | 呼び出し形 | 確認した一次情報 |
| --- | --- | --- |
| Google Antigravity CLI | `agy -p` | FAQ、Additional Terms of Service |
| OpenAI Codex CLI | `codex exec`、公式 Claude Code プラグイン | Terms of Use、Service Terms、Codex ドキュメント、openai/codex-plugin-cc |
| Anthropic Claude Code | `claude -p` | Legal and compliance、Consumer Terms、Authentication、Agent SDK overview |

### 対象メトリクス

各対象を次のいずれかに分類する（測定値ではなく provenance ラベル）。

- **許可を明記**: 規約または FAQ が、この使い方を名指しで許可している。
- **公式に提供**: 規約に明文はないが、ベンダー自身がこの使い方の手段を配布している。
- **明記なし**: 許可も禁止も名指しされていない。関連する一般条項だけがある。

## 3. 範囲と制約

- 法的判断ではない。
- サブスクリプション（OAuth ログイン）での利用だけを扱う。API キーでの利用は扱わない。
- 閲覧日は 2026-12-08。
- 一部のページは取得ツールの要約を通して読んだ。該当箇所に「要確認」と書く。
- live API の呼び出しや実測は行っていない。

## 4. 検証結果

| 呼び出される側 | 他社エージェントからのヘッドレス呼び出し | 根拠の種類 |
| --- | --- | --- |
| Google Antigravity CLI | **許可を明記**（改変していないCLIを、公式の入り口から使う場合） | 利用規約（Additional Terms Section 6）とFAQ |
| OpenAI Codex CLI | **公式に提供**（OpenAIがClaude Code向けの公式プラグインを配布。ChatGPTアカウントで使える） | 公式提供物。規約に明文の許可・禁止はない |
| Anthropic Claude Code | **明記なし**。利用者本人が自分のサブスクで改変していないClaude Codeを使うことは例外として認められている。第三者が利用者に代わって認証情報を中継することは禁止 | Legal and compliance、Consumer Terms |

三社に共通して禁止・非推奨とされているのは、次の3つである。

- 認証情報（OAuthトークンなど）を公式ランタイムの外で直接使うこと
- CLIを改変したり、素のモデル窓口（プロキシ）として使ったりすること
- アカウントや利用枠を他人と共有・転売すること

社別の根拠（原文引用と URL）は第7章に載せる。

## 5. 考察

三社の扱いは「規約で明記」「公式提供物で示す」「例外条項から読む」と根拠の形が異なる。共通して禁止・非推奨なのは、認証情報を公式ランタイムの外で直接使うこと、CLI を改変・プロキシ化すること、アカウントや利用枠を共有することである。利用者本人が自分の環境で公式 CLI をそのまま呼ぶ形が、三社とも最も安全側にある。

- 各社の公式ページを 2026-12-08 に取得し、該当する文言を抜き出した。
- Qiita の記事「Antigravityの規約改定で『Claude Codeから公式CLI呼び出し』が解禁された…」（2026-12-01）は二次情報として扱い、Google についての主張だけを一次情報と照合した。この記事は OpenAI と Anthropic の規約には触れていない。
- 初版は OpenAI を「明記なし」と分類していた。公式プラグインの存在を確認したため、「公式に提供」に訂正した。

## 6. 再現方法

### 再現手順

```sh
# 公開ページを確認する。APIキーは不要。
open https://antigravity.google/docs/faq/
open https://antigravity.google/terms
open https://raw.githubusercontent.com/openai/codex-plugin-cc/HEAD/README.md
open https://openai.com/policies/terms-of-use
open https://code.claude.com/docs/en/legal-and-compliance
open https://www.anthropic.com/legal/consumer-terms
```

### 再現コスト（目安）

0 円。公開ページを読むだけで、API 呼び出しはない。

### クリーンアップ

不要。

## 7. 検証データ

**Google Antigravity CLI**

一次情報:

- [Antigravity FAQ](https://antigravity.google/docs/faq/)（ページに更新日の表記なし）
- [Antigravity Additional Terms of Service](https://antigravity.google/terms) Section 6（ページに発効日の表記なし）

FAQ の回答（原文）:

> Yes, running the unmodified Antigravity CLI in headless mode (`agy -p`) — including calling it as a tool or subagent from another harness — is permitted under our Terms of Service.

Section 6 が禁止する事項:

- "entitlements or credentials (such as OAuth tokens) provided by the Antigravity service" を、公式ランタイムの外の第三者ソフトウェアで使うこと
- "modifying or bypassing the Antigravity runtime"
- "repurposing the Antigravity harness to act as a raw model proxy for an external agent loop or inference backend"
- "sharing, pooling, or reselling individual entitlements across multiple users"

違反時の措置（原文）:

> Violations may result in suspension of your Antigravity access with an appeal path for re-enablement. This will have no impact on your broader Google account.

補足:

- 二次報道（[The New Stack](https://thenewstack.io/google-antigravity-orchestration-terms/)、Qiita の個人記事）によると、この改定は 2026-12-01 である。それ以前の FAQ は、消費者向けプランで第三者エージェントから包んで使うことを対象外としていた。改定日は一次情報では未確認（要確認）。
- 第三者エージェントから Gemini モデルを直接使う場合、FAQ は Google AI Studio などの Gemini API キーを案内している。
- Section 1 が参照する Google 利用規約（Universal Terms）は未読。

**OpenAI Codex CLI**

**公式提供物**

OpenAI は 2026-03-30 に、Claude Code 用の公式プラグイン [openai/codex-plugin-cc](https://github.com/openai/codex-plugin-cc) を公開した（報道によって 3/31 とするものもある）。[README](https://raw.githubusercontent.com/openai/codex-plugin-cc/HEAD/README.md) には次のことが書かれている。

- Claude Code から Codex にレビューやタスクを任せる（`/codex:review`、`/codex:rescue` など）。
- ChatGPT アカウントと API キーのどちらでもサインインできる（`codex login`）。
- "usage will contribute to your Codex usage limits"。つまり、サブスクリプションの Codex 利用枠から消費される。
- OpenAI は、これを別のランタイムではなく「Claude Code の中から呼ぶ Codex」と説明している。

OpenAI 自身が、他社エージェント（Claude Code）から ChatGPT サブスクリプションの Codex を呼ぶ手段を配布している。このため、本調査はこの使い方を **公式に提供されている** と分類する。

**規約・ドキュメント**

- [Terms of Use](https://openai.com/policies/terms-of-use)（Effective: January 1, 2026）
  - "Automatically or programmatically extract data or Output" を禁止している。
  - "You may not share your account credentials or make your account available to anyone else" と定めている。
  - 他ツールからの呼び出しを名指しで許可・禁止する文言は **明記なし**。
- [Service Terms](https://openai.com/policies/service-terms)（Updated: November 13, 2026）: 他ツールからの呼び出しに関する文言は **明記なし**。
- [Codex authentication](https://learn.chatgpt.com/docs/auth)、[Non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode)
  - `codex exec` は保存済みの認証情報を既定で使う。
  - 自動化（CI/CD など）には API キーを既定として推奨している。
  - `~/.codex/auth.json` はパスワードと同様に扱うよう求めている。
  - 注: この2ページは取得ツールの要約を通して読んだため、文言は要確認。

**Anthropic Claude Code**

一次情報:

- [Legal and compliance](https://code.claude.com/docs/en/legal-and-compliance)（更新日の表記なし）
- [Consumer Terms of Service](https://www.anthropic.com/legal/consumer-terms)（Effective Oct 8, 2025）
- [Authentication](https://code.claude.com/docs/en/authentication)
- [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview)

Legal and compliance の文言（原文）:

- 禁止: "Anthropic does not permit third-party developers to offer Claude.ai login into their own applications, or to route requests through Free, Pro, Max, or Ultra plan credentials on behalf of their users."
- 禁止: "developers may not collect, store, or intermediate Claude.ai credentials or session tokens"
- 例外: "Nor does it prevent an end user from signing in to the unmodified Claude Code binary with their own Claude subscription"
- 利用上限の前提: "Advertised usage limits for Pro, Max, and Ultra plans assume ordinary, individual usage of Claude Code and the Agent SDK."

Consumer Terms Section 3:

- API キーを使う場合か、"where we otherwise explicitly permit it" を除き、"automated or non-human means, whether through a bot, script, or otherwise" でのアクセスを禁止している。

公式に想定されている使い方:

- Agent SDK overview は、Python / TypeScript 以外の言語からは "run the CLI as a subprocess with the `-p` flag" と案内している。
- Authentication は、CI やスクリプト向けに `claude setup-token`（サブスクリプションの OAuth トークン）を案内している。
- 環境変数 `ANTHROPIC_API_KEY` が設定されていると、`-p` は必ず API キーを使う（API 課金になる）。

読み取れること:

- 利用者本人が、自分の環境で、自分のサブスクでサインインした改変していない `claude -p` を別のエージェントから呼ぶことは、上の例外の範囲と読める。ただし、この形を名指しした許可は **明記なし**。
- 第三者が自分のサービスに組み込み、利用者のサブスク認証情報で呼ぶことは禁止されている。
- 他社エージェント（Codex、Antigravity、Gemini CLI など）から Claude Code を呼ぶための Anthropic 公式プラグインは、確認した範囲では見つからなかった。[anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official) の README は "This repository only hosts Anthropic's own plugins" とし、外部連携はチャネル用（Discord、Telegram など）に限られる。github.com/anthropics の公開リポジトリは一部（120 件中 10 件）しか見ていない。
- 公式に近い手段は [`claude mcp serve`](https://code.claude.com/docs/en/mcp) である。"You can use Claude Code itself as an MCP server that other applications can connect to" とある一方、"This MCP server only exposes Claude Code's tools to your MCP client" とされ、公開されるのはツール群でエージェント全体ではない。ドキュメントの接続例は Claude Desktop だけで、ツール呼び出しごとの確認は接続側のクライアントが実装する。
- 二次情報によると、2026-05 に「6/15 から `claude -p` を別の利用枠に分ける」変更が発表され、その後停止された。一次情報では未確認（要確認）。
