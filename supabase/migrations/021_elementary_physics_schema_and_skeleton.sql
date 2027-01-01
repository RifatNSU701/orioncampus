-- OrionCampus Elementary Physics Schema Extension & Complete 21-Module / 84-Sub-Module Skeleton
-- Idempotent migration: safe to re-run (ADD COLUMN IF NOT EXISTS, CREATE TABLE IF NOT EXISTS,
-- DO block constraint replacement, ON CONFLICT ... DO UPDATE).
--
-- Leaves all existing courses (Computer Networking, Cybersecurity, Information System Analysis and Design)
-- untouched with grading_config = NULL so they remain 100% on the standard 45% / 20% / 35% model.
--
-- Elementary Physics Four-Tier Grading Model:
--   sub_module_exam : 15%
--   module_quiz     : 20%
--   phase_exam      : 30%
--   course_final    : 35%
--   Pass course >= 70% overall AND >= 60% on Course Final Exam.

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Extend public.courses and public.modules defensively
-- ---------------------------------------------------------------------------

alter table public.courses
  add column if not exists grading_config jsonb;

comment on column public.courses.grading_config is 'Optional per-course weighted grading model JSON. NULL defaults to the standard 45% / 20% / 35% three-tier model.';

alter table public.modules
  add column if not exists year_number int not null default 1;

-- ---------------------------------------------------------------------------
-- 2. Create public.sub_modules (4 structured sub-modules per module)
-- ---------------------------------------------------------------------------

create table if not exists public.sub_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  module_id uuid not null references public.modules(id) on delete cascade,
  order_index integer not null check (order_index >= 1),
  global_order integer not null check (global_order >= 1),
  slug text not null unique,
  code text not null,
  title text not null,
  summary text not null,
  content_markdown text not null default '',
  formulas_markdown text not null default '',
  real_life_example text not null default '',
  estimated_minutes integer not null default 20 check (estimated_minutes > 0),
  created_at timestamptz not null default now(),
  unique (module_id, order_index),
  unique (course_id, global_order)
);

comment on table public.sub_modules is 'Granular sub-module lessons belonging to a module (e.g., 1.1 through 21.4 in Elementary Physics).';

create index if not exists idx_sub_modules_course_global
  on public.sub_modules (course_id, global_order asc);

create index if not exists idx_sub_modules_module_order
  on public.sub_modules (module_id, order_index asc);

grant select on public.sub_modules to anon, authenticated;

alter table public.sub_modules enable row level security;

drop policy if exists "Anyone can view sub modules" on public.sub_modules;
create policy "Anyone can view sub modules"
  on public.sub_modules for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins have full access to sub modules" on public.sub_modules;
create policy "Admins have full access to sub modules"
  on public.sub_modules for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 3. Create public.sub_module_progress
-- ---------------------------------------------------------------------------

create table if not exists public.sub_module_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  module_id uuid not null references public.modules(id) on delete cascade,
  sub_module_id uuid not null references public.sub_modules(id) on delete cascade,
  completed boolean not null default true,
  completed_at timestamptz not null default now(),
  unique (user_id, sub_module_id)
);

comment on table public.sub_module_progress is 'Per-user completion records for granular sub-module lessons.';

create index if not exists idx_sub_module_progress_user_course
  on public.sub_module_progress (user_id, course_id);

create index if not exists idx_sub_module_progress_user_module
  on public.sub_module_progress (user_id, module_id);

revoke all on table public.sub_module_progress from public, anon, authenticated;
grant select, insert, update on public.sub_module_progress to authenticated;

alter table public.sub_module_progress enable row level security;

drop policy if exists "Users can view own sub module progress" on public.sub_module_progress;
create policy "Users can view own sub module progress"
  on public.sub_module_progress for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own sub module progress" on public.sub_module_progress;
create policy "Users can insert own sub module progress"
  on public.sub_module_progress for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own sub module progress" on public.sub_module_progress;
create policy "Users can update own sub module progress"
  on public.sub_module_progress for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Admins can view all sub module progress" on public.sub_module_progress;
create policy "Admins can view all sub module progress"
  on public.sub_module_progress for select
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- 4. Extend public.assessment_definitions for Four-Tier Assessments
-- ---------------------------------------------------------------------------

alter table public.assessment_definitions
  add column if not exists sub_module_id uuid references public.sub_modules(id) on delete cascade;

alter table public.assessment_definitions
  add column if not exists phase_number integer;

create index if not exists idx_assessment_definitions_sub_module_id
  on public.assessment_definitions (sub_module_id);

create index if not exists idx_assessment_definitions_course_phase
  on public.assessment_definitions (course_id, phase_number);

do $$
declare
  v_constraint_name text;
begin
  for v_constraint_name in
    select con.conname
    from pg_constraint con
    where con.conrelid = 'public.assessment_definitions'::regclass
      and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%assessment_type%'
  loop
    execute format(
      'alter table public.assessment_definitions drop constraint if exists %I',
      v_constraint_name
    );
  end loop;

  alter table public.assessment_definitions
    add constraint assessment_definitions_assessment_type_check
    check (
      assessment_type in (
        'module_exam',
        'lab_assessment',
        'course_final',
        'sub_module_exam',
        'module_quiz',
        'phase_exam'
      )
    );
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. Activate Physics Sector & Seed Elementary Physics Course
-- ---------------------------------------------------------------------------

