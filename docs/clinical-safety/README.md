# Clinical safety

Mappa is a portfolio demo, not a medical device and not for clinical use. This
folder shows how its clinical rules would be kept safe if it were a real
product: every rule is traceable to a source or openly marked as clinical
judgment, and every safety control is checked by an automated test.

## Intended use

A learning and portfolio project. It shows how a physiotherapist's reasoning
(red flags, scope, irritability, graded loading) can be written as data plus
pure, tested functions. It gives no diagnosis, stores nothing and sends nothing.

## Approach

The structure follows NHS England's DCB0129 standard for manufacturers of
health IT: a hazard log, controls and evidence that the controls work. Mappa
does **not** claim compliance. DCB0129 needs a trained Clinical Safety Officer
and a safety case for a real deployment; neither exists here. The standard is
under national review by NHS England (announced December 2024).

- [hazard-log.md](hazard-log.md): what could go wrong, how it is controlled
  and which test checks the control.
- [sources.md](sources.md): every red flag, exclusion and engine rule with its
  basis.

## What the tests prove, and what they do not

The tests prove that the code does what the documented rules say, and that a
rule cannot change, lose its source or lower its urgency without a test
failing. They do not prove that a rule is clinically right: that rests on the
sources and on review by a physiotherapist. The rules are traceable, not
clinically validated.

## Known limits

- 22 of the 69 red flags and exclusions rest on clinical judgment. For
  infection (BSR/BOA hot swollen joint guideline) and Achilles rupture (AAOS
  2010), a candidate source is named but its full text has not been checked.
  For scaphoid fracture and cervical myelopathy, the candidate sources were
  checked and do not cover self-report questions.
- The trauma questions use only the parts of the Ottawa and Canadian C-spine
  rules that a person can answer alone. How sensitive these shortened versions
  are has not been measured.
- The irritability classification comes from a shoulder model (STAR-Shoulder)
  and is used in every region.
- Two referrals were less urgent than their source asked for (HAZ-09,
  HAZ-10). Both were raised to an urgent GP appointment on 15 December 2026.
- The lower-back aneurysm question needs pain plus feeling faint. It does not
  ask NICE NG156's risk factors (over 60, smoking, high blood pressure); this
  is an accepted limit (HAZ-11).
