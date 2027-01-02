import type { AltGroup } from "./alternatives-groups";
import stats from "./alternatives-stats.json";

export * from "./alternatives-groups";

/**
 * Open source alternatives to paid software. The lists and texts here are written by hand;
 * stars, licence and last update come from GitHub through scripts/refresh-alternatives.mjs.
 */
/** host: runs on your own server. app: installs on your computer or phone. */
type Run = "host" | "app";
const project = (name: string, repo: string, run: Run, about: string) => ({ name, repo, run, about });

const P = {
  openwebui: project("Open WebUI", "open-webui/open-webui", "host", "A chat screen for AI models you run yourself or reach through an API."),
  librechat: project("LibreChat", "LibreChat-AI/LibreChat", "host", "One chat app for many AI providers, with accounts for your team."),
  jan: project("Jan", "janhq/jan", "app", "Runs AI models on your own computer, even without internet."),
  lobechat: project("LobeHub", "lobehub/lobehub", "host", "A polished AI chat with agents, plugins and many model providers."),
  anythingllm: project("AnythingLLM", "Mintplex-Labs/anything-llm", "app", "Chat with your own documents, on a laptop or a server."),
  ollama: project("Ollama", "ollama/ollama", "app", "Downloads and runs open AI models with one command."),
  cline: project("Cline", "cline/cline", "app", "A coding agent inside your editor that asks before each step."),
  aider: project("Aider", "Aider-AI/aider", "app", "Pair programming with AI in the terminal, saved as git commits."),
  continue: project("Continue", "continuedev/continue", "app", "AI chat and autocomplete for your editor, with the model you choose."),
  opencode: project("OpenCode", "anomalyco/opencode", "app", "A coding agent for the terminal that works with many AI models."),
  zed: project("Zed", "zed-industries/zed", "app", "A very fast code editor with AI and live collaboration."),
  comfyui: project("ComfyUI", "Comfy-Org/ComfyUI", "app", "Builds AI image and video workflows by connecting blocks."),
  invokeai: project("InvokeAI", "invoke-ai/InvokeAI", "app", "An AI image studio with a canvas for editing results."),
  chatterbox: project("Chatterbox", "resemble-ai/chatterbox", "app", "A text to speech model that can copy a voice from a short sample."),
  coqui: project("Coqui TTS", "idiap/coqui-ai-TTS", "app", "A text to speech toolkit with models in many languages."),

  appflowy: project("AppFlowy", "AppFlowy-IO/AppFlowy", "app", "Notes, databases and boards that can stay on your own device."),
  affine: project("AFFiNE", "toeverything/AFFiNE", "host", "Docs and a whiteboard in one workspace."),
  outline: project("Outline", "outline/outline", "host", "A fast team wiki with live editing and good search."),
  docmost: project("Docmost", "docmost/docmost", "host", "A team wiki with spaces, permissions and comments."),
  siyuan: project("SiYuan", "siyuan-note/siyuan", "app", "A private notes app with links between blocks."),
  joplin: project("Joplin", "laurent22/joplin", "app", "Notes and to-dos on every device, with encrypted sync."),
  logseq: project("Logseq", "logseq/logseq", "app", "An outliner for linked notes, stored as your own files."),
  memos: project("Memos", "usememos/memos", "host", "Quick short notes on a private timeline."),
  bookstack: project("BookStack", "BookStackApp/BookStack", "host", "Documentation arranged as shelves, books and pages."),
  wikijs: project("Wiki.js", "requarks/wiki", "host", "A wiki with many editors, logins and storage choices."),
  plane: project("Plane", "makeplane/plane", "host", "Issues, sprints and roadmaps for product teams."),
  huly: project("Huly", "hcengineering/platform", "host", "Tasks, chat and docs for a team in one place."),
  openproject: project("OpenProject", "opf/openproject", "host", "Classic project management with Gantt charts and time tracking."),
  leantime: project("Leantime", "Leantime/leantime", "host", "Project management made simple for people who aren't project managers."),
  vikunja: project("Vikunja", "go-vikunja/vikunja", "host", "To-do lists with boards, calendars and sharing."),
  superprod: project("Super Productivity", "super-productivity/super-productivity", "app", "A to-do list with time tracking and focus timers."),
  wekan: project("WeKan", "wekan/wekan", "host", "A simple kanban board for teams."),
  planka: project("PLANKA", "plankanban/planka", "host", "Live kanban boards that feel familiar to Trello users."),
  nocodb: project("NocoDB", "nocodb/nocodb", "host", "Turns a database into a smart spreadsheet."),
  baserow: project("Baserow", "baserow/baserow", "host", "Build databases and small apps without code."),
  teable: project("Teable", "teableio/teable", "host", "A spreadsheet style database built on Postgres."),
  grist: project("Grist", "gristlabs/grist-core", "host", "A spreadsheet with real database tables and Python formulas."),
  onlyoffice: project("ONLYOFFICE Docs", "ONLYOFFICE/DocumentServer", "host", "Edits Word, Excel and PowerPoint files together online."),
  libreoffice: project("LibreOffice", "LibreOffice/core", "app", "A full office suite for documents, sheets and slides."),
  cryptpad: project("CryptPad", "cryptpad/cryptpad", "host", "Shared docs and sheets, encrypted so the server can't read them."),
  etherpad: project("Etherpad", "ether/etherpad", "host", "A light text editor many people can type in at once."),

  mattermost: project("Mattermost", "mattermost/mattermost", "host", "Team chat with channels, calls and playbooks."),
  rocketchat: project("Rocket.Chat", "RocketChat/Rocket.Chat", "host", "Team chat that can also talk to customers."),
  zulip: project("Zulip", "zulip/zulip", "host", "Team chat where each topic keeps its own thread."),
  element: project("Element", "element-hq/element-web", "host", "Encrypted chat on the open Matrix network."),
  stoat: project("Stoat", "stoatchat/stoatchat", "host", "Community servers, channels and roles, formerly called Revolt."),
  jitsi: project("Jitsi Meet", "jitsi/jitsi-meet", "host", "Video calls in the browser, with no account needed."),
  bbb: project("BigBlueButton", "bigbluebutton/bigbluebutton", "host", "Online classes with a whiteboard, polls and recording."),
  mirotalk: project("MiroTalk P2P", "miroslavpejic85/mirotalk", "host", "Small video calls that go directly between browsers."),
  calcom: project("Cal.diy", "calcom/cal.diy", "host", "Booking pages connected to your calendar, from the makers of Cal.com."),
  easyappointments: project("Easy!Appointments", "alextselegidis/easyappointments", "host", "Appointment booking for a business with staff and services."),
  rallly: project("Rallly", "lukevella/rallly", "host", "Polls that find a meeting time for a group."),

  plausible: project("Plausible", "plausible/analytics", "host", "Simple website stats without cookies."),
  umami: project("Umami", "umami-software/umami", "host", "Light, private website stats that are easy to host."),
  matomo: project("Matomo", "matomo-org/matomo", "host", "Full website analytics with you owning the data."),
  posthog: project("PostHog", "PostHog/posthog", "host", "Product analytics, session replay, feature flags and tests."),
  openpanel: project("OpenPanel", "Openpanel-dev/openpanel", "host", "Website and product analytics in one dashboard."),
  rybbit: project("Rybbit", "rybbit-io/rybbit", "host", "Website analytics with funnels and session replay."),
  openreplay: project("OpenReplay", "openreplay/openreplay", "host", "Replays user sessions with the technical details next to them."),
  listmonk: project("listmonk", "knadh/listmonk", "host", "Newsletters and mailing lists, fast and light."),
  mautic: project("Mautic", "mautic/mautic", "host", "Marketing automation with emails, forms and lead scores."),
  keila: project("Keila", "pentacent/keila", "host", "Newsletters with sign-up forms and campaigns."),
  ghost: project("Ghost", "TryGhost/Ghost", "host", "A blog and newsletter with paid memberships."),
  wordpress: project("WordPress", "WordPress/wordpress-develop", "host", "The most used website builder, with thousands of plugins."),
  postiz: project("Postiz", "gitroomhq/postiz-app", "host", "Plans and posts to many social networks."),
  mixpost: project("Mixpost", "inovector/mixpost", "host", "Schedules social posts from your own server."),
  dub: project("Dub", "dubinc/dub.link", "host", "Short links with click stats and partner programs."),
  shlink: project("Shlink", "getshlink/shlink", "host", "A link shortener with stats, QR codes and an API."),
  yourls: project("YOURLS", "YOURLS/YOURLS", "host", "A small, proven link shortener written in PHP."),
  formbricks: project("Formbricks", "formbricks/formbricks", "host", "Surveys on your website, in your app or by link."),
  heyform: project("HeyForm", "heyform/heyform", "host", "Conversational forms built without code."),
  opnform: project("OpnForm", "OpnForm/OpnForm", "host", "A form builder with logic and integrations."),
  limesurvey: project("LimeSurvey", "LimeSurvey/LimeSurvey", "host", "Detailed surveys in many languages."),

  twenty: project("Twenty", "twentyhq/twenty", "host", "A modern CRM you can shape to your own process."),
  espocrm: project("EspoCRM", "espocrm/espocrm", "host", "A CRM for leads, deals, emails and cases."),
  suitecrm: project("SuiteCRM", "SuiteCRM/SuiteCRM", "host", "A long-running CRM with sales, marketing and service."),
  krayin: project("Krayin", "krayin/laravel-crm", "host", "A CRM built on Laravel for small teams."),
  erpnext: project("ERPNext", "frappe/erpnext", "host", "Accounts, stock, sales and more for a whole business."),
  odoo: project("Odoo Community", "odoo/odoo", "host", "Business apps for sales, stock, website and accounts."),
  chatwoot: project("Chatwoot", "chatwoot/chatwoot", "host", "One inbox for live chat, email and social messages."),
  zammad: project("Zammad", "zammad/zammad", "host", "A helpdesk for tickets from email, chat and phone."),
  freescout: project("FreeScout", "freescout-help-desk/freescout", "host", "A light shared inbox that runs on simple hosting."),
  invoiceninja: project("Invoice Ninja", "invoiceninja/invoiceninja", "host", "Invoices, quotes, payments and time tracking."),
  akaunting: project("Akaunting", "akaunting/akaunting", "host", "Online accounting for small businesses."),
  bigcapital: project("Bigcapital", "bigcapitalhq/bigcapital", "host", "Accounting and stock with financial reports."),
  documenso: project("Documenso", "documenso/documenso", "host", "Send documents and collect signatures."),
  docuseal: project("DocuSeal", "docusealco/docuseal", "host", "Create, fill and sign PDF forms."),
  opensign: project("OpenSign", "OpenSignLabs/OpenSign", "host", "PDF signing with templates and an audit trail."),
  medusa: project("Medusa", "medusajs/medusa", "host", "Building blocks for a custom online store."),
  woocommerce: project("WooCommerce", "woocommerce/woocommerce", "host", "Adds a full shop to a WordPress website."),
  prestashop: project("PrestaShop", "PrestaShop/PrestaShop", "host", "A ready online shop with themes and modules."),
  saleor: project("Saleor", "saleor/saleor", "host", "A commerce backend you control through an API."),
  bagisto: project("Bagisto", "bagisto/bagisto", "host", "An online shop and marketplace built on Laravel."),

  penpot: project("Penpot", "penpot/penpot", "host", "Design and prototype in the browser, with real CSS output."),
  excalidraw: project("Excalidraw", "excalidraw/excalidraw", "host", "A whiteboard for quick, hand-drawn style sketches."),
  drawio: project("draw.io", "jgraph/drawio", "host", "Flowcharts and diagrams of every kind."),
  gimp: project("GIMP", "GNOME/gimp", "app", "A deep photo editor for Windows, Mac and Linux."),
  krita: project("Krita", "KDE/krita", "app", "Digital painting, made by and for artists."),
  photoprism: project("PhotoPrism", "photoprism/photoprism", "host", "Sorts and searches your photo library at home."),
  immich: project("Immich", "immich-app/immich", "host", "Backs up phone photos to your own server, with face search."),
  ente: project("Ente", "ente/ente", "host", "Photo backup that is encrypted from end to end."),
  blender: project("Blender", "blender/blender", "app", "3D modelling, animation and video editing."),
  kdenlive: project("Kdenlive", "KDE/kdenlive", "app", "A video editor with many tracks and effects."),
  shotcut: project("Shotcut", "mltframework/shotcut", "app", "A simple video editor that opens almost any format."),
  openshot: project("OpenShot", "OpenShot/openshot-qt", "app", "An easy video editor for beginners."),
  obs: project("OBS Studio", "obsproject/obs-studio", "app", "Screen recording and live streaming."),
  cap: project("Cap", "CapSoftware/Cap", "app", "Record your screen and share it with a link."),
  sharex: project("ShareX", "ShareX/ShareX", "app", "Screenshots and recordings for Windows, with quick sharing."),
  jellyfin: project("Jellyfin", "jellyfin/jellyfin", "host", "Streams your own films and music to any screen."),
  navidrome: project("Navidrome", "navidrome/navidrome", "host", "Streams your own music collection."),

  supabase: project("Supabase", "supabase/supabase", "host", "A Postgres database with login, storage and live updates."),
  appwrite: project("Appwrite", "appwrite/appwrite", "host", "Login, database, files and functions for apps."),
  coolify: project("Coolify", "coollabsio/coolify", "host", "Deploys apps and databases to your own servers."),
  dokploy: project("Dokploy", "Dokploy/dokploy", "host", "Deploys apps with Docker from a simple dashboard."),
  caprover: project("CapRover", "caprover/caprover", "host", "One-click apps and free HTTPS on your server."),
  dokku: project("Dokku", "dokku/dokku", "host", "Push your code with git and it goes live."),
  n8n: project("n8n", "n8n-io/n8n", "host", "Connects apps and AI with a visual editor."),
  activepieces: project("Activepieces", "activepieces/activepieces", "host", "Easy automations between apps."),
  windmill: project("Windmill", "windmill-labs/windmill", "host", "Turns scripts into workflows and small internal apps."),
  nodered: project("Node-RED", "node-red/node-red", "host", "Connects devices, APIs and services by drawing flows."),
  hoppscotch: project("Hoppscotch", "hoppscotch/hoppscotch", "host", "Tests APIs in the browser."),
  bruno: project("Bruno", "usebruno/bruno", "app", "Tests APIs and keeps the requests in your git repo."),
  insomnia: project("Insomnia", "Kong/insomnia", "app", "An API client for REST, GraphQL and more."),
  bugsink: project("Bugsink", "bugsink/bugsink", "host", "Error tracking that works with Sentry's SDKs."),
  signoz: project("SigNoz", "SigNoz/signoz", "host", "Logs, metrics and traces in one place."),
  grafana: project("Grafana", "grafana/grafana", "host", "Dashboards for metrics, logs and almost any data."),
  netdata: project("Netdata", "netdata/netdata", "host", "Live server monitoring, second by second."),
  uptimekuma: project("Uptime Kuma", "louislam/uptime-kuma", "host", "Checks if your sites are up and alerts you."),
  gatus: project("Gatus", "TwiN/gatus", "host", "Health checks with a clean status page."),
  gitea: project("Gitea", "go-gitea/gitea", "host", "Light git hosting with issues and actions."),
  gitlab: project("GitLab Community", "gitlabhq/gitlabhq", "host", "Git hosting with pipelines and planning built in."),
  gogs: project("Gogs", "gogs/gogs", "host", "Very small git hosting that runs almost anywhere."),
  metabase: project("Metabase", "metabase/metabase", "host", "Ask questions of your data and get charts."),
  superset: project("Apache Superset", "apache/superset", "host", "Charts and dashboards for large data."),
  redash: project("Redash", "getredash/redash", "host", "Write a query, share the chart."),
  appsmith: project("Appsmith", "appsmithorg/appsmith", "host", "Builds internal tools on top of your data."),
  tooljet: project("ToolJet", "ToolJet/ToolJet", "host", "Builds internal tools by drag and drop."),
  budibase: project("Budibase", "Budibase/budibase", "host", "Forms, portals and internal apps without much code."),
  meilisearch: project("Meilisearch", "meilisearch/meilisearch", "host", "Fast search that forgives typing mistakes."),
  typesense: project("Typesense", "typesense/typesense", "host", "Instant search kept in memory for speed."),
  keycloak: project("Keycloak", "keycloak/keycloak", "host", "Single sign-on and user accounts for your apps."),
  authentik: project("authentik", "goauthentik/authentik", "host", "Login and access control for self-hosted services."),
  logto: project("Logto", "logto-io/logto", "host", "Sign-in and user management for apps."),
  zitadel: project("ZITADEL", "zitadel/zitadel", "host", "Logins for products with many customers or teams."),

  nextcloud: project("Nextcloud", "nextcloud/server", "host", "Files, calendar, contacts and office on your own server."),
  seafile: project("Seafile", "haiwen/seafile", "host", "Fast file sync and sharing for teams."),
  syncthing: project("Syncthing", "syncthing/syncthing", "app", "Syncs folders directly between your devices."),
  opencloud: project("OpenCloud", "opencloud-eu/opencloud", "host", "File sharing for teams, without a database to run."),
  bitwarden: project("Bitwarden", "bitwarden/clients", "app", "A password manager for every device."),
  vaultwarden: project("Vaultwarden", "dani-garcia/vaultwarden", "host", "A light server that works with the Bitwarden apps."),
  keepassxc: project("KeePassXC", "keepassxreboot/keepassxc", "app", "Keeps passwords in one encrypted file on your computer."),
  passbolt: project("Passbolt", "passbolt/passbolt_api", "host", "Shares passwords safely inside a team."),
  rustdesk: project("RustDesk", "rustdesk/rustdesk", "app", "Controls a computer from far away, with your own server if you want."),
  meshcentral: project("MeshCentral", "MeshCentral-org/MeshCentral", "host", "Manages many computers from a web page."),
  stirling: project("Stirling PDF", "Stirling-Tools/Stirling-PDF", "host", "Merge, split, convert and sign PDFs privately."),
  paperless: project("Paperless-ngx", "paperless-ngx/paperless-ngx", "host", "Scans papers into a searchable archive."),
  netbird: project("NetBird", "netbirdio/netbird", "host", "A private network between your devices."),
  headscale: project("Headscale", "juanfont/headscale", "host", "Runs your own control server for the Tailscale apps."),
} as const;
type ProjectKey = keyof typeof P;

