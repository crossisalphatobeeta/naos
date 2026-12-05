// Pulls the Higgsfield-made media into the site folder before each Cloudflare deploy.
// Each file is checked against the first 16 hex digits of its SHA-256; a mismatch stops the deploy.
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';

const BASE = 'https://d2ol7oe51mr4n9.cloudfront.net/user_3MeHQhl9VEwr84wH6w4bR4vK6rV/';
const FILES = {
  'nl-guide.webp':   ['d9fb4653-4421-4c33-b276-284754d43afd.webp', '6d98b97bed05be46'],
  'nl-hero-v2.jpg':  ['b5d99b28-fd19-4687-8e99-d0b680df87e5.jpg',  '2d4d69b8adbb20ae'],
  'nl-hero-v2.mp4':  ['63e43805-8256-4589-ba80-e914920a0449.mp4',  '902cba4e78285843'],
  'nl-hero-v2.webp': ['1bbf7765-9dad-442d-b5fa-fba3265d0b00.webp', '26bc99056b6d4b06'],
  'nl-icon0.webp':   ['3ebca1f3-de2a-46bf-8a08-36d4145f8f87.webp', '8cd6a85c4ab31b28'],
  'nl-icon1.webp':   ['a34f4955-357d-4c65-bcce-22fb6fd6c036.webp', 'd480c603a4d7edb9'],
  'nl-icon2.webp':   ['b05aca08-e7a1-480f-a375-43d1aaf78cfa.webp', '38650af76fdeacd5'],
  'nl-icon3.webp':   ['7e4011a0-a959-4782-b997-9612126251ef.webp', 'c85fae27b2b71bb4'],
  'nl-icon4.webp':   ['c0ccf7b9-be4b-4ae9-bf6e-68ae70f91bdb.webp', '44cafff2ca35f601'],
  'nl-icon5.webp':   ['f36bb429-fea5-4090-ba39-3afd643d3c40.webp', 'c1ec3ce4f9f0f080'],
  'nl-icon6.webp':   ['353a3b4a-734f-4d0b-8c2f-561574115ee1.webp', '7395337305f78ded'],
  'nl-icon7.webp':   ['36782a8e-e77e-4d51-bff5-61715a622b80.webp', 'b756e2837eaf56ce'],
};

for (const [name, [key, want]] of Object.entries(FILES)) {
  const res = await fetch(BASE + key);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const got = createHash('sha256').update(buf).digest('hex').slice(0, 16);
  if (got !== want) throw new Error(`${name}: checksum ${got} != ${want}`);
  await writeFile(name, buf);
  console.log(`fetched ${name} (${buf.length} bytes)`);
}
