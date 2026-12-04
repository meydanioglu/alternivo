/**
 * Hand-written buying guides for the /best pages that earned the most search impressions.
 * Claims stick to what each product publicly documents; no prices, ratings or rankings are invented.
 */
export interface BestGuide {
  sections: { heading: string; paragraphs: string[] }[];
  faq: { question: string; answer: string }[];
}

export const BEST_GUIDES: Record<string, BestGuide> = {
  "ai-workflow-automation-tools": {
    sections: [
      {
        heading: "How to choose an AI workflow automation tool",
        paragraphs: [
          "Start with where your data has to live. Zapier, Make and Gumloop are hosted services: you sign in and build, but every run passes through their cloud. n8n, Activepieces and Node-RED can run on your own server, which matters when workflows touch customer records, internal databases or anything covered by a data-processing agreement.",
          "Next, look at how the tool charges. Hosted platforms usually meter tasks, operations or credits, so a workflow that loops over hundreds of rows can cost far more than one that fires once a day. Self-hosted tools shift the cost to the server you run, which is predictable but means you own updates and uptime.",
          "Finally, check how the AI step works. Some tools give you a single \"ask an LLM\" action; others let a model call tools, keep memory and decide the next step on its own. If you only need to summarise an email or classify a ticket, a simple LLM action is enough. If you want an agent that researches, drafts and files a record, pick a tool with agent nodes and good run logs so you can see what it did.",
        ],
      },
      {
        heading: "Hosted vs self-hosted at a glance",
        paragraphs: [
          "Hosted (Zapier, Make, Gumloop, Bardeen, Pipedream): fastest to start, the largest app catalogues, nothing to maintain. Best for teams without an engineer on hand and for workflows that only connect SaaS apps.",
          "Self-hostable (n8n, Activepieces, Node-RED): your data stays on your infrastructure, you can add custom code and private APIs, and heavy workloads do not run up a per-task bill. Best for technical teams, agencies running workflows for clients, and anything that touches sensitive data. n8n and Activepieces also offer a hosted cloud if you want to start there and move later.",
        ],
      },
      {
        heading: "Where each tool fits",
        paragraphs: [
          "Zapier is the default for connecting mainstream SaaS apps with linear trigger-then-action workflows. Make suits branching, data-heavy scenarios you want to see on a visual canvas. n8n is the pick for developers who want a visual builder with code nodes, AI agent nodes and the option to self-host. Activepieces is a fully open-source alternative with a simpler builder. Pipedream is code-first and fits engineers who would rather write a step in JavaScript or Python. Gumloop and Bardeen focus on AI-driven tasks such as scraping, research and browser automation, and Node-RED is a long-standing open-source flow tool popular for IoT and on-premise integrations.",
        ],
      },
    ],
    faq: [
      { question: "What is the difference between workflow automation and an AI agent?", answer: "A workflow follows steps you define in advance: when X happens, do Y then Z. An AI agent is given a goal and tools and decides the steps itself. Most tools on this list now support both: fixed workflows with an AI step inside, and agent nodes that can choose which tool to call." },
      { question: "Which AI workflow automation tools can I self-host?", answer: "n8n, Activepieces and Node-RED can all run on your own server. Zapier, Make, Gumloop and Bardeen are hosted only." },
      { question: "Do I need to code to use these tools?", answer: "No. Zapier, Make, Gumloop and Activepieces are built for no-code use. n8n and Pipedream are visual too but reward some JavaScript or Python knowledge, and Node-RED is easiest if you are comfortable with JSON." },
    ],
  },

  "open-source-ai-coding-agents": {
    sections: [
      {
        heading: "Why choose an open-source coding agent",
        paragraphs: [
          "Open-source coding agents let you see exactly what runs on your machine, pick any model provider, and keep using the tool if a company changes its pricing. Most of them are bring-your-own-key: you pay the model provider directly (Anthropic, OpenAI, Google, OpenRouter) or point the agent at a local model, and the agent itself is free.",
          "The trade-off is that you manage the setup. You choose the model, set spending limits with your provider and decide how much the agent may do without asking, such as running terminal commands or editing many files at once.",
        ],
      },
      {
        heading: "Editor extension, terminal or platform?",
        paragraphs: [
          "Cline, Roo Code and Kilo Code run inside VS Code. They read your project, propose edits as diffs, run commands and can drive a browser, all with approval prompts you can loosen as you gain trust. Continue focuses on chat and autocomplete inside VS Code and JetBrains with configurable models.",
          "Aider and Gemini CLI run in the terminal. Aider works directly with git, committing each change with a message so you can review or undo it, and suits developers who live in the shell. OpenHands is a fuller platform that runs the agent in a sandbox and can work through larger tasks with less supervision. Tabby is different again: a self-hosted code completion server for teams that want autocomplete without sending code to a third party.",
        ],
      },
      {
        heading: "Keeping costs and risk under control",
        paragraphs: [
          "Agentic tools can send a lot of context to the model, so set a monthly limit with your API provider before you start. Keep auto-approve off for terminal commands until you know how the agent behaves on your codebase, and work on a branch so every change can be reviewed in a normal pull request.",
        ],
      },
    ],
    faq: [
      { question: "Are open-source AI coding agents free?", answer: "The agents themselves are free to use. You still pay for the model they call unless you run a local model, so the real cost depends on the provider and how much context each task uses." },
      { question: "Can I use an open-source coding agent with a local model?", answer: "Yes. Cline, Roo Code, Kilo Code, Continue, Aider and OpenHands can connect to local runtimes such as Ollama or LM Studio. Expect weaker results on large multi-file tasks than with frontier hosted models." },
      { question: "Which open-source coding agent works in the terminal?", answer: "Aider and Gemini CLI are terminal-first. Aider integrates closely with git; Gemini CLI is Google's open-source agent for the command line." },
    ],
  },

  "ai-code-editors": {
    sections: [
      {
        heading: "AI code editor or AI extension?",
        paragraphs: [
          "An AI code editor builds the assistant into the editor itself, so chat, multi-file edits and agent mode share the editor's view of your project. Cursor, Windsurf, Trae and Kiro are all built on the VS Code codebase, so your extensions, keybindings and themes mostly carry over. Zed is a separate, performance-focused editor written in Rust with AI features and support for external agents.",
          "If you would rather keep plain VS Code, an extension such as GitHub Copilot, Cline or Continue gives you most of the same features without switching editors. VS Code itself now ships Copilot chat and agent mode built in.",
        ],
      },
      {
        heading: "What to compare",
        paragraphs: [
          "Autocomplete quality: how well the editor predicts the next edit, not just the next line. Agent mode: whether it can plan a change across many files, run your tests and fix what fails. Model choice: whether you can pick between providers or bring your own key. Context: how it indexes a large repository and lets you point it at docs. Privacy: whether there is a mode that keeps code out of training data, and whether your company needs that in writing.",
          "Pricing models differ more than features. Most editors have a free tier with limited requests and a monthly plan with a request or credit allowance, so heavy agent use is where costs diverge. Check the current plan pages before you commit a team.",
        ],
      },
      {
        heading: "Which editor fits which developer",
        paragraphs: [
          "Cursor is the most widely used AI-first editor and a safe default for agent-style work. Windsurf emphasises its Cascade agent that keeps track of what you are doing. Kiro, from AWS, is built around writing a spec first and having the agent implement it. Trae is ByteDance's editor with a generous free tier. Zed suits developers who care most about speed and collaboration, and VS Code with Copilot suits teams already standardised on GitHub.",
        ],
      },
    ],
    faq: [
      { question: "Can I move my VS Code setup to an AI code editor?", answer: "Cursor, Windsurf, Trae and Kiro are VS Code forks and offer to import your extensions, settings and keybindings on first launch. Zed is a different editor, so extensions do not carry over." },
      { question: "Is there a free AI code editor?", answer: "Zed and VS Code are free, and Cursor, Windsurf, Trae and Kiro all have free tiers with limited AI usage. Pairing VS Code or Zed with an open-source agent and your own API key is another low-cost route." },
      { question: "Do AI code editors send my code to the cloud?", answer: "Most send the relevant parts of your code to a model provider to generate answers. Many offer a privacy mode that stops the code from being stored or used for training; read each editor's data policy before using it on private repositories." },
    ],
  },

  "local-ai-coding-tools": {
    sections: [
      {
        heading: "What \"local\" means for AI coding",
        paragraphs: [
          "A local AI coding tool can run the model on your own machine or server, so your source code never leaves it. That matters for regulated industries, client work under NDA, air-gapped environments or simply working offline. The usual setup is a local model runtime such as Ollama or LM Studio, plus an editor extension or terminal agent that talks to it.",
          "Some tools on this list run the agent locally but default to a cloud model. They still count because you can point them at a local model, but check the settings: nothing is private until the model endpoint is on your hardware.",
        ],
      },
      {
        heading: "Hardware and model expectations",
        paragraphs: [
          "Small coding models run on a modern laptop and are good at autocomplete and short explanations. Agentic work across many files needs larger models, which want a GPU with plenty of memory or an Apple Silicon machine with a lot of unified memory. Expect local models to be slower and less reliable on big refactors than the best hosted models; many developers use local models for completion and sensitive code, and a hosted model for heavier tasks.",
        ],
      },
      {
        heading: "Choosing a tool",
        paragraphs: [
          "Continue and Tabby are the most established for local autocomplete: Continue as a VS Code and JetBrains extension, Tabby as a self-hosted server a whole team can share. Cline, Roo Code and Kilo Code add agent mode inside VS Code and accept Ollama or LM Studio endpoints. Aider is the terminal option and works with local models through the same runtimes. Zed can connect to Ollama directly from the editor.",
        ],
      },
    ],
    faq: [
      { question: "Can I use AI coding tools completely offline?", answer: "Yes, if both the tool and the model run locally. Continue, Tabby, Cline, Aider and Zed can all use a model served by Ollama or LM Studio on your machine with no internet connection once the model is downloaded." },
      { question: "What do I need to run a coding model locally?", answer: "A local runtime such as Ollama or LM Studio and a coding model sized for your hardware. Small models run on most recent laptops; larger ones for agent work need a capable GPU or a high-memory Apple Silicon machine." },
      { question: "Are local coding models as good as cloud models?", answer: "Not yet for large, multi-step changes. They are useful for autocomplete, explanations and smaller edits, and they keep code private, which is why many teams use both." },
    ],
  },

  "ai-tools-for-building-internal-tools": {
    sections: [
      {
        heading: "What internal tool builders do",
        paragraphs: [
          "Internal tools are the admin panels, dashboards and approval screens a company uses to run itself: refund a customer, edit a record, review a queue. Internal tool builders give you ready-made components such as tables, forms and charts, and connect them to your database or APIs, so a developer can ship in hours what would take days in a custom app. AI features now generate whole screens or queries from a description.",
        ],
      },
      {
        heading: "What to compare",
        paragraphs: [
          "Data sources: whether it connects directly to your Postgres, MySQL, REST or GraphQL APIs, and to the SaaS tools your team uses. Hosting: Appsmith and Budibase are open source and can run on your own servers, while Retool and Superblocks offer both cloud and self-hosted deployment. Permissions and audit logs: essential when the tool can change production data. Who builds: Retool, Appsmith and Superblocks expect some JavaScript and SQL; Softr and Glide are aimed at non-developers building on top of spreadsheets or Airtable-style data.",
        ],
      },
      {
        heading: "Where each tool fits",
        paragraphs: [
          "Retool is the most established choice for engineering teams building many internal apps on top of production databases. Appsmith and Budibase are the open-source options when you want to self-host and avoid per-user licensing. Superblocks targets larger companies that need governance and a hybrid deployment where data stays in their network. Softr and Glide suit operations teams who want a working portal or app from existing data without writing code.",
        ],
      },
    ],
    faq: [
      { question: "Which internal tool builders are open source?", answer: "Appsmith and Budibase are open source and can be self-hosted. Retool and Superblocks are commercial, with self-hosted deployment on their paid plans." },
      { question: "Can non-developers build internal tools?", answer: "Yes. Softr and Glide are built for non-developers and work well on top of spreadsheets and simple databases. Retool, Appsmith and Superblocks are easier with basic SQL and JavaScript." },
      { question: "How is an internal tool builder different from an AI app builder?", answer: "Internal tool builders focus on secure access to existing company data with permissions and audit logs. AI app builders such as Lovable or Bolt generate a full standalone app, usually customer-facing, from a prompt." },
    ],
  },
};
