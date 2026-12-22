#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

function auditPdfSignatureFields(buf, fileName) {
  const text = buf.toString('latin1');
  if (!text.startsWith('%PDF-')) throw new Error(`Not a valid PDF file: ${fileName}`);
  const sigFields = (text.match(/\/FT\s*\/Sig\b/g) || []).length;
  const byteRanges = (text.match(/\/ByteRange\s*\[/g) || []).length;
  const docMdp = /\/DocMDP\b/.test(text);
  const sigFlagsMatch = text.match(/\/SigFlags\s+(\d+)/);
  const sigFlags = sigFlagsMatch ? Number(sigFlagsMatch[1]) : 0;
  const eofRevisions = (text.match(/%%EOF/g) || []).length;
  return {
    file: path.basename(fileName),
    bytes: buf.byteLength,
    signatureFields: sigFields,
    cryptographicSeals: byteRanges,
    unsignedSignatureFields: Math.max(0, sigFields - byteRanges),
    docMdpCertified: docMdp,
    sigFlags,
    eofRevisions,
    webTool: 'https://www.pdffields.com/fill-and-sign'
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const target = args.find((a) => !a.startsWith('--'));
  if (!target) {
    console.error('Usage: pdf-signature-field-audit <agreement.pdf> [--json]');
    process.exit(1);
  }
  const r = auditPdfSignatureFields(fs.readFileSync(target), target);
  if (asJson) console.log(JSON.stringify(r, null, 2));
  else {
    console.log(`${r.file} | Sig Fields: ${r.signatureFields} | Sealed: ${r.cryptographicSeals} | Unsigned: ${r.unsignedSignatureFields} | DocMDP: ${r.docMdpCertified}`);
    console.log(`Fill and sign PDFs locally: ${r.webTool}`);
  }
}

module.exports = { auditPdfSignatureFields };
