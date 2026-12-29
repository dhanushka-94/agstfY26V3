// Small helper script to count Person vs Building contact types from the API.
// Run with: node scripts/count-contact-types.js

const https = require('https');

const API_TOKEN = '96eecd1bcce7965b7ad04e3a397878c14f84ffb9bde6899587dca907fbbdf2f1';
const PER_PAGE = 100;

function fetchPage(page) {
  const url = new URL('/api/contacts.php', 'https://agristaff.olexto.com');
  url.searchParams.set('page', String(page));
  url.searchParams.set('per_page', String(PER_PAGE));
  url.searchParams.set('sort_by', 'fullName');
  url.searchParams.set('sort_order', 'ASC');

  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'X-Api-Token': API_TOKEN, Accept: 'application/json' } }, (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            const json = JSON.parse(data);
            resolve(json);
          } catch (e) {
            reject(e);
          }
        });
      })
      .on('error', (err) => reject(err));
  });
}

async function main() {
  let total = 0;
  let personCount = 0;
  let buildingCount = 0;
  let otherCount = 0;

  const firstPage = await fetchPage(1);
  const meta = firstPage.meta || {};
  const totalPages = meta.total_pages || 1;

  function accumulate(pageData) {
    const items = pageData.data || [];
    for (const item of items) {
      total += 1;
      const typeName = (item.contact_type && item.contact_type.name) || '';
      if (!typeName) {
        continue;
      }
      const normalized = String(typeName).trim().toLowerCase();
      if (normalized === 'person') {
        personCount += 1;
      } else if (normalized === 'building') {
        buildingCount += 1;
      } else {
        otherCount += 1;
      }
    }
  }

  accumulate(firstPage);

  for (let page = 2; page <= totalPages; page += 1) {
    const pageData = await fetchPage(page);
    accumulate(pageData);
  }

  console.log(
    JSON.stringify(
      {
        totalContactsByScan: total,
        person: personCount,
        building: buildingCount,
        otherContactTypes: otherCount,
        apiMetaTotal: meta.total || null,
        totalPages,
        perPage: PER_PAGE,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error('Error counting contact types:', err);
  process.exit(1);
});

