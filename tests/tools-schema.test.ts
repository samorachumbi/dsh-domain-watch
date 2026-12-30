/**
 * What `domain_check` RETURNS must be what its output schema DECLARES.
 *
 * The tool declares `additionalProperties: false`, and the host enforces it on every call. A field the
 * service returns and the schema does not name is therefore not a cosmetic mismatch: it makes the tool
 * fail every time, for every domain, with
 *
 *   tool "domain_check" returned invalid output: "value.daysUntilSuspended" is not a declared property
 *
 * which is exactly what shipped in 0.2.1 — `check()` returned the two grace-period fields that
 * `lifecycle()` computes, and `checkOutputSchema` never listed them. No test compared the two, so the
 * whole tool was dead and the suite was green.
 *
 * The test is written the way the host validates: every key present in the result must be declared.
 * It fails on that defect and on nothing else.
 */
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { createService } from '../src/service.ts'
import { KENIC_GRACE } from '../src/domain.ts'
import { checkOutputSchema } from '../src/tools.ts'
import type { Watched } from '../src/domain.ts'

function fakeStore() {
  const rows = new Map<string, Watched>()
  return {
    async list() { return [...rows.values()] },
    async get(d: string) { return rows.get(d) ?? null },
    async put(patch: Partial<Watched> & { domain: string }) {
      const merged = { ...(rows.get(patch.domain) ?? { addedAt: 'x' }), ...patch } as Watched
      rows.set(patch.domain, merged)
      return merged
    },
    async remove(d: string) { return rows.delete(d) },
  }
}

const REGISTERED = `Domain Name: itikia.co.ke
Creation Date: 2026-10-01T17:31:12Z
Registry Expiry Date: 2027-10-01T17:31:15Z
Registrar: Truehost AI
Domain Status: active https://icann.org/epp#active
Name Server: ns1.cloudoo.com
`

const service = createService({
  store: fakeStore() as never,
  grace: KENIC_GRACE,
  warnWithinDays: 60,
  timeoutMs: 1000,
  query: async () => REGISTERED,
})

test('every field domain_check returns is declared in its output schema', async () => {
  const result = await service.check('itikia.co.ke')
  const declared = new Set(Object.keys(checkOutputSchema.properties))
  const undeclared = Object.keys(result).filter((k) => !declared.has(k))
  assert.deepEqual(
    undeclared,
    [],
    'the host rejects any field the schema does not declare (additionalProperties: false), so an ' +
      'undeclared field makes domain_check fail every call — declare it or stop returning it: ' +
      JSON.stringify(undeclared),
  )
})

test('every field the schema requires is present on the result', async () => {
  const result = await service.check('itikia.co.ke') as Record<string, unknown>
  const required = Object.entries(checkOutputSchema.properties)
    .filter(([, spec]) => (spec as { required?: boolean }).required === true)
    .map(([key]) => key)
  const missing = required.filter((key) => !(key in result))
  assert.deepEqual(missing, [], 'a required field missing from the result fails validation too')
})
