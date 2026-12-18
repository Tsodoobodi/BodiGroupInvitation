-- BODI Night урилгын database schema (Neon PostgreSQL)
-- Neon SQL Editor дээр нэг удаа ажиллуулна.

create table if not exists guests (
  id          serial primary key,
  full_name   text        not null,
  email       text        not null unique,   -- үргэлж жижиг үсгээр хадгална
  table_no    text,                          -- суудлын ширээ (сонголттой)
  rsvp        text        check (rsvp in ('yes', 'no')),
  rsvp_at     timestamptz,
  opened_at   timestamptz,                   -- урилгаа анх нээсэн цаг
  created_at  timestamptz not null default now()
);

create index if not exists guests_rsvp_idx on guests (rsvp);

-- Жишээ өгөгдөл (шаардлагагүй бол устгана):
-- insert into guests (full_name, email, table_no) values
--   ('О.Баярпүрэв', 'bayarpurev.o@bodigroup.mn', '7');