insert into public.sectors (slug, title, subtitle, status, display_order)
values (
  'physics',
  'Physics',
  'Visual, structured foundations across mechanics, matter, waves, thermodynamics, electromagnetism, optics, modern physics, and astrophysics.',
  'active',
  4
)
on conflict (slug) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  status = excluded.status,
  display_order = excluded.display_order;

insert into public.courses (
  sector_id,
  slug,
  title,
  description,
  level_range,
  is_published,
  grading_config
)
select
  s.id,
  'elementary-physics',
  'Elementary Physics',
  'A structured 2-Phase, 21-Module, 84-Sub-Module visual physics curriculum guiding learners from foundational measurement, vectors, and Newtonian mechanics through matter, waves, gases, thermodynamics, electromagnetism, optics, modern physics, electronics, and astrophysics.',
  'Foundations to Applied Principles',
  true,
  '{"model":"physics_four_tier","pass_course_percent":70,"pass_exam_percent":60,"weights":{"sub_module_exam":15,"module_quiz":20,"phase_exam":30,"course_final":35}}'::jsonb
from public.sectors s
where s.slug = 'physics'
on conflict (slug) do update set
  sector_id = excluded.sector_id,
  title = excluded.title,
  description = excluded.description,
  level_range = excluded.level_range,
  is_published = excluded.is_published,
  grading_config = excluded.grading_config;

-- ---------------------------------------------------------------------------
-- 6. Seed 2 Phases & 21 Modules (M01-M21)
-- ---------------------------------------------------------------------------

insert into public.modules (
  course_id,
  year_number,
  phase_title,
  module_number,
  title,
  summary,
  estimated_minutes
)
select
  c.id,
  v.year_number,
  v.phase_title,
  v.module_number,
  v.title,
  v.summary,
  v.estimated_minutes
from public.courses c
cross join (
  values
    -- Phase 1: Classical Mechanics, Properties of Matter, Waves & Gases (M01-M10)
    (1, 'Phase 1: Classical Mechanics, Properties of Matter, Waves & Gases', 1, 'Physical World and Measurement', 'Build precision in scientific reasoning, SI units, dimensional checks, measuring instruments, and error analysis.', 80),
    (1, 'Phase 1: Classical Mechanics, Properties of Matter, Waves & Gases', 2, 'Vectors', 'Master vector geometry, resolution, dot and cross products, and introductory vector calculus operators.', 80),
    (1, 'Phase 1: Classical Mechanics, Properties of Matter, Waves & Gases', 3, 'Dynamics', 'Analyze motion with reference frames, kinematic equations, free fall, projectile paths, and circular motion.', 80),
    (1, 'Phase 1: Classical Mechanics, Properties of Matter, Waves & Gases', 4, 'Newtonian Mechanics', 'Connect force, inertia, impulse, momentum conservation, friction, road banking, and rotational dynamics.', 90),
    (1, 'Phase 1: Classical Mechanics, Properties of Matter, Waves & Gases', 5, 'Work, Energy and Power', 'Quantify mechanical work, kinetic and potential energy, conservation laws, power output, and efficiency.', 80),
    (1, 'Phase 1: Classical Mechanics, Properties of Matter, Waves & Gases', 6, 'Gravitation and Gravity', 'Explore universal gravitation, planetary orbits, altitude and depth variations in g, escape velocity, and satellites.', 80),
    (1, 'Phase 1: Classical Mechanics, Properties of Matter, Waves & Gases', 7, 'Structural Properties of Matter', 'Examine elasticity, stress-strain curves, surface tension, capillarity, viscosity, and Bernoulli fluid flow.', 85),
    (1, 'Phase 1: Classical Mechanics, Properties of Matter, Waves & Gases', 8, 'Periodic Motion', 'Study oscillatory behavior, simple harmonic motion equations, energy transfer, pendulums, and spring systems.', 80),
    (1, 'Phase 1: Classical Mechanics, Properties of Matter, Waves & Gases', 9, 'Waves', 'Understand progressive and standing waves, superposition, beats, resonance, sound intensity, and musical harmonics.', 85),
    (1, 'Phase 1: Classical Mechanics, Properties of Matter, Waves & Gases', 10, 'Ideal Gas and Kinetic Theory of Gases', 'Link macroscopic gas laws to molecular motion, RMS speed, degrees of freedom, mean free path, and humidity.', 85),

    -- Phase 2: Thermodynamics, Electromagnetism, Optics, Modern Physics & Astrophysics (M11-M21)
    (2, 'Phase 2: Thermodynamics, Electromagnetism, Optics, Modern Physics & Astrophysics', 11, 'Thermodynamics', 'Connect temperature, internal energy, thermodynamic processes, Carnot efficiency, heat engines, and entropy.', 90),
    (2, 'Phase 2: Thermodynamics, Electromagnetism, Optics, Modern Physics & Astrophysics', 12, 'Static Electricity', 'Analyze charge quantization, Coulomb force, electric fields, Gauss law, electric potential, and capacitors.', 90),
    (2, 'Phase 2: Thermodynamics, Electromagnetism, Optics, Modern Physics & Astrophysics', 13, 'Current Electricity', 'Apply Ohm law, resistor networks, shunts, EMF, Joule heating, Kirchhoff laws, and bridge circuits.', 90),
    (2, 'Phase 2: Thermodynamics, Electromagnetism, Optics, Modern Physics & Astrophysics', 14, 'Magnetic Effects of Current and Magnetism', 'Explore Lorentz forces, Biot-Savart and Ampere laws, solenoids, galvanometers, and magnetic materials.', 90),
    (2, 'Phase 2: Thermodynamics, Electromagnetism, Optics, Modern Physics & Astrophysics', 15, 'Electromagnetic Induction and Alternating Current', 'Study Faraday and Lenz laws, inductors, generators, transformers, power transmission, and RLC AC circuits.', 95),
    (2, 'Phase 2: Thermodynamics, Electromagnetism, Optics, Modern Physics & Astrophysics', 16, 'Geometrical Optics', 'Trace light rays through refraction, total internal reflection, prisms, thin lenses, microscopes, and telescopes.', 85),
    (2, 'Phase 2: Thermodynamics, Electromagnetism, Optics, Modern Physics & Astrophysics', 17, 'Physical Optics', 'Investigate wavefronts, Huygens principle, double-slit interference, diffraction gratings, and polarization.', 85),
    (2, 'Phase 2: Thermodynamics, Electromagnetism, Optics, Modern Physics & Astrophysics', 18, 'Modern Physics Foundations', 'Introduce special relativity, time dilation, mass-energy equivalence, photoelectric effect, and matter waves.', 95),
    (2, 'Phase 2: Thermodynamics, Electromagnetism, Optics, Modern Physics & Astrophysics', 19, 'Atomic Model and Nuclear Physics', 'Examine atomic models, hydrogen emission series, binding energy, radioactive decay, fission, and fusion.', 90),
    (2, 'Phase 2: Thermodynamics, Electromagnetism, Optics, Modern Physics & Astrophysics', 20, 'Semiconductor and Electronics', 'Understand energy bands, doping, p-n junction diodes, rectifiers, transistors, number systems, and logic gates.', 90),
    (2, 'Phase 2: Thermodynamics, Electromagnetism, Optics, Modern Physics & Astrophysics', 21, 'Astrophysics', 'Survey astronomical scales, stellar evolution, compact objects, galaxies, Hubble expansion, and modern cosmology.', 85)
) as v(year_number, phase_title, module_number, title, summary, estimated_minutes)
where c.slug = 'elementary-physics'
on conflict (course_id, module_number) do update set
  year_number = excluded.year_number,
  phase_title = excluded.phase_title,
  title = excluded.title,
  summary = excluded.summary,
  estimated_minutes = excluded.estimated_minutes;

