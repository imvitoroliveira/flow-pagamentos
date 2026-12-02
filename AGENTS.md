<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture rules
- App catalog images are stored as private Storage objects; catalog rows keep only object paths and authenticated admins obtain temporary read URLs. Why: images should not enlarge database rows or expose the admin catalog.
- Public writes (orders, events, clicks, webhook logs) go only through server functions/server routes using the service-role client; all sensitive tables are admin-only via RLS (has_role). Why: anon users must never write directly.
- Payment core (AbacatePay, webhook verification, post-payment steps) lives in src/lib/payments.server.ts and is exposed via /api/public/* server routes (create-payment, check-order-status, abacatepay-webhook) plus server fns for the app UI. Why: no Supabase edge functions in TanStack Start; one shared implementation.
- No self-signup: admins are granted only by inserting into user_roles (bootstrap trigger removed). Why: nobody becomes admin automatically.
- Panel renewal + username lookup live in src/lib/renewal.server.ts; failed renewals queue in renewal_retries. A managed HTTP schedule (natv-reconcile-payments, hourly to save Cloud compute) calls /api/public/reconcile-payments, which settles PIX that AbacatePay reports PAID (missed webhooks) and runs due retries. Why: payments must renew even if the webhook never arrives; arm/disarm SQL cron jobs are unauthenticated and must not be used.

## Admin rules
1. Do not change the payment core (payments.server.ts, src/routes/api/public/*, webhook, /pagar flow) unless explicitly asked; only import and call existing functions.
2. Panel reads: authenticated browser client + RLS + admin_* RPCs. Side-effect actions: createServerFn + requireSupabaseAuth + assertAdmin (src/lib/admin.server.ts) before any supabaseAdmin use.
3. Service-role key never reaches the client; secrets are never shown in the UI, only "configurado / não configurado".
4. Money is integer cents in DB and math; format only for display (pt-BR, BRL). Percentages with 1 decimal; division by zero shows "—".
5. Dates and day grouping use America/Sao_Paulo (AT TIME ZONE in SQL); display dd/MM/yyyy HH:mm.
6. No mock data; every block has loading (skeleton), empty (message + hint) and error (message + "Tentar novamente") states.
7. Mobile-first: below 768px tables become card lists and filters live in a Sheet; touch targets >= 44px.
8. Accessibility: labels on all fields, visible focus, AA contrast, aria-label on icon-only buttons, badges always carry text.
9. Never edit generated files (routeTree.gen.ts, supabase types/client/auth-middleware); DB changes only via migrations.
10. Destructive or money/order-state actions require an AlertDialog confirmation and write to admin_audit_log (logAdminAction).
- Admin global filters live in the URL (validateSearch on /admin layout, resolved by useAdminFilters/resolveRange in src/lib/admin-filters.ts). Why: shareable links and one source of truth.
- Sellers log in with accounts created by admins (setSellerAccess → user_roles 'seller' + sellers.user_id); the seller portal /vendedor reads/writes only through RLS scoped by my_seller_id(). Why: sellers must only see their own campaigns, links, sales and customers.
- Payment links are named campaign_links: /r/<campaign slug>?l=<code>&pagar=1 records the click with link_id, then opens /pagar. Why: per-link attribution without touching the payment core.
- Multi-month plans renew fractionally: renewCustomer activates 1 month and creates a credit_schedules row; processCreditSchedules (run once a day, 08:00 BRT / 11:00 UTC, by /api/public/process-drip; manual cash sales are created from /admin/futuros via createManualSchedule) applies 1 more month 2 days before each expiration. Panel client list is cached in panel_clients via syncPanelClients (panel allows 1 report call/min). Why: keep reseller credits free for turnover and avoid the report rate limit.
- Billing reminder templates (one per régua stage) live in public.billing_templates (admin-only RLS), not localStorage. Why: preview and published sites are different origins, so browser storage made sends fall back to defaults.

- LP visits and WhatsApp button clicks are recorded transactionally by service-only RPCs; clicks are not confirmed conversations. Why: the funnel must reflect observed actions without duplicate counters.
- Meta events use stable per-outcome IDs and preserve opaque fbclid/fbc; LP receipt status is persisted only after checking events_received. Why: navigation, retries and HTTP success alone do not establish provider receipt.
- Advertising permission gates Pixel and CAPI; persisted choices override geography and matching requires explicit acceptance. Why: server delivery must not bypass visitor refusals.