const tool = (slug: string, name: string, domain: string, group: AltGroup, what: string, list: ProjectKey[]) => ({ slug, name, domain, group, what, list });

const T = [
  tool("chatgpt", "ChatGPT", "chatgpt.com", "ai", "an AI assistant from OpenAI", ["openwebui", "ollama", "lobechat", "anythingllm", "jan", "librechat"]),
  tool("cursor", "Cursor", "cursor.com", "ai", "a code editor built around AI", ["zed", "cline", "continue", "opencode", "aider"]),
  tool("github-copilot", "GitHub Copilot", "github.com", "ai", "an AI helper that writes code in your editor", ["continue", "cline", "opencode", "aider"]),
  tool("midjourney", "Midjourney", "midjourney.com", "ai", "an AI image generator", ["comfyui", "invokeai"]),
  tool("elevenlabs", "ElevenLabs", "elevenlabs.io", "ai", "AI voices and text to speech", ["chatterbox", "coqui"]),

  tool("notion", "Notion", "notion.com", "work", "a workspace for notes, docs and databases", ["appflowy", "affine", "outline", "docmost", "siyuan", "joplin", "logseq"]),
  tool("evernote", "Evernote", "evernote.com", "work", "a note-taking app", ["joplin", "siyuan", "logseq", "memos", "appflowy"]),
  tool("obsidian", "Obsidian", "obsidian.md", "work", "a notes app for linked Markdown files", ["logseq", "siyuan", "joplin", "affine"]),
  tool("confluence", "Confluence", "atlassian.com", "work", "a team wiki from Atlassian", ["outline", "docmost", "bookstack", "wikijs"]),
  tool("jira", "Jira", "atlassian.com", "work", "issue tracking and project management", ["plane", "openproject", "huly", "leantime"]),
  tool("linear", "Linear", "linear.app", "work", "issue tracking for software teams", ["plane", "huly", "openproject"]),
  tool("trello", "Trello", "trello.com", "work", "kanban boards for teams", ["planka", "wekan", "vikunja", "plane"]),
  tool("asana", "Asana", "asana.com", "work", "project and task management", ["plane", "openproject", "leantime", "vikunja"]),
  tool("todoist", "Todoist", "todoist.com", "work", "a to-do list app", ["superprod", "vikunja"]),
  tool("airtable", "Airtable", "airtable.com", "work", "a spreadsheet that works like a database", ["nocodb", "teable", "baserow", "grist"]),
  tool("google-docs", "Google Docs", "docs.google.com", "work", "online documents you edit together", ["onlyoffice", "cryptpad", "etherpad", "nextcloud"]),
  tool("microsoft-office", "Microsoft Office", "office.com", "work", "Word, Excel and PowerPoint", ["libreoffice", "onlyoffice", "cryptpad"]),

  tool("slack", "Slack", "slack.com", "chat", "team chat", ["mattermost", "rocketchat", "zulip", "element"]),
  tool("discord", "Discord", "discord.com", "chat", "chat and voice for communities", ["element", "stoat", "zulip", "rocketchat"]),
  tool("microsoft-teams", "Microsoft Teams", "teams.microsoft.com", "chat", "chat, calls and files for companies", ["mattermost", "nextcloud", "rocketchat", "element"]),
  tool("zoom", "Zoom", "zoom.us", "chat", "video meetings", ["jitsi", "bbb", "mirotalk"]),
  tool("calendly", "Calendly", "calendly.com", "chat", "booking pages for meetings", ["calcom", "easyappointments", "rallly"]),

  tool("google-analytics", "Google Analytics", "analytics.google.com", "marketing", "website analytics from Google", ["umami", "plausible", "matomo", "rybbit", "openpanel"]),
  tool("mixpanel", "Mixpanel", "mixpanel.com", "marketing", "analytics for products and apps", ["posthog", "openpanel", "umami"]),
  tool("hotjar", "Hotjar", "hotjar.com", "marketing", "session recordings and heatmaps", ["posthog", "openreplay", "rybbit"]),
  tool("mailchimp", "Mailchimp", "mailchimp.com", "marketing", "email marketing", ["listmonk", "mautic", "keila"]),
  tool("substack", "Substack", "substack.com", "marketing", "paid newsletters", ["ghost", "listmonk", "keila"]),
  tool("medium", "Medium", "medium.com", "marketing", "a place to publish articles", ["ghost", "wordpress"]),
  tool("buffer", "Buffer", "buffer.com", "marketing", "social media scheduling", ["postiz", "mixpost"]),
  tool("bitly", "Bitly", "bitly.com", "marketing", "short links with stats", ["dub", "yourls", "shlink"]),
  tool("typeform", "Typeform", "typeform.com", "marketing", "online forms and surveys", ["formbricks", "heyform", "opnform", "limesurvey"]),
  tool("google-forms", "Google Forms", "docs.google.com/forms", "marketing", "simple online forms", ["opnform", "formbricks", "heyform", "limesurvey"]),

  tool("salesforce", "Salesforce", "salesforce.com", "sales", "a CRM for large sales teams", ["twenty", "suitecrm", "espocrm", "odoo"]),
  tool("hubspot", "HubSpot", "hubspot.com", "sales", "CRM and marketing software", ["twenty", "mautic", "espocrm", "krayin"]),
  tool("pipedrive", "Pipedrive", "pipedrive.com", "sales", "a CRM for sales pipelines", ["twenty", "espocrm", "krayin"]),
  tool("intercom", "Intercom", "intercom.com", "sales", "live chat and customer support", ["chatwoot", "zammad", "freescout"]),
  tool("zendesk", "Zendesk", "zendesk.com", "sales", "customer support tickets", ["chatwoot", "zammad", "freescout"]),
  tool("quickbooks", "QuickBooks", "quickbooks.intuit.com", "sales", "accounting for small businesses", ["akaunting", "bigcapital", "invoiceninja", "erpnext"]),
  tool("docusign", "DocuSign", "docusign.com", "sales", "electronic signatures", ["documenso", "docuseal", "opensign"]),
  tool("shopify", "Shopify", "shopify.com", "sales", "online shops", ["medusa", "saleor", "woocommerce", "bagisto", "prestashop"]),

  tool("figma", "Figma", "figma.com", "design", "interface design in the browser", ["penpot"]),
  tool("miro", "Miro", "miro.com", "design", "an online whiteboard", ["excalidraw", "affine", "drawio"]),
  tool("photoshop", "Adobe Photoshop", "adobe.com", "design", "photo editing", ["gimp", "krita"]),
  tool("premiere-pro", "Adobe Premiere Pro", "adobe.com", "design", "video editing", ["kdenlive", "shotcut", "openshot", "blender"]),
  tool("loom", "Loom", "loom.com", "design", "screen recordings you share by link", ["cap", "obs", "sharex"]),
  tool("google-photos", "Google Photos", "photos.google.com", "design", "photo backup and search", ["immich", "ente", "photoprism"]),
  tool("plex", "Plex", "plex.tv", "design", "streaming for your own films and music", ["jellyfin", "navidrome"]),

  tool("vercel", "Vercel", "vercel.com", "dev", "hosting for websites and apps", ["coolify", "dokploy", "caprover", "dokku"]),
  tool("heroku", "Heroku", "heroku.com", "dev", "app hosting", ["coolify", "dokploy", "dokku", "caprover"]),
  tool("firebase", "Firebase", "firebase.google.com", "dev", "a ready backend for apps from Google", ["supabase", "appwrite"]),
  tool("zapier", "Zapier", "zapier.com", "dev", "automations between apps", ["n8n", "activepieces", "windmill", "nodered"]),
  tool("postman", "Postman", "postman.com", "dev", "API testing", ["hoppscotch", "bruno", "insomnia"]),
  tool("datadog", "Datadog", "datadoghq.com", "dev", "monitoring for servers and apps", ["grafana", "netdata", "signoz"]),
  tool("pingdom", "Pingdom", "pingdom.com", "dev", "uptime monitoring", ["uptimekuma", "gatus"]),
  tool("sentry", "Sentry", "sentry.io", "dev", "error tracking", ["signoz", "bugsink", "posthog"]),
  tool("github", "GitHub", "github.com", "dev", "code hosting", ["gitea", "gitlab", "gogs"]),
  tool("tableau", "Tableau", "tableau.com", "dev", "charts and business dashboards", ["superset", "metabase", "redash", "grafana"]),
  tool("retool", "Retool", "retool.com", "dev", "a builder for internal tools", ["appsmith", "tooljet", "budibase", "windmill"]),
  tool("algolia", "Algolia", "algolia.com", "dev", "search for websites and apps", ["meilisearch", "typesense"]),
  tool("auth0", "Auth0", "auth0.com", "dev", "login for apps", ["keycloak", "authentik", "zitadel", "logto"]),

  tool("dropbox", "Dropbox", "dropbox.com", "files", "file sync and sharing", ["nextcloud", "syncthing", "seafile", "opencloud"]),
  tool("google-drive", "Google Drive", "drive.google.com", "files", "online file storage", ["nextcloud", "seafile", "opencloud", "syncthing"]),
  tool("1password", "1Password", "1password.com", "files", "a password manager", ["bitwarden", "vaultwarden", "keepassxc", "passbolt"]),
  tool("lastpass", "LastPass", "lastpass.com", "files", "a password manager", ["bitwarden", "keepassxc", "vaultwarden", "passbolt"]),
  tool("teamviewer", "TeamViewer", "teamviewer.com", "files", "remote control for computers", ["rustdesk", "meshcentral"]),
  tool("adobe-acrobat", "Adobe Acrobat", "adobe.com", "files", "PDF editing and signing", ["stirling", "docuseal", "paperless"]),
  tool("tailscale", "Tailscale", "tailscale.com", "files", "a private network between devices", ["netbird", "headscale"]),
];

