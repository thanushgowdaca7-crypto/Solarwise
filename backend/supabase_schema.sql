-- SolarWise Supabase PostgreSQL Schema
-- Run this SQL in your Supabase SQL Editor to enable live database persistence.

create table if not exists public.assessments (
    id text primary key,
    title text not null,
    status text not null default 'Draft',
    property_type text not null default 'household',
    city text not null,
    state text not null,
    discom text not null,
    location jsonb not null,
    rooftop jsonb not null,
    rooftop_calculation jsonb,
    consumption jsonb not null,
    summary jsonb not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.rooftop_assessments (
    id uuid primary key default gen_random_uuid(),
    assessment_id text not null references public.assessments(id) on delete cascade,
    latitude double precision not null,
    longitude double precision not null,
    terrace_length_m double precision not null,
    terrace_width_m double precision not null,
    roof_style text not null check (roof_style in ('flat', 'sloped')),
    total_terrace_area_m2 double precision not null,
    usable_area_m2 double precision not null,
    manual_usable_area_m2 double precision,
    panel_wattage_w integer not null default 550,
    panel_length_m double precision not null,
    panel_width_m double precision not null,
    preferred_orientation text not null,
    recommended_tilt_deg double precision not null,
    max_panels integer not null,
    theoretical_capacity_kw double precision not null,
    occupied_area_m2 double precision not null,
    inputs_payload jsonb not null,
    results_payload jsonb not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (assessment_id)
);

create index if not exists idx_assessments_updated_at on public.assessments (updated_at desc);
create index if not exists idx_rooftop_assessment_id on public.rooftop_assessments (assessment_id);