-- ---------------------------------------------------------------------------
-- 7. Seed All 84 Sub-Modules (1.1 through 21.4)
-- ---------------------------------------------------------------------------

insert into public.sub_modules (
  course_id,
  module_id,
  order_index,
  global_order,
  slug,
  code,
  title,
  summary,
  estimated_minutes
)
select
  c.id,
  m.id,
  v.order_index,
  v.global_order,
  v.slug,
  v.code,
  v.title,
  v.summary,
  v.estimated_minutes
from public.courses c
join public.modules m on m.course_id = c.id
join (
  values
    -- Module 1: Physical World and Measurement
    (1, 1, 1, 'ep-1-1-scope-of-physics', '1.1', 'Scope of Physics, Scientific Method, Laws, Postulates & Theories', 'See how physics investigates matter, energy, and natural patterns using observation, hypotheses, postulates, laws, and testable theories.', 20),
    (1, 2, 2, 'ep-1-2-si-units-dimensional-analysis', '1.2', 'Fundamental & Derived Quantities, SI Units and Dimensional Analysis', 'Distinguish base and derived quantities, work fluently with SI units, and verify equation consistency through dimensional analysis.', 20),
    (1, 3, 3, 'ep-1-3-measurement-instruments', '1.3', 'Measurement Instruments: Vernier Calipers, Screw Gauge & Spherometer', 'Read least counts, zero errors, and high-precision lengths, diameters, and curvature radii using laboratory measuring instruments.', 20),
    (1, 4, 4, 'ep-1-4-errors-accuracy-significant-figures', '1.4', 'Errors in Measurement, Accuracy, Precision & Significant Figures', 'Separate random and systematic errors, compute percentage uncertainty, distinguish accuracy from precision, and round with significant figures.', 20),

    -- Module 2: Vectors
    (2, 1, 5, 'ep-2-1-scalar-vector-types', '2.1', 'Scalar & Vector Quantities, Representation and Types of Vectors', 'Classify physical quantities by magnitude and direction, draw geometric vectors, and recognize null, unit, equal, and collinear vectors.', 20),
    (2, 2, 6, 'ep-2-2-vector-addition-parallelogram-resolution', '2.2', 'Vector Addition, Subtraction, Parallelogram Law & Resolution', 'Combine and subtract vectors using triangle and parallelogram laws and resolve any vector cleanly into perpendicular components.', 20),
    (2, 3, 7, 'ep-2-3-unit-vectors-dot-cross-product', '2.3', 'Cartesian Unit Vectors, Dot Product & Cross Product', 'Express 3D vectors with i, j, k unit vectors and compute scalar dot products and vector cross products with geometric meaning.', 20),
    (2, 4, 8, 'ep-2-4-vector-calculus-operators', '2.4', 'Vector Calculus: Differentiation, Integration, Gradient, Divergence & Curl', 'Differentiate and integrate vector functions and build visual intuition for gradient, divergence, and curl in physical fields.', 20),

    -- Module 3: Dynamics
    (3, 1, 9, 'ep-3-1-reference-frames-motion-graphs', '3.1', 'Reference Frames, Displacement, Velocity, Acceleration & Motion Graphs', 'Choose reference frames, contrast distance with displacement, and extract velocity and acceleration directly from position-time and velocity-time graphs.', 20),
    (3, 2, 10, 'ep-3-2-uniform-acceleration-free-fall', '3.2', 'Equations of Uniformly Accelerated Motion & Free-Falling Bodies', 'Derive and apply the core kinematic equations to linear motion, stopping distances, and vertical motion under uniform gravity.', 20),
    (3, 3, 11, 'ep-3-3-projectile-motion', '3.3', 'Projectile Motion: Trajectory, Time of Flight, Maximum Height & Range', 'Decompose two-dimensional flight into horizontal and vertical motions to compute trajectory shape, hang time, peak height, and horizontal range.', 20),
    (3, 4, 12, 'ep-3-4-uniform-circular-motion', '3.4', 'Uniform Circular Motion, Angular Kinematics & Centripetal Acceleration', 'Link angular displacement, angular velocity, and period to tangential speed and inward centripetal acceleration around curved paths.', 20),

    -- Module 4: Newtonian Mechanics
    (4, 1, 13, 'ep-4-1-newtons-laws-force-impulse', '4.1', 'Newton''s Laws of Motion, Force, Inertia, Impulse & Applications', 'Apply all three laws of motion, free-body diagrams, net force, and impulse-momentum reasoning to everyday mechanical interactions.', 22),
    (4, 2, 14, 'ep-4-2-momentum-conservation-collisions', '4.2', 'Conservation of Linear Momentum & Elastic / Inelastic Collisions', 'Analyze isolated systems, recoil events, and head-on elastic or inelastic collisions using total momentum and energy balance.', 22),
    (4, 3, 15, 'ep-4-3-friction-banking-circular-dynamics', '4.3', 'Friction, Banking of Roads & Circular Dynamics', 'Calculate static and kinetic friction, limiting angles, safe cornering speeds, and banked roadway geometry with free-body forces.', 23),
    (4, 4, 16, 'ep-4-4-rotational-dynamics-inertia-torque', '4.4', 'Rotational Dynamics: Moment of Inertia, Torque, Angular Momentum & Axes Theorems', 'Model spinning rigid bodies using torque, moment of inertia, parallel and perpendicular axis theorems, and angular momentum conservation.', 23),

    -- Module 5: Work, Energy and Power
    (5, 1, 17, 'ep-5-1-work-constant-variable-forces', '5.1', 'Work Done by Constant and Variable Forces', 'Evaluate mechanical work using dot products for constant forces and area under force-displacement graphs or integrals for variable forces.', 20),
    (5, 2, 18, 'ep-5-2-kinetic-potential-work-energy-theorem', '5.2', 'Kinetic Energy, Work-Energy Theorem & Potential Energy', 'Relate net work directly to changes in kinetic energy and compute gravitational and elastic spring potential energy changes.', 20),
    (5, 3, 19, 'ep-5-3-conservative-forces-mechanical-energy', '5.3', 'Conservative & Non-Conservative Forces and Conservation of Mechanical Energy', 'Distinguish path-independent forces from dissipative forces and track mechanical energy balance when friction is absent or present.', 20),
    (5, 4, 20, 'ep-5-4-power-efficiency-applications', '5.4', 'Power, Efficiency & Practical Applications', 'Measure rate of energy transfer, instantaneous power as force dotted with velocity, and real-world mechanical efficiency ratios.', 20),

    -- Module 6: Gravitation and Gravity
    (6, 1, 21, 'ep-6-1-universal-gravitation-keplers-laws', '6.1', 'Newton''s Law of Universal Gravitation & Kepler''s Laws of Planetary Motion', 'Connect inverse-square gravitational attraction to elliptical planetary orbits, equal areas in equal times, and orbital period scaling.', 20),
    (6, 2, 22, 'ep-6-2-variation-of-gravity', '6.2', 'Acceleration Due to Gravity and Its Variation with Altitude, Depth & Rotation', 'Calculate how local gravitational acceleration changes above Earth''s surface, beneath the ground, with latitude, and due to planetary spin.', 20),
    (6, 3, 23, 'ep-6-3-gravitational-field-potential', '6.3', 'Gravitational Field Intensity and Gravitational Potential', 'Visualize gravitational fields around massive bodies and compute potential energy per unit mass for radial and multi-body layouts.', 20),
    (6, 4, 24, 'ep-6-4-escape-orbital-velocity-satellites', '6.4', 'Escape Velocity, Orbital Velocity & Artificial Satellites', 'Derive circular orbit speed, escape speed, orbital periods, geostationary altitude, and energy states of artificial satellites.', 20),

    -- Module 7: Structural Properties of Matter
    (7, 1, 25, 'ep-7-1-intermolecular-forces-elasticity-hookes-law', '7.1', 'Intermolecular Forces, Elasticity, Stress, Strain & Hooke''s Law', 'Explain how atomic bonds resist deformation and relate tensile, compressive, and shear stress to strain within the elastic limit.', 21),
    (7, 2, 26, 'ep-7-2-moduli-of-elasticity-poissons-ratio', '7.2', 'Moduli of Elasticity, Poisson''s Ratio & Elastic Potential Energy', 'Calculate Young''s, bulk, and shear moduli, lateral contraction ratios, and strain energy stored inside stretched materials.', 21),
    (7, 3, 27, 'ep-7-3-surface-tension-angle-of-contact-capillarity', '7.3', 'Surface Tension, Surface Energy, Angle of Contact & Capillarity', 'Connect molecular cohesion to liquid surface energy, droplet excess pressure, wetting angles, and rise or depression in capillary tubes.', 21),
    (7, 4, 28, 'ep-7-4-viscosity-stokes-bernoulli', '7.4', 'Fluid Dynamics: Viscosity, Stokes'' Law, Terminal Velocity & Bernoulli''s Principle', 'Analyze viscous drag on falling spheres, terminal speed, streamline continuity, and pressure-velocity trade-offs in moving fluids.', 22),

    -- Module 8: Periodic Motion
    (8, 1, 29, 'ep-8-1-periodic-oscillatory-shm-characteristics', '8.1', 'Periodic & Oscillatory Motion and Characteristics of Simple Harmonic Motion', 'Recognize repeating motion, define amplitude, period, frequency, and phase, and verify the restoring-force rule behind SHM.', 20),
    (8, 2, 30, 'ep-8-2-differential-equation-shm', '8.2', 'Differential Equation of SHM, Displacement, Velocity & Acceleration', 'Formulate the governing differential equation of SHM and compute position, velocity, and acceleration at any phase angle.', 20),
    (8, 3, 31, 'ep-8-3-energy-in-shm', '8.3', 'Energy in Simple Harmonic Motion', 'Track continuous conversion between kinetic and potential energy in an ideal oscillator while total mechanical energy stays constant.', 20),
    (8, 4, 32, 'ep-8-4-pendulum-spring-mass-systems', '8.4', 'Simple Pendulum, Spring-Mass Systems & Practical Applications', 'Determine oscillation periods for simple pendulums and series/parallel spring systems, including timekeeping and gravity checks.', 20),

    -- Module 9: Waves
    (9, 1, 33, 'ep-9-1-mechanical-waves-progressive-equation', '9.1', 'Mechanical Waves, Transverse & Longitudinal Waves and Progressive Wave Equation', 'Compare particle displacement directions, relate speed to wavelength and frequency, and interpret progressive sinusoidal wave equations.', 21),
    (9, 2, 34, 'ep-9-2-superposition-stationary-waves', '9.2', 'Superposition of Waves, Stationary Waves & Nodes/Antinodes', 'Add overlapping wave pulses, form standing wave patterns via reflection, and locate fixed nodes and maximum-amplitude antinodes.', 21),
    (9, 3, 35, 'ep-9-3-beats-forced-vibrations-resonance', '9.3', 'Beats, Free & Forced Vibrations and Resonance', 'Calculate beat frequency from close tones and understand how driving frequencies amplify natural oscillations during resonance.', 21),
    (9, 4, 36, 'ep-9-4-sound-intensity-decibel-harmonics', '9.4', 'Sound Intensity, Decibel Scale, Musical Harmonics, Vibrating Strings & Organ Pipes', 'Measure acoustic intensity on the logarithmic decibel scale and compute fundamental frequencies and overtones in strings and air columns.', 22),

    -- Module 10: Ideal Gas and Kinetic Theory of Gases
    (10, 1, 37, 'ep-10-1-gas-laws-ideal-gas-equation', '10.1', 'Gas Laws and the Ideal Gas Equation', 'Unify Boyle''s, Charles''s, and Gay-Lussac''s relationships into the ideal gas equation connecting pressure, volume, moles, and Kelvin temperature.', 21),
    (10, 2, 38, 'ep-10-2-kinetic-theory-pressure-rms-velocity', '10.2', 'Kinetic Theory of Gases, Pressure Equation & RMS Velocity', 'Derive gas pressure from molecular collisions and calculate average translational kinetic energy and root-mean-square speed.', 21),
    (10, 3, 39, 'ep-10-3-degrees-of-freedom-equipartition-mean-free-path', '10.3', 'Degrees of Freedom, Equipartition of Energy & Mean Free Path', 'Distribute thermal energy across monatomic and diatomic molecular motions and estimate average collision spacing inside a gas.', 21),
    (10, 4, 40, 'ep-10-4-saturated-vapor-dew-point-humidity', '10.4', 'Saturated Vapor, Dew Point, Relative Humidity & Hygrometry', 'Explain evaporation equilibrium, condensation at the dew point, relative humidity calculations, and wet-dry bulb hygrometry.', 22),

    -- Module 11: Thermodynamics
    (11, 1, 41, 'ep-11-1-thermal-equilibrium-zeroth-law-thermometry', '11.1', 'Thermal Equilibrium, Zeroth Law, Thermometry & Temperature Scales', 'Define temperature through the Zeroth Law, convert between Celsius, Fahrenheit, and Kelvin scales, and compare thermometric properties.', 22),
    (11, 2, 42, 'ep-11-2-first-law-internal-energy-specific-heats', '11.2', 'First Law of Thermodynamics, Internal Energy & Specific Heats', 'Apply energy conservation across heat input, internal energy change, and expansion work, connecting Cp and Cv via Mayer''s relation.', 22),
    (11, 3, 43, 'ep-11-3-thermodynamic-processes', '11.3', 'Thermodynamic Processes: Isothermal, Adiabatic, Isobaric & Isochoric', 'Compare pressure-volume paths, state equations, work formulas, and heat exchange across all four fundamental thermodynamic processes.', 23),
    (11, 4, 44, 'ep-11-4-second-law-carnot-entropy', '11.4', 'Second Law of Thermodynamics, Carnot Cycle, Heat Engines, Refrigerators & Entropy', 'Evaluate maximum engine efficiency, refrigerator coefficients of performance, reversibility, and entropy changes during heat transfer.', 23),

    -- Module 12: Static Electricity
    (12, 1, 45, 'ep-12-1-electric-charge-induction-coulombs-law', '12.1', 'Electric Charge, Quantization, Induction & Coulomb''s Law', 'Explore charge conservation, discrete electron charge, electrostatic induction, and inverse-square forces between point charges.', 22),
    (12, 2, 46, 'ep-12-2-electric-field-dipole-gauss-law', '12.2', 'Electric Field Intensity, Field Lines, Electric Dipole & Gauss''s Law', 'Map electric field intensity, analyze dipole torque in uniform fields, and exploit symmetry with Gauss''s law to find enclosed flux and fields.', 22),
    (12, 3, 47, 'ep-12-3-electric-potential-equipotential-ev', '12.3', 'Electric Potential, Potential Difference, Equipotential Surfaces & Electron-Volt', 'Compute electrostatic potential from work per charge, inspect equipotential geometry, and convert atomic energies using electron-volts.', 23),
    (12, 4, 48, 'ep-12-4-capacitors-dielectrics-stored-energy', '12.4', 'Capacitors, Parallel-Plate Capacitance, Dielectrics, Combinations & Stored Energy', 'Calculate parallel-plate capacitance, dielectric effects, equivalent series/parallel networks, and electrostatic energy stored in fields.', 23),

    -- Module 13: Current Electricity
    (13, 1, 49, 'ep-13-1-current-drift-velocity-ohms-law', '13.1', 'Electric Current, Drift Velocity, Ohm''s Law, Resistance & Temperature Dependence', 'Relate macroscopic current to charge-carrier drift velocity, apply Ohm''s law, and track how resistivity shifts with temperature.', 22),
    (13, 2, 50, 'ep-13-2-resistor-networks-ammeter-voltmeter', '13.2', 'Series & Parallel Resistor Networks, Shunt, Ammeter & Voltmeter Conversion', 'Simplify multi-resistor circuits and design practical shunts and multipliers to convert a galvanometer into an ammeter or voltmeter.', 22),
    (13, 3, 51, 'ep-13-3-emf-internal-resistance-joule-heating', '13.3', 'EMF, Internal Resistance, Grouping of Cells & Joule''s Law of Heating', 'Distinguish open-circuit EMF from terminal voltage, arrange cells for optimal current, and calculate resistive heating power and energy.', 23),
    (13, 4, 52, 'ep-13-4-kirchhoff-wheatstone-potentiometer', '13.4', 'Kirchhoff''s Laws, Wheatstone Bridge, Meter Bridge & Potentiometer', 'Solve multi-loop networks systematically using junction and loop rules and measure unknown resistance or EMF via balanced bridges.', 23),

    -- Module 14: Magnetic Effects of Current and Magnetism
    (14, 1, 53, 'ep-14-1-magnetic-field-lorentz-hall-effect', '14.1', 'Magnetic Field, Lorentz Force, Force on Conductors & Hall Effect', 'Compute magnetic forces on moving charges and current-carrying wires and use the Hall voltage to identify carrier type and density.', 22),
    (14, 2, 54, 'ep-14-2-biot-savart-ampere-solenoids', '14.2', 'Biot-Savart Law, Ampere''s Circuital Law, Solenoids & Toroids', 'Determine magnetic field intensity around straight conductors, circular coils, long solenoids, and toroidal windings.', 22),
    (14, 3, 55, 'ep-14-3-parallel-currents-torque-galvanometer', '14.3', 'Force Between Parallel Currents, Torque on a Current Loop & Moving-Coil Galvanometer', 'Derive forces linking parallel wires, compute magnetic dipole torque, and explain how radial fields make galvanometers linear.', 23),
    (14, 4, 56, 'ep-14-4-terrestrial-magnetism-magnetic-materials', '14.4', 'Terrestrial Magnetism and Magnetic Materials', 'Describe Earth''s declination, dip angle, and horizontal field component alongside diamagnetic, paramagnetic, and ferromagnetic responses.', 23),

    -- Module 15: Electromagnetic Induction and Alternating Current
    (15, 1, 57, 'ep-15-1-magnetic-flux-faraday-lenz', '15.1', 'Magnetic Flux, Faraday''s Laws of Induction & Lenz''s Law', 'Calculate magnetic flux linkage, predict induced EMF from flux change rates, and determine opposing current directions with Lenz''s law.', 23),
    (15, 2, 58, 'ep-15-2-self-mutual-induction-eddy-currents', '15.2', 'Self-Induction, Mutual Induction, Inductor Energy & Eddy Currents', 'Model coil inductance, energy stored inside magnetic fields, transformer coupling, and damping or heating caused by eddy currents.', 24),
    (15, 3, 59, 'ep-15-3-ac-generators-transformers-transmission', '15.3', 'AC Generators, Transformers & Electric Power Transmission', 'Trace sinusoidal voltage generation, step-up and step-down turns ratios, efficiency losses, and high-voltage grid transmission.', 24),
    (15, 4, 60, 'ep-15-4-alternating-current-rms-rlc-circuits', '15.4', 'Alternating Current: Peak, Average & RMS Values, Phase & RLC Circuits', 'Compute RMS values, inductive and capacitive reactance, impedance, phase shift, power factor, and electrical resonance in RLC loops.', 24),

    -- Module 16: Geometrical Optics
    (16, 1, 61, 'ep-16-1-refraction-snell-tir-optical-fibers', '16.1', 'Refraction of Light, Snell''s Law, Total Internal Reflection & Optical Fibers', 'Predict bending at optical interfaces, compute critical angles, and explain signal guiding inside step-index optical fibers.', 21),
    (16, 2, 62, 'ep-16-2-prism-refraction-deviation-dispersion', '16.2', 'Refraction Through a Prism, Minimum Deviation & Dispersion', 'Trace rays through triangular prisms, find refractive index at minimum deviation, and explain color splitting and angular dispersion.', 21),
    (16, 3, 63, 'ep-16-3-thin-lenses-lens-maker-power', '16.3', 'Thin Lenses, Lens Maker''s Formula, Lens Combinations & Power of a Lens', 'Locate real and virtual images, apply the lens maker''s equation, combine thin lenses in contact, and measure focal power in diopters.', 21),
    (16, 4, 64, 'ep-16-4-optical-instruments-microscope-telescope', '16.4', 'Optical Instruments: Simple Microscope, Compound Microscope & Astronomical Telescope', 'Calculate angular magnification, tube length, and image orientation for magnifying glasses, microscopes, and refracting telescopes.', 22),

    -- Module 17: Physical Optics
    (17, 1, 65, 'ep-17-1-electromagnetic-spectrum-huygens-principle', '17.1', 'Electromagnetic Spectrum, Wavefront & Huygens'' Principle', 'Survey electromagnetic wavelength bands and reconstruct reflection and refraction using secondary wavelets along advancing wavefronts.', 21),
    (17, 2, 66, 'ep-17-2-interference-youngs-double-slit', '17.2', 'Interference of Light & Young''s Double-Slit Experiment', 'Predict constructive and destructive phase differences, fringe spacing, and optical path shifts from coherent double-slit sources.', 21),
    (17, 3, 67, 'ep-17-3-diffraction-single-slit-grating', '17.3', 'Diffraction of Light: Single-Slit Diffraction & Diffraction Grating', 'Explain wave bending past apertures, locate single-slit minima, and calculate spectral order angles with multi-slit diffraction gratings.', 21),
    (17, 4, 68, 'ep-17-4-polarization-brewster-malus', '17.4', 'Polarization of Light, Brewster''s Law, Malus''s Law & Polaroids', 'Distinguish transverse light orientation states, find polarizing reflection angles, and compute transmitted intensity through analyzers.', 22),

    -- Module 18: Modern Physics Foundations
    (18, 1, 69, 'ep-18-1-inertial-frames-michelson-morley-relativity', '18.1', 'Inertial Frames, Michelson-Morley Experiment & Postulates of Special Relativity', 'Understand why ether detection failed and examine the two foundational postulates governing inertial observers and the speed of light.', 23),
    (18, 2, 70, 'ep-18-2-lorentz-time-dilation-mass-energy', '18.2', 'Lorentz Transformations: Time Dilation, Length Contraction, Relativistic Mass & Mass-Energy Equivalence', 'Apply the Lorentz factor to moving clocks, contracted lengths, relativistic momentum, and total mass-energy equivalence.', 24),
    (18, 3, 71, 'ep-18-3-blackbody-planck-photoelectric-effect', '18.3', 'Blackbody Radiation, Planck''s Quantum Hypothesis & Photoelectric Effect', 'See how quantized photon energy resolves blackbody puzzles and governs threshold frequency, work function, and stopping potential.', 24),
    (18, 4, 72, 'ep-18-4-compton-xrays-de-broglie-uncertainty', '18.4', 'Compton Effect, X-Rays, de Broglie Matter Waves & Uncertainty Principle', 'Compute photon scattering shifts, X-ray cutoff wavelengths, matter wavelengths for particles, and position-momentum uncertainty bounds.', 24),

    -- Module 19: Atomic Model and Nuclear Physics
    (19, 1, 73, 'ep-19-1-atomic-models-bohr', '19.1', 'Thomson & Rutherford Models and Bohr''s Atomic Model', 'Trace atomic model refinements from plum pudding and nuclear scattering to Bohr''s quantized orbital radii and energy levels.', 22),
    (19, 2, 74, 'ep-19-2-hydrogen-emission-spectrum', '19.2', 'Hydrogen Emission Spectrum: Lyman, Balmer, Paschen, Brackett & Pfund Series', 'Use the Rydberg formula to classify electron transitions and wavelengths across ultraviolet, visible, and infrared spectral series.', 22),
    (19, 3, 75, 'ep-19-3-nuclear-structure-binding-energy-decay', '19.3', 'Nuclear Structure, Mass Defect, Binding Energy, Radioactive Decay & Half-Life', 'Calculate binding energy per nucleon, interpret alpha/beta/gamma decay modes, and solve exponential decay and half-life problems.', 23),
    (19, 4, 76, 'ep-19-4-nuclear-fission-fusion-reactors', '19.4', 'Nuclear Reactions, Nuclear Fission, Nuclear Fusion & Nuclear Reactors', 'Balance nuclear reaction equations, compare energy release in fission versus fusion, and trace core control components in reactors.', 23),

    -- Module 20: Semiconductor and Electronics
    (20, 1, 77, 'ep-20-1-energy-bands-intrinsic-extrinsic', '20.1', 'Energy Bands in Solids, Intrinsic & Extrinsic Semiconductors', 'Contrast conductors, insulators, and semiconductors using band gaps and examine how donor and acceptor doping shape conductivity.', 22),
    (20, 2, 78, 'ep-20-2-pn-junction-diode-rectification', '20.2', 'p-n Junction Diode, Biasing Characteristics & Rectification', 'Trace depletion-zone behavior under forward and reverse bias and convert AC signals to DC using half-wave and full-wave rectifiers.', 22),
    (20, 3, 79, 'ep-20-3-bjt-transistors-amplifier-switch', '20.3', 'Bipolar Junction Transistors and Amplifier / Switch Operation', 'Relate emitter, base, and collector currents through alpha and beta gain and use transistors as digital switches or linear amplifiers.', 23),
    (20, 4, 80, 'ep-20-4-number-systems-digital-logic-gates', '20.4', 'Number Systems and Digital Logic Gates', 'Convert between binary, decimal, and hexadecimal values and build truth tables for AND, OR, NOT, NAND, NOR, and XOR logic gates.', 23),

    -- Module 21: Astrophysics
    (21, 1, 81, 'ep-21-1-astronomical-scales-telescopes', '21.1', 'Astronomical Scales, Telescopes & Celestial Observation', 'Measure cosmic distances in AU, light-years, and parsecs and compare optical, radio, and space-based observational telescopes.', 21),
    (21, 2, 82, 'ep-21-2-stellar-evolution-compact-objects', '21.2', 'Stellar Evolution: Main Sequence, Red Giants, White Dwarfs, Neutron Stars & Black Holes', 'Follow a star''s life cycle by mass from protostar fusion through giant phases to compact remnants and event horizons.', 21),
    (21, 3, 83, 'ep-21-3-galaxies-hubbles-law-expansion', '21.3', 'Galaxies, Hubble''s Law & Expansion of the Universe', 'Classify galaxy structures, connect cosmological redshift to recession speed, and interpret Hubble''s constant and expansion age.', 21),
    (21, 4, 84, 'ep-21-4-big-bang-cmb-dark-matter-energy', '21.4', 'Big Bang Cosmology, Cosmic Microwave Background, Dark Matter & Dark Energy', 'Evaluate observational pillars of Big Bang cosmology, thermal relic radiation, galactic rotation curves, and accelerated expansion.', 22)
) as v(module_number, order_index, global_order, slug, code, title, summary, estimated_minutes)
  on m.module_number = v.module_number