/**
 * Licence files GitHub can't name by itself, read by hand on 2 January 2027. "+ paid parts": the project is open
 * source, with some folders under a commercial licence. `null`: the code is public, but the licence limits how you
 * may use it, so it is not open source and we list it apart.
 */
const LICENCES: Partial<Record<ProjectKey, string | null>> = {
  openwebui: null, lobechat: null, outline: null, planka: null, nocodb: null, akaunting: null, invoiceninja: null, n8n: null, bugsink: null,
  activepieces: "MIT + paid parts", affine: "MIT + paid parts", authentik: "MIT + paid parts", baserow: "MIT + paid parts", chatwoot: "MIT + paid parts", gitlab: "MIT + paid parts",
  medusa: "MIT + paid parts", meilisearch: "MIT + paid parts", posthog: "MIT + paid parts", rocketchat: "MIT + paid parts", signoz: "MIT + paid parts", stirling: "MIT + paid parts",
  dokploy: "Apache-2.0 + paid parts", bitwarden: "GPL-3.0 + paid parts",
  dub: "AGPL-3.0 + paid parts", formbricks: "AGPL-3.0 + paid parts", metabase: "AGPL-3.0 + paid parts", openreplay: "AGPL-3.0 + paid parts", opensign: "AGPL-3.0 + paid parts",
  opnform: "AGPL-3.0 + paid parts", twenty: "AGPL-3.0 + paid parts", windmill: "AGPL-3.0 + paid parts",
  cap: "AGPL-3.0", joplin: "AGPL-3.0", mattermost: "AGPL-3.0", mirotalk: "AGPL-3.0", photoprism: "AGPL-3.0", teable: "AGPL-3.0", netbird: "BSD-3-Clause and AGPL-3.0",
  blender: "GPL", budibase: "GPL-3.0", gimp: "GPL", keepassxc: "GPL", limesurvey: "GPL", mautic: "GPL-3.0", openshot: "GPL-3.0", seafile: "GPL-2.0", zed: "GPL-3.0",
  caprover: "Apache-2.0", jan: "Apache-2.0", odoo: "LGPL-3.0", prestashop: "OSL-3.0",
};

