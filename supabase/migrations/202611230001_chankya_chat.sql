create table if not exists public.chat_conversations (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users (id) on delete cascade,
    title text not null default 'New chat' check (char_length(title) between 1 and 80),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists chat_conversations_user_updated_idx
    on public.chat_conversations (user_id, updated_at desc);

create table if not exists public.chat_messages (
    id uuid primary key default gen_random_uuid(),
    conversation_id uuid not null references public.chat_conversations (id) on delete cascade,
    role text not null check (role in ('user', 'assistant')),
    content text not null check (char_length(content) between 1 and 20000),
    created_at timestamptz not null default now()
);

create index if not exists chat_messages_conversation_created_idx
    on public.chat_messages (conversation_id, created_at desc);

create table if not exists public.chankya_access_grants (
    user_id uuid primary key references auth.users (id) on delete cascade,
    access_basis text not null check (
        access_basis in ('verified_guardian_consent', 'approved_adult_test')
    ),
    approval_reference text not null check (
        char_length(approval_reference) between 1 and 120
    ),
    approved_by uuid not null references auth.users (id),
    approved_at timestamptz not null default now()
);

alter table public.chat_conversations enable row level security;
alter table public.chat_messages enable row level security;
alter table public.chankya_access_grants enable row level security;

revoke all on public.chat_conversations from public, anon, authenticated;
revoke all on public.chat_messages from public, anon, authenticated;
revoke all on public.chankya_access_grants from public, anon, authenticated;

grant select, insert, update, delete on public.chat_conversations to authenticated;
grant select, insert on public.chat_messages to authenticated;
grant all on public.chat_conversations, public.chat_messages to service_role;
grant all on public.chankya_access_grants to service_role;

create or replace function public.has_chankya_access()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1 from public.chankya_access_grants g
        where g.user_id = (select auth.uid())
    );
$$;

revoke all on function public.has_chankya_access() from public, anon;
grant execute on function public.has_chankya_access() to authenticated;

drop policy if exists "Active students manage their own conversations"
    on public.chat_conversations;
create policy "Active students manage their own conversations"
on public.chat_conversations
for all
to authenticated
using (
    user_id = (select auth.uid())
    and exists (
        select 1 from public.profiles p
        where p.id = (select auth.uid())
          and p.role = 'student'
          and p.account_status = 'active'
    )
    and public.has_chankya_access()
)
with check (
    user_id = (select auth.uid())
    and exists (
        select 1 from public.profiles p
        where p.id = (select auth.uid())
          and p.role = 'student'
          and p.account_status = 'active'
    )
    and public.has_chankya_access()
);

drop policy if exists "Active students read their own messages"
    on public.chat_messages;
create policy "Active students read their own messages"
on public.chat_messages
for select
to authenticated
using (
    exists (
        select 1 from public.chat_conversations c
        where c.id = chat_messages.conversation_id
          and c.user_id = (select auth.uid())
    )
);

drop policy if exists "Active students insert only their own questions"
    on public.chat_messages;
create policy "Active students insert only their own questions"
on public.chat_messages
for insert
to authenticated
with check (
    role = 'user'
    and exists (
        select 1 from public.chat_conversations c
        where c.id = chat_messages.conversation_id
          and c.user_id = (select auth.uid())
    )
);

create table if not exists public.chankya_daily_usage (
    user_id uuid not null references auth.users (id) on delete cascade,
    usage_date date not null,
    request_count integer not null default 0 check (request_count >= 0),
    primary key (user_id, usage_date)
);

alter table public.chankya_daily_usage enable row level security;
revoke all on public.chankya_daily_usage from public, anon, authenticated;
grant all on public.chankya_daily_usage to service_role;

create or replace function public.consume_chankya_daily_quota(
    p_user_id uuid,
    p_daily_limit integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
    quota_consumed boolean;
begin
    if p_user_id is null or p_daily_limit < 1 or p_daily_limit > 100 then
        return false;
    end if;

    insert into public.chankya_daily_usage (user_id, usage_date, request_count)
    values (p_user_id, (current_timestamp at time zone 'UTC')::date, 1)
    on conflict (user_id, usage_date)
    do update set request_count = public.chankya_daily_usage.request_count + 1
    where public.chankya_daily_usage.request_count < p_daily_limit
    returning true into quota_consumed;

    return coalesce(quota_consumed, false);
end;
$$;

revoke all on function public.consume_chankya_daily_quota(uuid, integer)
    from public, anon, authenticated;
grant execute on function public.consume_chankya_daily_quota(uuid, integer)
    to service_role;

create or replace function public.touch_chat_conversation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    update public.chat_conversations
    set updated_at = now()
    where id = new.conversation_id;
    return new;
end;
$$;

revoke all on function public.touch_chat_conversation() from public, anon, authenticated;

drop trigger if exists touch_chat_conversation_after_message on public.chat_messages;
create trigger touch_chat_conversation_after_message
after insert on public.chat_messages
for each row execute function public.touch_chat_conversation();

create or replace function public.set_chat_conversation_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

revoke all on function public.set_chat_conversation_updated_at() from public, anon, authenticated;

drop trigger if exists set_chat_conversation_updated_at on public.chat_conversations;
create trigger set_chat_conversation_updated_at
before update on public.chat_conversations
for each row execute function public.set_chat_conversation_updated_at();
