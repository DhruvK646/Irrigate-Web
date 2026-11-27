const assert = require('node:assert/strict')
const { after, before, test } = require('node:test')
const { app, validateEnquiryPayload } = require('../src/server')

let server
let baseUrl

before(async () => {
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`
})

after(async () => {
  server.closeAllConnections()
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
})

test('rejects invalid enquiries before database access', async () => {
  const response = await fetch(`${baseUrl}/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customerName: 'A', email: 'not-an-email', phone: '12' }),
  })

  assert.equal(response.status, 400)
  const result = await response.json()
  assert.equal(result.success, false)
  assert.ok(result.errors.includes('customerName must be at least 2 characters'))
  assert.ok(result.errors.includes('email must be a valid email address'))
  assert.ok(result.errors.includes('phone must contain at least 7 digits and only valid phone characters'))
})

test('only keeps the public enquiry fields', () => {
  const { data, errors } = validateEnquiryPayload({
    customerName: '  Test Customer ',
    email: ' SALES@EXAMPLE.COM ',
    phone: '+91 90161 34803',
    status: 'Converted',
    internalNotes: [{ text: 'Injected field' }],
    assignedTo: '000000000000000000000000',
  })

  assert.deepEqual(errors, [])
  assert.deepEqual(data, {
    customerName: 'Test Customer',
    email: 'sales@example.com',
    phone: '+91 90161 34803',
  })
})

test('rejects non-object enquiry payloads', () => {
  const { errors } = validateEnquiryPayload([{ customerName: 'Test' }])
  assert.deepEqual(errors, ['Request body must be a JSON object'])
})

test('rejects invalid product pagination before database access', async () => {
  for (const query of ['page=Infinity', 'page=0', 'limit=0', 'limit=1.5']) {
    const response = await fetch(`${baseUrl}/products?${query}`)
    assert.equal(response.status, 400, query)
    assert.equal((await response.json()).success, false, query)
  }
})

test('requires authentication before returning enquiries', async () => {
  const response = await fetch(`${baseUrl}/enquiries`)
  assert.equal(response.status, 401)
  assert.deepEqual(await response.json(), { success: false, message: 'Authentication required' })
})