/** Where the GitHub profile points at something other than the product's own site. */
const SITES: Partial<Record<ProjectKey, string>> = {
  blender: "https://www.blender.org/", bookstack: "https://www.bookstackapp.com/", chatwoot: "https://www.chatwoot.com/", gimp: "https://www.gimp.org/",
  gitlab: "https://about.gitlab.com/", headscale: "https://headscale.net/", kdenlive: "https://kdenlive.org/", krita: "https://krita.org/", onlyoffice: "https://www.onlyoffice.com/",
  stoat: "https://stoat.chat/", superprod: "https://super-productivity.com/", wordpress: "https://wordpress.org/",
};

type Stat = { stars: number; licence: string; pushed: string; site: string | null };
/** `licence` is null when the code is public but not open source. */
export type Project = (typeof P)[ProjectKey] & { key: string; stars: number; pushed: string; site: string | null; licence: string | null };
export type PaidTool = Omit<(typeof T)[number], "list"> & { projects: Project[]; open: number };

const STATS = stats.projects as Record<string, Stat>;
/** A licence nobody has read yet counts as limited until someone does. */
const licenceOf = (k: ProjectKey) => (k in LICENCES ? (LICENCES[k] ?? null) : ["NOASSERTION", "NONE"].includes(STATS[k].licence) ? null : STATS[k].licence);

/** The day the numbers were read from GitHub, as YYYY-MM-DD. */
export const ALT_CHECKED_ON: string = stats.checkedOn;
/** Open source first, then most GitHub stars, so the order is a fact and not our opinion. */
export const PAID_TOOLS: PaidTool[] = T.map(({ list, ...t }) => {
  const projects = list
    .filter((k) => STATS[k])
    .map((k) => ({ ...P[k], key: k as string, stars: STATS[k].stars, pushed: STATS[k].pushed, site: SITES[k] ?? STATS[k].site, licence: licenceOf(k) }))
    .sort((a, b) => Number(!a.licence) - Number(!b.licence) || b.stars - a.stars);
  return { ...t, projects, open: projects.filter((p) => p.licence).length };
});
export const PROJECT_COUNT = new Set(PAID_TOOLS.flatMap((t) => t.projects.filter((p) => p.licence).map((p) => p.key))).size;
export const getPaidTool = (slug: string) => PAID_TOOLS.find((t) => t.slug === slug);
