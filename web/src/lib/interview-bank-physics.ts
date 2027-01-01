import type { InterviewQuestion } from "./interview-bank";

export const PHYSICS_INTERVIEW_BANK: InterviewQuestion[] = [
  // =========================================================================
  // Domain 1: Classical Mechanics & Waves (14 Q&As)
  // =========================================================================
  {
    id: "phy-mw-01",
    sector: "physics",
    role: "physics-mechanics-waves",
    difficulty: "Foundational",
    question:
      "How do you tell the difference between accuracy and precision in a lab experiment, and how does dimensional analysis catch equation errors?",
    modelAnswer:
      "Accuracy measures how close readings sit to the true accepted value, driven down mostly by systematic errors such as zero error on a Vernier caliper. Precision measures how tightly repeated readings cluster together, governed by random error and instrument least count. Dimensional analysis compares the powers of M, L, and T on both sides of any physical equation: inconsistent dimensions immediately prove the formula is wrong.",
    keyTalkingPoints: [
      "Systematic error shifts accuracy; random error widens scatter",
      "Least count controls instrument precision (0.01 cm Vernier, 0.001 cm screw gauge)",
      "Dimensionally correct equations can still miss dimensionless constants like 1/2 or 2 pi",
    ],
    deepDive:
      "Check kinetic energy: `[1/2 m v^2] = M (L T^-1)^2 = M L^2 T^-2`, matching work `[F d] = (M L T^-2) L` exactly.",
    followUpTrap:
      "Follow-up: Can an experiment be very precise yet inaccurate? Answer: Yes—a miscalibrated scale with a +2 g zero error gives tightly clustered wrong readings.",
    relatedLessonSlug: "ep-m01-overview",
  },
  {
    id: "phy-mw-02",
    sector: "physics",
    role: "physics-mechanics-waves",
    difficulty: "Foundational",
    question:
      "When crossing a river in a boat, why do the shortest-time path and the shortest-distance (zero-drift) path require different headings?",
    modelAnswer:
      "Crossing time depends solely on the velocity component perpendicular to the banks: `t = W / (v_b sin theta)`. Maximizing `sin theta = 1` sets `theta = 90 deg` (aiming straight across) for minimum time, though the current carries the boat downstream. Achieving zero drift cancels the horizontal current component (`v_b cos theta + v_r = 0`), forcing the boat to angle upstream at `theta = arccos(-v_r / v_b)`, which reduces the perpendicular crossing speed and lengthens crossing time.",
    keyTalkingPoints: [
      "Perpendicular speed alone determines crossing time",
      "Zero drift is only possible when boat speed exceeds river speed (v_b > v_r)",
      "Resultant velocity combines boat and current vectors via the parallelogram law",
    ],
    deepDive:
      "For `W = 100 m`, `v_b = 5 m/s`, `v_r = 3 m/s`: min time is `100 / 5 = 20 s` (60 m drift), whereas zero drift requires aiming upstream so `v_y = 4 m/s`, taking `25 s`.",
    followUpTrap:
      "Follow-up: What happens if river speed exceeds boat speed? Answer: Zero drift becomes impossible; you can only minimize downstream drift.",
    relatedLessonSlug: "ep-m02-overview",
  },
  {
    id: "phy-mw-03",
    sector: "physics",
    role: "physics-mechanics-waves",
    difficulty: "Foundational",
    question:
      "Explain why pushing a lawn roller feels heavier than pulling it at the same angle to the horizontal.",
    modelAnswer:
      "Resolving the applied force `F` gives horizontal motion component `F cos theta` in both cases, but opposite vertical components. When pushing down at angle `theta`, `F sin theta` presses into the ground, raising normal force to `N = mg + F sin theta` and increasing friction `mu_k N`. When pulling upward, `F sin theta` lifts part of the weight, dropping `N = mg - F sin theta` and reducing friction.",
    keyTalkingPoints: [
      "Horizontal driving force F cos theta stays identical",
      "Pushing increases normal force and kinetic friction",
      "Pulling decreases apparent weight and friction drag",
    ],
    deepDive:
      "Difference in normal reaction between pushing and pulling at equal `F` and `theta` equals `2 F sin theta`.",
    followUpTrap:
      "Follow-up: Does pulling change the roller's true mass or gravitational weight `mg`? Answer: No—it changes only the upward normal reaction `N` from the ground.",
    relatedLessonSlug: "ep-m02-overview",
  },
  {
    id: "phy-mw-04",
    sector: "physics",
    role: "physics-mechanics-waves",
    difficulty: "Intermediate",
    question:
      "At the highest point of a projectile's flight, are its velocity and acceleration both zero? Also explain why two complementary launch angles share the same horizontal range.",
    modelAnswer:
      "At the apex, only vertical velocity `v_y` vanishes; horizontal velocity `v_x = v_0 cos theta` remains constant (ignoring air drag), and gravitational acceleration `g` still points straight downward. Range obeys `R = v_0^2 sin(2 theta) / g`. Because `sin(2(90 deg - theta)) = sin(180 deg - 2 theta) = sin(2 theta)`, angles such as 30 deg and 60 deg land at identical distances—one high and long-hanging, the other low and fast.",
    keyTalkingPoints: [
      "v_x stays constant; v_y reverses sign smoothly through zero",
      "Acceleration equals -g downward throughout the entire arc",
      "Maximum level-ground range peaks at theta = 45 deg",
    ],
    deepDive:
      "Remember `R = 4 H / tan theta`: when `H = R`, launch angle satisfies `tan theta = 4` (`theta = 76 deg`).",
    followUpTrap:
      "Follow-up: Between 30 deg and 60 deg at the same speed, which stays airborne longer? Answer: 60 deg, because flight time `T = 2 v_0 sin theta / g` grows with `sin theta`.",
    relatedLessonSlug: "ep-m03-overview",
  },
  {
    id: "phy-mw-05",
    sector: "physics",
    role: "physics-mechanics-waves",
    difficulty: "Intermediate",
    question:
      "Why are high-speed highway curves and velodrome tracks banked inward, and how do you compute the ideal friction-free banking angle?",
    modelAnswer:
      "Banking tilts the road surface so the perpendicular normal force `N` gains an inward horizontal component `N sin theta` that supplies the required centripetal force `m v^2 / r`, while `N cos theta` supports weight `mg`. Dividing both equations cancels mass and yields `tan theta = v^2 / (r g)`. At that exact design speed, a vehicle holds the turn safely without relying on tire friction.",
    keyTalkingPoints: [
      "Mass cancels out, so trucks and compact cars share the same ideal angle",
      "Horizontal N sin theta supplies centripetal acceleration v^2 / r",
      "Real roads combine banking with static friction to allow a safe speed band",
    ],
    deepDive:
      "For `v = 20 m/s` and `r = 80 m`, `tan theta = 400 / (80 * 9.81) = 0.51`, giving `theta = 27 deg`.",
    followUpTrap:
      "Follow-up: On a frictionless banked curve, what happens if you drive slower than the design speed? Answer: Gravity pulls you slightly inward down the slope because `N sin theta` exceeds `m v^2 / r`.",
    relatedLessonSlug: "ep-m04-overview",
  },
  {
    id: "phy-mw-06",
    sector: "physics",
    role: "physics-mechanics-waves",
    difficulty: "Intermediate",
    question:
      "How do car airbags and crumple zones lower passenger injury force during a crash using the impulse-momentum theorem?",
    modelAnswer:
      "Regardless of safety gear, stopping a passenger from speed `v` to zero demands the exact same impulse `J = Delta p = m v = F_avg Delta t`. Airbags and deformable bumpers stretch the stopping duration `Delta t` by several times. Because `F_avg = Delta p / Delta t`, doubling or quadrupling `Delta t` slashes peak impact force proportionally while absorbing kinetic energy safely.",
    keyTalkingPoints: [
      "Total momentum change m v stays fixed in both cases",
      "Longer collision duration lowers peak force dramatically",
      "Crumple zones absorb crash energy plastically instead of rebounding",
    ],
    deepDive:
      "Dropping peak force from 30,000 N (0.04 s) to 6,000 N (0.20 s) keeps impulse identical (1,200 N s) while sparing bone and organ trauma.",
    followUpTrap:
      "Follow-up: Why does catching a hard ball with soft yielding hands hurt less? Answer: Pulling hands back lengthens `Delta t` and cuts `F_avg`.",
    relatedLessonSlug: "ep-m04-overview",
  },
  {
    id: "phy-mw-07",
    sector: "physics",
    role: "physics-mechanics-waves",
    difficulty: "Scenario",
    question:
      "When computing the pump power needed to empty a half-filled cylindrical well of depth H and water depth h, why must you lift the water mass from the center of mass rather than the surface or the bottom?",
    modelAnswer:
      "Water layers near the surface rise a shorter distance while bottom layers rise the full depth `H`. Because the cylinder has uniform cross-section, the average vertical lift distance equals the depth of the water column's center of mass: `h_avg = (H - h) + h / 2 = H - h / 2`. Work is therefore `W = m g h_avg`, and required input power divides useful output rate by efficiency: `P_in = (m g h_avg) / (t * eta)`.",
    keyTalkingPoints: [
      "Use center-of-mass lift distance, never just top or bottom depth",
      "Half-filled well of depth 10 m has h_avg = 5 + 2.5 = 7.5 m",
      "Always divide useful hydraulic power by efficiency eta (expressed as decimal)",
    ],
    deepDive:
      "For a full well (`h = H`), `h_avg = H / 2`. For an empty-to-full tank pump lifting from depth `H` into a roof tank, each layer takes its own vertical path.",
    followUpTrap:
      "Follow-up: Why does a 1 kW pump take longer than theory predicts? Answer: Real efficiency is typically 60%–80% due to pipe friction and motor heat.",
    relatedLessonSlug: "ep-m05-overview",
  },
  {
    id: "phy-mw-08",
    sector: "physics",
    role: "physics-mechanics-waves",
    difficulty: "Foundational",
    question:
      "Why do astronauts aboard the International Space Station feel completely weightless even though Earth's gravity at 400 km altitude is still nearly 90% as strong as at sea level?",
    modelAnswer:
      "The station and astronauts are continuously falling freely toward Earth while moving sideways at 7.67 km/s—so Earth's curved surface drops away beneath them at the exact same rate they fall. Because both the astronaut and floor accelerate downward together at local `g`, the normal contact force between them drops to zero, creating apparent weightlessness.",
    keyTalkingPoints: [
      "Gravity still provides the centripetal force curving the orbit",
      "Apparent weight is normal force, not gravitational force mg",
      "At 400 km, g is roughly 8.7 m/s^2, far from zero",
    ],
    deepDive:
      "Orbital speed `v_o = sqrt(G M / r)` depends only on planet mass and orbital radius `r = R + h`, never on spacecraft mass.",
    followUpTrap:
      "Follow-up: How does escape velocity compare to surface circular orbital velocity? Answer: `v_esc = sqrt(2) * v_o` (11.2 km/s vs 7.9 km/s near the surface).",
    relatedLessonSlug: "ep-m06-overview",
  },
  {
    id: "phy-mw-09",
    sector: "physics",
    role: "physics-mechanics-waves",
    difficulty: "Intermediate",
    question:
      "How does local gravitational acceleration g change as you climb high into the atmosphere versus descending deep inside a uniform Earth?",
    modelAnswer:
      "Above Earth's surface, gravity obeys the inverse-square law `g' = g (R / (R + h))^2` (approximately `g(1 - 2h / R)` for small `h << R`). Beneath the surface, only the inner sphere of radius `R - d` pulls net inward while the outer shell cancels, giving linear decay `g' = g (1 - d / R)`. Consequently, gravity decreases twice as fast per kilometer going upward as going downward, reaching zero at Earth's center.",
    keyTalkingPoints: [
      "External drop goes as 1 - 2h/R for small altitudes",
      "Internal drop goes linearly as 1 - d/R",
      "At the exact center (d = R), g = 0 and weight disappears",
    ],
    deepDive:
      "For a clock pendulum carried onto a mountain (`g` smaller), period `T = 2 pi sqrt(L / g)` grows slightly longer, causing the clock to lose time.",
    followUpTrap:
      "Follow-up: At what altitude does `g` drop to one-quarter of its surface value? Answer: `h = R` (~6,371 km), so total distance from Earth's center doubles to `2R`.",
    relatedLessonSlug: "ep-m06-overview",
  },
  {
    id: "phy-mw-10",
    sector: "physics",
    role: "physics-mechanics-waves",
    difficulty: "Intermediate",
    question:
      "How does Bernoulli's principle link fluid speed and static pressure inside a narrowing pipe, and how does that relate to lift on an aircraft wing?",
    modelAnswer:
      "By continuity (`A_1 v_1 = A_2 v_2`), incompressible fluid speeds up inside a narrower throat. By energy conservation (`P + 1/2 rho v^2 + rho g h = const`), higher kinetic energy density leaves lower static pressure (`P_2 < P_1`)—visible as dropping piezometer columns in a Venturi meter. Over a cambered wing, faster flow along the upper surface lowers pressure compared to higher pressure below, generating net upward lift alongside downward air deflection.",
    keyTalkingPoints: [
      "Continuity forces speed up when cross-section shrinks",
      "Bernoulli assumes steady, incompressible, low-viscosity streamline flow",
      "Total energy per unit volume remains constant along a streamline",
    ],
    deepDive:
      "A Venturi throat with half the diameter (`d_2 = d_1 / 2`) cuts area to `1/4`, quadrupling fluid speed (`v_2 = 4 v_1`).",
    followUpTrap:
      "Follow-up: Does narrower pipe always mean higher pressure? Answer: Common misconception! Faster flow drops *static* pressure inside the constriction.",
    relatedLessonSlug: "ep-m07-overview",
  },
  {
    id: "phy-mw-11",
    sector: "physics",
    role: "physics-mechanics-waves",
    difficulty: "Foundational",
    question:
      "Why do raindrops fall at a gentle steady terminal velocity instead of accelerating downward indefinitely like rocks in vacuum?",
    modelAnswer:
      "As a raindrop speeds up under gravity, upward viscous air drag rises proportionally to speed (`F_d = 6 pi eta r v` under Stokes' law in laminar flow). When upward drag plus tiny buoyancy exactly equals downward weight, net force vanishes and the drop glides smoothly at constant terminal speed `v_t = (2 r^2 (rho_s - rho_f) g) / (9 eta)`.",
    keyTalkingPoints: [
      "Drag grows with speed until net acceleration hits zero",
      "Terminal velocity scales with the square of droplet radius (r^2)",
      "Large hailstones fall dramatically faster than fine mist droplets",
    ],
    deepDive:
      "Doubling droplet radius quadruples terminal speed in the Stokes regime.",
    followUpTrap:
      "Follow-up: Is net force on a sphere at terminal velocity zero? Answer: Yes—speed stays constant so acceleration is strictly zero.",
    relatedLessonSlug: "ep-m07-overview",
  },
  {
    id: "phy-mw-12",
    sector: "physics",
    role: "physics-mechanics-waves",
    difficulty: "Intermediate",
    question:
      "In Simple Harmonic Motion, where are speed, acceleration, kinetic energy, and potential energy maximized? Why does changing pendulum bob mass leave its period unchanged?",
    modelAnswer:
      "At equilibrium (`x = 0`), restoring force and acceleration equal zero while speed and kinetic energy peak (`E = 1/2 m omega^2 A^2`). At extreme turning points (`x = +/-A`), speed and kinetic energy drop to zero while restoring acceleration (`a = -omega^2 A`) and potential energy peak. For a simple pendulum, both inertia (`m a`) and gravitational restoring torque (`-m g sin theta`) are proportional to `m`, so mass cancels completely: `T = 2 pi sqrt(L / g)`.",
    keyTalkingPoints: [
      "Velocity leads displacement by 90 deg; acceleration lags by 180 deg",
      "Total mechanical energy E stays constant without damping",
      "Small-angle assumption (theta <= ~15 deg) keeps sin theta close to theta",
    ],
    deepDive:
      "To double a pendulum's period `T`, you must quadruple its length `L` because `T` scales with `sqrt(L)`.",
    followUpTrap:
      "Follow-up: Where does a spring-mass oscillator differ from a pendulum? Answer: Spring period `T = 2 pi sqrt(m / k)` *does* depend on mass `m`.",
    relatedLessonSlug: "ep-m08-overview",
  },
  {
    id: "phy-mw-13",
    sector: "physics",
    role: "physics-mechanics-waves",
    difficulty: "Intermediate",
    question:
      "Contrast standing waves with progressive waves, and explain how musicians use acoustic beats to tune guitar strings accurately.",
    modelAnswer:
      "Progressive waves carry energy forward as crests travel along the medium. Standing waves arise when identical opposite-going waves superpose—locking zero-motion Nodes and max-amplitude Antinodes in fixed positions without net energy drift. When two nearly equal frequencies `f_1` and `f_2` sound together, their overlap swells loudly and quietly at beat frequency `f_beat = |f_1 - f_2|`. Musicians adjust string tension until beats slow down and vanish completely (`f_beat = 0`).",
    keyTalkingPoints: [
      "Node-to-node spacing equals lambda / 2",
      "Harmonic string frequency scales with sqrt(T / mu)",
      "Zero beats confirms exact pitch match",
    ],
    deepDive:
      "If a 440 Hz tuning fork rings with a guitar string producing 3 beats/s, the string sits at either 437 Hz or 443 Hz; slightly tightening it reveals which side.",
    followUpTrap:
      "Follow-up: How many antinodes appear on a fixed string vibrating in its 3rd harmonic (`n = 3`)? Answer: 3 antinodes and 4 nodes.",
    relatedLessonSlug: "ep-m09-overview",
  },
  {
    id: "phy-mw-14",
    sector: "physics",
    role: "physics-mechanics-waves",
    difficulty: "Scenario",
    question:
      "Why does doubling a gas's Celsius temperature (from 20 C to 40 C) NOT double its pressure or RMS molecular speed, and what controls whether dew forms overnight?",
    modelAnswer:
      "Gas laws and molecular kinetic energy tie strictly to absolute **Kelvin** temperature (`T = C + 273.15`). Jumping from 20 C (293 K) to 40 C (313 K) raises `T` by under 7%, so pressure at fixed volume grows under 7% and `v_rms = sqrt(3 R T / M)` grows by only ~3.3%. Overnight, cooling lowers the air's saturation vapor pressure; the moment air drops to its **dew point** (100% relative humidity), excess water vapor condenses onto grass and windows.",
    keyTalkingPoints: [
      "Always convert C -> K before applying PV = nRT or v_rms",
      "At fixed T, lighter molecules (H2, He) move much faster than heavy ones (O2, CO2)",
      "Relative humidity compares actual vapor pressure against saturation pressure at air T",
    ],
    deepDive:
      "To double `v_rms`, absolute temperature `T` must **quadruple** (because `v_rms` varies as `sqrt(T)`).",
    followUpTrap:
      "Follow-up: Why do wet clothes dry faster on breezy low-humidity days? Answer: Low relative humidity keeps evaporation exceeding condensation, and wind sweeps away saturated air.",
    relatedLessonSlug: "ep-m10-overview",
  },

  // =========================================================================
  // Domain 2: Thermodynamics & Electromagnetism (14 Q&As)
  // =========================================================================
  {
    id: "phy-te-01",
    sector: "physics",
    role: "physics-thermo-em",
    difficulty: "Foundational",
    question:
      "State the Zeroth and First Laws of Thermodynamics in plain English, and explain why an adiabatic expansion cools a gas without losing heat to the surroundings.",
    modelAnswer:
      "The Zeroth Law establishes thermal equilibrium transitivity—making reliable thermometers possible. The First Law (`Q = Delta U + W`) enforces energy conservation including heat. During a rapid adiabatic expansion (`Q = 0`), the gas still pushes outward and performs positive expansion work (`W > 0`); with zero heat entering, internal energy must fall (`Delta U = -W < 0`), lowering temperature immediately.",
    keyTalkingPoints: [
      "Sign rule: +Q in, +W done by gas, +Delta U means warming",
      "Adiabatic curves run steeper than isotherms by ratio gamma = C_p / C_v",
      "Compression reverses the sign: adiabatic compression heats diesel air sharply",
    ],
    deepDive:
      "For an ideal gas, internal energy depends solely on Kelvin temperature: `Delta U = n C_v Delta T`.",
    followUpTrap:
      "Follow-up: In an isothermal expansion (`Delta T = 0`), where does the expansion work come from? Answer: Directly from incoming heat (`Q = W`).",
    relatedLessonSlug: "ep-m11-overview",
  },
  {
    id: "phy-te-02",
    sector: "physics",
    role: "physics-thermo-em",
    difficulty: "Intermediate",
    question:
      "Why can no practical heat engine operating between 600 K and 300 K ever exceed 50% efficiency, and what happens to total entropy in irreversible processes?",
    modelAnswer:
      "By the Second Law, converting 100% of heat into work in a cycle is impossible because some energy must be rejected into a cold reservoir (`T_C > 0 K`). Carnot's reversible cycle sets the strict ceiling `eta = 1 - T_C / T_H = 1 - 300 / 600 = 50%`. In every real irreversible process—friction, mixing, heat flowing hot to cold—total entropy of the universe strictly increases (`Delta S_total > 0`), marking the natural forward arrow of time.",
    keyTalkingPoints: [
      "Always compute Carnot efficiency in Kelvin, never Celsius",
      "Reversible cycles keep Delta S_total = 0; real engines lose work to entropy growth",
      "Refrigerators transfer heat cold -> hot by adding shaft/electrical work",
    ],
    deepDive:
      "When ice melts at constant 0 C (273 K), entropy rises by `Delta S = Q / T = m L_f / 273`.",
    followUpTrap:
      "Follow-up: Does leaving a refrigerator door open cool a sealed kitchen? Answer: No—compressor work plus removed heat dump *more* warmth out the back coils than cold escapes the front.",
    relatedLessonSlug: "ep-m11-overview",
  },
  {
    id: "phy-te-03",
    sector: "physics",
    role: "physics-thermo-em",
    difficulty: "Foundational",
    question:
      "What does Gauss's Law reveal about the electric field inside a hollow charged metal shell, and why is that useful for protecting electronics?",
    modelAnswer:
      "Gauss's Law links net electric flux through any closed surface to enclosed charge (`Phi_E = Q_enc / eps_0`). Inside a hollow conducting shell with no interior charge, `Q_enc = 0`, so symmetry forces `E = 0` everywhere inside—all net charge sits strictly on the outer surface. This Faraday cage principle shields sensitive laboratory instruments and coaxial cables from stray external electric fields.",
    keyTalkingPoints: [
      "Charges inside conductors repel to the outer boundary in electrostatic equilibrium",
      "Electric potential inside the shell stays constant (nonzero), even though E = 0",
      "Explains why airplane cabins protect passengers from lightning strikes",
    ],
    deepDive:
      "For a point charge outside, a uniformly charged spherical shell behaves identically to placing all charge at its center.",
    followUpTrap:
      "Follow-up: If `E = 0` inside a charged metal sphere, does voltage `V` equal zero? Answer: No—`V` equals the constant surface potential `k Q / R`.",
    relatedLessonSlug: "ep-m12-overview",
  },
  {
    id: "phy-te-04",
    sector: "physics",
    role: "physics-thermo-em",
    difficulty: "Intermediate",
    question:
      "What happens to capacitance, stored charge, electric field, and energy when you slide a dielectric slab (`K`) between the plates of a capacitor that stays connected to a battery?",
    modelAnswer:
      "Staying attached to the battery locks voltage `V` constant. Induced molecular dipoles inside the dielectric oppose the field, enabling the battery to pump extra charge onto the plates (`Q = K Q_0`). Capacitance climbs to `C = K C_0`, uniform field stays `E = V / d`, and stored electrostatic energy rises to `U = 1/2 (K C_0) V^2 = K U_0`.",
    keyTalkingPoints: [
      "Battery connected -> V constant, Q and U increase by factor K",
      "Battery disconnected -> Q constant, V, E, and U decrease by factor 1/K",
      "Energy density sits directly inside the electric field: u_E = 1/2 eps E^2",
    ],
    deepDive:
      "When two capacitors connect in series, `Q` matches and `1/C_eq = 1/C_1 + 1/C_2`. In parallel, `V` matches and `C_eq = C_1 + C_2`.",
    followUpTrap:
      "Follow-up: Why do energy-storage formulas give opposite K trends when battery is connected vs disconnected? Answer: Disconnected isolates `Q` (use `Q^2 / 2C`); connected fixes `V` (use `1/2 C V^2`).",
    relatedLessonSlug: "ep-m12-overview",
  },
  {
    id: "phy-te-05",
    sector: "physics",
    role: "physics-thermo-em",
    difficulty: "Foundational",
    question:
      "Electrons drift along a copper wire at only fractions of a millimeter per second. Why does a bedroom lamp turn on instantaneously when you flip the wall switch?",
    modelAnswer:
      "Current does not wait for an electron to sprint from the switch to the bulb. The switch sets up an electric field across the entire loop at nearly the speed of light, nudging free electrons already packed throughout the copper wire to begin drifting simultaneously (`I = n e A v_d`). Like pushing water through an already-full garden hose, flow begins everywhere almost instantly.",
    keyTalkingPoints: [
      "Drift velocity v_d is tiny (~10^-4 m/s); electric field signal travels near c",
      "Conductivity rises with carrier density n and mobility",
      "Heating copper raises lattice vibration, increasing resistance (unlike semiconductors)",
    ],
    deepDive:
      "In a thicker wire with double the diameter (`4x` area) carrying the same current, drift velocity drops to `1/4`.",
    followUpTrap:
      "Follow-up: Does doubling current double electron thermal speed? Answer: No—random thermal speed stays huge (~10^5 m/s) while tiny drift velocity `v_d` doubles.",
    relatedLessonSlug: "ep-m13-overview",
  },
  {
    id: "phy-te-06",
    sector: "physics",
    role: "physics-thermo-em",
    difficulty: "Intermediate",
    question:
      "How do you convert a sensitive moving-coil galvanometer into (a) a high-range ammeter and (b) a high-range voltmeter?",
    modelAnswer:
      "To build an **ammeter**, connect a tiny low-resistance **shunt `S` in parallel** (`S = I_g R_g / (I - I_g)`) so almost all excess current bypasses the delicate coil while keeping total meter resistance near zero. To build a **voltmeter**, wire a large **multiplier `R_s` in series** (`R_s = V / I_g - R_g`) so the meter drops high voltage safely while drawing negligible current.",
    keyTalkingPoints: [
      "Ideal ammeter: R -> 0, wired in series",
      "Ideal voltmeter: R -> infinity, wired in parallel",
      "Both conversions keep full-scale coil current capped at I_g",
    ],
    deepDive:
      "For `R_g = 20 Ohm`, `I_g = 5 mA`: converting to `1.005 A` ammeter needs `S = 0.10 Ohm` parallel; converting to `10 V` voltmeter needs `R_s = 1980 Ohm` series.",
    followUpTrap:
      "Follow-up: What happens if you wire an ammeter across a power supply in parallel? Answer: Near-zero resistance causes a short-circuit surge, blowing its fuse immediately.",
    relatedLessonSlug: "ep-m13-overview",
  },
  {
    id: "phy-te-07",
    sector: "physics",
    role: "physics-thermo-em",
    difficulty: "Intermediate",
    question:
      "What conservation laws underlie Kirchhoff's two rules, and why is a balanced Wheatstone bridge or potentiometer more accurate than an ordinary voltmeter?",
    modelAnswer:
      "Kirchhoff's Current Law (sum of currents at a junction is zero) enforces **conservation of charge**. His Voltage Law (sum of signed voltages around a closed loop is zero) enforces **conservation of energy**. Both a balanced Wheatstone bridge (`P / Q = R / S`) and a balanced potentiometer (`E_1 / E_2 = l_1 / l_2`) operate at **null deflection (`I_g = 0`)**: they draw zero current from the measured branch, eliminating loading error and measuring true open-circuit EMF.",
    keyTalkingPoints: [
      "KCL = charge conservation; KVL = energy conservation",
      "Null method draws zero current from the test source",
      "Strain-gauge weigh scales detect tiny resistance shifts via bridge imbalance",
    ],
    deepDive:
      "An ordinary voltmeter draws slight current `I`, displaying terminal voltage `E - I r` slightly lower than true battery EMF `E`.",
    followUpTrap:
      "Follow-up: If solving KVL yields a negative current `-1.5 A`, did you make an algebra mistake? Answer: No—actual current simply flows opposite your assumed arrow direction.",
    relatedLessonSlug: "ep-m13-overview",
  },
  {
    id: "phy-te-08",
    sector: "physics",
    role: "physics-thermo-em",
    difficulty: "Foundational",
    question:
      "Why does a uniform magnetic field never change the speed or kinetic energy of a charged particle moving through it?",
    modelAnswer:
      "The magnetic Lorentz force `F = q (v x B)` acts strictly **perpendicular** to velocity `v` at every instant. Perpendicular force curves the particle's path into a circle (or helix) by supplying centripetal acceleration, yet mechanical work `dW = F . dr` equals zero identically—so kinetic energy and speed never change.",
    keyTalkingPoints: [
      "Zero work means constant speed, even as direction rotates continuously",
      "Cyclotron period T = 2 pi m / (q B) is independent of particle speed",
      "Electric fields, by contrast, accelerate particles and change kinetic energy",
    ],
    deepDive:
      "At `theta = 90 deg`, `r = m v / (q B)`: doubling speed doubles orbital radius while period `T` stays unchanged.",
    followUpTrap:
      "Follow-up: How do you apply the right-hand rule for a negatively charged electron? Answer: Find the force direction for a positive charge, then reverse it.",
    relatedLessonSlug: "ep-m14-overview",
  },
  {
    id: "phy-te-09",
    sector: "physics",
    role: "physics-thermo-em",
    difficulty: "Intermediate",
    question:
      "What is the Hall effect, and why is it far easier to measure in doped semiconductors than in thick copper bars?",
    modelAnswer:
      "When a magnetic field crosses a current-carrying strip perpendicularly, Lorentz force pushes mobile carriers sideways until built-up charge creates a steady transverse Hall voltage `V_H = I B / (n e t)`. Its polarity immediately distinguishes negative electrons from positive holes. Because `V_H` is inversely proportional to carrier density `n`, semiconductors (tiny `n`) yield millivolt signals easily read by sensors, whereas copper (huge `n`) produces tiny microvolts.",
    keyTalkingPoints: [
      "Thickness t runs parallel to magnetic field B",
      "Sign of V_H reveals majority carrier charge type (n-type vs p-type)",
      "Powers brushless motor encoders, ABS wheel sensors, and Gaussmeters",
    ],
    deepDive:
      "Because `V_H` is strictly linear in `B`, Hall probes measure magnetic fields directly without moving coils.",
    followUpTrap:
      "Follow-up: Does making a Hall strip wider change `V_H` if thickness `t` stays constant? Answer: No—width `w` cancels between drift speed and transverse voltage!",
    relatedLessonSlug: "ep-m14-overview",
  },
  {
    id: "phy-te-10",
    sector: "physics",
    role: "physics-thermo-em",
    difficulty: "Intermediate",
    question:
      "Explain why parallel currents in the same direction attract, and how Ampere's law yields a uniform field inside a long solenoid.",
    modelAnswer:
      "Wire 1 creates a circular magnetic field at Wire 2; applying the right-hand rule to `I_2 (L x B_1)` points straight inward toward Wire 1 (and reciprocally toward Wire 2), giving attraction `F / L = mu_0 I_1 I_2 / (2 pi d)`. Inside a long solenoid (`n = N / L`), field lines add tightly along the axis while cancelling outside. Drawing a rectangular Amperian loop enclosing `n l` turns yields `B l = mu_0 n l I`, simplifying directly to `B = mu_0 n I`.",
    keyTalkingPoints: [
      "Same-direction currents attract; opposite-direction currents repel",
      "Ideal long solenoid field depends only on turn density n and current I",
      "Substation busbars require rigid bracing against short-circuit magnetic forces",
    ],
    deepDive:
      "At the open mouth of a long solenoid, edge field drops to roughly half the interior midpoint value (`mu_0 n I / 2`).",
    followUpTrap:
      "Follow-up: Does doubling a solenoid's diameter change its center magnetic field if `n` and `I` stay fixed? Answer: No—area drops out of `B = mu_0 n I`.",
    relatedLessonSlug: "ep-m14-overview",
  },
  {
    id: "phy-te-11",
    sector: "physics",
    role: "physics-thermo-em",
    difficulty: "Foundational",
    question:
      "Why is soft silicon steel laminated into thin sheets for transformer cores instead of using one solid block of hard steel?",
    modelAnswer:
      "Two separate AC core losses threaten transformers: **eddy currents** (swirling Faraday loops inside bulk metal) and **hysteresis** (energy spent flipping magnetic domains 50/60 times every second). Slicing the core into thin varnished **laminations** cuts eddy paths apart, slashing `I^2 R` core heating. Choosing **soft silicon steel** gives a narrow hysteresis loop so domain reversal wastes almost no heat per cycle.",
    keyTalkingPoints: [
      "Laminations suppress eddy-current loss",
      "Soft magnetic alloy suppresses hysteresis loss",
      "Hard steel keeps wide hysteresis loops suited for permanent magnets",
    ],
    deepDive:
      "High-frequency switching power supplies swap iron for non-conductive **ferrite** cores to block eddy currents completely.",
    followUpTrap:
      "Follow-up: Do laminations reduce hysteresis loss? Answer: No—they target eddy currents specifically; material choice fixes hysteresis.",
    relatedLessonSlug: "ep-m15-overview",
  },
  {
    id: "phy-te-12",
    sector: "physics",
    role: "physics-thermo-em",
    difficulty: "Intermediate",
    question:
      "How does Lenz's Law enforce conservation of energy when you push a bar magnet toward a closed copper loop?",
    modelAnswer:
      "Pushing a magnet's north pole toward the coil increases incoming magnetic flux. Lenz's Law dictates the induced current must flow to create a north face opposing the approaching magnet—forcing you to do real mechanical work against magnetic repulsion. That exact mechanical work transforms directly into electrical energy and heat inside the wire. If induced current attracted the magnet instead, energy would multiply endlessly out of nothing.",
    keyTalkingPoints: [
      "Induced EMF opposes the *change* in flux, not the flux itself",
      "Withdrawing the magnet flips induced polarity to try pulling it back",
      "A broken open loop still develops EMF across the gap, but zero current and zero drag",
    ],
    deepDive:
      "Combine Faraday + Lenz in one compact equation: `EMF = -N dPhi_B / dt`.",
    followUpTrap:
      "Follow-up: Does a giant 10 T static magnet resting inside a coil induce current? Answer: Zero—only a nonzero *rate of change* induces EMF.",
    relatedLessonSlug: "ep-m15-overview",
  },
  {
    id: "phy-te-13",
    sector: "physics",
    role: "physics-thermo-em",
    difficulty: "Scenario",
    question:
      "Why do national power grids step AC voltage up to hundreds of kilovolts for long-distance transmission, and why won't a transformer work on steady DC?",
    modelAnswer:
      "Delivering fixed power `P = V I` across long cables of resistance `R` requires current `I = P / V`. Line waste equals `P_loss = I^2 R = P^2 R / V^2`—so stepping voltage up `10x` slashes wire heating by **`100x`**, permitting lighter, cheaper aluminum cables. A transformer works strictly by changing flux (`dPhi / dt`); connecting steady DC creates constant flux, inducing `0 V` on the secondary and risking overheating the low-resistance primary.",
    keyTalkingPoints: [
      "Transmission loss drops inversely as V squared (1 / V^2)",
      "Transformers step voltage and current inversely; ideal power stays constant",
      "Step-down substations safely drop high grid voltage back to 220–240 V",
    ],
    deepDive:
      "Sending 100 kW over 2 Ohm cable wastes 20 kW at 1 kV (20%) versus just 200 W at 10 kV (0.2%).",
    followUpTrap:
      "Follow-up: Can a step-up transformer increase power output? Answer: Never—conservation of energy guarantees `P_out <= P_in`.",
    relatedLessonSlug: "ep-m15-overview",
  },
  {
    id: "phy-te-14",
    sector: "physics",
    role: "physics-thermo-em",
    difficulty: "Intermediate",
    question:
      "What happens at resonance in a series RLC AC circuit, and why do utilities penalize factories with a poor power factor?",
    modelAnswer:
      "At resonant frequency `f_0 = 1 / (2 pi sqrt(L C))`, inductive reactance `X_L = 2 pi f L` cancels capacitive reactance `X_C = 1 / (2 pi f C)`. Impedance plunges to its minimum (`Z = R`), current peaks sharply, voltage and current move into lockstep (`phi = 0`), and power factor `cos phi` reaches `1`. Factories running inductive motors draw lagging current (`cos phi < 1`), forcing utilities to carry extra wattless current that heats grid wires (`I^2 R`) without delivering real billed power.",
    keyTalkingPoints: [
      "Impedance uses Pythagoras: Z = sqrt(R^2 + (X_L - X_C)^2)",
      "Real power equals P = V_rms I_rms cos phi",
      "Parallel capacitor banks correct inductive lag back near cos phi = 1",
    ],
    deepDive:
      "Radio tuners sweep variable capacitance `C` until `f_0` locks onto a single station while rejecting nearby frequencies.",
    followUpTrap:
      "Follow-up: How much average power does a pure ideal inductor dissipate over a full AC cycle? Answer: Zero—`phi = 90 deg` gives `cos phi = 0`.",
    relatedLessonSlug: "ep-m15-overview",
  },

  // =========================================================================
  // Domain 3: Optics, Modern Physics & Electronics (12 Q&As)
  // =========================================================================
  {
    id: "phy-om-01",
    sector: "physics",
    role: "physics-optics-modern-electronics",
    difficulty: "Foundational",
    question:
      "What two conditions are required for Total Internal Reflection (TIR), and how do undersea optical fibers exploit it to guide laser internet signals?",
    modelAnswer:
      "TIR requires (1) light traveling from a higher refractive index (`n_1`) toward a lower index (`n_2`), and (2) an angle of incidence exceeding the critical angle `sin theta_c = n_2 / n_1`. A step-index optical fiber wraps a high-index silica core (~1.48) inside slightly lower-index cladding (~1.45). Laser pulses hitting the wall steeper than the ~78.4 deg critical angle reflect cleanly back inside with virtually zero loss even around gentle bends.",
    keyTalkingPoints: [
      "Air-to-glass cannot undergo TIR because n_1 < n_2",
      "Optical fibers beat copper cables on bandwidth, distance, and noise immunity",
      "Medical endoscopes bundle flexible glass fibers using the exact same principle",
    ],
    deepDive:
      "Diamond's huge refractive index (2.42) gives a tiny 24.4 deg critical angle, trapping light internally to produce intense sparkle.",
    followUpTrap:
      "Follow-up: Does light's color change when crossing from air into glass? Answer: No—frequency stays constant; wavelength and speed drop by factor `n`.",
    relatedLessonSlug: "ep-m16-overview",
  },
  {
    id: "phy-om-02",
    sector: "physics",
    role: "physics-optics-modern-electronics",
    difficulty: "Intermediate",
    question:
      "Compare a glass prism splitting white light with a diffraction grating—which color bends farthest in each case? Also contrast objective lenses in microscopes vs telescopes.",
    modelAnswer:
      "Inside a prism, short-wavelength **violet** encounters a slightly higher refractive index and deviates **most**, while red bends least. On a diffraction grating (`d sin theta = n lambda`), **red** has the largest wavelength and bends **farthest** outward (with order 0 remaining white). For optical instruments, a **compound microscope** pairs a tiny short-focus objective with an eyepiece to magnify close cells; an **astronomical telescope** uses a **wide long-focus objective** to collect faint starlight and give `|M| = f_o / f_e`.",
    keyTalkingPoints: [
      "Prism disperses violet most; grating disperses red most",
      "Lens optical power P = 1 / f must use focal length in meters (diopters)",
      "Immersing a glass lens in water reduces (n_g / n_m - 1), lengthening focal length",
    ],
    deepDive:
      "Normal telescope adjustment sets tube length `L = f_o + f_e`, producing a relaxed-eye virtual image at infinity.",
    followUpTrap:
      "Follow-up: Why are modern giant telescopes built with mirrors instead of huge glass lenses? Answer: Mirrors avoid sagging under weight, absorb less light, and eliminate chromatic color fringes.",
    relatedLessonSlug: "ep-m16-overview",
  },
  {
    id: "phy-om-03",
    sector: "physics",
    role: "physics-optics-modern-electronics",
    difficulty: "Intermediate",
    question:
      "In Young's Double-Slit experiment, why does energy remain conserved despite dark fringes, and how does the fringe pattern change if you submerge the setup in water?",
    modelAnswer:
      "Destructive interference does not destroy light energy—energy absent from dark troughs shifts into bright peaks of intensity `4 I_0`, leaving average energy across the screen completely unchanged (`2 I_0`). Submerging the apparatus in water (`n = 4/3`) shrinks light's wavelength to `lambda' = lambda / n`. Because fringe width is `beta = lambda D / d`, every fringe shrinks by factor `1 / n` (crowding 25% closer together).",
    keyTalkingPoints: [
      "Coherent waves share identical frequency and constant phase offset",
      "Wider slit separation d produces narrower, tighter fringes",
      "Anti-reflective coatings use quarter-wave thin-film destructive interference",
    ],
    deepDive:
      "Single-slit *minima* obey `a sin theta = n lambda` with a central bright band twice as wide as outer fringes.",
    followUpTrap:
      "Follow-up: Why can't two separate household bulbs make steady interference fringes? Answer: Independent lamps emit random incoherent phase bursts.",
    relatedLessonSlug: "ep-m17-overview",
  },
  {
    id: "phy-om-04",
    sector: "physics",
    role: "physics-optics-modern-electronics",
    difficulty: "Foundational",
    question:
      "Which wave phenomenon proves light is strictly a transverse wave, and how do polarized sunglasses eliminate road glare?",
    modelAnswer:
      "**Polarization** occurs exclusively in transverse waves because longitudinal waves (like sound) vibrate along their travel path and cannot be restricted to one sideways plane. Glare reflecting off flat horizontal asphalt or water is strongly horizontally polarized—peaking at Brewster's angle (`tan theta_p = n_2 / n_1`). Polarized sunglasses orient their transmission axis vertically, blocking horizontal glare cleanly while passing normal vertical light (`I = I_1 cos^2 theta`).",
    keyTalkingPoints: [
      "Unpolarized light through one ideal polarizer always drops to I_0 / 2",
      "Malus's law applies *after* the first polarizer",
      "At Brewster's angle, reflected and refracted rays lie exactly 90 deg apart",
    ],
    deepDive:
      "Crossed polarizers (`theta = 90 deg`) extinguish light completely—the exact gating trick used inside LCD screens.",
    followUpTrap:
      "Follow-up: Does sound polarize through narrow slits? Answer: Never—sound waves in air are longitudinal compression waves.",
    relatedLessonSlug: "ep-m17-overview",
  },
  {
    id: "phy-om-05",
    sector: "physics",
    role: "physics-optics-modern-electronics",
    difficulty: "Intermediate",
    question:
      "Why did the Michelson-Morley experiment matter, and how do GPS satellites prove relativistic time dilation happens in everyday technology?",
    modelAnswer:
      "Michelson and Morley sought Earth's motion through a supposed luminiferous ether using a split-beam interferometer and measured zero fringe shift—overturning absolute space and paving the way for Einstein's postulates that vacuum light speed `c` is invariant for all inertial observers. In orbit, GPS satellites move fast enough that special relativity slows their atomic clocks by ~7 microseconds/day (while weaker gravity speeds them up by ~45 microseconds/day). Without correcting that net ~38 microseconds daily, map positions would drift by over 10 km every day.",
    keyTalkingPoints: [
      "Moving clocks run slow (Delta t = gamma Delta t_0); moving lengths contract (L = L_0 / gamma)",
      "Length contraction acts only parallel to motion",
      "Mass-energy equivalence E = m c^2 links mass directly to rest energy",
    ],
    deepDive:
      "At `v = 0.8 c`, `gamma = 1 / sqrt(1 - 0.64) = 1.667`—a 10 s onboard clock signal stretches to 16.7 s on Earth.",
    followUpTrap:
      "Follow-up: Why can't a massive spacecraft accelerate past `c`? Answer: As `v -> c`, Lorentz factor `gamma -> infinity`, requiring infinite kinetic energy.",
    relatedLessonSlug: "ep-m18-overview",
  },
  {
    id: "phy-om-06",
    sector: "physics",
    role: "physics-optics-modern-electronics",
    difficulty: "Intermediate",
    question:
      "Why does dim ultraviolet light eject electrons from sodium immediately while blinding bright red light ejects zero electrons?",
    modelAnswer:
      "Each photon delivers one indivisible packet of energy `E = h f` directly to one electron (`K_max = h f - phi_0`). Ultraviolet photons carry energy exceeding sodium's work function (`phi_0 = 2.30 eV`), popping electrons free instantaneously even at low brightness. Red photons fall below `phi_0`; increasing intensity merely sends more low-energy photons without letting electrons pool energy together.",
    keyTalkingPoints: [
      "Frequency controls max kinetic energy K_max and stopping voltage V_s",
      "Intensity controls photon count per second (photoelectric current above f_0)",
      "Handy energy shortcut: E (eV) ≈ 1240 / lambda (nm)",
    ],
    deepDive:
      "Plotting `K_max` against frequency `f` produces a straight line whose slope universally equals Planck's constant `h` regardless of metal!",
    followUpTrap:
      "Follow-up: If you double UV frequency above threshold, does `K_max` double? Answer: No—`K_max` increases by more than double because you subtract fixed `phi_0` once.",
    relatedLessonSlug: "ep-m18-overview",
  },
  {
    id: "phy-om-07",
    sector: "physics",
    role: "physics-optics-modern-electronics",
    difficulty: "Intermediate",
    question:
      "Why can electron microscopes reveal nanometer details far smaller than optical microscopes can ever resolve, and what does Heisenberg's uncertainty principle actually state?",
    modelAnswer:
      "Microscope diffraction limits scale directly with probe wavelength. Visible light stops around ~200 nm, whereas electrons accelerated across kilovolts carry picometer **de Broglie wavelengths** (`lambda = h / p = h / sqrt(2 m_e e V)`), resolving viruses and atomic lattices cleanly. Heisenberg's uncertainty principle (`Delta x Delta p >= h / (4 pi)`) states that a quantum wave packet cannot simultaneously hold arbitrarily sharp position and momentum—a fundamental property of nature, not equipment flaw.",
    keyTalkingPoints: [
      "Compton scattering confirms photons carry real momentum p = h / lambda",
      "X-ray tube shortest cutoff equals lambda_min = h c / (e V)",
      "Macroscopic objects have undetectable de Broglie wavelengths (~10^-34 m)",
    ],
    deepDive:
      "An electron accelerated across 100 V has `lambda ≈ 0.123 nm`, matching typical crystal atom spacing.",
    followUpTrap:
      "Follow-up: Does Compton shift depend on the incident photon's wavelength? Answer: No—`Delta lambda = (h / m_e c)(1 - cos theta)` depends strictly on scattering angle `theta`.",
    relatedLessonSlug: "ep-m18-overview",
  },
  {
    id: "phy-om-08",
    sector: "physics",
    role: "physics-optics-modern-electronics",
    difficulty: "Foundational",
    question:
      "How does Bohr's atomic model explain why glowing hydrogen emits crisp colored stripes instead of a continuous rainbow?",
    modelAnswer:
      "Bohr quantized electron angular momentum (`m v r = n h / (2 pi)`), restricting electrons to discrete allowed energy levels (`E_n = -13.6 eV / n^2`). Photons emit only when an electron drops between two rungs, carrying exact energy `h f = E_high - E_low` and wavelength given by the Rydberg formula. Transitions ending on `n = 1` emit UV (Lyman), `n = 2` emit visible light (Balmer), and `n >= 3` emit infrared (Paschen, Brackett, Pfund).",
    keyTalkingPoints: [
      "Ionizing ground-state hydrogen requires +13.6 eV",
      "Balmer-alpha (n=3 -> n=2) produces the bright 656.3 nm red line",
      "Same exact wavelengths appear as dark absorption gaps inside starlight",
    ],
    deepDive:
      "Bohr fixed Rutherford's spiral-collapse paradox for hydrogen, though full quantum mechanics handles multi-electron atoms.",
    followUpTrap:
      "Follow-up: Which transition inside the Balmer series emits the *shortest* wavelength? Answer: `n = infinity -> n = 2` (series limit at 364.6 nm near-UV).",
    relatedLessonSlug: "ep-m19-overview",
  },
  {
    id: "phy-om-09",
    sector: "physics",
    role: "physics-optics-modern-electronics",
    difficulty: "Intermediate",
    question:
      "Why do both splitting heavy uranium (fission) and merging light hydrogen (fusion) release massive energy, and how does radiocarbon dating measure fossil age?",
    modelAnswer:
      "Binding energy per nucleon peaks near **iron-56** (~8.8 MeV/nucleon). Moving inward from either side—splitting giant uranium-235 downward or fusing light deuterium/tritium upward—shifts nucleons into tighter configurations with less total mass. The missing mass defect multiplies by `931.5 MeV/u`. Radiocarbon dating tracks radioactive carbon-14 (`T_1/2 = 5730 yr`): after death, intake halts and remaining fraction follows `N / N_0 = (1/2)^(t / T_1/2)`.",
    keyTalkingPoints: [
      "Moderator (water/graphite) slows neutrons; control rods (boron/cadmium) absorb excess neutrons",
      "Two half-lives leave 25% remaining, never 0%",
      "Balancing nuclear equations requires matching both mass number A and charge Z",
    ],
    deepDive:
      "D-T fusion yields 17.59 MeV per reaction—much lower per event than U-235 fission (~173–200 MeV), yet far higher per kilogram of fuel.",
    followUpTrap:
      "Follow-up: Confusing moderator with control rod—what does each do? Answer: Moderator *slows* fast neutrons; control rods *absorb* neutrons to regulate or halt the chain reaction.",
    relatedLessonSlug: "ep-m19-overview",
  },
  {
    id: "phy-om-10",
    sector: "physics",
    role: "physics-optics-modern-electronics",
    difficulty: "Foundational",
    question:
      "Why does an n-type semiconductor remain electrically neutral, and how does a four-diode full-wave bridge rectifier outperform a half-wave rectifier?",
    modelAnswer:
      "Doping silicon with pentavalent phosphorus adds one free conduction electron per donor atom—but the phosphorus nucleus itself holds one extra fixed proton, keeping overall crystal charge strictly zero. A half-wave rectifier clips negative AC half-cycles away (`V_dc = V_m / pi`, ripple `f`). A four-diode bridge routes *both* positive and negative half-cycles through the load in the same direction, doubling average DC output (`V_dc = 2 V_m / pi`) and doubling ripple frequency to `2 f` (much easier to smooth with a capacitor).",
    keyTalkingPoints: [
      "Semiconductor resistance falls as temperature rises (opposite of metals)",
      "Forward bias narrows depletion zone; reverse bias widens it",
      "Knee voltage sits near 0.7 V for silicon and 0.3 V for germanium",
    ],
    deepDive:
      "Raw rectifier output is pulsating DC; adding a parallel filter capacitor flattens voltage dips.",
    followUpTrap:
      "Follow-up: Does doping silicon with boron (p-type) give it a positive net charge? Answer: No—acceptor ions balance mobile holes symmetrically.",
    relatedLessonSlug: "ep-m20-overview",
  },
  {
    id: "phy-om-11",
    sector: "physics",
    role: "physics-optics-modern-electronics",
    difficulty: "Intermediate",
    question:
      "How does a BJT transistor operate both as a linear amplifier and a digital switch, and why are NAND and NOR called universal logic gates?",
    modelAnswer:
      "In **active mode** (EB forward, CB reverse), a tiny base current controls a much larger collector current (`I_C = beta I_B`, `I_E = I_B + I_C`), amplifying weak audio/sensor waveforms using energy drawn from the DC supply. Driving the transistor strictly between **cutoff** (open switch, `0`) and **saturation** (closed switch, `1`) produces digital logic. Using De Morgan's theorems, **NAND** and **NOR** can each synthesize NOT, AND, OR, and XOR—letting fabs build complete processors from one repeating gate structure.",
    keyTalkingPoints: [
      "alpha = I_C / I_E < 1 always; beta = alpha / (1 - alpha)",
      "De Morgan: not(A + B) = not(A) . not(B); not(A . B) = not(A) + not(B)",
      "One hexadecimal digit maps cleanly to 4 binary bits",
    ],
    deepDive:
      "If `alpha = 0.98`, then `beta = 0.98 / 0.02 = 49`—every 0.2 mA at the base controls 9.8 mA at the collector.",
    followUpTrap:
      "Follow-up: Does an amplifier create new energy out of thin air? Answer: No—it reshapes power drawn from the DC rail.",
    relatedLessonSlug: "ep-m20-overview",
  },
  {
    id: "phy-om-12",
    sector: "physics",
    role: "physics-optics-modern-electronics",
    difficulty: "Scenario",
    question:
      "How do astronomers prove the universe is expanding from a hot Big Bang, and what evidence points to invisible dark matter and dark energy?",
    modelAnswer:
      "Three independent pillars confirm Big Bang cosmology: (1) Hubble's Law (`v = H_0 d`) from redshifted galactic spectra proves space itself stretches uniformly; (2) the isotropic **2.725 K Cosmic Microwave Background** (peak `1.06 mm`) is stretched relic radiation from 380,000 years post-Big Bang; and (3) observed ~75% hydrogen / ~25% helium matches primordial nucleosynthesis. Meanwhile, **flat outer galaxy rotation curves** and gravitational lensing reveal ~27% **dark matter** holding galaxies together, while dimmer-than-expected Type Ia supernovae reveal ~68% **dark energy** accelerating expansion.",
    keyTalkingPoints: [
      "Ordinary matter accounts for only ~5% of cosmic energy budget",
      "Hubble time t_H = 1 / H_0 gives an expansion age near ~14 billion years",
      "Stellar parallax d (pc) = 1 / p (arcsec) anchors the cosmic distance ladder",
    ],
    deepDive:
      "Replacing our Sun with a `1 M_sun` black hole compresses it inside `R_s = 2 G M / c^2 = 2.95 km` while leaving Earth's orbit untouched.",
    followUpTrap:
      "Follow-up: Does Hubble's law mean Earth sits at the center of the universe? Answer: No—uniformly expanding space looks identical from every galaxy.",
    relatedLessonSlug: "ep-m21-overview",
  },
];
