# AI Visibility Tracker

> **Status: in testing. Not yet run inside n8n.**

A free n8n workflow that asks Gemini the questions your buyers ask, each week, and emails you where your business shows up and where it does not. It runs on your own accounts and keys.

## How it works

```mermaid
flowchart TD
  A[Every Monday] --> B[Read your Google Sheet]
  B --> C[Add long search queries from Search Console]
  C --> D[Ask Gemini each question up to 3 times]
  D --> E[Check for your name, website and competitors]
  E --> F[Save results and compare with last week]
  F --> G[Email summary]
```

## What you need

| Tool | Notes |
|---|---|
| n8n | Cloud or self hosted |
| Google Sheet | Your business details, questions, competitors and results |
| Gemini API key | See the note on cost below |
| SMTP mail account | Sends the summary |
| Google Search Console | Optional. Only for sites you own or can access |

**Cost note.** Without Google Search, Gemini answers from memory and the free tier may be enough. With Google Search on Gemini 3 and newer models you need billing switched on. Check Google's current prices first. Set `google_search` to `no` on the Business tab to run without it.

## Set it up

1. Create a Google Sheet with four tabs named `Business`, `Questions`, `Competitors` and `Results`, and import the matching file from `sheet-template` into each.
2. Fill in the Business tab. Add up to five competitors.
3. Import `workflow/ai-visibility-tracker.json` into n8n.
4. Create credentials in n8n: Google Sheets, SMTP, a Header Auth called `Gemini API key` (header `x-goog-api-key`) and, if wanted, a Google OAuth2 one called `Search Console` with the scope `https://www.googleapis.com/auth/webmasters.readonly`.
5. Put your sheet ID in each Google Sheets step and your sender address in the email step.
6. Press Run Now, check the Results tab, then switch the workflow on.

## Limits

1. Gemini only. ChatGPT and Perplexity are not checked.
2. API answers can differ from what people see in the app. Location is added to the question as words.
3. At most 25 questions a week, 3 runs each.
4. Your name is matched as text, so add other spellings to `brand_aliases`.
5. Search Console queries are sent to Gemini. Set `auto_approve` to `no` to read them first.

## What has been tested

| Check | How | Result |
|---|---|---|
| Question picking, scoring, week on week changes and the email text | The workflow's code steps run with stand in data, 17 December 2026 | Passed |
| Whole workflow in n8n with real accounts | Not yet run | Not tested |

## About

Designed by Prathamesh Kamat Satoskar, built with AI tools. MIT licence, no warranty.