where c.slug = 'elementary-physics'
on conflict (slug) do update set
  course_id = excluded.course_id,
  module_id = excluded.module_id,
  order_index = excluded.order_index,
  global_order = excluded.global_order,
  code = excluded.code,
  title = excluded.title,
  summary = excluded.summary,
  estimated_minutes = excluded.estimated_minutes;

-- ---------------------------------------------------------------------------
-- 8. Seed Course Final Exam Metadata in public.exams
-- ---------------------------------------------------------------------------

insert into public.exams (
  course_id,
  slug,
  title,
  exam_type,
  class_number,
  sequence_order,
  min_module_completion_pct,
  pass_score_pct,
  question_count,
  time_limit_minutes,
  unlocks_certificate
)
select
  c.id,
  'elementary-physics-course-final',
  'Elementary Physics Course Final Exam',
  'course_final',
  null,
  1,
  80,
  60,
  35,
  60,
  true
from public.courses c
where c.slug = 'elementary-physics'
on conflict (slug) do update set
  course_id = excluded.course_id,
  title = excluded.title,
  exam_type = excluded.exam_type,
  class_number = excluded.class_number,
  sequence_order = excluded.sequence_order,
  min_module_completion_pct = excluded.min_module_completion_pct,
  pass_score_pct = excluded.pass_score_pct,
  question_count = excluded.question_count,
  time_limit_minutes = excluded.time_limit_minutes,
  unlocks_certificate = excluded.unlocks_certificate;

commit;
