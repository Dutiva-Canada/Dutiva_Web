#!/usr/bin/env node
/**
 * Verifies that the production web edge and every first-party Supabase API
 * host named in the deployed CSP can complete a TLS 1.3 handshake when the
 * client offers only X25519MLKEM768. A successful hybrid-only handshake is
 * the narrow proof this script can make from outside the infrastructure: the
 * endpoint really does terminate post-quantum hybrid key exchange.
 *
 * Network-bound by design. Keep it out of `npm run check`; run it manually,
 * in the post-quantum cron pipeline, or after hosting/provider changes.
 */
import tls from 'node:tls'
import { readFile } from 'node:fs/promises'

const HYBRID_GROUP = 'X25519MLKEM768'
const TIMEOUT_MS = 10_000

function opensslSupportsHybridTls() {
  const [major = 0, minor = 0] = process.versions.openssl.split('.').map(Number)
  return major > 3 || (major === 3 && minor >= 5)
}

async function productionTargets() {
  const vercel = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
  const globalEntry = vercel.headers?.find((entry) => entry.source === '/(.*)' && !entry.has)
  const headers = globalEntry?.headers ?? []
  const corsOrigin = headers.find((header) => header.key === 'Access-Control-Allow-Origin')?.value
  const webHost = corsOrigin ? new URL(corsOrigin).host : null
  const csp = headers.find((header) => header.key === 'Content-Security-Policy')?.value ?? ''
  const connectSrc = csp
    .split(';')
    .map((directive) => directive.trim())
    .find((directive) => directive.startsWith('connect-src '))
  const supabaseHosts = connectSrc
    ? [
        ...new Set(
          [...connectSrc.matchAll(/https:\/\/([a-z0-9-]+\.supabase\.co)\b/g)].map(
            (match) => match[1],
          ),
        ),
      ]
    : []

  const targets = [
    ...(webHost ? [{ label: 'public web edge', host: webHost }] : []),
    ...supabaseHosts.map((host) => ({ label: 'Supabase project API edge', host })),
  ]
  if (targets.length === 0) {
    throw new Error('No production TLS targets could be derived from vercel.json')
  }
  return targets
}

function connectHybridOnly(host) {
  return new Promise((resolve, reject) => {
    let settled = false
    const socket = tls.connect(
      {
        host,
        port: 443,
        servername: host,
        minVersion: 'TLSv1.3',
        maxVersion: 'TLSv1.3',
        ecdhCurve: HYBRID_GROUP,
        rejectUnauthorized: true,
        ALPNProtocols: ['http/1.1'],
      },
      () => {
        if (settled) return
        settled = true
        const result = {
          protocol: socket.getProtocol(),
          ephemeral: socket.getEphemeralKeyInfo(),
          cipher: socket.getCipher(),
        }
        socket.end()
        resolve(result)
      },
    )

    const fail = (error) => {
      if (settled) return
      settled = true
      socket.destroy()
      reject(error)
    }
    socket.once('error', fail)
    socket.setTimeout(TIMEOUT_MS, () => fail(new Error('TLS handshake timed out')))
  })
}

async function verifyTarget({ label, host }) {
  const result = await connectHybridOnly(host)
  const reportedGroupName = result.ephemeral?.name
  if (result.protocol !== 'TLSv1.3') {
    throw new Error(`expected TLSv1.3, negotiated ${result.protocol ?? 'unknown'}`)
  }
  // Some Node releases leave the group unset in getEphemeralKeyInfo() after a
  // successful TLS 1.3 hybrid handshake. `ecdhCurve` above is a single-group
  // offer, so the successful handshake is still the proof; reject only a
  // contradictory group report.
  if (reportedGroupName && reportedGroupName !== HYBRID_GROUP) {
    throw new Error(`expected ${HYBRID_GROUP}, negotiated ${reportedGroupName}`)
  }
  return {
    label,
    host,
    protocol: result.protocol,
    groupName: reportedGroupName ?? `${HYBRID_GROUP} (inferred from single-group offer)`,
    cipher: result.cipher?.name,
  }
}

if (!opensslSupportsHybridTls()) {
  console.error(
    `post-quantum TLS check requires OpenSSL 3.5+ in the client runtime; ` +
      `this Node.js ${process.version} uses OpenSSL ${process.versions.openssl}`,
  )
  process.exit(2)
}

const targets = await productionTargets()
console.log(
  `post-quantum TLS verification — Node.js ${process.version}, OpenSSL ${process.versions.openssl}`,
)

let failures = 0
for (const target of targets) {
  try {
    const result = await verifyTarget(target)
    console.log(
      `PASS ${result.host} (${result.label}) — ${result.protocol}, ${result.groupName}, ${result.cipher}`,
    )
  } catch (error) {
    failures += 1
    const message = error instanceof Error ? error.message : String(error)
    console.error(`FAIL ${target.host} (${target.label}) — ${message}`)
  }
}

if (failures > 0) {
  console.error(
    `${failures}/${targets.length} production TLS target(s) failed hybrid-only verification`,
  )
  process.exit(1)
}
console.log(`${targets.length}/${targets.length} production TLS targets negotiated ${HYBRID_GROUP}`)
