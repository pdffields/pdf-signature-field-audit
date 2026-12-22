const test = require('node:test');
const assert = require('node:assert/strict');
const { auditPdfSignatureFields } = require('./index.js');

test('counts /FT /Sig fields, /ByteRange seals, and DocMDP flags', () => {
  const pdf = Buffer.from(
    '%PDF-1.7\n1 0 obj<</FT/Sig/V 2 0 R>>endobj\n' +
    '2 0 obj<</ByteRange[0 100 200 300]/DocMDP 3 0 R>>endobj\n' +
    '4 0 obj<</FT/Sig>>endobj\n' +
    '5 0 obj<</SigFlags 3>>endobj\n%%EOF'
  );
  const r = auditPdfSignatureFields(pdf, 'msa.pdf');
  assert.equal(r.signatureFields, 2);
  assert.equal(r.cryptographicSeals, 1);
  assert.equal(r.unsignedSignatureFields, 1);
  assert.equal(r.docMdpCertified, true);
  assert.equal(r.sigFlags, 3);
});
