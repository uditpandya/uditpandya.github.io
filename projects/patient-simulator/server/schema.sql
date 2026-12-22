-- Synthetic Patient Simulator: the shared record. Postgres 15 or later, written for Supabase.
-- Licensed under the Apache License, Version 2.0.
--
-- What is kept: how a synthetic case was played, and notes on what looks wrong. No account, name, email, address, device or
-- browser detail, and only the day, never the hour. A visitor's browser sends nothing until they switch it on.
-- The tables sit in a schema the web API does not expose. The public key can only call the four functions at the end.
begin;
create schema if not exists sim;
revoke all on schema sim from public;

create table if not exists sim.cases (id text primary key);
create table if not exists sim.runs (
  id bigint generated always as identity primary key,
  day date not null default current_date,
  case_id text not null references sim.cases (id),
  steps text[] not null check (cardinality(steps) between 1 and 40),
  wrong text[] not null default '{}' check (cardinality(wrong) <= 12),
  treated boolean not null,
  sure smallint not null check (sure between 0 and 100),
  risk smallint not null check (risk between 0 and 100)
);
create index if not exists runs_case on sim.runs (case_id);
create index if not exists runs_day on sim.runs (day);
create table if not exists sim.flags (
  id bigint generated always as identity primary key,
  day date not null default current_date,
  case_id text not null references sim.cases (id),
  about text not null check (about in ('exam', 'test', 'treatment', 'timing', 'picture', 'other')),
  who text not null check (who in ('clinician', 'student', 'other')),
  note text not null check (char_length(note) between 5 and 600),
  status text not null default 'new' check (status in ('new', 'agreed', 'declined', 'fixed'))
);
create index if not exists flags_day on sim.flags (day);
alter table sim.cases enable row level security;
alter table sim.runs enable row level security;
alter table sim.flags enable row level security;
revoke all on all tables in schema sim from public;

