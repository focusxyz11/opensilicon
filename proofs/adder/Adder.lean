/- The lab's adder (engines/adder.js), gate by gate, for every width: nine NAND gates to a step, wired as FEEDS says,
   and the carry of each step goes into the next. Check it with `lean Adder.lean` (4.15 did):
   no error means that it holds, and the one line it says is what Lean itself took for granted.
   It speaks of the answer once every gate has settled; of time, voltage and faults it says nothing. -/

def nand (x y : Bool) : Bool := !(x && y)

/-- One step, gate by gate: what its nine gates say. -/
def step (a b c : Bool) : Bool × Bool :=
  let g0 := nand a b
  let g1 := nand a g0
  let g2 := nand b g0
  let g3 := nand g1 g2
  let g4 := nand g3 c
  let g5 := nand g3 g4
  let g6 := nand c g4
  let g7 := nand g5 g6
  let g8 := nand g0 g4
  (g7, g8)

/-- The steps joined, the lowest digit first: the carry goes on, and is the last digit of the answer. -/
def add : List (Bool × Bool) → Bool → List Bool
  | [], c => [c]
  | (a, b) :: r, c => (step a b c).1 :: add r (step a b c).2

/-- The number that a row of digits stands for. -/
def value : List Bool → Nat
  | [] => 0
  | d :: ds => d.toNat + 2 * value ds

/-- One step is right: eight cases, and all of them are tried. -/
theorem step_right : ∀ a b c : Bool,
    (step a b c).1.toNat + 2 * (step a b c).2.toNat = a.toNat + b.toNat + c.toNat := by decide

/-- The join: if a step is right and the rest is right, both together are right. So it is right however long it is. -/
theorem add_right (r : List (Bool × Bool)) (c : Bool) :
    value (add r c) = value (r.map (·.1)) + value (r.map (·.2)) + c.toNat := by
  induction r generalizing c with
  | nil => simp [add, value]
  | cons p r rest =>
    have here := step_right p.1 p.2 c
    have there := rest (step p.1 p.2 c).2
    simp only [add, value, List.map] at *
    omega

#print axioms add_right