insert into sim.cases (id) values
  ('lad'), ('mvp'), ('intussusception'), ('midgut'), ('sigmoid'), ('aortic-dissection'),
  ('pulmonary-embolism'), ('cardiac-tamponade'), ('ruptured-aaa'), ('ventricular-tachycardia'), ('takotsubo'), ('rv-infarction'),
  ('myocarditis'), ('acute-limb-ischemia'), ('complete-heart-block'), ('scad'), ('papillary-muscle-rupture'), ('tension-pneumothorax'),
  ('status-asthmaticus'), ('acute-heart-failure'), ('copd-exacerbation'), ('ards'), ('massive-hemoptysis'), ('severe-pneumonia'),
  ('ace-angioedema'), ('ludwigs-angina'), ('ischemic-stroke'), ('intracerebral-hemorrhage'), ('subarachnoid-hemorrhage'), ('bacterial-meningitis'),
  ('epidural-hematoma'), ('subdural-hematoma'), ('status-epilepticus'), ('basilar-artery-occlusion'), ('hsv-encephalitis'), ('cerebral-venous-thrombosis'),
  ('myasthenic-crisis'), ('guillain-barre'), ('mesenteric-ischemia'), ('severe-acute-pancreatitis'), ('perforated-ulcer'), ('ascending-cholangitis'),
  ('boerhaave'), ('variceal-bleed'), ('ulcer-bleed'), ('toxic-megacolon'), ('strangulated-hernia'), ('perforated-appendicitis'),
  ('sbp'), ('septic-shock'), ('necrotizing-fasciitis'), ('meningococcemia'), ('toxic-shock'), ('severe-malaria'),
  ('infective-endocarditis'), ('ten'), ('tetanus'), ('spinal-epidural-abscess'), ('anaphylaxis'), ('dka'),
  ('hhs'), ('thyroid-storm'), ('myxedema-coma'), ('adrenal-crisis'), ('hyperkalemia'), ('severe-hyponatremia'),
  ('pheochromocytoma-crisis'), ('rhabdomyolysis'), ('severe-hypoglycemia'), ('acetaminophen-overdose'), ('salicylate-overdose'), ('serotonin-syndrome'),
  ('nms'), ('carbon-monoxide'), ('opioid-overdose'), ('tca-overdose'), ('organophosphate'), ('ccb-overdose'),
  ('methanol'), ('heat-stroke'), ('accidental-hypothermia'), ('ruptured-ectopic'), ('placental-abruption'), ('eclampsia'),
  ('hellp'), ('amniotic-fluid-embolism'), ('postpartum-hemorrhage'), ('testicular-torsion'), ('fournier-gangrene'), ('obstructed-pyelonephritis'),
  ('epiglottitis'), ('foreign-body-aspiration'), ('kawasaki'), ('mis-c'), ('neonatal-sepsis'), ('ductal-dependent-heart'),
  ('nec'), ('infant-botulism'), ('ttp'), ('tumor-lysis'), ('sickle-acute-chest'), ('neutropenic-sepsis'),
  ('malignant-cord-compression'), ('nstemi'), ('af-rvr'), ('svt'), ('hypertensive-emergency'), ('torsades'),
  ('phlegmasia'), ('spontaneous-pneumothorax'), ('pcp-pneumonia'), ('cauda-equina'), ('wernicke'), ('alcohol-withdrawal'),
  ('shunt-malfunction'), ('giant-cell-arteritis'), ('crao'), ('angle-closure-glaucoma'), ('brain-abscess'), ('autonomic-dysreflexia'),
  ('acute-cholecystitis'), ('small-bowel-obstruction'), ('acute-liver-failure'), ('lower-gi-bleed'), ('perforated-diverticulitis'), ('dengue-shock'),
  ('cholera'), ('septic-arthritis'), ('tb-meningitis'), ('hypercalcemic-crisis'), ('hypocalcemia'), ('alcoholic-ketoacidosis'),
  ('beta-blocker-overdose'), ('digoxin-toxicity'), ('iron-overdose'), ('ethylene-glycol'), ('anticholinergic-toxicity'), ('cocaine-toxicity'),
  ('cyanide-poisoning'), ('snakebite'), ('methemoglobinemia'), ('malignant-hyperthermia'), ('hape'), ('drowning'),
  ('ovarian-torsion'), ('uterine-rupture'), ('cord-prolapse'), ('placenta-previa'), ('peripartum-cardiomyopathy'), ('priapism'),
  ('croup'), ('bronchiolitis'), ('pyloric-stenosis'), ('hus'), ('cah-crisis'), ('apl-dic'),
  ('leukostasis'), ('svc-syndrome'), ('hit'), ('transfusion-reaction'), ('splenic-sequestration'), ('hace'),
  ('decompression-sickness'), ('major-burns'), ('metformin-lactic-acidosis'), ('isoniazid-overdose'), ('amatoxin-mushroom'), ('local-anesthetic-toxicity'),
  ('button-battery'), ('euglycemic-dka'), ('pituitary-apoplexy'), ('pres'), ('fat-embolism'), ('alveolar-hemorrhage'),
  ('empyema'), ('wpw-af'), ('air-embolism'), ('itp-bleed'), ('hlh'), ('hyperviscosity'),
  ('hemophilia-bleed'), ('hepatic-encephalopathy'), ('caustic-ingestion'), ('abdominal-compartment'), ('botulism'), ('rmsf'),
  ('leptospirosis'), ('cryptococcal-meningitis'), ('diphtheria'), ('uterine-inversion'), ('ohss'), ('septic-abortion'),
  ('shoulder-dystocia'), ('tet-spell'), ('urea-cycle-crisis'), ('hirschsprung-enterocolitis'), ('retropharyngeal-abscess'), ('cervical-artery-dissection'),
  ('neurogenic-shock'), ('refeeding-syndrome'), ('hypokalemic-paralysis'), ('lithium-toxicity'), ('crush-syndrome'), ('electrical-injury'),
  ('smoke-inhalation'), ('aspiration-pneumonitis'), ('massive-hemothorax'), ('blocked-tracheostomy'), ('aortic-stenosis-crisis'), ('prosthetic-valve-thrombosis'),
  ('transverse-myelitis'), ('nmda-encephalitis'), ('fulminant-iih'), ('rcvs'), ('splenic-rupture'), ('alcoholic-hepatitis'),
  ('gastric-volvulus'), ('liver-abscess'), ('peritonsillar-abscess'), ('orbital-cellulitis'), ('typhoid-perforation'), ('severe-hypernatremia'),
  ('acute-porphyria'), ('hypermagnesemia'), ('carcinoid-crisis'), ('hydrofluoric-acid'), ('paraquat-poisoning'), ('frostbite'),
  ('tubo-ovarian-abscess'), ('aflp'), ('urinary-retention'), ('infant-pertussis'), ('neonatal-hsv'), ('severe-neonatal-jaundice'),
  ('bacterial-tracheitis'), ('gastroenteritis-dehydration'), ('g6pd-hemolysis'), ('aplastic-crisis'), ('cytokine-release'), ('anticoagulant-bleed')
on conflict do nothing;

-- One finished case, met blind. A daily ceiling stands in for identifying anyone.
create or replace function public.sim_record_run(p_case text, p_steps text[], p_wrong text[], p_treated boolean, p_sure int, p_risk int)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from sim.runs where day = current_date) >= 20000 then raise exception 'full for today'; end if;
  if exists (select 1 from unnest(p_steps) s where s is null or s not in ('exam', 'bloods', 'key', 'support', 'wait', 'wrong', 'treat')) then raise exception 'unknown step'; end if;
  if exists (select 1 from unnest(p_wrong) w where not exists (select 1 from sim.cases c where c.id = w)) then raise exception 'unknown case'; end if;
  insert into sim.runs (case_id, steps, wrong, treated, sure, risk) values (p_case, p_steps, coalesce(p_wrong, '{}'), p_treated, p_sure, p_risk);
end $$;

-- What others did with this case. Says nothing until ten runs exist, so no single run can be read back.
create or replace function public.sim_case_summary(p_case text)
returns json language sql stable security definer set search_path = '' as $$
  select case when count(*) < 10 then null else json_build_object(
    'runs', count(*),
    'right_first', round(100.0 * count(*) filter (where treated and cardinality(wrong) = 0) / count(*)),
    'examined', round(100.0 * count(*) filter (where 'exam' = any (steps)) / count(*)),
    'guessed', round(100.0 * count(*) filter (where treated and sure < 50) / count(*)),
    'usual_wrong', (select w from sim.runs r2, unnest(r2.wrong) w where r2.case_id = p_case group by w having count(*) >= 3 order by count(*) desc, w limit 1)
  ) end from sim.runs where case_id = p_case
$$;

create or replace function public.sim_send_flag(p_case text, p_about text, p_who text, p_note text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from sim.flags where day = current_date) >= 300 then raise exception 'full for today'; end if;
  insert into sim.flags (case_id, about, who, note) values (p_case, p_about, p_who, btrim(p_note));
end $$;

-- The open dataset: every case with ten runs or more.
create or replace function public.sim_open_counts()
returns table (case_id text, runs bigint, right_first numeric, examined numeric, guessed numeric)
language sql stable security definer set search_path = '' as $$
  select r.case_id, count(*), round(100.0 * count(*) filter (where treated and cardinality(wrong) = 0) / count(*)),
    round(100.0 * count(*) filter (where 'exam' = any (steps)) / count(*)), round(100.0 * count(*) filter (where treated and sure < 50) / count(*))
  from sim.runs r group by r.case_id having count(*) >= 10 order by 3
$$;

revoke execute on function public.sim_record_run(text, text[], text[], boolean, int, int), public.sim_case_summary(text), public.sim_send_flag(text, text, text, text), public.sim_open_counts() from public;
do $$ begin if exists (select 1 from pg_roles where rolname = 'authenticated') then revoke execute on function public.sim_record_run(text, text[], text[], boolean, int, int), public.sim_case_summary(text), public.sim_send_flag(text, text, text, text), public.sim_open_counts() from authenticated; end if; end $$;
grant execute on function public.sim_record_run(text, text[], text[], boolean, int, int), public.sim_case_summary(text), public.sim_send_flag(text, text, text, text), public.sim_open_counts() to anon;
commit;
